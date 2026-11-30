// Bereich: Neuland, Träume und Abenteuer
// «Abenteuer festhalten»: the kept adventures. Fictional data only; days by calendar arithmetic.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { ABENTEUER_KEY, storeOf, listOf, newItem, lastRides, daysBefore, addItem, updateItem, removeItem } from '../src/lib/abenteuer/festhalten.js';

let db;
beforeEach(() => {
  db = createDb(`ab-fest-${Math.random().toString(36).slice(2)}`);
});
const ride = (id, date, km) => ({ id, date, km, name: `test_data_gtp_ ${id}` });

describe('items', () => {
  it('a new item needs a name and a day', () => {
    expect(newItem({ name: '  ', day: '2026-12-05' })).toBeNull();
    expect(newItem({ name: 'x', day: '' })).toBeNull();
    const it1 = newItem({ name: ' test_data_gtp_ Nebelmeer ', day: '2026-12-05', km: '62.5', again: 'yes', note: ' kalt ' }, { id: 'a1', now: 'T' });
    expect(it1).toEqual({ id: 'a1', name: 'test_data_gtp_ Nebelmeer', day: '2026-12-05', km: 62.5, rideId: null, photo: null, note: 'kalt', again: 'yes', at: 'T' });
  });
  it('an unknown answer to «again» is kept as none', () => {
    expect(newItem({ name: 'x', day: '2026-12-05', again: 'maybe' }).again).toBeNull();
  });
  it('the list is newest first and survives rubbish values', () => {
    const v = { items: [{ id: 'a', name: 'a', day: '2026-11-01' }, { id: 'b', name: 'b', day: '2026-12-01' }, null, {}] };
    expect(listOf(v).map((x) => x.id)).toEqual(['b', 'a']);
    expect(storeOf(undefined)).toEqual({ items: [] });
    expect(storeOf('x')).toEqual({ items: [] });
  });
});

describe('last rides to keep', () => {
  const rides = [ride('r1', '2026-12-04', 80), ride('r2', '2026-12-02', 20), ride('r3', '2026-12-03', 8), ride('r4', '2026-11-01', 90), ride('r5', '2026-12-05', 40), ride('r6', '2026-12-06', 50)];
  it('the longer rides of the last two weeks, newest first, no future, no short ones', () => {
    expect(lastRides(rides, null, '2026-12-05').map((r) => r.id)).toEqual(['r5', 'r1', 'r2']);
  });
  it('a ride that is kept already is not offered again', () => {
    const v = { items: [{ id: 'a', name: 'a', day: '2026-12-04', rideId: 'r1' }] };
    expect(lastRides(rides, v, '2026-12-05').map((r) => r.id)).toEqual(['r5', 'r2']);
  });
  it('at most n', () => {
    expect(lastRides(rides, null, '2026-12-05', { n: 1 })).toHaveLength(1);
  });
  it('calendar-day arithmetic over a month end', () => {
    expect(daysBefore('2027-01-03', 5)).toBe('2026-12-29');
  });
});

describe('writes, with undo', () => {
  it('adds, changes and removes; undo brings each step back', async () => {
    const r = await addItem(db, { name: 'test_data_gtp_ A', day: '2026-12-05', rideId: 'r1' }, { id: 'a1' });
    expect(r.item.id).toBe('a1');
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)).toHaveLength(1);
    const u = await updateItem(db, 'a1', { name: 'test_data_gtp_ B', again: 'no' });
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)[0]).toMatchObject({ name: 'test_data_gtp_ B', again: 'no', rideId: 'r1' });
    await u.undo();
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)[0].name).toBe('test_data_gtp_ A');
    const d = await removeItem(db, 'a1');
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)).toHaveLength(0);
    await d.undo();
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)).toHaveLength(1);
    await r.undo();
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)).toHaveLength(0);
  });
  it('an empty name is not kept', async () => {
    expect(await addItem(db, { name: '', day: '2026-12-05' })).toBeNull();
    expect(await db.settings.get(ABENTEUER_KEY)).toBeUndefined();
  });
  it('renaming to an empty name keeps the old name', async () => {
    await addItem(db, { name: 'test_data_gtp_ A', day: '2026-12-05' }, { id: 'a1' });
    await updateItem(db, 'a1', { name: '  ' });
    expect(listOf((await db.settings.get(ABENTEUER_KEY)).value)[0].name).toBe('test_data_gtp_ A');
  });
});
