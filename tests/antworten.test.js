// Bereich: Auswerten und Analyse
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { placesOf, useRows, countOf, PLACES, MIN_USE } from '../src/lib/antworten/nutzung.js';
import { feltVsWatch, weekEffect, periodMean, MIN_PAIRS } from '../src/lib/antworten/gefuehl.js';
import { WOHL_QIDS } from '../src/lib/wohl.js';
import { QUESTION } from '../src/lib/abfragen.js';

const day = (n) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString().slice(0, 10);

describe('Antworten: wo sie gebraucht werden', () => {
  it('the four core questions go to Insights, Week and Balance; sleep and battery also to Form', () => {
    for (const id of ['erholung.schlaf', 'erholung.akku', 'spass.stimmung', 'erreicht.zufrieden']) {
      const p = placesOf(QUESTION[id]);
      expect(p).toContain('links');
      expect(p).toContain('woche');
      expect(p).toContain('balance');
    }
    expect(placesOf(QUESTION['erholung.schlaf'])).toContain('form');
    expect(placesOf(QUESTION['erholung.akku'])).toContain('form');
    expect(placesOf(QUESTION['spass.stimmung'])).not.toContain('form');
  });
  it('a sentence or a plain number has no place of its own, an own scale question reaches Insights', () => {
    expect(placesOf({ id: 'own-x', own: true, form: { kind: 'text' } })).toEqual([]);
    expect(placesOf({ id: 'own-y', own: true, form: { kind: 'scale' } })).toEqual(expect.arrayContaining(['links', 'woche', 'balance']));
    expect(placesOf({ id: 'own-z', own: true, form: { kind: 'number' } })).toEqual(['links']);
    expect(placesOf(null)).toEqual([]);
  });
  it('every place key has a name and a page, and Wohl is the list of wohl.js', () => {
    for (const k of Object.keys(PLACES)) expect(PLACES[k].name && PLACES[k].href.startsWith('#/')).toBeTruthy();
    const src = readFileSync(new URL('../src/lib/wohl.js', import.meta.url), 'utf8');
    for (const q of WOHL_QIDS) expect(src.includes(`'${q}'`) || q.startsWith('spass.')).toBe(true);
    for (const q of WOHL_QIDS.filter((x) => QUESTION[x])) expect(placesOf(QUESTION[q])).toContain('wohl');
  });
  it('useRows counts the days of the last 90 days and names the state', () => {
    const today = '2026-12-08';
    const rows = [];
    for (let i = 0; i < MIN_USE; i++) rows.push({ qid: 'erholung.schlaf', day: day(i), kind: 'scale', value: 6 });
    rows.push({ qid: 'erholung.akku', day: '2026-12-01', kind: 'scale', value: 5 }, { qid: 'erholung.schlaf', day: '2026-01-01', kind: 'scale', value: 5 });
    rows.push({ qid: 'tour', day: '2026-12-02', kind: 'ride', value: 40 });
    const list = useRows(rows, null, today);
    const sleep = list.find((r) => r.id === 'erholung.schlaf');
    expect(sleep.days).toBe(MIN_USE);
    expect(sleep.state).toBe('used');
    expect(sleep.places).toContain('form');
    expect(list.find((r) => r.id === 'erholung.akku').state).toBe('few');
    expect(list.find((r) => r.id === 'tour')).toBeUndefined();
    expect(countOf(rows, 'erholung.schlaf')).toEqual({ total: MIN_USE + 1, days: MIN_USE + 1 });
  });
});

