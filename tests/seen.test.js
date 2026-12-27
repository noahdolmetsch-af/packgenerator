// Bereich: Neuland, Träume und Abenteuer
// «Seen» (Noah «1a 2b 3a 4b 5a und c» 23.12.2026): the lakes as a goal. Fictional places; no network.
import { describe, it, expect } from 'vitest';
import { goalOf } from '../src/lib/neuland/jagd.js';
import { seenGoal, stageOf, seenBase, seenSmallOn, seenRowOn, seenSnapRead, HIGH_M } from '../src/lib/neuland/seen.js';
import { loadBase } from '../src/lib/neuland/load.js';
import { defOf, detect, tracksOf, visitedOf, stateOf, tick, untick } from '../src/lib/neuland/neuland.js';
import osm from '../src/lib/neuland/data/lakes-osm.js';

const L = (id, region, extra = {}) => ({ id, name: id, kind: 'point', lat: 47, lon: 8, r: 0.2, region, ...extra });
const ITEMS = [L('a', 'ZH'), L('b', 'ZH', { alt: 1800 }), L('c', 'BE', { alt: 2100 }), L('d', 'BE')];

describe('seenGoal', () => {
  it('counts like goalOf, with region as the canton, and splits been into passed and there', () => {
    const visited = new Map([['a', { day: '2026-03-01', by: 'auto' }], ['b', { day: '2025-06-01', by: 'hand' }], ['c', { day: '2026-08-08', by: 'auto' }]]);
    const g = seenGoal(ITEMS, visited, '2026', { ZH: 'Zürich', BE: 'Bern' });
    expect(g.total).toBe(4);
    expect(g.been).toBe(3);
    expect(g.left).toBe(1);
    expect(g.pct).toBe(75);
    expect(g.newYear).toBe(2);
    expect(g.there).toBe(1);
    expect(g.passed).toBe(2);
    expect(g.cantons.find((c) => c.kt === 'BE')).toMatchObject({ all: 2, been: 1, open: 1, name: 'Bern' });
    // the same numbers as goalOf would give for the same items
    const same = goalOf(ITEMS.map((i) => ({ id: i.id, kt: i.region })), visited, '2026', { ZH: 'Zürich', BE: 'Bern' });
    expect(g.been).toBe(same.been);
    expect(g.cantons).toEqual(same.cantons);
  });
  it('counts the mountain lakes from 1500 m and those reached', () => {
    const visited = new Map([['c', { day: '2026-08-08', by: 'auto' }]]);
    const g = seenGoal(ITEMS, visited, '2026');
    expect(HIGH_M).toBe(1500);
    expect(g.high).toBe(2);
    expect(g.highBeen).toBe(1);
  });
  it('is quiet without lakes', () => {
    const g = seenGoal([], new Map(), '2026');
    expect(g).toMatchObject({ total: 0, been: 0, there: 0, passed: 0, high: 0 });
  });
});

describe('the two stages', () => {
  it('stageOf: passed by (found on a ride) and been there (ticked by hand)', () => {
    expect(stageOf(null)).toBe('');
    expect(stageOf({ by: 'auto' })).toBe('passed');
    expect(stageOf({ by: 'hand' })).toBe('there');
  });
  it('a hand tick on a lake the app found moves it from «passed» to «there»; taking the tick away brings «passed» back', () => {
    const found = { lakes: { x: { day: '2026-05-01', tripId: null, rideId: null, years: { 2026: '2026-05-01' } } } };
    const items = [L('x', 'ZH')];
    let st = stateOf(null);
    expect(stageOf(visitedOf(st, 'lakes', items, found).get('x'))).toBe('passed');
    st = tick(st, 'lakes', 'x', '2026-06-01');
    const v = visitedOf(st, 'lakes', items, found).get('x');
    expect(stageOf(v)).toBe('there');
    expect(v.day).toBe('2026-06-01');
    st = untick(st, 'lakes', 'x', { found: false, day: '2026-06-02' });
    expect(stageOf(visitedOf(st, 'lakes', items, found).get('x'))).toBe('passed');
  });
});

describe('the lake list', () => {
  it('seenBase leaves the small ones out unless asked', () => {
    const base = [L('a', 'ZH'), L('m', 'ZH', { minor: true })];
    expect(seenBase(base, false).map((i) => i.id)).toEqual(['a']);
    expect(seenBase(base, true).map((i) => i.id)).toEqual(['a', 'm']);
    expect(seenBase(base).length).toBe(1);
  });
  it('the settings read safely', () => {
    expect(seenSmallOn(null)).toBe(false);
    expect(seenSmallOn({ small: true })).toBe(true);
    expect(seenRowOn(undefined)).toBe(true);
    expect(seenRowOn({ on: false })).toBe(false);
    expect(seenSnapRead({ total: 0, been: 0 })).toBeNull();
    expect(seenSnapRead({ total: 10, been: 4, there: 1, newYear: 2, at: '2026-12-23' })).toMatchObject({ left: 6, there: 1 });
  });
  it('the built-in list: the lakes of the data file come with ids that stay, no id twice, every canton is known', async () => {
    const base = await loadBase('lakes');
    const ids = base.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    const more = base.filter((i) => i.id.startsWith('lo-'));
    expect(more.length).toBe(osm.length);
    expect(more.length).toBeGreaterThan(900);
    expect(base.filter((i) => i.id.startsWith('lk-')).length).toBeGreaterThanOrEqual(39); // the hand made ones keep their ids
    const cantons = new Set((await loadBase('cantons')).map((c) => c.id));
    expect(more.every((i) => cantons.has(i.region))).toBe(true);
    expect(more.filter((i) => !i.minor).length).toBeGreaterThan(250); // the known ones: what the goal is at first
    expect(more.filter((i) => !i.minor).length).toBeLessThan(500);
  });
  it('a ride along the shore of a small lake finds it, one far away does not', async () => {
    const base = await loadBase('lakes');
    const lake = base.find((i) => i.id.startsWith('lo-') && !i.minor);
    const def = defOf('lakes');
    const near = tracksOf({ rides: [{ id: 'r1', date: '2026-07-01', line: [[lake.lat + 0.001, lake.lon - 0.01], [lake.lat + 0.001, lake.lon + 0.01]] }], today: '2026-12-23' });
    const far = tracksOf({ rides: [{ id: 'r2', date: '2026-07-02', line: [[lake.lat + 0.5, lake.lon], [lake.lat + 0.5, lake.lon + 0.02]] }], today: '2026-12-23' });
    expect(detect([{ ...def, items: [lake] }], near).lakes?.[lake.id]?.day).toBe('2026-07-01');
    expect(detect([{ ...def, items: [lake] }], far).lakes?.[lake.id]).toBeUndefined();
  });
});
