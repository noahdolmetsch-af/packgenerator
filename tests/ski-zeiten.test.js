// Bereich: Touren
// «Zeiten einsetzen» und «Am Vorabend» in «Tour planen» (Noah 19.12.2026 «1-5a», Frage 5): reine Rechnungen, erfundene Zeiten.
import { describe, it, expect } from 'vitest';
import { timesFrom, chosenTrain, clockOf, eveningOpen, FILL_KEYS, WAKE_BEFORE } from '../src/lib/ski/zeiten.js';

const OUT = [
  { dep: '06:12', arr: '07:58', lines: ['IR'] },
  { dep: '07:12', arr: '08:58', lines: ['IR'] },
];
const BACK = { dep: '17:48', arr: '19:30', lines: ['IR'] };

describe('Zeiten einsetzen', () => {
  it('never fills in the turnaround', () => {
    expect(FILL_KEYS).not.toContain('turnAt');
    const r = timesFrom({ turnAt: '12:30' }, 240, { out: OUT[0], stopM: 600, back: BACK });
    expect(r).not.toHaveProperty('turnAt');
  });
  it('works back from the train and forward with the guide value', () => {
    const r = timesFrom({}, 270, { out: OUT[1], stopM: 600, back: BACK });
    expect(r.leaveAt).toBe('07:12');
    expect(r.wakeAt).toBe('06:25'); // 07:12 − 45 min = 06:27, down to 5 minutes
    expect(r.ascentAt).toBe('09:25'); // 08:58 + 9 min on foot + 15 min ready = 09:22, up to 5
    expect(r.peakPlanAt).toBe('13:55'); // 09:25 + 4 h 30
    expect(r.trainAt).toBe('17:48');
    expect(WAKE_BEFORE).toBe(45);
  });
  it('without a timetable uses what is filled in', () => {
    expect(timesFrom({ leaveAt: '06:00', ascentAt: '08:00' }, 180, null)).toEqual({ wakeAt: '05:15', peakPlanAt: '11:00' });
    expect(timesFrom({ leaveAt: '06:00' }, 0, null)).toEqual({ wakeAt: '05:15' });
    expect(timesFrom({}, 200, null)).toEqual({});
  });
  it('takes the train at «Leave», otherwise the first of the day', () => {
    expect(chosenTrain(OUT, '07:12')).toBe(OUT[1]);
    expect(chosenTrain(OUT, '05:00')).toBe(OUT[0]);
    expect(chosenTrain([], '07:12')).toBeNull();
  });
  it('writes clock times and stays inside the day', () => {
    expect(clockOf(425)).toBe('07:05');
    expect(clockOf(-10)).toBe('');
    expect(clockOf(24 * 60)).toBe('');
    expect(timesFrom({ leaveAt: '00:20' }, 0, null)).toEqual({});
  });
});

describe('Am Vorabend', () => {
  const at = (s) => new Date(s);
  it('is one closed row the day before until 17:00', () => {
    expect(eveningOpen('2026-12-26', at('2026-12-25T16:59:00'), {})).toBe(false);
    expect(eveningOpen('2026-12-26', at('2026-12-25T17:00:00'), {})).toBe(true);
  });
  it('is closed days before and open on the day and after', () => {
    expect(eveningOpen('2026-12-26', at('2026-12-20T20:00:00'), {})).toBe(false);
    expect(eveningOpen('2026-12-26', at('2026-12-26T06:00:00'), {})).toBe(true);
    expect(eveningOpen('2026-12-26', at('2026-12-28T06:00:00'), {})).toBe(true);
  });
  it('stays open once something is in it', () => {
    expect(eveningOpen('2026-12-26', at('2026-12-20T09:00:00'), { level: 2 })).toBe(true);
    expect(eveningOpen('2026-12-26', at('2026-12-20T09:00:00'), { problems: ['wet'] })).toBe(true);
    expect(eveningOpen('2026-12-26', at('2026-12-20T09:00:00'), { pre: ['plan'] })).toBe(true);
    expect(eveningOpen('2026-12-26', at('2026-12-20T09:00:00'), { problems: [], pre: [] })).toBe(false);
  });
});
