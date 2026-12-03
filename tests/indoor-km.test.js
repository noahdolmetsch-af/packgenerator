// Bereich: Auswerten und Analyse
// «Indoor-Fahrten» (Noah 30.11.2026 «1b 2a 3a»): indoor km count like every km; the watch's spinning counts by itself; Strava wins over the watch.
// Fictional data only.
import { describe, it, expect } from 'vitest';
import { seedActs } from '../src/lib/flow.js';
import { planTicks, prefsOf } from '../src/lib/stravaticks.js';
import { withStravaRides } from '../src/lib/kmbook.js';
import { rideKmByDay } from '../src/lib/flow/msdata.js';
import { BUILTIN, withBuiltin, withoutRule, rulesOf, triage } from '../src/lib/flow/fitbitauto.js';
import { suggestions, entryOf } from '../src/lib/flow/fitbittraining.js';
import { yearSums } from '../src/lib/flow/yeargoals.js';
import { tickSameSession } from '../src/lib/flow/dieselbe.js';

const acts = seedActs();
const today = '2026-11-30';
const ride = (id, over = {}) => ({ id, kind: 'bike', day: '2026-11-27', start: '2026-11-27T08:14:00Z', km: 16, type: 'VirtualRide', gearId: null, movingS: 1680, elapsedS: 1700, ...over });

describe('indoor km (1b)', () => {
  it('an indoor ride without a bike counts in the km of the week and in the rides list', () => {
    const list = [ride('1'), ride('2', { type: 'Ride', trainer: true, day: '2026-11-28', km: 20 }), ride('3', { type: 'Ride', day: '2026-11-26', km: 40, gearId: 'g1' })];
    expect([...rideKmByDay([], list, []).entries()].sort()).toEqual([['2026-11-26', 40], ['2026-11-27', 16], ['2026-11-28', 20]]);
    expect(withStravaRides([], [], list).map((r) => [r.id, r.km, r.bikeId])).toEqual([['act:1', 16, null], ['act:2', 20, null], ['act:3', 40, null]]);
  });
  it('its climbing is virtual and it replaces no car: no metres, not in the footprint', () => {
    const list = [ride('1', { hm: 450 }), ride('3', { type: 'Ride', day: '2026-11-26', km: 40, gearId: 'g1', hm: 300 })];
    const rides = withStravaRides([], [], list);
    expect(rides.map((r) => [r.km, r.gainM, !!r.indoor])).toEqual([[16, null, true], [40, 300, false]]);
    expect(yearSums(rides, '2026-11-30')).toEqual({ km: 56, outKm: 40, hm: 300 });
  });
});

describe('spinning of the watch counts by itself (2a)', () => {
  const health = [{ date: '2026-11-17', exercises: [{ type: 'SPINNING', name: 'Spinning', start: '09:00', min: 62, km: 1.02 }] }];
  it('there is a start rule for spinning, stopping it stays stopped, the person can still have other rules', () => {
    expect(BUILTIN).toEqual({ spinning: 'spin', indoorbike: 'spin' });
    expect(withBuiltin({})).toEqual({ spinning: 'spin', indoorbike: 'spin' });
    expect(withBuiltin(withoutRule(rulesOf(null), ['spinning'])).spinning).toBe('-');
  });
  it('a spinning workout without a Strava ride is counted by the start rule, with the minutes of the watch', () => {
    const list = suggestions({ health, acts, log: [], activities: [], handled: [], today });
    expect(list.map((s) => [s.actId, s.min])).toEqual([['spin', 62]]);
    const { auto, doubts, older } = triage(list, withBuiltin({}), acts);
    expect(auto.length).toBe(1);
    expect(doubts.length + older.length).toBe(0);
    expect(entryOf(auto[0], acts.find((a) => a.id === 'spin')).via).toBe('fitbit');
  });
  it('counting by itself starts at the first day; older workouts wait for one button', () => {
    const list = suggestions({ health, acts, log: [], activities: [], handled: [], today });
    expect(triage(list, withBuiltin({}), acts, { saved: {}, from: '2026-11-23' }).older.length).toBe(1);
    expect(triage(list, withBuiltin({}), acts, { saved: {}, from: '2026-11-10' }).auto.length).toBe(1);
    // a rule the person saved counts every day
    expect(triage(list, withBuiltin({ spinning: 'spin' }), acts, { saved: { spinning: 'spin' }, from: '2026-11-23' }).auto.length).toBe(1);
  });
  it('a stopped rule asks again', () => {
    const list = suggestions({ health, acts, log: [], activities: [], handled: [], today });
    expect(triage(list, withBuiltin({ spinning: '-' }), acts).doubts.length).toBe(1);
  });
  it('a Strava ride of the same time covers the workout: no tick of its own', () => {
    const covered = [{ day: '2026-11-17', time: '09:05', start: '2026-11-17T08:05:00Z', elapsedS: 3500, movingS: 3400, type: 'VirtualRide' }];
    expect(suggestions({ health, acts, log: [], activities: covered, handled: [], today })).toEqual([]);
  });
});

describe('Strava wins over the watch (3a)', () => {
  const watch = { id: 'fb-1', actId: 'spin', day: '2026-11-27', at: '2026-11-27T08:16:00.000Z', n: 1, min: 34, via: 'fitbit', auto: true, feel: 'good' };
  it('tickSameSession: the times touch or lie within half an hour', () => {
    expect(tickSameSession(watch, ride('1'))).toBe(true);
    expect(tickSameSession(watch, ride('1', { start: '2026-11-27T08:50:00Z', elapsedS: 600 }))).toBe(true);
    expect(tickSameSession(watch, ride('1', { start: '2026-11-27T14:00:00Z' }))).toBe(false);
  });
  it('the Strava tick takes the place of the watch tick, with the feeling kept', () => {
    const p = planTicks({ activities: [ride('1')], acts, log: [watch], prefs: prefsOf(null), today });
    expect(p.add).toEqual([]);
    expect(p.replace.map((r) => [r.from, r.entry.stravaId, r.entry.min, r.entry.via, r.entry.feel])).toEqual([['fb-1', '1', 28, 'strava', 'good']]);
  });
  it('a tick by hand, another time of day, or «suggest» is left alone', () => {
    const hand = { ...watch, via: undefined };
    expect(planTicks({ activities: [ride('1')], acts, log: [hand], prefs: prefsOf(null), today }).replace).toEqual([]);
    expect(planTicks({ activities: [ride('1', { start: '2026-11-27T15:00:00Z' })], acts, log: [watch], prefs: prefsOf(null), today }).replace).toEqual([]);
    expect(planTicks({ activities: [ride('1')], acts, log: [watch], prefs: prefsOf({ mode: 'suggest' }), today }).replace).toEqual([]);
  });
});
