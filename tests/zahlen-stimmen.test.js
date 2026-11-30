// Bereich: Auswerten und Analyse
// «Zahlen stimmen» (Noah 30.11.2026 «1a 2a 3a»): a watch recording over 8 hours is no workout until the person says how long it was.
// Fictional data only.
import { describe, it, expect } from 'vitest';
import { tooLong, joinPieces, LONG_MIN } from '../src/lib/flow/dieselbe.js';
import { exKey, fixOf, withFix, saneExercises, longRecordings } from '../src/lib/flow/healthfeel.js';

const ex = (f = {}) => ({ type: 'TREADMILL', name: 'Laufband', start: '08:32', end: '06:29', min: 1197, ...f });
const DAY = '2026-10-14';

describe('too long', () => {
  it('more than 8 hours is too long, exactly 8 is not', () => {
    expect(LONG_MIN).toBe(480);
    expect(tooLong(ex({ min: 481 }))).toBe(true);
    expect(tooLong(ex({ min: 480 }))).toBe(false);
    expect(tooLong(null)).toBe(false);
  });
  it('a recording with minutes of its own is not too long', () => {
    expect(tooLong(ex({ fixed: true }))).toBe(false);
  });
  it('joinPieces leaves a too long recording out', () => {
    expect(joinPieces([ex()])).toEqual([]);
    expect(joinPieces([ex({ min: 45, start: '09:00', end: '09:45' })])).toHaveLength(1);
  });
});

describe('the minutes the person gives', () => {
  it('are kept under the recording and taken back again', () => {
    const key = exKey(DAY, ex());
    const v = withFix(null, key, 50);
    expect(fixOf(v, DAY, ex())).toBe(50);
    expect(fixOf(withFix(v, key, null), DAY, ex())).toBe(null);
  });
  it('make the recording count with them', () => {
    const v = withFix(null, exKey(DAY, ex()), 50);
    const list = saneExercises(DAY, [ex()], v);
    expect(list).toHaveLength(1);
    expect(list[0].min).toBe(50);
    expect(list[0].fixed).toBe(true);
    expect(tooLong(list[0])).toBe(false);
  });
});

describe('longRecordings lists what the card asks about', () => {
  it('names the day, the recording and its minutes, newest first', () => {
    const rows = [
      { date: '2026-10-10', exercises: [ex({ min: 600 })] },
      { date: DAY, exercises: [ex(), ex({ type: 'RUN', name: 'Lauf', start: '07:00', min: 30 })] },
    ];
    const list = longRecordings(rows, null);
    expect(list.map((r) => r.date)).toEqual([DAY, '2026-10-10']);
    expect(list[0].min).toBe(1197);
    expect(list[0].key).toBe(exKey(DAY, ex()));
  });
  it('a recording with minutes stays in the list, so it can be taken back', () => {
    const rows = [{ date: DAY, exercises: [ex()] }];
    const v = withFix(null, exKey(DAY, ex()), 50);
    expect(longRecordings(rows, v)[0].fix).toBe(50);
  });
});
