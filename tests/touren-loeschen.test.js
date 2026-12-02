// Bereich: Touren
// «Touren und Fahrten löschen» (Noah 01.12.2026): was an Tour, Fahrt und Aktivität hängt, und dass alles mit Rückgängig und
// «Zurück» wiederkommt. Echte Dexie auf einer Fake-IndexedDB, erfundene Daten.
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { trashed, restoreEntry } from '../src/lib/trash/trash.js';
import { debriefEmpty, isOneThing, linksOfTrip, twinOfRide, deleteTrip, undoTrip, deleteRide, undoRide, deleteActivity, undoActivity } from '../src/lib/touren/loeschen.js';
import { PACE_KEY } from '../src/lib/pace.js';
import { RACES_KEY } from '../src/lib/race/race.js';
import { DREAMS_KEY } from '../src/lib/dreams.js';

let n = 0;
let db;
const ride = (id, extra = {}) => ({ id, name: `Ride ${id}`, date: '2026-10-01', km: 30, gainM: 400, movingH: 2, totalH: 2.5, tripId: null, pauses: [], ...extra });

beforeEach(async () => {
  db = createDb(`loeschen-${++n}`);
});

describe('what counts as one thing', () => {
  it('a debrief without own content is empty', () => {
    expect(debriefEmpty(null)).toBe(true);
    expect(debriefEmpty({ tripId: 't', items: {}, missing: [], note: '' })).toBe(true);
    expect(debriefEmpty({ tripId: 't', diary: { text: 'Schön.' } })).toBe(false);
    expect(debriefEmpty({ tripId: 't', items: { a: 'used' } })).toBe(false);
  });
  it('a tour made from a ride, without packing list and own debrief, is the ride', () => {
    const trip = { id: 't1', fromRide: 'r1', entries: [] };
    expect(isOneThing(trip, null, [ride('r1')])).toBe(true);
    expect(isOneThing({ ...trip, entries: [{ itemId: 'x' }] }, null, [ride('r1')])).toBe(false);
    expect(isOneThing(trip, null, [ride('r1'), ride('r2')])).toBe(false);
    expect(isOneThing({ id: 't2', entries: [] }, null, [])).toBe(false);
  });
});

describe('a tour that is one thing with its ride', () => {
  beforeEach(async () => {
    await db.rides.put(ride('r1', { tripId: 't1' }));
    await db.trips.put({ id: 't1', title: 'testnavigation 1', fromRide: 'r1', entries: [], status: 'done' });
    await db.settings.put({ key: PACE_KEY, value: { kmh: 20, climbMh: 300, rides: [{ id: 'r1', name: 'Ride r1', date: '2026-10-01', km: 30, gainM: 400, movingH: 2, totalH: 2.5, use: true }] } });
  });

  it('is found from the ride, and deleting the ride takes the tour along', async () => {
    const r = await db.rides.get('r1');
    expect((await twinOfRide(db, r))?.trip.id).toBe('t1');
    const saved = await deleteRide(db, 'r1');
    expect(saved.kind).toBe('trip');
    expect(await db.trips.get('t1')).toBeUndefined();
    expect(await db.rides.get('r1')).toBeUndefined();
    expect((await db.settings.get(PACE_KEY)).value.rides).toEqual([]);
  });

  it('deleting the tour takes the ride along, and Undo brings both and the pace back', async () => {
    const saved = await deleteTrip(db, 't1', { rides: 'keep' });
    expect(await db.rides.get('r1')).toBeUndefined();
    await undoTrip(db, saved);
    expect((await db.trips.get('t1')).title).toBe('testnavigation 1');
    expect((await db.rides.get('r1')).id).toBe('r1');
    expect((await db.settings.get(PACE_KEY)).value.rides).toHaveLength(1);
  });

  it('«Zurück» in «Zuletzt gelöscht» brings tour, ride and the share in «Your pace» back', async () => {
    const { id } = await trashed('testnavigation 1', () => deleteRide(db, 'r1'), { db });
    expect(id).toBeTruthy();
    const e = await db.trash.get(id);
    expect(e.counts).toMatchObject({ trips: 1, rides: 1, '@pace': 1 });
    await restoreEntry(db, id);
    expect(await db.trips.get('t1')).toBeTruthy();
    expect(await db.rides.get('r1')).toBeTruthy();
    expect((await db.settings.get(PACE_KEY)).value.rides.map((x) => x.id)).toEqual(['r1']);
  });
});

