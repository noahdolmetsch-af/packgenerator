// «Gemeinden abhaken» (Noah 27.11.2026): the counting core: the goal, the municipalities on a line, the kept count.
import { describe, it, expect } from 'vitest';
import { goalOf, freshOnLine, snapOf, snapRead, rowOn } from '../src/lib/neuland/jagd.js';

// two squares side by side (lon 8.0–8.1 and 8.1–8.2, lat 47.0–47.1), as the loaded municipalities look
const sq = (id, x0, kt) => ({ id, name: id, kt, rings: [[x0, 47, x0 + 0.1, 47, x0 + 0.1, 47.1, x0, 47.1, x0, 47]], bbox: [x0, 47, x0 + 0.1, 47.1] });
const ITEMS = [sq('a', 8.0, 'ZH'), sq('b', 8.1, 'ZH'), sq('c', 8.2, 'AG')];

describe('goalOf', () => {
  it('counts been, share, new this year and the open ones per canton', () => {
    const visited = new Map([['a', { day: '2026-03-01' }], ['c', { day: '2025-05-05' }]]);
    const g = goalOf(ITEMS, visited, '2026', { ZH: 'Zürich', AG: 'Aargau' });
    expect(g).toMatchObject({ total: 3, been: 2, left: 1, pct: 67, newYear: 1 });
    expect(g.cantons[0]).toEqual({ kt: 'ZH', name: 'Zürich', all: 2, been: 1, open: 1 });
    expect(g.cantons[1]).toMatchObject({ kt: 'AG', open: 0 });
  });
  it('counts the new ones of the last 12 months from a start day (the pace of «Auf Kurs?»)', () => {
    const visited = new Map([['a', { day: '2026-03-01' }], ['b', { day: '2026-12-01' }], ['c', { day: '2025-05-05' }]]);
    expect(goalOf(ITEMS, visited, '2026', {}, '2025-12-02').last12).toBe(2);
    expect(goalOf(ITEMS, visited, '2026').last12).toBe(0); // without a start day nothing is counted
  });
  it('an empty list is zero, not an error', () => {
    expect(goalOf([], new Map(), '2026')).toMatchObject({ total: 0, been: 0, pct: 0, cantons: [] });
  });
});

describe('freshOnLine', () => {
  it('lists the municipalities a line runs through, in order, and which are new', () => {
    const line = [[47.05, 8.02], [47.05, 8.25]];
    const r = freshOnLine(line, ITEMS, undefined, new Map([['b', { day: '2026-01-01' }]]));
    expect(r.all.map((m) => m.id)).toEqual(['a', 'b', 'c']);
    expect(r.fresh.map((m) => m.id)).toEqual(['a', 'c']);
  });
  it('a line outside every municipality finds none', () => {
    expect(freshOnLine([[48, 9], [48.1, 9.1]], ITEMS).all).toEqual([]);
  });
});

describe('the kept count', () => {
  it('is written small and read back safe', () => {
    const snap = snapOf(goalOf(ITEMS, new Map([['a', { day: '2026-03-01' }]]), '2026'), '2026-11-27');
    expect(snapRead(snap)).toEqual({ total: 3, been: 1, left: 2, pct: 33, newYear: 1, at: '2026-11-27' });
  });
  it('anything broken is null', () => {
    expect(snapRead(null)).toBeNull();
    expect(snapRead({ total: 0, been: 0 })).toBeNull();
    expect(snapRead({ total: 'x', been: 1 })).toBeNull();
  });
  it('the line on Today is on unless switched off', () => {
    expect(rowOn(null)).toBe(true);
    expect(rowOn({ on: false })).toBe(false);
  });
});
