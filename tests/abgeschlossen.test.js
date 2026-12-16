// Bereich: Heute
// «Letzte Aktivität» (Noah 06.12.2026): the one list of everything that was done (Strava, the watch, ticked sports) and the rules of the card on Heute.
// Only invented data.
import { describe, it, expect } from 'vitest';
import { abgeschlossen, hrefOfRow, tickKind } from '../src/lib/flow/abgeschlossen.js';
import { letzte, before, tilesOf } from '../src/lib/home/letzte.js';
import { idOf } from '../src/lib/flow/fitbittraining.js';

const acts = [
  { id: 'tennis', name: 'Tennis', ring: 'move', goals: [] },
  { id: 'gym', name: 'Gym', ring: 'move', goals: [] },
  { id: 'bike', name: 'Cycling outdoors', ring: 'move', goals: [] },
  { id: 'meditation', name: 'Meditation', ring: 'mind', goals: [] },
  { id: 'sauna', name: 'Sauna', ring: 'rest', goals: [] },
  { id: 'pushups', name: 'Push-ups', ring: 'move', perTap: 10, goals: [] },
];
const ride = (id, day, time, extra = {}) => ({ id, day, time, start: `${day}T${time}:00Z`, type: 'Ride', kind: 'bike', name: 'Abendrunde', movingS: 6000, km: 40, hm: 500, hrAvg: 140, ...extra });
const tick = (id, actId, day, at, extra = {}) => ({ id, actId, day, at, n: 1, ...extra });

