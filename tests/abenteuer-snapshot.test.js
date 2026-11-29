// Bereich: Neuland, Träume und Abenteuer
// «Dein Traum passt» on Heute: the small kept answer. Fictional data only; calendar-day arithmetic.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { DREAMS_KEY } from '../src/lib/dreams.js';
import { SNAP_KEY, snapOf, makeSnap, stale, lineOf, withTrigger, refreshSnap, sigOf, MAX_AGE_H } from '../src/lib/abenteuer/snapshot.js';

const day = (d) => ({ day: d, level: null, wx: { dry: true, rainMm: 0, rainPct: 0, tmin: 0, tmax: 6 }, window: { from: '09:00', to: '15:00', minutes: 360 }, fog: { top: 800, sun: true }, light: null });
const lagen = ['2026-12-05', '2026-12-06', '2026-12-07'].map(day);
const dreamA = { id: 'a', title: 'test_data_gtp_ Nebelmeer', ausloeser: { nebel: true, nebelUnter: 1000 } };
const dreamB = { id: 'b', title: 'test_data_gtp_ ohne' };
let db;
beforeEach(() => {
  db = createDb(`ab-snap-${Math.random().toString(36).slice(2)}`);
});

describe('the kept answer', () => {
  it('is read back, and a broken one is null', () => {
    const s = makeSnap([dreamA, dreamB], lagen, 1000);
    expect(s).toEqual({ at: 1000, day: '2026-12-05', sig: sigOf([dreamA]), items: [{ id: 'a', title: 'test_data_gtp_ Nebelmeer', day: '2026-12-05' }] });
    expect(snapOf(s)).toEqual(s);
    expect(snapOf(null)).toBeNull();
    expect(snapOf({ at: 'x', day: 'd', items: [] })).toBeNull();
    expect(snapOf({ at: 1, day: 'd', items: [null, { id: 'x' }] }).items).toEqual([]);
  });
  it('is old from another day or after three hours', () => {
    const s = { at: 0, day: '2026-12-05', items: [] };
    expect(stale(s, 1000, '2026-12-05')).toBe(false);
    expect(stale(s, MAX_AGE_H * 36e5 + 1, '2026-12-05')).toBe(true);
    expect(stale(s, 1000, '2026-12-06')).toBe(true);
    expect(stale(null, 0, '2026-12-05')).toBe(true);
  });
  it('is old as soon as the triggers changed', () => {
    const s = makeSnap([dreamA], lagen, 1000);
    expect(stale(s, 1000, '2026-12-05', sigOf([dreamA]))).toBe(false);
    expect(stale(s, 1000, '2026-12-05', sigOf([{ ...dreamA, ausloeser: { stunden: 4 } }]))).toBe(true);
    expect(stale(s, 1000, '2026-12-05', sigOf([]))).toBe(true);
  });
});

describe('the line on Heute', () => {
  const snap = { at: 1, day: '2026-12-05', items: [{ id: 'a', title: 'A', day: '2026-12-05' }, { id: 'b', title: 'B', day: '2026-12-06' }, { id: 'c', title: 'C', day: '2026-12-08' }] };
  it('today and tomorrow only; later days wait', () => {
    expect(lineOf(snap, '2026-12-05', '2026-12-06').map((x) => [x.id, x.today])).toEqual([['a', true], ['b', false]]);
  });
  it('nothing from another day, or after «Not today»', () => {
    expect(lineOf(snap, '2026-12-06', '2026-12-07')).toEqual([]);
    expect(lineOf(snap, '2026-12-05', '2026-12-06', '2026-12-05')).toEqual([]);
    expect(lineOf(null, '2026-12-05', '2026-12-06')).toEqual([]);
  });
});

describe('working it out', () => {
  it('without a trigger on any dream nothing is loaded and an empty answer is kept', async () => {
    await db.settings.put({ key: DREAMS_KEY, value: { dreams: [dreamB] } });
    let called = 0;
    const snap = await refreshSnap(db, async () => (called++, { lagen }), Date.parse('2026-12-05T10:00:00Z'));
    expect(called).toBe(0);
    expect(snap.items).toEqual([]);
    expect(snapOf((await db.meta.get(SNAP_KEY)).value)).toEqual(snap);
  });
  it('with a trigger the days are loaded once and the fitting dreams are kept', async () => {
    await db.settings.put({ key: DREAMS_KEY, value: { dreams: [dreamA, dreamB, { ...dreamA, id: 'c', tripId: 't1' }] } });
    expect(withTrigger((await db.settings.get(DREAMS_KEY)).value).map((d) => d.id)).toEqual(['a']);
    let called = 0;
    const snap = await refreshSnap(db, async () => (called++, { lagen }), 5);
    expect(called).toBe(1);
    expect(snap.items.map((x) => x.id)).toEqual(['a']);
  });
});