describe('a planned tour with a packing list and rides on it', () => {
  beforeEach(async () => {
    await db.trips.put({ id: 't2', title: 'Jura', startDate: '2026-10-10', days: 1, entries: [{ itemId: 'i1' }, { itemId: 'i2' }], fromRide: null });
    await db.debriefs.put({ tripId: 't2', diary: { text: 'Nebel am Morgen.' } });
    await db.rides.bulkPut([ride('r2', { tripId: 't2' }), ride('r3', { tripId: 't2' })]);
    await db.learnings.put({ id: 'l1', tripId: 't2', rule: 'Mehr Wasser', topic: 'water' });
  });

  it('counts what hangs on it', async () => {
    const l = await linksOfTrip(db, 't2', '2026-12-01');
    expect(l.oneThing).toBe(false);
    expect(l.rides).toHaveLength(2);
    expect(l.entries).toBe(2);
    expect(l.hasDebrief).toBe(true);
    expect(l.learnings).toBe(1);
  });

  it('keeps the rides as single rides (default); the debrief goes, the learnings stay', async () => {
    const saved = await deleteTrip(db, 't2');
    expect(await db.trips.get('t2')).toBeUndefined();
    expect(await db.debriefs.get('t2')).toBeUndefined();
    expect((await db.rides.get('r2')).tripId).toBeNull();
    expect((await db.rides.get('r3')).tripId).toBeNull();
    expect(await db.learnings.get('l1')).toBeTruthy();
    await undoTrip(db, saved);
    expect((await db.rides.get('r2')).tripId).toBe('t2');
    expect((await db.debriefs.get('t2')).diary.text).toBe('Nebel am Morgen.');
  });

  it('deletes the rides too when asked', async () => {
    const saved = await deleteTrip(db, 't2', { rides: 'delete' });
    expect(await db.rides.get('r2')).toBeUndefined();
    expect(await db.rides.get('r3')).toBeUndefined();
    await undoTrip(db, saved);
    expect(await db.rides.count()).toBe(2);
  });

  it('a ride on its own leaves the tour standing', async () => {
    await deleteRide(db, 'r2');
    expect(await db.trips.get('t2')).toBeTruthy();
    expect(await db.rides.get('r3')).toBeTruthy();
  });
});

describe('a tour that is a race or made by a dream', () => {
  beforeEach(async () => {
    await db.trips.put({ id: 't3', title: 'Muster-Rennen 1000', entries: [] });
    await db.settings.put({ key: RACES_KEY, value: { races: { t3: { name: 'Muster', km: 1000 }, t9: { name: 'Anderes' } } } });
    await db.settings.put({ key: DREAMS_KEY, value: { dreams: [{ id: 'd1', name: 'Grimsel', tripId: 't3' }, { id: 'd2', name: 'Napf' }], kinds: [] } });
  });

  it('the race entry goes, the dream is free again, Undo puts both back', async () => {
    const saved = await deleteTrip(db, 't3');
    const races = (await db.settings.get(RACES_KEY)).value.races;
    expect(races.t3).toBeUndefined();
    expect(races.t9).toBeTruthy();
    const d = (await db.settings.get(DREAMS_KEY)).value.dreams;
    expect(d.find((x) => x.id === 'd1').tripId).toBeUndefined();
    await undoTrip(db, saved);
    expect((await db.settings.get(RACES_KEY)).value.races.t3.km).toBe(1000);
    expect((await db.settings.get(DREAMS_KEY)).value.dreams.find((x) => x.id === 'd1').tripId).toBe('t3');
  });

  it('«Zurück» in «Zuletzt gelöscht» brings the race entry and the dream link back', async () => {
    const { id } = await trashed('Muster-Rennen 1000', () => deleteTrip(db, 't3'), { db });
    const e = await db.trash.get(id);
    expect(e.counts).toMatchObject({ trips: 1, '@race': 1, '@dream': 1 });
    await restoreEntry(db, id);
    expect(await db.trips.get('t3')).toBeTruthy();
    expect((await db.settings.get(RACES_KEY)).value.races.t3.km).toBe(1000);
    expect((await db.settings.get(DREAMS_KEY)).value.dreams.find((x) => x.id === 'd1').tripId).toBe('t3');
  });
});

describe('a Strava activity', () => {
  beforeEach(async () => {
    await db.activities.put({ id: '555', name: 'Feierabendrunde', km: 42, movingS: 7800, day: '2026-11-20' });
  });

  it('goes, is not fetched again, and Undo lifts the block', async () => {
    const saved = await deleteActivity(db, '555');
    expect(await db.activities.get('555')).toBeUndefined();
    expect((await db.settings.get('stravaGone')).value).toContain('555');
    await undoActivity(db, saved);
    expect((await db.activities.get('555')).km).toBe(42);
    expect((await db.settings.get('stravaGone')).value).not.toContain('555');
  });

  it('«Zurück» in «Zuletzt gelöscht» lifts the block too', async () => {
    const { id } = await trashed('Feierabendrunde', () => deleteActivity(db, '555'), { db });
    await restoreEntry(db, id);
    expect(await db.activities.get('555')).toBeTruthy();
    expect((await db.settings.get('stravaGone')).value).not.toContain('555');
  });
});

describe('undoRide for a single ride', () => {
  it('puts the ride and its share in «Your pace» back', async () => {
    await db.rides.put(ride('r9'));
    await db.settings.put({ key: PACE_KEY, value: { kmh: 22, climbMh: 280, rides: [{ id: 'r9', name: 'Ride r9', date: '2026-10-01', km: 30, gainM: 400, movingH: 2, totalH: 2.5, use: true }] } });
    const saved = await deleteRide(db, 'r9');
    expect(saved.kind).toBe('ride');
    expect((await db.settings.get(PACE_KEY)).value.rides).toEqual([]);
    await undoRide(db, saved);
    expect((await db.settings.get(PACE_KEY)).value.rides).toHaveLength(1);
    expect(await db.rides.get('r9')).toBeTruthy();
  });
});
