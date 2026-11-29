// «Gemeinden abhaken» Paket 3: a round from home through open municipalities, counted on the line the router returns.
import { describe, it, expect, beforeEach } from 'vitest';
import { budgetKm, openPoints, planRounds, viasOf, planGemeindeRunde, SPORTS, MAX_VIA } from '../src/lib/neuland/jagd-runde.js';
import { clearRouterCache } from '../src/lib/reroute.js';

// a row of square municipalities of 0.1 degree (about 8 km), centre c = [lon, lat]
const sq = (id, i, j) => {
  const x0 = 8 + i * 0.1;
  const y0 = 47 + j * 0.1;
  return { id, name: id, kt: 'ZH', rings: [[x0, y0, x0 + 0.1, y0, x0 + 0.1, y0 + 0.1, x0, y0 + 0.1, x0, y0]], bbox: [x0, y0, x0 + 0.1, y0 + 0.1], c: [x0 + 0.05, y0 + 0.05] };
};
const ITEMS = [];
for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) ITEMS.push(sq(`m${i}${j}`, i, j));
const HOME = { lat: 47.05, lon: 8.05 }; // inside m00

describe('budgetKm', () => {
  it('goes with the sport and the window, and there is no round for a weekend', () => {
    expect(budgetKm('mtb', 'half')).toBe(30);
    expect(budgetKm('mtb', 'day')).toBe(60);
    expect(budgetKm('road', 'day')).toBe(120);
    expect(budgetKm('road', 'weekend')).toBeNull();
    expect(SPORTS.map((s) => s.profile)).toEqual(['mtb', 'gravel', 'fastbike']);
  });
});

describe('openPoints', () => {
  it('leaves out what you have been in', () => {
    const o = openPoints(ITEMS, new Map([['m00', {}]]));
    expect(o).toHaveLength(ITEMS.length - 1);
    expect(o.find((x) => x.id === 'm01').p).toEqual([47.15, 8.05]);
  });
});

describe('planRounds', () => {
  const open = openPoints(ITEMS, new Map([['m00', {}]]));
  it('collects open municipalities and gets back within the budget', () => {
    const plans = planRounds(open, HOME, 80);
    expect(plans.length).toBeGreaterThan(0);
    expect(plans[0].n).toBeGreaterThan(3);
    expect(plans[0].roadKm).toBeLessThanOrEqual(82);
    // best first
    expect(plans.map((p) => p.n)).toEqual([...plans.map((p) => p.n)].sort((a, b) => b - a));
  });
  it('a longer round takes in more', () => {
    expect(planRounds(open, HOME, 120)[0].n).toBeGreaterThanOrEqual(planRounds(open, HOME, 60)[0].n);
  });
  it('another round is really another one (less than half the same stops)', () => {
    const plans = planRounds(open, HOME, 80, { max: 3 });
    for (let i = 1; i < plans.length; i++) {
      const a = new Set(plans[0].taken.map((x) => x.id));
      expect(plans[i].taken.filter((x) => a.has(x.id)).length).toBeLessThanOrEqual(plans[0].n / 2);
    }
  });
  it('nothing without a home or without open municipalities', () => {
    expect(planRounds(open, null, 80)).toEqual([]);
    expect(planRounds([], HOME, 80)).toEqual([]);
  });
});

describe('viasOf', () => {
  it('thins a long plan to at most MAX_VIA stops and keeps the last', () => {
    const taken = Array.from({ length: 40 }, (_, i) => ({ id: `x${i}`, name: `x${i}`, p: [47 + i / 100, 8] }));
    const v = viasOf({ taken });
    expect(v.length).toBeLessThanOrEqual(MAX_VIA + 1);
    expect(v.at(-1)).toEqual({ lat: 47.39, lon: 8 });
  });
  it('a short plan keeps all stops', () => {
    expect(viasOf({ taken: [{ p: [47, 8] }, { p: [47.1, 8] }] })).toHaveLength(2);
  });
});

describe('planGemeindeRunde', () => {
  beforeEach(() => clearRouterCache());
  // the router answers a line through m00, m10, m20, m21 and back across m11 (lon, lat, ele)
  const ANSWER = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { 'track-length': '30000', 'filtered ascend': '420', 'total-time': '7200' }, geometry: { type: 'LineString', coordinates: [[8.05, 47.05, 400], [8.15, 47.05, 420], [8.25, 47.05, 450], [8.25, 47.15, 470], [8.05, 47.05, 400]] } }] };
  const fetcher = (urls) => async (url) => (urls.push(url), { ok: true, status: 200, json: async () => ANSWER });
  it('asks the router once and counts the municipalities on the returned line', async () => {
    const urls = [];
    const plan = planRounds(openPoints(ITEMS, new Map()), HOME, 80)[0];
    const r = await planGemeindeRunde(HOME, plan, 'gravel', ITEMS, new Map([['m10', {}]]), { fetcher: fetcher(urls) });
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('profile=gravel');
    expect(r.all.map((m) => m.id)).toEqual(['m00', 'm10', 'm20', 'm21', 'm11']);
    expect(r.fresh.map((m) => m.id)).toEqual(['m00', 'm20', 'm21', 'm11']);
    expect(r).toMatchObject({ km: 30, gainM: 420, sport: 'gravel', planned: plan.n });
    expect(r.min).toBeGreaterThan(0);
  });
  it('an answer of the router with a failure is thrown on as it is', async () => {
    const plan = planRounds(openPoints(ITEMS, new Map()), HOME, 80)[0];
    await expect(planGemeindeRunde(HOME, plan, 'mtb', ITEMS, new Map(), { fetcher: async () => ({ ok: false, status: 429 }) })).rejects.toThrow('busy');
    await expect(planGemeindeRunde(HOME, null, 'mtb', ITEMS, new Map())).rejects.toThrow('noroute');
  });
});
