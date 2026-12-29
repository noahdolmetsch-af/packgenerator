// Bereich: Neuland, Träume und Abenteuer
// «Pässe» = the passes of Neuland (Noah «a» 29.12.2026, Runde 7): the old list of collected passes moves into Neuland once,
// and one function says which passes you rode. Made-up data only.
import { describe, it, expect } from 'vitest';
import { PASSES } from '../src/lib/paesse/katalog.js';
import { uebernehmen } from '../src/lib/paesse/uebernahme.js';
import { ridenList, ridenCount, highestRiden } from '../src/lib/paesse/gefahren.js';
import { stateOf as nlOf, tick, addItem, visitedOf } from '../src/lib/neuland/neuland.js';

const FURKA = PASSES.find((p) => p.key === 'furka');
const GRIMSEL = PASSES.find((p) => p.key === 'grimsel');
// Neuland's built-in passes: the Furka a few hundred metres off the catalogue place, the Grimsel under another name
const ITEMS = [
  { id: 'p-furkapass', name: 'Furkapass', kind: 'point', lat: FURKA.lat + 0.003, lon: FURKA.lon, alt: 2436 },
  { id: 'p-grimselpass', name: 'Grimselpass', kind: 'point', lat: GRIMSEL.lat + 0.004, lon: GRIMSEL.lon, alt: 2165 },
  { id: 'p-andere', name: 'Anderer Pass', kind: 'point', lat: 46.9, lon: 9.1, alt: 1500 },
];
const old = (list, skipped = []) => ({ list, skipped });
const entry = (id, key, name, m, date) => ({ id, key, name, m, date, ref: '' });

describe('the old list moves into New ground', () => {
  it('a pass New ground knows becomes «I was there» on its day (by place), and the old height does not replace its own', () => {
    const r = uebernehmen(old([entry('p-furka', 'furka', 'Furka', 2429, '2026-07-04'), entry('p-grimsel', 'grimsel', 'Grimsel', 2164, '2026-08-01')]), null, ITEMS, '2026-12-29');
    expect(r.moved).toBe(2);
    expect(r.added).toBe(0);
    expect(r.state.ticks.passes['p-furkapass']).toMatchObject({ day: '2026-07-04', by: 'hand' });
    expect(r.state.ticks.passes['p-grimselpass'].day).toBe('2026-08-01');
    expect(r.state.extra.passes ?? []).toEqual([]);
  });

  it('a pass New ground does not know becomes an own item with its height; an own pass too', () => {
    const r = uebernehmen(old([entry('p-ofen', 'ofen', 'Ofen', 2149, '2026-06-01'), entry('own-1', '', 'Col du Test', 1800, '2026-06-02')]), null, ITEMS, '2026-12-29');
    expect(r.added).toBe(2);
    const own = r.state.extra.passes;
    expect(own.map((i) => i.name)).toEqual(['Ofen', 'Col du Test']);
    expect(own[0]).toMatchObject({ alt: 2149 });
    expect(own[0].lat).toBeGreaterThan(46);
    expect(own[1]).toMatchObject({ alt: 1800 });
    expect(own[1].lat).toBeUndefined();
    expect(r.state.ticks.passes['x-pass-own-1'].day).toBe('2026-06-02');
  });

  it('is safe to run twice, keeps a day you ticked, and never takes a pass twice', () => {
    const first = uebernehmen(old([entry('p-furka', 'furka', 'Furka', 2429, '2026-07-04'), entry('own-1', '', 'Col du Test', 1800, '2026-06-02')]), null, ITEMS, '2026-12-29');
    const again = uebernehmen(old([entry('p-furka', 'furka', 'Furka', 2429, '2026-07-04'), entry('own-1', '', 'Col du Test', 1800, '2026-06-02')]), first.state, ITEMS, '2026-12-29');
    expect(again.state).toEqual(first.state);
    expect(again.moved + again.added).toBe(0);
    const mine = tick(nlOf(null), 'passes', 'p-furkapass', '2025-05-05');
    expect(uebernehmen(old([entry('p-furka', 'furka', 'Furka', 2429, '2026-07-04')]), mine, ITEMS, '2026-12-29').state.ticks.passes['p-furkapass'].day).toBe('2025-05-05');
  });

  it('a pass without a day gets today; a name you changed stays', () => {
    const r = uebernehmen(old([entry('p-furka', 'furka', 'Furkapass Hoch', 2429, '')]), null, ITEMS, '2026-12-29');
    expect(r.state.ticks.passes['p-furkapass'].day).toBe('2026-12-29');
    expect(r.state.fixes['p-furkapass'].name).toBe('Furkapass Hoch');
  });

  it('«Not ridden» becomes «Not there», unless you ticked the pass', () => {
    const r = uebernehmen(old([], ['furka', 'grimsel']), tick(nlOf(null), 'passes', 'p-grimselpass', '2026-01-01'), ITEMS, '2026-12-29');
    expect(r.state.nope.passes['p-furkapass']).toBeTruthy();
    expect(r.state.nope.passes['p-grimselpass']).toBeUndefined();
  });

  it('nothing to take over leaves the state as it is', () => {
    const s = tick(nlOf(null), 'passes', 'p-andere', '2026-02-02');
    expect(uebernehmen(old([]), s, ITEMS, '2026-12-29').state).toEqual(nlOf(s));
  });
});

describe('one list of the passes you rode', () => {
  const result = (state, found = {}) => {
    const { state: s2 } = addItem(state, 'passes', { name: 'Col du Test', alt: 1800 }, 'x-1');
    const s3 = tick(s2, 'passes', 'x-1', '2026-06-02');
    const items = [...ITEMS, { id: 'x-1', name: 'Col du Test', kind: 'point', alt: 1800, own: true }];
    return { collections: [{ id: 'passes', items, visited: visitedOf(s3, 'passes', items, { passes: found }) }] };
  };

  it('lists the passes found by the app and ticked by you, newest first, with height and who found them', () => {
    const r = result(nlOf(null), { 'p-furkapass': { day: '2026-07-04' }, 'p-andere': { day: '2025-09-09' } });
    expect(ridenList(r).map((p) => [p.name, p.m, p.date, p.by])).toEqual([
      ['Furkapass', 2436, '2026-07-04', 'auto'],
      ['Col du Test', 1800, '2026-06-02', 'hand'],
      ['Anderer Pass', 1500, '2025-09-09', 'auto'],
    ]);
    expect(ridenCount(r)).toEqual({ n: 3, total: 4 });
    expect(highestRiden(ridenList(r)).name).toBe('Furkapass');
  });

  it('is the same number as the visited map of Neuland, and empty without the collection', () => {
    const r = result(nlOf(null), { 'p-grimselpass': { day: '2026-08-08' } });
    expect(ridenList(r)).toHaveLength(r.collections[0].visited.size);
    expect(ridenList({ collections: [] })).toEqual([]);
    expect(ridenList(null)).toEqual([]);
    expect(ridenCount(null)).toEqual({ n: 0, total: 0 });
    expect(highestRiden([])).toBeNull();
  });
});
