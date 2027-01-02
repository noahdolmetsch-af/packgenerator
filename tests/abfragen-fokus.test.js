// Bereich: Wi gaht's und Fragen
import { describe, it, expect } from 'vitest';
import { FOCUS_CORE, FOCUS_K, pickToday, dayNumber, equalRun } from '../src/lib/abfragen/fokus.js';
import { CORE_IDS } from '../src/lib/abfragen/kern.js';
import { roundQuestions, moreQuestions, dueList, perDay, configOf, setFocus, focusOf, restingNow, setDaily } from '../src/lib/abfragen.js';

const day = (n) => new Date(Date.UTC(2027, 0, 4 + n)).toISOString().slice(0, 10); // Monday 04.01.2027 on
const more = { since: '2026-12-01T00:00', density: 'more' };
const WEEKLY = (d) => ['freunde.runde', 'koerper.waage', 'visionen.vision', 'visionen.tour'].includes(d.q.id);

describe('Tagesauswahl (Noah «1a» 02.01.2027)', () => {
  it('the core questions are the same as the Frage des Moments', () => {
    expect(new Set(FOCUS_CORE)).toEqual(CORE_IDS);
  });
  it('the next day is the next window, every question of a round comes round', () => {
    const cands = Array.from({ length: 7 }, (_, i) => ({ id: `q${i}`, part: 'morning' }));
    expect(dayNumber('2027-01-05') - dayNumber('2027-01-04')).toBe(1);
    const seen = new Map();
    for (let n = 0; n < 7; n++) {
      const p = pickToday(cands, day(n));
      expect(p.size).toBe(FOCUS_K.morning);
      for (const id of p) seen.set(id, (seen.get(id) ?? 0) + 1);
    }
    expect(seen.size).toBe(7);
    expect([...seen.values()].every((k) => k >= 3)).toBe(true); // 7 days x 3 = 21 places for 7 questions
    expect([...pickToday(cands, day(3))]).toEqual([...pickToday(cands, day(3))]); // the same all day, on every device
  });
  it('the rounds ask the core questions and a few, the rest waits under «More questions»', () => {
    for (let n = 0; n < 10; n++) {
      const m = roundQuestions(more, 'morning', day(n)).filter((d) => !WEEKLY(d));
      const e = roundQuestions(more, 'evening', day(n)).filter((d) => !WEEKLY(d));
      expect(m.length).toBeLessThanOrEqual(2 + FOCUS_K.morning + 1); // + akku/stimmung asked again in the round of their later time
      expect(e.length).toBeLessThanOrEqual(4 + FOCUS_K.evening);
      const ids = new Set(e.map((d) => d.q.id));
      expect(ids.has('spass.stimmung') && ids.has('erreicht.zufrieden')).toBe(true);
      const offered = new Set(moreQuestions(more, 'evening', day(n)).map((d) => d.q.id));
      expect([...offered].some((id) => !ids.has(id) && id !== 'erholung.schlaf')).toBe(true);
    }
  });
  it('every question that is on comes round within two weeks', () => {
    const seen = new Set();
    for (let n = 0; n < 14; n++) for (const part of ['morning', 'midday', 'evening']) for (const d of roundQuestions(more, part, day(n))) seen.add(d.q.id);
    const all = new Set();
    const off = setFocus(more, false);
    for (const part of ['morning', 'midday', 'evening']) for (const d of roundQuestions(off, part, day(0))) all.add(d.q.id);
    const missing = [...all].filter((id) => !seen.has(id) && !WEEKLY({ q: { id } }));
    expect(missing).toEqual([]);
  });
  it('switched off, everything that is on asks every day, as before', () => {
    const off = setFocus(more, false);
    expect(focusOf(off)).toBe(false);
    expect(focusOf(more)).toBe(true);
    expect(focusOf(setFocus(off, true))).toBe(true);
    expect(focusOf({ density: 'low' })).toBe(false); // «Few» asks everything that is on
    expect(focusOf(null)).toBe(false);
    expect(focusOf({ density: 'all' })).toBe(true);
    expect(focusOf({ density: 'low', focus: true })).toBe(true);
    expect(roundQuestions({ since: more.since, density: 'low' }, 'evening', day(0)).length).toBe(roundQuestions({ since: more.since, density: 'low', focus: false }, 'evening', day(0)).length);
    expect(roundQuestions(off, 'evening', day(0)).length).toBeGreaterThan(20);
    expect(perDay(off)).toBeGreaterThan(perDay(more));
  });
  it('the window asks only what is today\'s', () => {
    const on = dueList(more, [], `${day(0)}T21:00`).length;
    const off = dueList(setFocus(more, false), [], `${day(0)}T21:00`).length;
    expect(on).toBeLessThan(off);
  });
  it('your own questions and the rules of the data always ask', () => {
    const own = [{ id: 'own.1', area: 'eigene', text: 'Was gibt es?', form: { kind: 'text' }, every: { kind: 'daily', time: '20:00' } }];
    for (let n = 0; n < 5; n++) expect(roundQuestions({ ...more, own }, 'evening', day(n)).some((d) => d.q.id === 'own.1')).toBe(true);
  });
});

