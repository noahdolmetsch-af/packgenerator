// «Neue Gemeinden» (Noah 27.11.2026, Paket 2): tours ranked by the municipalities that are new for you.
import { describe, it, expect } from 'vitest';
import { countTours, rankTours, countWindows, windowOf, endsOf } from '../src/lib/neuland/jagd-touren.js';

const sq = (id, x0, kt) => ({ id, name: id, kt, rings: [[x0, 47, x0 + 0.1, 47, x0 + 0.1, 47.1, x0, 47.1, x0, 47]], bbox: [x0, 47, x0 + 0.1, 47.1] });
const ITEMS = [sq('a', 8.0, 'ZH'), sq('b', 8.1, 'ZH'), sq('c', 8.2, 'AG'), sq('d', 8.3, 'AG')];
// three tours: short in a, long over a to c, two days over a to d
const T1 = { id: 't1', title: 'Rund um A', kind: 'loop', km: 12, up: 300, lenM: 12000, line: [[47.05, 8.02], [47.05, 8.08]] };
const T2 = { id: 't2', title: 'A → C', kind: 'oneway', km: 40, up: 900, lenM: 40000, line: [[47.05, 8.02], [47.05, 8.25]] };
const T3 = { id: 't3', title: 'A → D', kind: 'oneway', days: 2, km: 70, up: 1500, lenM: 70000, line: [[47.05, 8.02], [47.05, 8.35]] };
const TOURS = [T1, T2, T3];
const home = { lat: 47.05, lon: 8.0 };

describe('countTours', () => {
  it('lists the municipalities on each line once', () => {
    const c = countTours(TOURS, ITEMS);
    expect(c.get('t1').map((m) => m.id)).toEqual(['a']);
    expect(c.get('t2').map((m) => m.id)).toEqual(['a', 'b', 'c']);
    expect(c.get('t3').map((m) => m.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('rankTours', () => {
  const counts = countTours(TOURS, ITEMS);
  it('puts the tour with the most new municipalities first', () => {
    expect(rankTours(TOURS, counts, { home }).map((r) => r.tour.id)).toEqual(['t3', 't2', 't1']);
  });
  it('counts only what is new for you and drops tours with nothing new', () => {
    const visited = new Map([['a', { day: '2026-01-01' }], ['b', { day: '2026-01-02' }]]);
    const r = rankTours(TOURS, counts, { visited, home });
    expect(r.map((x) => [x.tour.id, x.fresh.length])).toEqual([['t3', 2], ['t2', 1]]);
    expect(rankTours(TOURS, counts, { visited: new Map(ITEMS.map((m) => [m.id, {}])), home })).toEqual([]);
  });
  it('filters by time window and leaves hidden tours out', () => {
    expect(rankTours(TOURS, counts, { home, window: 'weekend' }).map((r) => r.tour.id)).toEqual(['t3']);
    expect(rankTours(TOURS, counts, { home, hidden: ['t3'] }).map((r) => r.tour.id)).toEqual(['t2', 't1']);
  });
  it('a tie is decided by new municipalities per hour', () => {
    const a = { ...T1, id: 'x1', line: T2.line, km: 20, up: 100, lenM: 20000 };
    const b = { ...T1, id: 'x2', line: T2.line, km: 80, up: 2000, lenM: 80000 };
    const cs = countTours([a, b], ITEMS);
    expect(rankTours([b, a], cs, { home }).map((r) => r.tour.id)).toEqual(['x1', 'x2']);
  });
});

describe('windows', () => {
  it('a tour with two or three stages is a weekend, a short one with its journey a half day', () => {
    const r = rankTours(TOURS, countTours(TOURS, ITEMS), { home });
    expect(r.find((x) => x.tour.id === 't3').window).toBe('weekend');
    expect(r.find((x) => x.tour.id === 't1').window).toBe('half');
    expect(windowOf(T2, 8, null)).toBe('day');
  });
  it('counts the tours per window', () => {
    const w = countWindows(TOURS, countTours(TOURS, ITEMS), { home });
    expect(w.weekend).toBe(1);
    expect(w.half + w.day).toBe(2);
  });
});

describe('endsOf', () => {
  it('splits «A → B» and says nothing for a loop name', () => {
    expect(endsOf(T2)).toEqual({ from: 'A', to: 'C' });
    expect(endsOf(T1)).toBeNull();
  });
});
