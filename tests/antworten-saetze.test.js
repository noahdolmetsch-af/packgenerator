// Bereich: Auswerten und Analyse
// «Antworten ausgewertet» (Noah «alle Befunde» 29.12.2026): a sentence is only written with enough answers behind it.
// Pure rules (saetze.js) with invented answers, no data.
import { describe, it, expect } from 'vitest';
import { trend, weekdayBest, halvesEnough, trimMonths } from '../src/lib/flow/auswertung/saetze.js';
import { valuesOf } from '../src/lib/flow/auswertung.js';

const days = (from, vs) => vs.map((v, i) => ({ day: new Date(Date.UTC(2026, 9, 1 + from + i)).toISOString().slice(0, 10), v }));

describe('Verlauf: one sentence only with enough answers', () => {
  it('a single answer or a few days make no comparison', () => {
    expect(trend(days(0, [7]))).toBeNull();
    expect(trend(days(0, [7, 6, 8, 7, 5]))).toBeNull();
  });
  it('windows that overlap make no comparison', () => {
    expect(trend(days(0, [7, 6, 8, 7, 5, 6, 7, 8, 4]))).toBeNull();
  });
  it('the last 7 days against the first 7 days from the first answer', () => {
    const first = days(0, [4, 4, 4, 4, 4, 4, 4]); // 01.–07.10.
    const last = days(30, [6, 6, 6, 6, 6, 6, 6]);
    const tr = trend([...first, ...last]);
    expect(tr).toMatchObject({ dir: 'more', now: 6, d: 2, from: first[0].day, to: last.at(-1).day });
  });
  it('the same means «same», never «0 less»', () => {
    const tr = trend([...days(0, [5, 5, 5, 5]), ...days(30, [5, 5, 5, 5])]);
    expect(tr?.dir).toBe('same');
  });
});

describe('Wochentage: the highest weekday only when it is clear', () => {
  const row = (i, n, mean) => ({ i, n, mean });
  it('under 3 weekdays with 3 answers each: too few', () => {
    expect(weekdayBest([row(0, 1, 8), row(1, 2, 3), row(2, 5, 6)], true).kind).toBe('few');
  });
  it('close together: flat (a scale under 1 point, otherwise under 10 %)', () => {
    expect(weekdayBest([row(0, 4, 7.2), row(1, 4, 7.6), row(2, 4, 7)], true).kind).toBe('flat');
    expect(weekdayBest([row(0, 4, 49), row(1, 4, 52), row(2, 4, 50)], false).kind).toBe('flat');
  });
  it('a tie names both weekdays', () => {
    const b = weekdayBest([row(0, 5, 7.6), row(1, 5, 8), row(2, 5, 6.8), row(3, 5, 8), row(4, 5, 6.4)], true);
    expect(b).toEqual({ kind: 'best', days: [1, 3] });
  });
});

describe('Hälften und Monate', () => {
  it('a comparison needs 3 answers in each half', () => {
    expect(halvesEnough({ rows: [{ n: 7 }, { n: 2 }] })).toBe(false);
    expect(halvesEnough({ rows: [{ n: 3 }, { n: 5 }] })).toBe(true);
    expect(halvesEnough(null)).toBe(false);
  });
  it('months without an answer at the ends are left out, those in between stay (newest first)', () => {
    const rows = [{ m: '2026-12', n: 0 }, { m: '2026-11', n: 2 }, { m: '2026-10', n: 0 }, { m: '2026-09', n: 1 }, { m: '2026-08', n: 0 }];
    expect(trimMonths(rows).map((r) => r.m)).toEqual(['2026-11', '2026-10', '2026-09']);
    expect(trimMonths([{ m: '2026-12', n: 0 }])).toEqual([]);
  });
});

describe('Antworten mit Zahl', () => {
  it('carries the note of an answer', () => {
    const v = valuesOf([{ qid: 'a', day: '2026-12-01', kind: 'scale', value: 7, at: '2026-12-01T08:10', note: ' müde ' }, { qid: 'a', day: '2026-12-02', kind: 'scale', value: 5 }], 'a');
    expect(v.map((x) => x.note)).toEqual(['müde', null]);
  });
});
