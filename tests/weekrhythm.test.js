// «Rhythmus und Vergleiche» (Noah 22.11.2026 «1a 2a 3a 4a 5a», Schritt C und H): the pure rules of lib/weekrhythm.js.
// Fictional data only (test_data_gtp_); calendar days, never «now + n × 24 h».
import { describe, it, expect } from 'vitest';
import { dayDots, usualWeek, lastYearWeek, answerLines, USUAL, MIN_ANSWERS } from '../src/lib/weekrhythm.js';
import { weekBands } from '../src/lib/weekband.js';
import { weekCalc } from '../src/lib/weekcalc.js';
import { shiftDay } from '../src/lib/training.js';

const P = 'test_data_gtp_';
const MON = '2026-10-12';
const act = (id, day, f = {}) => ({ id: `${P}${id}`, day, time: '08:00', name: `${P}Runde ${id}`, type: 'Ride', kind: 'bike', km: 40, hm: 500, movingS: 3600, ...f });
const ans = (qid, day, value, f = {}) => ({ id: `${P}${qid}-${day}-${value}`, qid, area: qid.split('.')[0], day, kind: 'scale', value, ...f });

describe('dayDots: a dot for each day with something', () => {
  const calc = weekCalc({ acts: [act('a', MON), act('b', '2026-10-14')] }, MON);
  it('marks the days, and the days to come are grey', () => {
    const d = dayDots(calc, MON, '2026-10-15');
    expect(d.dots.map((x) => x.active)).toEqual([true, false, true, false, false, false, false]);
    expect(d.dots.map((x) => x.future)).toEqual([false, false, false, false, true, true, true]);
    expect(d.dots[3].today).toBe(true);
    expect(d).toMatchObject({ active: 2, of: 4 });
  });
  it('a finished week counts all seven days', () => {
    expect(dayDots(calc, MON, '2026-10-19')).toMatchObject({ active: 2, of: 7 });
  });
});

describe('usualWeek: the middle of the weeks before (Noah «3a» 13.12.2026: one usual, up to half a year)', () => {
  const acts = [];
  for (let w = 1; w <= 4; w++) acts.push(act(`a${w}`, shiftDay(MON, -7 * w + 1)), act(`b${w}`, shiftDay(MON, -7 * w + 4), { km: 20, movingS: 1800 }));
  it('four weeks alike: the usual week is that week, same rule as the week itself', () => {
    expect(usualWeek({ acts }, MON)).toMatchObject({ secs: 5400, km: 60, n: 2, days: 2, weeks: 4 });
  });
  it('12 months count (52 weeks, Noah «a» 16.12.2026; before half a year), not four weeks: older weeks stay out, and the band under the five numbers has the same middle', () => {
    const long = [];
    for (let w = 1; w <= USUAL + 6; w++) long.push(act(`l${w}`, shiftDay(MON, -7 * w + 1), { km: 10 + w, movingS: 3600 }));
    const u = usualWeek({ acts: long }, MON);
    expect(USUAL).toBe(52);
    expect(u.weeks).toBe(52);
    expect(u.km).toBe(10 + 27); // the middle of 11..62 by nearest rank
    expect(weekBands({ acts: long }, MON).km.median).toBe(u.km);
  });
  it('weeks without anything are left out, fewer than two weeks give no usual week', () => {
    const some = acts.filter((a) => a.day >= shiftDay(MON, -14));
    expect(usualWeek({ acts: some }, MON)).toMatchObject({ weeks: 2 });
    expect(usualWeek({ acts: acts.filter((a) => a.day >= shiftDay(MON, -7)) }, MON)).toBeNull();
  });
  it('a running week meets the same days of the weeks before', () => {
    const more = [...acts, act('late', shiftDay(MON, -7 + 5), { km: 100 })]; // Saturday of the week before
    expect(usualWeek({ acts: more }, MON, shiftDay(MON, 2)).km).toBeLessThan(usualWeek({ acts: more }, MON).km);
  });
});