describe('Antworten: gefühlt und gemessen', () => {
  const today = day(29);
  const series = (f) => Object.fromEntries(Array.from({ length: 30 }, (_, i) => [day(i), f(i)]));
  it('says nothing with fewer than MIN_PAIRS days', () => {
    const r = feltVsWatch({ [day(29)]: 5 }, { [day(29)]: 7 }, today);
    expect(r.state).toBe('few');
    expect(r.week).toHaveLength(7);
    expect(r.pairs).toBe(1);
    expect(MIN_PAIRS).toBeGreaterThan(5);
  });
  it('days that go together are «together», a clear gap one way is «worse»', () => {
    const watch = series((i) => 5 + (i % 5));
    expect(feltVsWatch(series((i) => 3 + (i % 5)), watch, today).state).toBe('together');
    // the best nights by the watch felt among the worst
    const felt = series((i) => (i % 5 === 4 ? 1 : 3 + (i % 5)));
    const r = feltVsWatch(felt, watch, today);
    expect(r.state).toBe('worse');
    expect(r.worse).toBeGreaterThanOrEqual(3);
    expect(r.worse + r.better + r.same).toBe(r.pairs);
  });
  it('periodMean averages the days of a period', () => {
    const rows = [{ qid: 'erholung.akku', day: '2026-12-01', kind: 'scale', value: 4 }, { qid: 'erholung.akku', day: '2026-12-02', kind: 'scale', value: 6 }, { qid: 'erholung.akku', day: '2026-12-09', kind: 'scale', value: 9 }];
    expect(periodMean(rows, 'erholung.akku', '2026-12-01', '2026-12-07')).toEqual({ mean: 5, days: 2 });
    expect(periodMean([], 'erholung.akku', '2026-12-01', '2026-12-07')).toEqual({ mean: null, days: 0 });
  });
  it('hard weeks: cut at your median, sentence only with 4 weeks each side and a clear gap', () => {
    const w = (hours, mean) => ({ monday: 'x', hours, mean, days: 5 });
    expect(weekEffect([w(5, 6), w(6, 6)]).state).toBe('few');
    const hard = [w(9, 3), w(10, 2.5), w(9.5, 3.5), w(11, 3)];
    const easy = [w(4, 6), w(5, 6.5), w(3, 7), w(4.5, 6)];
    const r = weekEffect([...hard, ...easy]);
    expect(r.state).toBe('ready');
    expect(r.hard.n).toBe(4);
    expect(r.easy.n).toBe(4);
    expect(r.hard.mean).toBeLessThan(r.easy.mean);
    expect(weekEffect([...hard, ...hard.map((x) => ({ ...x, hours: x.hours - 7, mean: 3 }))]).state).not.toBe('ready');
    expect(weekEffect([...easy.map((x) => w(x.hours + 6, 5)), ...easy.map((x) => w(x.hours, 5.2))]).state).toBe('close');
    // a week with fewer than three answer days does not count
    expect(weekEffect([...hard.map((x) => ({ ...x, days: 1 })), ...easy]).state).toBe('few');
  });
});

import { rideDays, sleepPattern, fahrtenLines } from '../src/lib/antworten/fahrten.js';

describe('Antworten: Fahrten nach kurzen Nächten', () => {
  const today = '2026-12-08';
  const mk = (n, sleepMin, feelWord) => new Map(Array.from({ length: n }, (_, i) => [`2026-11-${String(i + 1).padStart(2, '0')}`, { sleep: sleepMin(i), acts: [{ kind: 'bike', feelWord: feelWord(i) }] }]));
  it('rideDays keeps days with a ride answer and a night', () => {
    const table = new Map([
      ['2026-11-01', { sleep: 400, acts: [{ kind: 'bike', feelWord: 'hard' }] }],
      ['2026-11-02', { sleep: 400, acts: [{ kind: 'run', feelWord: 'hard' }] }],
      ['2026-11-03', { sleep: null, acts: [{ kind: 'bike', feelWord: 'good' }] }],
      ['2026-11-04', { sleep: 450, acts: [{ kind: 'bike' }] }],
    ]);
    expect(rideDays(table, today)).toEqual([{ day: '2026-11-01', feel: 8, sleep: 400 }]);
  });
  it('says harder after shorter nights, only with enough rides', () => {
    const list = rideDays(mk(12, (i) => (i < 6 ? 330 : 450), (i) => (i < 6 ? 'hard' : 'light')), today);
    const p = sleepPattern(list);
    expect(p.state).toBe('harder');
    expect(p.short.n).toBe(6);
    const lines = fahrtenLines(list, (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]), (x) => String(x));
    expect(lines).toHaveLength(1);
    expect(lines[0].id).toBe('fahrten.schlaf');
    expect(lines[0].text).toContain('harder');
    expect(sleepPattern(list.slice(0, 6)).state).toBe('few');
    expect(fahrtenLines(list.slice(0, 6), (s) => s)).toEqual([]);
  });
  it('close when both groups feel the same', () => {
    const list = rideDays(mk(12, (i) => (i < 6 ? 330 : 450), () => 'good'), today);
    expect(sleepPattern(list).state).toBe('close');
  });
});