describe('Ruhende Fragen (Noah «3a» 02.01.2027)', () => {
  const rowsOf = (qid, values, start = 0) => values.map((value, i) => ({ qid, day: day(start + i), at: `${day(start + i)}T08:00`, value }));
  const bc = { ...more, q: {} };
  it('five equal answers in a row rest, a different one ends it', () => {
    expect(equalRun(rowsOf('erholung.traum', [['nothing'], ['nothing'], ['nothing'], ['nothing'], ['nothing']]), 'erholung.traum').n).toBe(5);
    expect(Object.keys(restingNow(bc, rowsOf('erholung.traum', [['nothing'], ['nothing'], ['nothing'], ['nothing'], ['nothing']])))).toEqual(['erholung.traum']);
    expect(restingNow(bc, rowsOf('erholung.traum', [['nothing'], ['nothing'], ['nothing'], ['nothing'], ['nice'], ['nothing']]))).toEqual({}); // the newest run is 1
    expect(restingNow(bc, rowsOf('erholung.traum', [['nothing'], ['nothing'], ['nothing'], ['nothing']]))).toEqual({}); // only four
    expect(equalRun([{ qid: 'ziele.ziel', day: day(0), value: 'Tennis' }, { qid: 'ziele.ziel', day: day(1), value: 'Tennis' }], 'ziele.ziel').n).toBe(0); // a sentence is never equal
  });
  it('the core questions never rest', () => {
    expect(restingNow(bc, rowsOf('erholung.schlaf', [8, 8, 8, 8, 8, 8]))).toEqual({});
  });
  it('a rested question asks on one weekday a week, «Daily again» puts it back', () => {
    const rows = rowsOf('erholung.traum', [['nothing'], ['nothing'], ['nothing'], ['nothing'], ['nothing']]);
    const d0 = day(10);
    const asked = Array.from({ length: 14 }, (_, n) => roundQuestions(setFocus(bc, false), 'morning', day(10 + n), rows).some((d) => d.q.id === 'erholung.traum'));
    expect(asked.filter(Boolean).length).toBe(2);
    const back = setDaily(setFocus(bc, false), 'erholung.traum', true);
    expect(roundQuestions(back, 'morning', d0, rows).some((d) => d.q.id === 'erholung.traum')).toBe(true);
    expect(restingNow(back, rows)).toEqual({});
    expect(configOf(setDaily(back, 'erholung.traum', false)).daily).toEqual([]);
  });
  it('the window leaves a rested question out on the other days', () => {
    const rows = rowsOf('erholung.traum', [['nothing'], ['nothing'], ['nothing'], ['nothing'], ['nothing']]);
    let n = 0;
    for (let i = 0; i < 7; i++) if (dueList(setFocus(bc, false), rows, `${day(10 + i)}T08:00`).some((x) => x.q.id === 'erholung.traum')) n++;
    expect(n).toBe(1);
  });
});
