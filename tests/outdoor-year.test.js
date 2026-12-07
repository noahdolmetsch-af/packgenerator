// Bereich: Training, Woche und Challenge
// «Dein Draussen-Jahr» (Noah «5.1» 06.12.2026): the rules of the look back at the challenge Outdoors (src/lib/outdoor-year.js).
import { describe, it, expect } from 'vitest';
import { startOutdoor } from '../src/lib/outdoor.js';
import { addDays } from '../src/lib/flow.js';
import { yearReady, yearOf, nextGoalOf, nextSpan, SUGGEST_MIN_DAYS } from '../src/lib/outdoor-year.js';

const FROM = '2026-11-22';
const UNTIL = '2026-12-31';
const walk = (day, min) => ({ id: `${day}-${min}`, day, type: 'Walk', movingS: min * 60 });
const rec = (goalMin = 60) => startOutdoor({ today: FROM, until: UNTIL, goalMin });
/** the days of the challenge from the first: [minutes per day] */
const acts = (mins) => mins.map((m, i) => walk(addDays(FROM, i), m)).filter((a) => a.movingS > 0);

describe('Dein Draussen-Jahr: the numbers', () => {
  it('is ready on the last day and after, or when the challenge was ended early', () => {
    expect(yearReady(rec(), '2026-12-30')).toBe(false);
    expect(yearReady(rec(), UNTIL)).toBe(true);
    expect(yearReady(rec(), '2027-01-02')).toBe(true);
    expect(yearReady({ ...rec(), stopped: true }, '2026-12-01')).toBe(true);
    expect(yearReady(null, UNTIL)).toBe(false);
    expect(yearReady({ no: '2026-11-01' }, UNTIL)).toBe(false);
  });

  it('has nothing to say without a challenge or before its first day', () => {
    expect(yearOf(null, [], UNTIL)).toBeNull();
    expect(yearOf(rec(), [], '2026-11-21')).toBeNull();
  });

  it('counts days reached, minutes, the longest run and the longest day over a finished challenge', () => {
    // 5 days reached, 1 missed (30 min), 3 reached again, then nothing until the end
    const a = acts([60, 70, 65, 90, 60, 30, 60, 80, 100]);
    const y = yearOf(rec(), a, '2027-01-01');
    expect(y).toMatchObject({ name: 'Outdoors', total: 40, decided: 40, doneN: 8, bestStreak: 5, partial: false });
    expect(y.minutes).toBe(60 + 70 + 65 + 90 + 60 + 30 + 60 + 80 + 100);
    expect(y.best).toEqual({ day: addDays(FROM, 8), min: 100 });
    // the average counts the days that reached the goal only (a missed day is not held against it)
    expect(y.avgMin).toBe(Math.round((60 + 70 + 65 + 90 + 60 + 60 + 80 + 100) / 8));
  });

  it('says «so far» on the last day and does not count a day that is still open as missed', () => {
    const a = acts(Array(39).fill(60));
    const y = yearOf(rec(), a, UNTIL);
    expect(y.partial).toBe(true);
    expect(y.decided).toBe(39);
    expect(y.doneN).toBe(39);
    expect(y.bestStreak).toBe(39);
    // when the last day is reached too, it is 40 of 40 and the streak runs to the end
    const all = yearOf(rec(), [...a, walk(UNTIL, 75)], UNTIL);
    expect(all).toMatchObject({ doneN: 40, decided: 40, bestStreak: 40 });
  });

  it('counts the rainy days you went out anyway, only where the weather is known', () => {
    const a = acts([60, 10, 60, 60]);
    const w = { [addDays(FROM, 0)]: { rainMm: 4 }, [addDays(FROM, 1)]: { rainMm: 2 }, [addDays(FROM, 2)]: { rainMm: 0.4 }, [addDays(FROM, 3)]: { rainMm: 1 } };
    const y = yearOf(rec(), a, '2027-01-01', w);
    // rainy: day 0 (reached), day 1 (missed), day 3 (1 mm counts, reached); day 2 is dry
    expect(y.rain).toEqual({ days: 3, out: 2 });
    // without any weather the line is not made up
    expect(yearOf(rec(), a, '2027-01-01', {}).rain).toBeNull();
    expect(yearOf(rec(), a, '2027-01-01').rain).toBeNull();
  });

  it('counts the minutes added by hand like the card does', () => {
    const r = { ...rec(), hand: { [FROM]: [40, 30] } };
    const y = yearOf(r, [], '2027-01-01');
    expect(y.doneN).toBe(1);
    expect(y.minutes).toBe(70);
  });
});

describe('Dein Draussen-Jahr: the suggestion for the next goal', () => {
  const y = (doneN, decided = 40) => ({ doneN, decided });
  it('needs a week of decided days before it says anything', () => {
    expect(SUGGEST_MIN_DAYS).toBe(7);
    expect(nextGoalOf(y(6, 6), 60)).toBeNull();
    expect(nextGoalOf(y(7, 7), 60)).toMatchObject({ kind: 'more' });
    expect(nextGoalOf(null, 60)).toBeNull();
    expect(nextGoalOf(y(30), 0)).toBeNull();
  });
  it('offers a little more at nine in ten days, the same at half and a gentler start below', () => {
    expect(nextGoalOf(y(36), 60)).toEqual({ kind: 'more', goalMin: 75 });
    expect(nextGoalOf(y(35), 60)).toEqual({ kind: 'same', goalMin: 60 });
    expect(nextGoalOf(y(20), 60)).toEqual({ kind: 'same', goalMin: 60 });
    expect(nextGoalOf(y(19), 60)).toEqual({ kind: 'lighter', goalMin: 30 });
    expect(nextGoalOf(y(5), 90)).toEqual({ kind: 'lighter', goalMin: 45 });
  });
  it('never goes under 15 minutes or over the largest goal of the window', () => {
    expect(nextGoalOf(y(1), 15).goalMin).toBe(15);
    expect(nextGoalOf(y(40), 1440).goalMin).toBe(1440);
  });
});

describe('Dein Draussen-Jahr: the follow-up window', () => {
  it('starts on the day after the end, for 30 days', () => {
    expect(nextSpan('2026-12-31', '2026-12-31')).toEqual({ from: '2027-01-01', until: '2027-01-30' });
    expect(nextSpan('2026-12-31', '2026-12-20')).toEqual({ from: '2027-01-01', until: '2027-01-30' });
  });
  it('starts today when the end is long past', () => {
    expect(nextSpan('2026-12-31', '2027-02-10')).toEqual({ from: '2027-02-10', until: '2027-03-11' });
  });
});
