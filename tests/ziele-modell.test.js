// «Ziele im Blick» (Noah 05.12.2026): the rules of the overview over all goals. Pure functions, invented numbers.
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { item, headline, segments, gasOffers, sections, calmCounts, paceState, straightLine, HORIZONS, MAX_GAS } from '../src/lib/ziele/modell.js';

const mk = (id, over = {}) => item({ id, source: over.source ?? id, horizon: 'week', state: 'ok', ...over });

describe('item', () => {
  it('makes safe items: only goals with a time frame count, a verdict-free one never', () => {
    expect(mk('a', { state: 'ok' }).count).toBe(true);
    expect(mk('b', { state: 'plain' }).count).toBe(false);
    expect(mk('c', { horizon: 'almost', state: 'plain' }).count).toBe(false);
    expect(mk('d', { horizon: 'side', state: 'ok' }).count).toBe(false);
    expect(mk('e', { horizon: 'nonsense' }).horizon).toBe('side');
    expect(mk('f', { state: 'red' }).state).toBe('plain');
  });
  it('needs something only when a little behind, unless told otherwise', () => {
    expect(mk('a', { state: 'behind' }).need).toBe(true);
    expect(mk('b', { state: 'ok' }).need).toBe(false);
    expect(mk('c', { state: 'ok', need: true }).need).toBe(true);
  });
  it('reads the fill from have and of, within 0…1', () => {
    expect(mk('a', { have: 30, of: 120 }).fill).toBe(0.25);
    expect(mk('b', { have: 300, of: 120 }).fill).toBe(1);
    expect(mk('c', { have: 5, of: 0 }).fill).toBe(0);
  });
});

describe('headline and segments', () => {
  const list = [mk('a', { state: 'done' }), mk('b', { state: 'ok' }), mk('c', { state: 'behind' }), mk('d', { state: 'behind' }), mk('e', { state: 'plain' }), mk('f', { horizon: 'almost', state: 'plain' })];
  it('counts the goals with a verdict: done and on course are on course', () => {
    expect(headline(list)).toEqual({ n: 2, m: 4, behind: 2, done: 1 });
  });
  it('has no headline without a counted goal', () => {
    expect(headline([])).toBeNull();
    expect(headline([mk('x', { state: 'plain' })])).toBeNull();
  });
  it('draws one segment per counted goal: finished, on course, then a little behind', () => {
    expect(segments(list)).toEqual(['done', 'ok', 'behind', 'behind']);
  });
});

describe('gasOffers', () => {
  const gas = { kind: 'x', vars: {}, href: '#/x' };
  const list = [
    mk('year', { horizon: 'year', state: 'behind', gas, rank: 0.5 }),
    mk('today', { horizon: 'today', state: 'behind', gas, rank: 0.1 }),
    mk('week-b', { horizon: 'week', state: 'behind', gas, rank: 0.3 }),
    mk('week-a', { horizon: 'week', state: 'behind', gas, rank: 0.6 }),
    mk('no-offer', { horizon: 'today', state: 'behind' }),
    mk('fine', { horizon: 'today', state: 'ok', gas }),
  ];
  it('gives at most three offers, the nearest time frame and the larger gap first', () => {
    const o = gasOffers(list);
    expect(o.rest).toBe(false);
    expect(o.offers.map((i) => i.id)).toEqual(['today', 'week-a', 'week-b']);
    expect(o.offers.length).toBeLessThanOrEqual(MAX_GAS);
  });
  it('gives none and says so when the readiness is rest', () => {
    expect(gasOffers(list, { level: 'rest' })).toEqual({ rest: true, offers: [] });
  });
  it('offers nothing for goals that are on course', () => {
    expect(gasOffers([mk('a', { state: 'ok', gas })]).offers).toEqual([]);
  });
});

describe('sections', () => {
  it('orders by time frame and folds the quiet activities into one line', () => {
    const list = [
      mk('y', { horizon: 'year' }),
      mk('t', { horizon: 'today' }),
      mk('a1', { source: 'acts', fold: true, state: 'ok' }),
      mk('a2', { source: 'acts', fold: true, state: 'ok' }),
      mk('a3', { source: 'acts', fold: true, state: 'behind' }),
      mk('w', { horizon: 'week' }),
    ];
    const s = sections(list);
    expect(s.map((x) => x.horizon)).toEqual(['today', 'week', 'year']);
    const week = s.find((x) => x.horizon === 'week');
    expect(week.shown.map((i) => i.id).sort()).toEqual(['a3', 'w']);
    expect(week.calm.map((i) => i.id).sort()).toEqual(['a1', 'a2']);
    expect(calmCounts(week)).toEqual({ ok: 2, need: 1 });
  });
  it('leaves out a time frame without goals', () => {
    expect(sections([mk('t', { horizon: 'today' })]).length).toBe(1);
    expect(HORIZONS[0]).toBe('today');
  });
});

describe('paceState', () => {
  it('is done at the goal, on course within the leeway of the plan, else a little behind', () => {
    expect(paceState({ have: 100, of: 100, plan: 0.5 })).toBe('done');
    expect(paceState({ have: 48, of: 100, plan: 0.5 })).toBe('ok');
    expect(paceState({ have: 40, of: 100, plan: 0.5 })).toBe('behind');
    expect(paceState({ have: 40, of: 100, plan: 0.5, leeway: 0.15 })).toBe('ok');
  });
  it('has no verdict without a goal', () => {
    expect(paceState({ have: 3, of: 0, plan: 0.5 })).toBe('plain');
  });
});

describe('straightLine', () => {
  it('waits for three days, then carries the pace to the end', () => {
    expect(straightLine({ have: 10, of: 100, elapsed: 2, total: 30 })).toBeNull();
    expect(straightLine({ have: 30, of: 100, elapsed: 10, total: 30 })).toEqual({ projected: 90, reach: 'close' });
    expect(straightLine({ have: 40, of: 100, elapsed: 10, total: 30 })).toEqual({ projected: 120, reach: 'sure' });
    expect(straightLine({ have: 10, of: 100, elapsed: 10, total: 30 })).toEqual({ projected: 30, reach: 'far' });
  });
});
