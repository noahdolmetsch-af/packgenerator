// Bereich: Auswerten und Analyse
// «Üblich-Band» und «Diese Woche in einem Satz» (Noah «1b 2a 3b» 12.12.2026): the pure rules of lib/weekband.js.
// Fictional data only (test_data_gtp_); calendar days, never «now + n × 24 h».
import { describe, it, expect } from 'vitest';
import { weekBands, weekSentence, placeOf, BAND_WEEKS, BAND_MIN } from '../src/lib/weekband.js';
import { shiftDay } from '../src/lib/training.js';

const P = 'test_data_gtp_';
const MON = '2026-11-30';
const act = (id, day, f = {}) => ({ id: `${P}${id}`, day, time: '08:00', name: `${P}Runde ${id}`, type: 'Ride', kind: 'bike', km: 40, hm: 500, movingS: 3600, ...f });
// one ride in each of the weeks before, 1 h and 40 km, on a Tuesday
const history = (weeks, f = {}) => Array.from({ length: weeks }, (_, i) => act(`w${i}`, shiftDay(MON, -7 * (i + 1) + 1), f));

describe('weekBands: the usual range of the weeks before', () => {
  it('needs BAND_MIN weeks with something, fewer give no band (no guessing)', () => {
    expect(weekBands({ acts: history(BAND_MIN - 1) }, MON)).toBeNull();
    expect(weekBands({ acts: history(BAND_MIN) }, MON)).toMatchObject({ weeks: BAND_MIN });
  });
  it('takes the middle half and nearly all weeks of each number', () => {
    const acts = Array.from({ length: 10 }, (_, i) => act(`k${i}`, shiftDay(MON, -7 * (i + 1) + 1), { km: 10 * (i + 1), movingS: 1800 * (i + 1) }));
    const b = weekBands({ acts }, MON);
    expect(b.km).toMatchObject({ n: 10 });
    expect(b.km.p10).toBeLessThan(b.km.q1);
    expect(b.km.q1).toBeLessThan(b.km.median);
    expect(b.km.median).toBeLessThan(b.km.q3);
    expect(b.km.q3).toBeLessThan(b.km.p90);
    expect(b.hours.median).toBeGreaterThan(0);
  });
  it('weeks marked as a break and weeks with nothing are left out', () => {
    const acts = history(BAND_MIN + 2);
    const pauses = [shiftDay(MON, -7), shiftDay(MON, -14)];
    expect(weekBands({ acts, pauses }, MON)).toMatchObject({ weeks: BAND_MIN });
  });
  it('only the last BAND_WEEKS weeks count', () => {
    expect(weekBands({ acts: history(BAND_WEEKS + 10) }, MON).weeks).toBe(BAND_WEEKS);
  });
  it('a running week meets the same days of the weeks before', () => {
    const acts = [...history(BAND_MIN), ...Array.from({ length: BAND_MIN }, (_, i) => act(`late${i}`, shiftDay(MON, -7 * (i + 1) + 5), { km: 100, movingS: 7200 }))];
    const upto = shiftDay(MON, 2); // Wednesday: the Saturday rides are not met yet
    expect(weekBands({ acts }, MON, upto).km.median).toBeLessThan(weekBands({ acts }, MON).km.median);
  });
});

describe('placeOf: below, usual, above', () => {
  const band = { p10: 10, q1: 20, median: 30, q3: 40, p90: 50 };
  it('says where a value stands', () => {
    expect(placeOf(band, 5)).toBe('below');
    expect(placeOf(band, 30)).toBe('usual');
    expect(placeOf(band, 60)).toBe('above');
    expect(placeOf(null, 30)).toBeNull();
  });
});

describe('weekSentence: one sentence over the five numbers', () => {
  const five = (secs, n = 3, km = 80) => [{ key: 'hours', value: secs }, { key: 'km', value: km }, { key: 'hm', value: 900 }, { key: 'n', value: n }];
  const band = { hours: { p10: 3600, q1: 7200, median: 10800, q3: 14400, p90: 18000 } };
  it('says nothing for a week with nothing', () => {
    expect(weekSentence(five(0, 0, 0), [], band)).toBeNull();
  });
  it('above, within and below the usual range of the hours', () => {
    expect(weekSentence(five(20000), [], band).key).toBe('busy');
    expect(weekSentence(five(10800), [], band).key).toBe('usual');
    expect(weekSentence(five(3600), [], band).key).toBe('calm');
  });
  it('without a band it only tells the facts', () => {
    expect(weekSentence(five(10800), [], null)).toMatchObject({ key: 'plain', vars: { n: 3, km: 80, secs: 10800 } });
  });
  it('adds how the sleep stood against your own mean', () => {
    expect(weekSentence(five(10800), [{ key: 'sleep-low' }], band).vars.sleep).toBe('low');
    expect(weekSentence(five(10800), [{ key: 'sleep-high' }], band).vars.sleep).toBe('high');
    expect(weekSentence(five(10800), [], band).vars.sleep).toBeNull();
  });
});
