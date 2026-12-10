// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { watchActs, withWatch, watchUnits } from '../src/lib/flow/uhreinheiten.js';
import { sessionState } from '../src/lib/training/inhalt/inhalt-woche.js';
import { moveSuggestions } from '../src/lib/training/plans.js';
import { einheiten, summe } from '../src/lib/flow/einheiten.js';
import { training } from '../src/lib/flow/sportjahr.js';
import { idOf } from '../src/lib/flow/fitbittraining.js';

const ride = { type: 'OUTDOOR_BIKE', name: 'Radfahren', start: '17:06', end: '18:00', min: 54, hr: 141 };
const rows = [{ date: '2026-11-25', exercises: [ride, { type: 'WALKING', name: 'Gehen', start: '08:00', end: '08:40', min: 40 }] }];
const garmin = { id: '1', day: '2026-11-25', time: '17:00', type: 'Ride', kind: 'bike', movingS: 3700, elapsedS: 3900, device: 'Garmin Edge 1040' };

describe('uhreinheiten: the watch in the plan comparison', () => {
  it('a workout of the watch becomes an entry, a plain walk does not', () => {
    const list = watchActs(rows, [], null);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ day: '2026-11-25', kind: 'bike', movingS: 3240, hrAvg: 141, fromWatch: true });
  });
  it('what Strava has as well does not count twice', () => {
    expect(watchActs(rows, [garmin], null)).toEqual([]);
    expect(withWatch([garmin], rows, null)).toEqual([garmin]);
  });
  it('the answer rides along as the word, none without one', () => {
    const key = '2026-11-25|17:06|OUTDOOR_BIKE';
    expect(watchActs(rows, [], { v: 1, map: { [key]: { w: 'hard' } } })[0].feelWord).toBe('hard');
    expect('feelWord' in watchActs(rows, [], null)[0]).toBe(false);
  });
  it('a planned ride is done by the watch, with the answer standing in for the zone', () => {
    const s = { id: 'p1', day: '2026-11-25', kind: 'bike', mins: 60, zone: 4 };
    const acts = withWatch([], rows, { v: 1, map: { '2026-11-25|17:06|OUTDOOR_BIKE': { w: 'hard' } } });
    const st = sessionState(s, acts, '2026-11-27', null);
    expect(st.act?.fromWatch).toBe(true);
    expect(st.state).not.toBe('missed');
    expect(st.zone).toBeGreaterThanOrEqual(4);
  });
  it('without an answer it still counts as done, zone unknown', () => {
    const s = { id: 'p1', day: '2026-11-25', kind: 'bike', mins: 60, zone: 2 };
    const st = sessionState(s, withWatch([], rows, null), '2026-11-27', null);
    expect(st).toMatchObject({ state: 'kept', zone: null });
  });
  it('a session done by the watch is not suggested for a new day', () => {
    const s = { id: 'p1', day: '2026-11-25', kind: 'bike', mins: 60, zone: 2 };
    const states = [sessionState(s, withWatch([], rows, null), '2026-11-27', null)];
    expect(moveSuggestions(states, [s], '2026-11-27')).toEqual([]);
  });
  it('without the watch a day of nothing is missed as before', () => {
    const s = { id: 'p1', day: '2026-11-25', kind: 'bike', mins: 60, zone: 2 };
    expect(sessionState(s, [], '2026-11-27', null).state).toBe('missed');
  });
});

describe('uhreinheiten: the watch in the evaluations of Auswerten', () => {
  const tennis = { type: 'TENNIS', name: 'Tennis', start: '18:30', end: '19:40', min: 70, hr: 128 };
  const trows = [{ date: '2026-11-24', exercises: [tennis, { type: 'WALKING', name: 'Gehen', start: '08:00', end: '08:40', min: 40 }] }];
  const flowActs = [{ id: 'tennis', name: 'Tennis', ring: 'move', goals: [] }];
  const base = { rows: trows, activities: [], acts: flowActs, log: [], declined: [] };

  it('a workout nothing else counts is a measured unit of its activity, a walk is not', () => {
    const list = watchUnits(base);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ day: '2026-11-24', actId: 'tennis', sport: 'tennis', min: 70, minQuelle: 'gemessen', quelle: 'fitbit', ring: 'move' });
  });
  it('einheiten takes the units along, and the hours of the sport grow by them', () => {
    const none = summe(training(einheiten({ acts: flowActs })));
    const withIt = summe(training(einheiten({ acts: flowActs, watch: watchUnits(base) })));
    expect(none.gemessen).toBe(0);
    expect(withIt).toMatchObject({ gemessen: 70, n: 1 });
  });
  it('a workout that is ticked already, or whose activity is ticked that day, is not counted twice', () => {
    const tick = { id: idOf('2026-11-24', tennis), day: '2026-11-24', actId: 'tennis', via: 'fitbit', n: 1, min: 70 };
    expect(watchUnits({ ...base, log: [tick] })).toEqual([]);
    // the activity is ticked that day: the workout comes along only as the same session of the tick (Noah «1a» 10.12.2026), never as a unit of its own
    const log = [{ id: 'x1', day: '2026-11-24', actId: 'tennis', n: 1 }];
    const ws = watchUnits({ ...base, log });
    expect(ws.map((u) => u.zuHaken)).toEqual(['eins']);
    const s = summe(training(einheiten({ acts: flowActs, log, watch: ws })));
    expect(s.n).toBe(1);
    expect(s).toMatchObject({ gemessen: 0, ca: 60 }); // 70 min is not clearly longer than the usual 60 of the tick
  });
  it('«Nicht zählen» stays out, the same session on Strava stays out', () => {
    expect(watchUnits({ ...base, declined: [idOf('2026-11-24', tennis)] })).toEqual([]);
    const strava = { id: '9', day: '2026-11-24', time: '18:35', type: 'Tennis', kind: 'other', movingS: 4000, elapsedS: 4100 };
    expect(watchUnits({ ...base, activities: [strava] })).toEqual([]);
  });
  it('a type without an activity is a sport of its own, named by the watch', () => {
    const rows2 = [{ date: '2026-11-24', exercises: [{ type: 'KITESURF', name: 'Kitesurfen', start: '10:00', end: '11:00', min: 60 }] }];
    const [u] = watchUnits({ ...base, rows: rows2 });
    expect(u).toMatchObject({ actId: null, quelle: 'fitbit', min: 60 });
    expect(u.sport.startsWith('watch:')).toBe(true);
    expect(u.stravaType).toBe('Kitesurfen');
  });
});