describe('abgeschlossen: one list of everything done', () => {
  it('Strava, the watch and a ticked sport stand together, newest first', () => {
    const rows = abgeschlossen({
      activities: [ride('s1', '2026-12-05', '17:05')],
      acts,
      log: [tick('t1', 'gym', '2026-12-06', '2026-12-06T07:30:00.000Z', { min: 45 })],
      health: [{ date: '2026-12-04', exercises: [{ type: 'TENNIS', name: 'Tennis', start: '18:30', end: '19:40', min: 70, hr: 128 }] }],
    });
    expect(rows.map((r) => r.id)).toEqual(['t1', 's1', 'watch|2026-12-04|18:30|TENNIS']);
    expect(rows[0]).toMatchObject({ fromTick: true, actId: 'gym', kind: 'other', movingS: 2700 });
    expect(rows[2]).toMatchObject({ fromWatch: true, kind: 'other' });
  });
  it('a tick that belongs to a Strava activity is that activity, not one more', () => {
    const rows = abgeschlossen({ activities: [ride('s1', '2026-12-05', '17:05')], acts, log: [tick('t1', 'bike', '2026-12-05', '2026-12-05T17:10:00.000Z', { via: 'strava', stravaId: 's1' })] });
    expect(rows.map((r) => r.id)).toEqual(['s1']);
  });
  it('a hand tick of the sport of that day waits for the activity, so it is one session', () => {
    const rows = abgeschlossen({ activities: [ride('s1', '2026-12-05', '17:05', { type: 'Ride' })], acts, log: [tick('t1', 'bike', '2026-12-05', '2026-12-05T18:00:00.000Z')] });
    expect(rows.map((r) => r.id)).toEqual(['s1']);
  });
  it('a workout of the watch that is ticked already is the workout (the tick is not one more), and a hand tick of its sport that day too', () => {
    const tennis = { type: 'TENNIS', name: 'Tennis', start: '18:30', end: '19:40', min: 70, hr: 128 };
    const health = [{ date: '2026-12-04', exercises: [tennis] }];
    const byId = abgeschlossen({ acts, health, log: [tick(idOf('2026-12-04', tennis), 'tennis', '2026-12-04', '2026-12-04T17:30:00.000Z', { via: 'fitbit', min: 70 })] });
    expect(byId.map((r) => r.id)).toEqual(['watch|2026-12-04|18:30|TENNIS']);
    const byHand = abgeschlossen({ acts, health, log: [tick('t9', 'tennis', '2026-12-04', '2026-12-04T20:00:00.000Z')] });
    expect(byHand.map((r) => r.id)).toEqual(['watch|2026-12-04|18:30|TENNIS']);
  });
  it('a tick the watch made itself is no extra row when its session is on Strava or in the list of the watch (Noah 16.12.2026: Velo draussen und Gym standen doppelt)', () => {
    const day = '2026-12-15';
    const at = (hh, mm) => new Date(2026, 11, 15, hh, mm).toISOString(); // this device's clock, like the list
    const moving = { id: 's1', day, time: '10:47', start: at(10, 47), type: 'EMountainBikeRide', kind: 'bike', name: 'Morgenrunde', movingS: 7500, elapsedS: 7620, km: 33, hm: 440 };
    const gym = { type: 'OTHER', name: 'Sport', start: '12:34', end: '13:29', min: 55, hr: 101 };
    const bike = { type: 'OUTDOOR_BIKE', name: 'Radfahren im Freien', start: '13:47', end: '14:44', min: 57, hr: 83, km: 20 };
    const spin = { type: 'SPINNING', name: 'Spinning', start: '11:52', end: '12:22', min: 30 };
    const fb = (id, actId, ex) => tick(id, actId, day, at(Number(ex.start.slice(0, 2)), Number(ex.start.slice(3))), { via: 'fitbit', min: ex.min });
    // the Spinning piece lies inside the Strava ride, so it has no row of its own: its tick must not stand next to the ride either
    const covered = abgeschlossen({ activities: [moving], acts: [...acts, { id: 'spin', name: 'Indoor cycling', ring: 'move', goals: [] }], log: [fb(idOf(day, spin), 'spin', spin)], health: [{ date: day, exercises: [spin] }] });
    expect(covered.map((r) => r.id)).toEqual(['s1']);
    // the same workout once from the watch and once as a tick with another id: one row (the watch)
    const twice = abgeschlossen({ acts, health: [{ date: day, exercises: [gym, bike] }], log: [fb('fl-andere-id-1', 'gym', gym), fb('fl-andere-id-2', 'bike', bike)] });
    expect(twice.map((r) => r.fromWatch)).toEqual([true, true]);
    // a tick someone made by hand stays, also next to a Strava ride; and a neighbour 12 minutes later is no cover
    const hand = abgeschlossen({ activities: [moving], acts, log: [tick('h1', 'gym', day, at(11, 30), { min: 20 })] });
    expect(hand.map((r) => r.id).sort()).toEqual(['h1', 's1']);
    const neighbour = abgeschlossen({ acts: [...acts, { id: 'spin', name: 'Indoor cycling', ring: 'move', goals: [] }], health: [{ date: day, exercises: [spin, gym] }], log: [fb('fl-andere-id-3', 'spin', spin)] });
    expect(neighbour.map((r) => r.fromWatch)).toEqual([true, true]);
  });
  it('only sports count: no meditation, sauna, counted amounts, ride to work or plan import', () => {
    const rows = abgeschlossen({
      acts,
      log: [
        tick('m', 'meditation', '2026-12-06', '2026-12-06T06:00:00.000Z'),
        tick('s', 'sauna', '2026-12-06', '2026-12-06T07:00:00.000Z'),
        tick('p', 'pushups', '2026-12-06', '2026-12-06T08:00:00.000Z'),
        tick('w', 'bike', '2026-12-06', '2026-12-06T08:30:00.000Z', { via: 'commute' }),
        tick('tp', 'gym', '2026-12-06', '2026-12-06T09:00:00.000Z', { src: 'tp' }),
        tick('g', 'gym', '2026-12-06', '2026-12-06T10:00:00.000Z'),
      ],
    });
    expect(rows.map((r) => r.id)).toEqual(['g']);
  });
  it('a workout left out with «Nicht zählen» stays out; a plain walk too', () => {
    const tennis = { type: 'TENNIS', name: 'Tennis', start: '18:30', end: '19:40', min: 70 };
    const health = [{ date: '2026-12-04', exercises: [tennis, { type: 'WALKING', name: 'Gehen', start: '08:00', end: '08:40', min: 40 }] }];
    expect(abgeschlossen({ acts, health, declined: [idOf('2026-12-04', tennis)] })).toEqual([]);
  });
  it('the address leads to the right page', () => {
    expect(hrefOfRow({ id: '2001' })).toBe('#/flow/training/a/2001');
    expect(hrefOfRow({ id: 'watch|2026-12-04|18:30|TENNIS', fromWatch: true })).toBe('#/flow/training/w/2026-12-04%7C18%3A30%7CTENNIS');
    expect(hrefOfRow({ id: 'fl-1', fromTick: true })).toBe('#/flow/geschafft?e=fl-1');
    expect(tickKind('bike')).toBe('bike');
    expect(tickKind('run')).toBe('run');
    expect(tickKind('gym')).toBe('other');
  });
});

