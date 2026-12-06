// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { findReste, tripReason, resteState, deleteTemplate, undoTemplate } from '../src/lib/testdata/reste.js';
import { deleteTrip, undoTrip, deleteRide, undoRide } from '../src/lib/touren/loeschen.js';
import { TEMPLATES_KEY } from '../src/lib/templates.js';

// «Test- und Beispiel-Reste» (Noah 06.12.2026 «Ja»): fictional data only. Only the name decides; nothing goes by itself.
const trips = [
  { id: 'a1', title: 'test3', startDate: '2026-09-08', days: 1, entries: [], archivedAt: '2026-10-01' },
  { id: 'a2', title: 'Test Jura 2', startDate: '2026-09-09', days: 1, entries: [{ itemId: 'i1', packed: true }] },
  { id: 'a3', title: 'Rain3hnoaddonsTest', startDate: '2026-09-10', days: 1, entries: [] },
  { id: 'a4', title: 'Contest weekend', startDate: '2026-09-11', days: 1, entries: [] },
  { id: 'a5', title: 'Jura loop', startDate: '2026-09-12', days: 2, entries: [] },
  { id: 'ex-trip', title: 'Jura-Runde (Beispiel)', startDate: '2026-11-03', days: 2, entries: [] },
  { id: 'a6', title: 'Switch only', startDate: '2026-09-13', days: 1, entries: [], testTrip: true },
];
const rides = [
  { id: 'r1', name: 'testnavigation 2611231655', date: '2026-11-23', km: 0 },
  { id: 'r2', name: 'Evening ride', date: '2026-11-24', km: 31 },
  { id: 'r3', name: 'Contest ride at the lake', date: '2026-11-20', km: 12 },
];
const templates = [
  { id: 'p1', name: 'TestVorl47.3bikepackingULsleepingOutsideCook' },
  { id: 'p2', name: 'Weekend ride' },
  { id: 'p3', name: 'latest setup' },
];

describe('what counts as a leftover', () => {
  const f = findReste({ trips, rides, templates });
  it('finds tours by name, by example id and by the Test switch, also archived ones', () => {
    expect(f.trips.map((x) => x.id).sort()).toEqual(['a1', 'a2', 'a3', 'a6', 'ex-trip']);
    expect(f.trips.find((x) => x.id === 'a1').archived).toBe(true);
  });
  it('does not take Contest, a normal tour or a normal ride', () => {
    expect(f.trips.map((x) => x.id)).not.toContain('a4');
    expect(f.trips.map((x) => x.id)).not.toContain('a5');
    expect(f.rides.map((x) => x.id)).toEqual(['r1']);
  });
  it('lists tests before the examples', () => {
    expect(f.trips.map((x) => x.why)).toEqual(['test', 'test', 'test', 'test', 'example']);
  });
  it('finds the test template and not «latest»', () => {
    expect(f.templates.map((x) => x.id)).toEqual(['p1']);
  });
  it('counts everything once', () => {
    expect(f.n).toBe(5 + 1 + 1);
  });
  it('tripReason knows the example by its id and by the word in brackets', () => {
    expect(tripReason({ id: 'ex-past', title: 'Seerunde' })).toBe('example');
    expect(tripReason({ id: 'x', title: 'Seerunde (Beispiel)' })).toBe('example');
    expect(tripReason({ id: 'x', title: 'Seerunde' })).toBe('');
    expect(tripReason(null)).toBe('');
  });
  it('is empty for an empty database', () => {
    expect(findReste()).toEqual({ trips: [], rides: [], templates: [], n: 0 });
  });
});

describe('the database', () => {
  const fresh = async () => {
    const db = createDb(`reste-${Math.random().toString(36).slice(2)}`);
    await db.trips.bulkPut(trips);
    await db.rides.bulkPut(rides);
    await db.settings.put({ key: TEMPLATES_KEY, value: templates });
    return db;
  };
  it('resteState reads the same list', async () => {
    const db = await fresh();
    expect((await resteState(db)).n).toBe(7);
  });
  it('deleting one tour leaves the others and Undo brings it back', async () => {
    const db = await fresh();
    const saved = await deleteTrip(db, 'a1');
    expect((await resteState(db)).trips.map((x) => x.id)).not.toContain('a1');
    expect(await db.trips.get('a2')).toBeTruthy();
    await undoTrip(db, saved);
    expect((await db.trips.get('a1')).title).toBe('test3');
  });
  it('deleting a ride and Undo', async () => {
    const db = await fresh();
    const saved = await deleteRide(db, 'r1');
    expect(await db.rides.get('r1')).toBeUndefined();
    expect(await db.rides.get('r2')).toBeTruthy();
    await undoRide(db, saved);
    expect((await db.rides.get('r1')).name).toMatch(/^testnavigation/);
  });
  it('deleting a template keeps the other templates and Undo puts it back at its place', async () => {
    const db = await fresh();
    const saved = await deleteTemplate(db, 'p1');
    expect((await db.settings.get(TEMPLATES_KEY)).value.map((x) => x.id)).toEqual(['p2', 'p3']);
    await undoTemplate(db, saved);
    expect((await db.settings.get(TEMPLATES_KEY)).value.map((x) => x.id)).toEqual(['p1', 'p2', 'p3']);
  });
  it('a template that is not there deletes nothing', async () => {
    const db = await fresh();
    expect(await deleteTemplate(db, 'nope')).toBeNull();
    expect((await db.settings.get(TEMPLATES_KEY)).value).toHaveLength(3);
  });
});
