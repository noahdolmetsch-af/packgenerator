// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { watchActs, withWatch } from '../src/lib/flow/uhreinheiten.js';
import { sessionState } from '../src/lib/training/inhalt/inhalt-woche.js';
import { moveSuggestions } from '../src/lib/training/plans.js';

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