const w0 = () => ({ id: 'watch|z', day: '2026-12-05', time: '09:00', name: 'Sport', exType: 'OTHER', movingS: 1800, fromWatch: true });

describe('letzte: the card for today and yesterday, a line for a week, then nothing', () => {
  const rows = [ride('s2', '2026-12-06', '08:00'), ride('s1', '2026-12-01', '17:05')];
  it('the newest row of today or before', () => {
    expect(letzte(rows, '2026-12-06')).toMatchObject({ mode: 'card', age: 0, row: { id: 's2' } });
    expect(letzte(rows, '2026-12-07')).toMatchObject({ mode: 'card', age: 1 });
    expect(letzte(rows, '2026-12-09')).toMatchObject({ mode: 'line', age: 3 });
    expect(letzte(rows, '2026-12-14')).toBeNull();
    expect(letzte([], '2026-12-06')).toBeNull();
  });
  it('a row of a later day than today is not the last one', () => {
    expect(letzte([ride('f', '2026-12-09', '08:00'), ...rows], '2026-12-06').row.id).toBe('s2');
  });
  it('the time before of the same sport: a watch workout compares with the workout of the watch of the same type and name', () => {
    const w = (id, day, time, name = 'Sport', exType = 'WEIGHTS', movingS = 2700) => ({ id, day, time, name, exType, movingS, kind: 'other', fromWatch: true });
    const list = [w('watch|a', '2026-12-06', '07:00'), w('watch|b', '2026-12-03', '07:00'), w('watch|c', '2026-12-02', '07:00', 'Spinning', 'SPINNING'), w('watch|d', '2026-11-30', '07:00', 'sport')];
    expect(before(list, list[0]).id).toBe('watch|b');
    expect(before(list, list[1]).id).toBe('watch|d'); // the same name in another case counts
    expect(before(list, list[2])).toBeNull(); // no other Spinning
    expect(before([...rows, ...list], list[0]).id).toBe('watch|b'); // a Strava ride is never the time before of a watch workout
    expect(before(list, { ...list[0], exType: '' })).toBeNull();
  });
  it('the time before of the same Strava sport, never a watch workout or a tick', () => {
    expect(before([w0(), ...rows], rows[0]).id).toBe('s1'); // a watch workout is never the time before of a Strava activity
    expect(before(rows, rows[0]).id).toBe('s1');
    expect(before(rows, rows[1])).toBeNull();
    expect(before(rows, { id: 'x', fromTick: true, day: '2026-12-06' })).toBeNull();
  });
  it('the tiles hold only the numbers that exist, at most four', () => {
    expect(tilesOf(ride('s', '2026-12-06', '08:00')).map((x) => x.k)).toEqual(['time', 'km', 'hm', 'hr']);
    expect(tilesOf({ movingS: 2700, km: 0, hm: null, hrAvg: null }).map((x) => x.k)).toEqual(['time']);
  });
  it('a workout of the watch shows its way from exKm (Noah 07.12.2026, the indoor run)', () => {
    expect(tilesOf({ fromWatch: true, movingS: 660, km: undefined, exKm: 1.88, hrAvg: 150 }).map((x) => [x.k, x.v])).toEqual([['time', 660], ['km', 1.88], ['hr', 150]]);
    expect(tilesOf({ movingS: 660, exKm: 1.88 }).map((x) => x.k)).toEqual(['time']); // only a watch row
  });
});
