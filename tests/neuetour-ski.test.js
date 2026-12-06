// Bereich: Touren
// «Neue Tour» bei Skitouren (Noah 05.12.2026 «1-5a»): which routes in which order, the short line of a row, the chips and the numbers of the day.
import { describe, it, expect } from 'vitest';
import ROWS from '../src/lib/skivorschlaege/data/routen.js';
import { routesOf, cleanFilter } from '../src/lib/skivorschlaege/regeln.js';
import { orderedRoutes, daysOf, metaOf, chipsOf, dayNumbers, MAX_ROWS, MAX_CHIPS } from '../src/lib/skivorschlaege/neuetour.js';

const routes = routesOf(ROWS);
const flt = cleanFilter(null);
const home = { lat: 47.39, lon: 8.04 };
const ctx = { home, hidden: new Set(), visited: new Set(), usual: 1100 };
const t = (s, v = {}) => s.replace(/\|[a-z]+$/, '').replace(/\{(\w+)\}/g, (_, k) => v[k]);
const fmts = { t, hText: (m) => `${Math.floor(m / 60)} h ${m % 60}`, wayText: (m) => `${m} min`, fmt: (n) => String(n) };

describe('orderedRoutes', () => {
  it('puts the wish tours first, then the suggestions, each route once', () => {
    const wish = routes.find((r) => r.id === 'sk-874');
    const out = orderedRoutes({ routes, wishes: [{ id: 'w1', name: 'x', routeId: wish.id }], flt, ctx, seed: '2026-12-06' });
    expect(out[0]).toEqual({ r: wish, wish: true });
    expect(out.slice(1).every((x) => !x.wish)).toBe(true);
    expect(new Set(out.map((x) => x.r.id)).size).toBe(out.length);
    expect(out.length).toBeGreaterThan(5);
    expect(out.length).toBeLessThanOrEqual(MAX_ROWS);
  });
  it('skips a wish for a route that is hidden or not in the data, and a wish without a route', () => {
    const wish = routes.find((r) => r.id === 'sk-874');
    const out = orderedRoutes({
      routes,
      wishes: [{ routeId: 'sk-0' }, { name: 'free text' }, { routeId: wish.id }],
      flt,
      ctx: { ...ctx, hidden: new Set([wish.id]) },
      seed: 'a',
    });
    expect(out.some((x) => x.wish)).toBe(false);
    expect(out.some((x) => x.r.id === wish.id)).toBe(false);
  });
  it('gives the same order for the same day', () => {
    const a = orderedRoutes({ routes, flt, ctx, seed: '2026-12-06' }).map((x) => x.r.id);
    const b = orderedRoutes({ routes, flt, ctx, seed: '2026-12-06' }).map((x) => x.r.id);
    expect(a).toEqual(b);
  });
  it('is empty without routes', () => {
    expect(orderedRoutes({ routes: [], flt, ctx })).toEqual([]);
  });
});

describe('rows', () => {
  const r = routes.find((x) => x.id === 'sk-874');
  it('a hut needs two days, a day tour one', () => {
    expect(daysOf({ kind: 'hut' })).toBe(2);
    expect(daysOf(r)).toBe(1);
    expect(daysOf(null)).toBe(1);
  });
  it('the line says the climb, the grade, the time and the peak; the time is yours once the pace is known', () => {
    const sac = metaOf(r, null, fmts);
    expect(sac).toContain(`↑ ${r.hm} m`);
    expect(sac).toContain(`${r.alt} m`);
    const mine = metaOf(r, { minPer100: 20, n: 3 }, fmts);
    expect(mine).toContain('at your pace');
    expect(mine).not.toContain('SAC guide');
  });
  it('the chips: the journey first, at most three, no rating words', () => {
    const chips = chipsOf(r, { ...ctx, visited: new Set(['anderer gipfel']), usual: r.hm }, fmts);
    expect(chips[0].k).toBe('way');
    expect(chips.length).toBeLessThanOrEqual(MAX_CHIPS);
    expect(chips.map((c) => c.k)).toContain('new');
    expect(chips.map((c) => c.text).join(' ')).not.toMatch(/\b(safe|good|ideal|best)\b/i);
  });
  it('without a home place the journey starts at Zurich', () => {
    const chips = chipsOf(r, { ...ctx, home: null }, fmts);
    expect(chips[0].text).toMatch(/^From Zurich/);
  });
});

describe('dayNumbers', () => {
  const nums = { cellM: 700, days: [{ date: '2026-12-05', snowCm: 1, windKmh: 10, freezeM: 2000, snowDepthCm: 30 }, { date: '2026-12-06', snowCm: 10.4, windKmh: 20, freezeM: 2200, snowDepthCm: 40 }, { date: '2026-12-07', snowCm: null, windKmh: null, freezeM: null, snowDepthCm: null }] };
  it('picks the day of the tour', () => {
    expect(dayNumbers(nums, '2026-12-06')).toEqual({ day: true, snowCm: 10.4, freezeM: 2200, snowDepthCm: 40, windKmh: 20, cellM: 700 });
  });
  it('a day the model does not reach has no numbers, and says so', () => {
    expect(dayNumbers(nums, '2026-12-20')).toEqual({ day: false });
  });
  it('missing values stay null, no numbers at all is null', () => {
    expect(dayNumbers(nums, '2026-12-07')).toMatchObject({ day: true, snowCm: null, freezeM: null });
    expect(dayNumbers(null, '2026-12-06')).toBeNull();
    expect(dayNumbers(nums, '')).toBeNull();
  });
});
