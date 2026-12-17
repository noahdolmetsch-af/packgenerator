// Bereich: Unterwegs und Karte
// «Fahrt pausieren und später fortsetzen» (Noah 17.12.2026): «Pause bis später» (parkRecording) legt die Fahrt beiseite,
// «Fortsetzen» (startRecording mit resume) beendet die Pause oder macht die Zeit seit dem letzten Punkt zur Pause, und
// closeOpenRecording() beendet eine Fahrt, die nicht läuft. Erfundene Daten.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { rec, startRecording, stopRecording, pauseRecording, parkRecording, closeOpenRecording, openRecording, addFix, takeTooShort } from '../src/lib/spur/recorder.svelte.js';
import { resumeOf } from '../src/lib/live/resume.js';
import { pauses, fixesOf } from '../src/lib/live/live-lib.js';

const T0 = Date.UTC(2027, 6, 10, 8, 0);
const MIN = 60_000;
let db;
let cleared;
const pos = (lat, lon, at) => ({ coords: { latitude: lat, longitude: lon, accuracy: 5, speed: null, altitude: null }, timestamp: at });

beforeEach(async () => {
  cleared = 0;
  vi.stubGlobal('navigator', { geolocation: { watchPosition: () => 7, clearWatch: () => cleared++ }, wakeLock: undefined });
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} });
  db = createDb(`park-${Math.random()}`);
  await db.open();
  if (rec.on) await stopRecording(db);
});

// a ride of three points, 10 minutes apart, a bit north each time
async function ride(startMs = T0) {
  expect(await startRecording(null, { db, now: startMs })).toBe('');
  await addFix(pos(47.0, 8.0, startMs), db);
  await addFix(pos(47.01, 8.0, startMs + 10 * MIN), db);
  await addFix(pos(47.02, 8.0, startMs + 20 * MIN), db);
}

describe('Pause bis später', () => {
  it('parks the ride: GPS let go, the recording stays open with its pause and parked', async () => {
    await ride();
    expect(await parkRecording({ db, now: T0 + 25 * MIN })).toBe(true);
    expect(rec.on).toBe(false);
    expect(cleared).toBeGreaterThan(0);
    const open = await openRecording(db);
    expect(open.open).toBe(true);
    expect(open.parked).toBe(T0 + 25 * MIN);
    expect(open.breaks).toEqual([[T0 + 25 * MIN, null]]);
    expect(open.pts).toHaveLength(3);
  });
  it('nothing picks a parked ride up by itself, a left one it does', async () => {
    await ride();
    await parkRecording({ db, now: T0 + 25 * MIN });
    const parked = await openRecording(db);
    expect(resumeOf(parked, null, T0 + 26 * MIN)).toBeNull();
    expect(resumeOf({ ...parked, parked: undefined }, null, T0 + 26 * MIN)).not.toBeNull();
  });
  it('a ride that is not recording cannot be parked', async () => {
    expect(await parkRecording({ db })).toBe(false);
  });
  it('«Go on» after hours: the pause ends now, the riding time stays, the way across is not counted', async () => {
    await ride();
    await parkRecording({ db, now: T0 + 25 * MIN });
    const open = await openRecording(db);
    const later = T0 + 5 * 60 * MIN; // five hours later
    expect(await startRecording(null, { db, cont: open, now: later, resume: true })).toBe('');
    expect(rec.on).toBe(true);
    expect(rec.paused).toBe(false);
    expect(rec.breaks).toEqual([[T0 + 25 * MIN, later]]);
    const kmBefore = rec.km;
    await addFix(pos(48.0, 9.0, later + 1000), db); // far away: no km across the gap
    expect(rec.km).toBe(kmBefore);
    const row = await db.tracks.get(rec.id);
    expect(row.parked).toBeUndefined();
    expect(row.breaks[0][1]).toBe(later);
    expect(pauses(fixesOf(row), { breaks: row.breaks }).movingS).toBeLessThan(26 * 60);
  });
});

describe('a ride the app lost', () => {
  it('«Go on» by hand puts the time since the last point in as a pause', async () => {
    await ride();
    await stopRecording(db).catch(() => {}); // not used: the row below is the «left open» one
    const left = { id: 'rec-left', kind: 'rec', tripId: null, day: '2027-07-10', startAt: T0, endAt: T0 + 20 * MIN, pts: [[47, 8, 0], [47.01, 8, 600], [47.02, 8, 1200]], km: 2.2, open: true };
    await db.tracks.put(left);
    const later = T0 + 8 * 60 * MIN;
    await startRecording(null, { db, cont: left, now: later, resume: true });
    expect(rec.breaks).toEqual([[T0 + 20 * MIN, later]]);
    await addFix(pos(48.0, 9.0, later + 1000), db);
    expect(rec.km).toBe(2.2);
  });
  it('a short gap (a reload) adds no pause, also with «Go on» by hand', async () => {
    const left = { id: 'rec-left2', kind: 'rec', tripId: null, day: '2027-07-10', startAt: T0, endAt: T0 + 20 * MIN, pts: [[47, 8, 0], [47.02, 8, 1200]], km: 2.2, open: true };
    await db.tracks.put(left);
    await startRecording(null, { db, cont: left, now: T0 + 21 * MIN, resume: true });
    expect(rec.breaks).toEqual([]);
  });
  it('without «resume» (the pick-up after a reload) nothing changes: no pause is added', async () => {
    const left = { id: 'rec-left3', kind: 'rec', tripId: null, day: '2027-07-10', startAt: T0, endAt: T0 + 20 * MIN, pts: [[47, 8, 0], [47.02, 8, 1200]], km: 2.2, open: true };
    await db.tracks.put(left);
    await startRecording(null, { db, cont: left, now: T0 + 3 * 60 * MIN });
    expect(rec.breaks).toEqual([]);
  });
});

describe('end a ride that is not running', () => {
  it('closes it without a GPS: the open pause goes, open is false, parked is gone', async () => {
    await ride();
    await parkRecording({ db, now: T0 + 25 * MIN });
    const open = await openRecording(db);
    const done = await closeOpenRecording(open.id, db);
    expect(done.open).toBe(false);
    expect(done.parked).toBeUndefined();
    expect(done.breaks).toEqual([]);
    expect(done.pts).toHaveLength(3);
    expect(await openRecording(db)).toBeNull();
    expect((await db.tracks.get(open.id)).open).toBe(false);
  });
  it('keeps the pauses that did end', async () => {
    await ride();
    await pauseRecording({ db, now: T0 + 21 * MIN });
    const row = (await openRecording(db)).id;
    await parkRecording({ db, now: T0 + 22 * MIN }); // already paused by hand: the same pause stays
    const done = await closeOpenRecording(row, db);
    expect(done.breaks).toEqual([]);
  });
  it('fewer than two points: it goes, takeTooShort() says so', async () => {
    await db.tracks.put({ id: 'rec-short', kind: 'rec', startAt: T0, endAt: T0, pts: [[47, 8, 0]], km: 0, open: true });
    expect(await closeOpenRecording('rec-short', db)).toBeNull();
    expect(await db.tracks.get('rec-short')).toBeUndefined();
    expect(takeTooShort()?.id).toBe('rec-short');
  });
  it('a running ride is left alone, an unknown one too', async () => {
    await ride();
    expect(await closeOpenRecording(rec.id, db)).toBeNull();
    expect(await closeOpenRecording('nope', db)).toBeNull();
    expect(rec.on).toBe(true);
  });
});
