// Bereich: Auswerten und Analyse
// «Vor einem Jahr und Langzeit» (Noah «alle Ideen 1-9» 29.12.2026, Idee 1): yearAgo and seasonOf of the shared place. Fictional data only.
import { describe, it, expect } from 'vitest';
import { yearAgo, seasonOf, YEAR_MIN, MIN } from '../src/lib/auswerten/normal.js';
import { shiftDays as addDays } from '../src/lib/daymath.js';
import { recoveryParts } from '../src/lib/form.js';

const TODAY = '2026-12-29';
const put = (t, day, v, key = 'rhr') => t.set(day, { ...(t.get(day) ?? {}), [key]: v });

describe('yearAgo: the last 4 weeks next to the same 4 weeks a year ago', () => {
  it('is the mean, the same number as «Schnitt der letzten 4 Wochen» (normal28), the middle kept apart', () => {
    const t = new Map();
    for (let i = 1; i <= 28; i++) put(t, addDays(TODAY, -i), i <= 7 ? 100 : 50);
    for (let i = 365; i <= 392; i++) put(t, addDays(TODAY, -i), 60);
    const y = yearAgo(t, 'rhr', TODAY);
    expect(y.now).toBeCloseTo(62.5, 5);
    expect(y.nowMid).toBe(50);
    expect(y.then).toBe(60);
  });
  it('takes the mean of both periods, 364 days apart', () => {
    const t = new Map();
    for (let i = 1; i <= 28; i++) put(t, addDays(TODAY, -i), 55);
    for (let i = 365; i <= 392; i++) put(t, addDays(TODAY, -i), 60);
    const y = yearAgo(t, 'rhr', TODAY);
    expect(y.now).toBe(55);
    expect(y.then).toBe(60);
    expect(y.nNow).toBe(28);
    expect(y.nThen).toBe(28);
  });
  it('says nothing when one of the periods is thin', () => {
    const t = new Map();
    for (let i = 1; i <= 28; i++) put(t, addDays(TODAY, -i), 55);
    for (let i = 365; i < 365 + YEAR_MIN - 1; i++) put(t, addDays(TODAY, -i), 60);
    expect(yearAgo(t, 'rhr', TODAY)).toBeNull();
    const none = new Map();
    for (let i = 365; i <= 392; i++) put(none, addDays(TODAY, -i), 60);
    expect(yearAgo(none, 'rhr', TODAY)).toBeNull();
  });
  it('does not count today or the days of the period before it', () => {
    const t = new Map();
    for (let i = 0; i <= 29; i++) put(t, addDays(TODAY, -i), i === 0 || i === 29 ? 99 : 55);
    for (let i = 364; i <= 394; i++) put(t, addDays(TODAY, -i), i === 364 || i === 394 ? 99 : 60);
    const y = yearAgo(t, 'rhr', TODAY);
    expect(y.now).toBe(55);
    expect(y.then).toBe(60);
  });
});

describe('seasonOf: the middle of each calendar month over all years', () => {
  const year = (t, y, f) => {
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) put(t, `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, f(m), 'hrv');
  };
  it('finds the lowest and the highest month', () => {
    const t = new Map();
    year(t, 2024, (m) => (m === 1 ? 50 : m === 7 ? 80 : 65));
    year(t, 2025, (m) => (m === 1 ? 54 : m === 7 ? 84 : 65));
    put(t, '2025-12-31', 65, 'hrv');
    const s = seasonOf(t, 'hrv');
    expect(s.years).toBe(2); // 2024-01-01 to 2025-12-31: whole years between the first and the last day
    expect(s.months).toHaveLength(12);
    expect(s.low).toBe(1);
    expect(s.high).toBe(7);
    expect(s.flat).toBe(false);
    expect(s.months[0].n).toBe(56);
  });
  it('calls a level year flat', () => {
    const t = new Map();
    year(t, 2024, (m) => 65 + (m % 2) * 0.5);
    year(t, 2025, (m) => 65);
    put(t, '2025-12-31', 65, 'hrv');
    expect(seasonOf(t, 'hrv').flat).toBe(true);
  });
  it('needs two years and every month', () => {
    const one = new Map();
    year(one, 2025, () => 60);
    put(one, '2025-12-31', 60, 'hrv');
    expect(seasonOf(one, 'hrv')).toBeNull();
    const gap = new Map();
    year(gap, 2024, () => 60);
    year(gap, 2025, () => 60);
    put(gap, '2025-12-31', 60, 'hrv');
    for (const day of [...gap.keys()]) if (day.slice(5, 7) === '03') gap.delete(day);
    expect(seasonOf(gap, 'hrv')).toBeNull();
    expect(MIN).toBe(30);
  });
});

describe('«Warum?» on Heute carries the year line', () => {
  it('gives each part of recoveryParts a year (span: true) and none without', () => {
    const t = new Map();
    for (let i = 0; i <= 500; i++) t.set(addDays(TODAY, -i), { rhr: i < 200 ? 54 : 58, hrv: 60, sleep: 450 });
    const withSpan = recoveryParts(t, TODAY, null, { span: true });
    expect(withSpan.map((p) => p.key)).toEqual(['rhr', 'hrv', 'sleep']);
    expect(withSpan[0].year).toMatchObject({ now: 54, then: 58 });
    expect(withSpan.every((p) => p.year)).toBe(true);
    expect(recoveryParts(t, TODAY).some((p) => 'year' in p)).toBe(false);
  });
});
