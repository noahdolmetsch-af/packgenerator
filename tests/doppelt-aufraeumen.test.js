// Bereich: Training, Woche und Challenge
// «Nichts doppelt» (Noah «1a 2a» 16.12.2026): the same ride twice in Strava, and a tick of the watch next to the Strava activity of its session. Only invented data.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { seedActs } from '../src/lib/flow.js';
import { stravaDoppel, uhrHakenNebenStrava, raeume, DONE_KEY } from '../src/lib/flow/doppelt-aufraeumen.js';
import { STRAVA_GONE_KEY } from '../src/lib/touren/tour.js';
import { restoreEntry } from '../src/lib/trash/trash.js';

const at = (d, hh, mm) => new Date(2026, 11, d, hh, mm).toISOString(); // this device's clock, like the list
const hhmm = (hh, mm) => `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
const sa = (id, d, hh, mm, over = {}) => ({ id, day: `2026-12-${String(d).padStart(2, '0')}`, time: hhmm(hh, mm), start: at(d, hh, mm), name: `Akt ${id}`, type: 'Ride', movingS: 3600, elapsedS: 3700, km: 30, trainer: false, ...over });
const tick = (id, actId, d, over = {}) => ({ id, actId, day: `2026-12-${String(d).padStart(2, '0')}`, at: at(d, 12, 0), n: 1, ...over });

describe('stravaDoppel: the same ride twice in Strava', () => {
  it('a Zwift ride and the recording of the bike computer beside it are one; the one with the kilometres stays', () => {
    const zwift = sa('z', 3, 17, 12, { type: 'VirtualRide', name: 'Zwift - Test', km: 34 });
    const garmin = sa('g', 3, 17, 15, { name: 'Evening Ride', km: 0, movingS: 3550 });
    expect(stravaDoppel({ activities: [garmin, zwift] })).toEqual([{ keep: 'z', drop: 'g' }]);
  });
  it('the Zwift ride stays even when the recording of the bike computer has more kilometres', () => {
    const zwift = sa('z', 3, 18, 0, { type: 'VirtualRide', name: 'Zwift - Drift', km: 25.7 });
    const garmin = sa('g', 3, 18, 0, { name: 'Evening Ride', km: 30.8 });
    expect(stravaDoppel({ activities: [garmin, zwift] })).toEqual([{ keep: 'z', drop: 'g' }]);
  });
  it('a run uploaded twice: the one with a tick stays, else the earlier one', () => {
    const a = sa('a', 4, 14, 14, { type: 'Run', km: 8.5, movingS: 3389 });
    const b = sa('b', 4, 14, 14, { type: 'Run', km: 8.5, movingS: 3352 });
    expect(stravaDoppel({ activities: [a, b] })).toEqual([{ keep: 'a', drop: 'b' }]);
    expect(stravaDoppel({ activities: [a, b], log: [{ id: 'fl-strava-b', stravaId: 'b', via: 'strava' }] })).toEqual([{ keep: 'b', drop: 'a' }]);
  });
  it('different lengths, different sports or far apart are two sessions', () => {
    const base = sa('1', 5, 10, 0, { movingS: 3600, elapsedS: 3600 });
    expect(stravaDoppel({ activities: [base, sa('2', 5, 10, 5, { movingS: 1000, elapsedS: 1000 })] })).toEqual([]); // 56 against 17 minutes
    expect(stravaDoppel({ activities: [base, sa('3', 5, 10, 5, { type: 'Run' })] })).toEqual([]); // ride and run
    expect(stravaDoppel({ activities: [base, sa('4', 5, 10, 40)] })).toEqual([]); // 40 minutes apart
    expect(stravaDoppel({ activities: [base, sa('5', 5, 10, 3, { type: 'Workout' })] })).toEqual([]); // «other» is no sport family
  });
  it('what was tidied (or taken back) is left alone', () => {
    const zwift = sa('z', 3, 17, 12, { type: 'VirtualRide', km: 34 });
    const garmin = sa('g', 3, 17, 15, { km: 0 });
    expect(stravaDoppel({ activities: [garmin, zwift], skip: new Set(['g']) })).toEqual([]);
  });
});

describe('uhrHakenNebenStrava: a tick of the watch next to its Strava activity', () => {
  const ride = sa('s1', 15, 10, 47, { name: 'Morgenrunde', movingS: 7500, elapsedS: 7620, type: 'EMountainBikeRide' });
  const stravaTick = { id: 'fl-strava-s1', actId: 'bike', day: '2026-12-15', at: ride.start, n: 1, min: 125, via: 'strava', stravaId: 's1' };
  const spin = tick('fl-fbl-2026-12-15-1152', 'spin', 15, { at: at(15, 11, 52), min: 30, via: 'fitbit' });
  it('goes when the Strava activity has its own tick and the times touch', () => {
    expect(uhrHakenNebenStrava({ log: [stravaTick, spin], activities: [ride] })).toEqual([{ id: spin.id, stravaId: 's1' }]);
  });
  it('stays without a tick of the Strava activity, as a hand tick, on another day or when «apart»', () => {
    expect(uhrHakenNebenStrava({ log: [spin], activities: [ride] })).toEqual([]);
    expect(uhrHakenNebenStrava({ log: [stravaTick, { ...spin, via: undefined }], activities: [ride] })).toEqual([]);
    expect(uhrHakenNebenStrava({ log: [stravaTick, { ...spin, day: '2026-12-16' }], activities: [ride] })).toEqual([]);
    expect(uhrHakenNebenStrava({ log: [stravaTick, { ...spin, apart: true }], activities: [ride] })).toEqual([]);
  });
});

describe('raeume: in the database, kept in «Zuletzt gelöscht»', () => {
  const setup = async () => {
    const db = createDb(`dopp-${Math.random().toString(36).slice(2)}`);
    await db.flowActs.bulkPut(seedActs());
    return db;
  };
  it('merges the doubled ride, moves the tick, removes the tick of the watch and does it once; «Zurück» stays back', async () => {
    const db = await setup();
    const zwift = sa('z', 3, 17, 12, { type: 'VirtualRide', name: 'Zwift - Test', km: 34 });
    const garmin = sa('g', 3, 17, 15, { name: 'Evening Ride', km: 0, movingS: 3550 });
    const ride = sa('s1', 15, 10, 47, { name: 'Morgenrunde', movingS: 7500, elapsedS: 7620, type: 'EMountainBikeRide' });
    await db.activities.bulkPut([zwift, garmin, ride]);
    const stravaTick = (a, actId) => ({ id: `fl-strava-${a.id}`, actId, day: a.day, at: a.start, n: 1, min: Math.round(a.movingS / 60), via: 'strava', stravaId: a.id });
    const spin = tick('fl-fbl-2026-12-15-1152', 'spin', 15, { at: at(15, 11, 52), min: 30, via: 'fitbit', feel: 'ok' });
    await db.flowLog.bulkPut([stravaTick(garmin, 'spin'), stravaTick(ride, 'bike'), spin]);

    expect(await raeume(db)).toEqual({ doubles: 1, ticks: 1 });
    expect((await db.activities.toArray()).map((a) => a.id).sort()).toEqual(['s1', 'z']);
    const log = await db.flowLog.toArray();
    expect(log.map((e) => e.id).sort()).toEqual(['fl-strava-s1', 'fl-strava-z']); // the tick moved to the ride that stays
    expect(log.find((e) => e.id === 'fl-strava-z')).toMatchObject({ stravaId: 'z', actId: 'spin', min: 60 });
    expect(log.find((e) => e.id === 'fl-strava-s1').feel).toBe('ok'); // the feeling went to the Strava tick
    expect((await db.settings.get(STRAVA_GONE_KEY)).value).toContain('g'); // not fetched again
    expect(await db.trash.count()).toBe(2);
    expect(await raeume(db)).toEqual({ doubles: 0, ticks: 0 });

    // taking the ride back puts it back for good: it is not merged again
    const entry = (await db.trash.toArray()).find((t) => /Evening Ride/.test(t.name));
    await restoreEntry(db, entry.id);
    expect((await db.activities.toArray()).map((a) => a.id).sort()).toEqual(['g', 's1', 'z']);
    expect(await raeume(db)).toEqual({ doubles: 0, ticks: 0 });
    expect((await db.settings.get(DONE_KEY)).value.ids).toContain('g');
  });
});
