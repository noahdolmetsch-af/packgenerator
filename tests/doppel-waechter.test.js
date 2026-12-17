// Bereich: Training, Woche und Challenge
// «Doppel-Wächter» (Noah «a» 16.12.2026): the same session comes from Fitbit, Strava, Garmin and as a tick; every list and sum must show it ONCE.
// Invented data in the shape of Noah's: a ride (Strava of the Garmin, the watch next to it, the tick of the watch), a Zwift ride that the Garmin recorded too,
// a gym session and a run (watch and tick with different ids), a tennis workout of the watch. One day, known minutes: the list has 5 rows, the sums 271 minutes.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { seedActs } from '../src/lib/flow.js';
import { applyTicks } from '../src/lib/stravaticks.js';
import { abgeschlossen } from '../src/lib/flow/abgeschlossen.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { watchUnits } from '../src/lib/flow/uhreinheiten.js';
import { doppelteZeilen } from '../src/lib/flow/doppelt-pruefen.js';
import { stravaDoppel, uhrHakenNebenStrava } from '../src/lib/flow/doppelt-aufraeumen.js';

const D = 15;
const day = '2026-12-15';
const at = (hh, mm) => new Date(2026, 11, D, hh, mm).toISOString(); // this device's clock, like the list
const t = (hh, mm) => `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
const sa = (id, hh, mm, over = {}) => ({ id, day, time: t(hh, mm), start: at(hh, mm), name: `Akt ${id}`, type: 'Ride', kind: 'bike', movingS: 3600, elapsedS: 3640, km: 30, trainer: false, ...over });
const fb = (id, actId, hh, mm, min, over = {}) => ({ id, actId, day, at: at(hh, mm), n: 1, min, via: 'fitbit', ...over });
const ex = (type, name, hh, mm, min, over = {}) => ({ type, name, start: t(hh, mm), end: t(hh, mm + min > 59 ? hh + 1 : hh, (mm + min) % 60), min, ...over });

const activities = [
  sa('a1', 8, 0, { name: 'Morgenrunde' }), // the ride of the Garmin (60 min)
  sa('z1', 17, 0, { type: 'VirtualRide', name: 'Zwift - Test', km: 34, movingS: 3600 }), // a Zwift ride (60 min) …
  sa('g1', 17, 2, { name: 'Evening Ride', km: 0, trainer: true, movingS: 3550, elapsedS: 3600 }), // … that the Garmin recorded too
];
const exercises = [
  ex('OUTDOOR_BIKE', 'Radfahren im Freien', 8, 2, 56, { km: 28 }), // next to the Garmin ride
  ex('OTHER', 'Sport', 12, 34, 55, { hr: 101 }), // gym
  ex('TREADMILL', 'Laufband, Joggen', 6, 30, 35, { hr: 130 }),
  ex('TENNIS', 'Tennis', 10, 0, 61, { hr: 120 }),
];
const acts = [...seedActs().filter((a) => a.id !== 'gym'), { id: 'gym', name: 'Gym', icon: 'gym', ring: 'move', goals: [], order: 40 }];
// ticks of the watch as the app made them: one with the id of its workout, one next to the Garmin ride (cannot be told from Strava by id), one for the Zwift ride's twin
const log = [
  fb('fl-fbl-2026-12-15-0802', 'bike', 8, 2, 56),
  fb('fl-andere-id-gym', 'gym', 12, 34, 55, { feel: 'ok' }),
  fb('fl-fbl-2026-12-15-0630', 'run', 6, 30, 35),
];

const READ = async (db) => ({
  activities: await db.activities.toArray(),
  acts: await db.flowActs.toArray(),
  log: await db.flowLog.toArray(),
  health: await db.healthDays.toArray(),
});
const places = (data) => {
  const rows = abgeschlossen({ ...data, set: {}, declined: [] });
  const watch = watchUnits({ rows: data.health, activities: data.activities, acts: data.acts, log: data.log });
  const units = einheiten({ log: data.log, activities: data.activities, acts: data.acts, watch });
  const minutes = {};
  for (const u of units.filter((x) => x.day === day && x.ring === 'move')) minutes[u.sport] = (minutes[u.sport] ?? 0) + (u.min ?? 0);
  return { rows, minutes };
};

describe('Doppel-Wächter: dieselbe Einheit steht in jeder Liste und Summe einmal', () => {
  it('Liste und Summen sind nach der Runde der App ohne Doppelte', async () => {
    const db = createDb(`waechter-${Math.random().toString(36).slice(2)}`);
    await db.flowActs.bulkPut(acts);
    await db.activities.bulkPut(activities);
    await db.flowLog.bulkPut(log);
    await db.healthDays.bulkPut([{ date: day, exercises }]);
    await applyTicks(db, { now: new Date(2026, 11, D, 22, 0) });
    const data = await READ(db);
    const { rows, minutes } = places(data);
    expect(doppelteZeilen(rows)).toEqual([]);
    expect(stravaDoppel({ activities: data.activities, log: data.log })).toEqual([]);
    expect(uhrHakenNebenStrava({ activities: data.activities, log: data.log })).toEqual([]);
    expect(rows.map((r) => r.time).sort()).toEqual(['06:30', '08:00', '10:00', '12:34', '17:00']);
    expect(minutes).toEqual({ bike: 60, spin: 60, gym: 55, run: 35, tennis: 61 });
  });
  it('der Wächter selbst sieht Doppelte: ohne die Regeln stünde dieselbe Einheit zweimal da', () => {
    const rows = abgeschlossen({ activities, acts, log, health: [{ date: day, exercises }], set: {}, declined: [] });
    const ride = rows.find((r) => r.id === 'a1');
    expect(doppelteZeilen([...rows, { ...ride, id: 'haken', fromTick: true }]).length).toBeGreaterThan(0); // the ride once as Strava, once as a tick
    expect(doppelteZeilen([{ ...ride, id: 'w1', fromWatch: true }, { ...ride, id: 'w2', fromWatch: true }]).length).toBe(1); // the same workout of the watch twice
    expect(stravaDoppel({ activities, log }).map((x) => x.drop)).toEqual(['g1']); // the Zwift ride and the Garmin's twin
    expect(uhrHakenNebenStrava({ activities, log: [...log, { id: 'fl-strava-a1', actId: 'bike', day, at: at(8, 0), n: 1, min: 60, via: 'strava', stravaId: 'a1' }] }).map((x) => x.id)).toEqual(['fl-fbl-2026-12-15-0802']);
  });
  it('zwei verschiedene Einheiten nebeneinander sind kein Doppel', () => {
    const rows = [
      { id: 'x', day, time: '11:52', kind: 'bike', movingS: 1800 },
      { id: 'y', day, time: '12:34', kind: 'other', movingS: 3300 },
      { id: 'z', day, time: '13:47', kind: 'bike', movingS: 3400 },
    ];
    expect(doppelteZeilen(rows)).toEqual([]);
  });
});