describe('lastYearWeek: the same week one year before', () => {
  it('52 weeks back, the same weekday', () => {
    const acts = [act('y', shiftDay(MON, -364 + 2), { km: 55 })];
    expect(lastYearWeek({ acts }, MON)).toMatchObject({ monday: '2025-10-13', km: 55, n: 1, days: 1 });
  });
  it('nothing that year: nothing to compare', () => {
    expect(lastYearWeek({ acts: [act('z', MON)] }, MON)).toBeNull();
  });
});

describe('answerLines: «Wi gaht\'s?» of the week', () => {
  const answers = [
    ans('erholung.schlaf', MON, 6), ans('erholung.schlaf', shiftDay(MON, 1), 8), ans('erholung.schlaf', shiftDay(MON, 2), 7),
    ans('erholung.akku', MON, 5),
    ans('spass.stimmung', MON, 7), ans('spass.stimmung', shiftDay(MON, 3), 9),
    ans('erholung.schlaf', shiftDay(MON, -7), 4), ans('erholung.schlaf', shiftDay(MON, -6), 4), ans('erholung.schlaf', shiftDay(MON, -5), 4),
    { id: `${P}t`, qid: 'spass.text', area: 'spass', day: MON, kind: 'text', value: 'gut' },
  ];
  const r = answerLines(answers, MON);
  it('one line per area from three answers, with the week before', () => {
    expect(r.areas).toEqual([{ area: 'erholung', n: 4, mean: 6.5, prev: 4 }]);
  });
  it('every scale question on its own, also with one or two answers (no mean then)', () => {
    expect(r.questions.map((q) => [q.qid, q.n, q.few])).toEqual([['erholung.schlaf', 3, false], ['spass.stimmung', 2, true], ['erholung.akku', 1, true]]);
    expect(r.questions.find((q) => q.qid === 'spass.stimmung').mean).toBeNull();
    expect(r.questions[0]).toMatchObject({ mean: 7, prev: 4 });
  });
  it('on how many days there was any answer', () => {
    expect(r).toMatchObject({ days: 4, of: 7 });
    expect(answerLines(answers, MON, shiftDay(MON, 1))).toMatchObject({ days: 2, of: 2 });
  });
  it('text answers are not a number', () => {
    expect(r.questions.some((q) => q.qid === 'spass.text')).toBe(false);
    expect(MIN_ANSWERS).toBe(3);
  });
  it('nothing answered: empty lists', () => {
    expect(answerLines([], MON)).toEqual({ areas: [], questions: [], days: 0, of: 7 });
  });
});

describe('Pausenwochen (Noah 22.11.2026, Schritt I): a week marked as a break stays out of the usual week', async () => {
  const { pausesOf, withPause, PAUSE_KEY } = await import('../src/lib/weekrhythm.js');
  const acts = [];
  for (let w = 1; w <= 4; w++) acts.push(act(`a${w}`, shiftDay(MON, -7 * w + 1), { km: w === 1 ? 300 : 40, movingS: w === 1 ? 36000 : 3600 }));
  it('the setting is cleaned: real days only, no double, oldest first; with and without a mark', () => {
    expect(PAUSE_KEY).toBe('week.pauses');
    expect(pausesOf(['2026-10-05', 'x', '2026-09-28', '2026-10-05', 3])).toEqual(['2026-09-28', '2026-10-05']);
    expect(pausesOf(null)).toEqual([]);
    expect(withPause(['2026-09-28'], '2026-10-05', true)).toEqual(['2026-09-28', '2026-10-05']);
    expect(withPause(['2026-09-28', '2026-10-05'], '2026-09-28', false)).toEqual(['2026-10-05']);
    const l = ['2026-09-28'];
    withPause(l, '2026-10-05', true);
    expect(l).toEqual(['2026-09-28']);
  });
  it('a marked week does not count, the others do', () => {
    const lone = shiftDay(MON, -7); // the week with the 300 km
    expect(usualWeek({ acts }, MON)).toMatchObject({ km: 40, weeks: 4 }); // the middle: the one long week does not pull it up (the mean was 105)
    expect(usualWeek({ acts, pauses: [lone] }, MON)).toMatchObject({ km: 40, weeks: 3 });
  });
  it('all but one week marked: no usual week (fewer than two)', () => {
    expect(usualWeek({ acts, pauses: [shiftDay(MON, -14), shiftDay(MON, -21), shiftDay(MON, -28)] }, MON)).toBeNull();
  });
});
