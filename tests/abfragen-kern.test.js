// Bereich: Wi gaht's und Fragen
// «Frage des Moments» (Noah 30.11.2026 «1-5a»): the rules behind the one-tap strip on Heute and the core questions first.
// Fictional data only; days by calendar arithmetic.
import { describe, it, expect } from 'vitest';
import { CORE, CORE_IDS, SHORT, MIN_USUAL, coreFirst, usualOf, momentOf, momentPart, waitFor, SERIES_KEY, WAIT_NAME } from '../src/lib/abfragen/kern.js';
import { QUESTION, ON_AT_START, ROTATING, rotatePool, settingOf, skipToday } from '../src/lib/abfragen.js';
import { addDays } from '../src/lib/flow.js';
import DE from '../src/lib/i18n/de/frage-moment.js';
import { MIN_DAYS } from '../src/lib/erkenntnisse.js';

const D0 = '2026-10-09'; // a Friday
const d = (n) => addDays(D0, n);
const row = (qid, day, value) => ({ qid, day, value, at: `${day}T08:00` });

describe('the four core questions', () => {
  it('exist, are on at the start and have a short name with German text', () => {
    expect(CORE_IDS.size).toBe(4);
    for (const id of CORE_IDS) {
      expect(QUESTION[id]).toBeTruthy();
      expect(ON_AT_START.has(id)).toBe(true);
      expect(DE[SHORT[id]]).toBeTruthy();
    }
    expect(Object.values(DE).filter((v) => /ß/.test(v))).toEqual([]);
  });

  it('the evening has about eight questions, the demoted ones come as «Frage des Tages» and stay switchable', () => {
    expect(ON_AT_START.size).toBe(22); // 19, plus food, late dinner and how demanding the day was (Noah «1-5a» 19.12.2026)
    for (const id of ROTATING) {
      expect(QUESTION[id]).toBeTruthy();
      expect(ON_AT_START.has(id)).toBe(false);
      expect(settingOf({ q: { [id]: { on: true } } }, QUESTION[id]).on).toBe(true);
    }
    const ids = rotatePool(null).map((x) => x.id);
    for (const id of ROTATING) expect(ids).toContain(id);
    // a demoted question that is switched on by hand leaves the rotation
    expect(rotatePool({ q: { 'erholung.kaffee': { on: true } } }).map((x) => x.id)).not.toContain('erholung.kaffee');
  });
});

describe('coreFirst', () => {
  const rows = ['erholung.kaffee', 'erholung.akku', 'spass.coolstes', 'erreicht.zufrieden', 'spass.stimmung', 'erholung.schlaf'].map((id) => ({ q: { id } }));
  const order = (part) => coreFirst(rows, part).map((x) => x.q.id);
  it('puts sleep and battery first in the morning, the rest keeps its order', () => {
    expect(order('morning')).toEqual(['erholung.schlaf', 'erholung.akku', 'erholung.kaffee', 'spass.coolstes', 'erreicht.zufrieden', 'spass.stimmung']);
  });
  it('puts mood and satisfaction first in the evening', () => {
    expect(order('evening').slice(0, 3)).toEqual(['spass.stimmung', 'erreicht.zufrieden', 'erholung.akku']);
    expect(order('evening').slice(3)).toEqual(['erholung.kaffee', 'spass.coolstes', 'erholung.schlaf']);
  });
  it('changes nothing for an empty list', () => {
    expect(coreFirst([], 'evening')).toEqual([]);
    expect(coreFirst()).toEqual([]);
  });
});

describe('usualOf', () => {
  it('is null under five days and the mean of the 30 days before today from then on', () => {
    const few = [0, 1, 2, 3].map((i) => row('erholung.akku', d(-1 - i), 6));
    expect(usualOf(few, 'erholung.akku', D0)).toBe(null);
    const rows = [2, 4, 6, 8, 10].map((v, i) => row('erholung.akku', d(-1 - i), v));
    expect(MIN_USUAL).toBe(5);
    expect(usualOf(rows, 'erholung.akku', D0)).toEqual({ mean: 6, n: 5 });
  });
  it('ignores today and days older than 30', () => {
    const rows = [...[1, 2, 3, 4, 5].map((i) => row('erholung.akku', d(-i), 4)), row('erholung.akku', D0, 10), row('erholung.akku', d(-40), 10)];
    expect(usualOf(rows, 'erholung.akku', D0)).toEqual({ mean: 4, n: 5 });
  });
});

describe('momentOf', () => {
  const at = (hm, day = D0) => `${day}T${hm}`;
  const ask = (hm, extra = {}) => momentOf({ now: at(hm), today: D0, cfg: null, ...extra });
  it('asks sleep first in the morning, then the battery, one at a time', () => {
    const m = ask('07:30');
    expect(m.part).toBe('morning');
    expect(m.items.map((x) => x.q.id)).toEqual(CORE.morning);
    expect(m.next.q.id).toBe('erholung.schlaf');
    expect(m.left).toBe(2);
    const after = ask('07:31', { answers: [row('erholung.schlaf', D0, 8)] });
    expect(after.next.q.id).toBe('erholung.akku');
    expect(after.items[0]).toMatchObject({ done: true, value: 8 });
  });
  it('keeps asking the morning questions during the day, the evening ones from 18:00', () => {
    expect(ask('14:00').part).toBe('morning');
    expect(ask('17:59').part).toBe('morning');
    const e = ask('18:00');
    expect(e.part).toBe('evening');
    expect(e.items.map((x) => x.q.id)).toEqual(CORE.evening);
  });
  it('shows nothing after midnight and before five', () => {
    expect(ask('00:30')).toBe(null);
    expect(ask('03:00')).toBe(null);
    expect(ask('05:00').part).toBe('morning');
  });
  it('is done when everything is answered: no next, nothing left', () => {
    const m = ask('19:00', { answers: [row('spass.stimmung', D0, 6), row('erreicht.zufrieden', D0, 4)] });
    expect(m.next).toBe(null);
    expect(m.left).toBe(0);
    expect(m.items.every((x) => x.done)).toBe(true);
  });
  it('the last answer of the day counts', () => {
    const m = ask('19:00', { answers: [{ ...row('spass.stimmung', D0, 2), at: at('18:05') }, { ...row('spass.stimmung', D0, 8), at: at('18:20') }] });
    expect(m.items[0]).toMatchObject({ done: true, value: 8 });
  });
  it('a question switched off stays away', () => {
    const cfg = { q: { 'erholung.schlaf': { on: false } } };
    const m = ask('07:30', { cfg });
    expect(m.items.map((x) => x.q.id)).toEqual(['erholung.akku']);
    const none = ask('07:30', { cfg: { q: { 'erholung.schlaf': { on: false }, 'erholung.akku': { on: false } } } });
    expect(none).toBe(null);
  });
  it('«Heute nicht» puts the question away for today, tomorrow it asks again', () => {
    const snooze = skipToday({}, 'erholung.schlaf', at('07:30'));
    const m = ask('07:31', { snooze });
    expect(m.items[0]).toMatchObject({ skipped: true, done: false });
    expect(m.next.q.id).toBe('erholung.akku');
    expect(m.left).toBe(1);
    const tomorrow = momentOf({ now: at('07:30', d(1)), today: d(1), cfg: null, snooze });
    expect(tomorrow.items[0].skipped).toBe(false);
    expect(tomorrow.next.q.id).toBe('erholung.schlaf');
  });
  it('names your usual value from five days with an answer', () => {
    const rows = [1, 2, 3, 4, 5].map((i) => row('erholung.akku', d(-i), 6));
    const m = ask('08:00', { answers: [...rows, row('erholung.akku', D0, 8)] });
    expect(m.items.find((x) => x.q.id === 'erholung.akku').usual).toEqual({ mean: 6, n: 5 });
    expect(m.items.find((x) => x.q.id === 'erholung.schlaf').usual).toBe(null);
  });
  it('returns null without a time or a day', () => {
    expect(momentOf({})).toBe(null);
    expect(momentOf({ now: at('08:00') })).toBe(null);
  });
});

describe('momentPart', () => {
  it('names the part of the day: morning 05:00 to 17:59, evening from 18:00, nothing after midnight', () => {
    expect(momentPart('2026-10-09T05:00')).toBe('morning');
    expect(momentPart('2026-10-09T17:59')).toBe('morning');
    expect(momentPart('2026-10-09T18:00')).toBe('evening');
    expect(momentPart('2026-10-09T23:59')).toBe('evening');
    expect(momentPart('2026-10-09T03:00')).toBe(null);
    expect(momentPart('')).toBe(null);
  });
});

describe('waitFor: what the answers bring', () => {
  const w = (x, y, n) => ({ x, y, n });
  it('knows a series key for each core question and a name for it', () => {
    for (const id of CORE_IDS) {
      expect(SERIES_KEY[id]).toBeTruthy();
      expect(WAIT_NAME[SERIES_KEY[id]]).toBeTruthy();
    }
  });
  it('picks the waiting link with the most days that one of the answered questions feeds', () => {
    const waiting = [w('sleepFelt', 'mood', 9), w('battery', 'hrv', 11), w('steps', 'rhr', 13)];
    expect(waitFor(waiting, ['erholung.schlaf', 'erholung.akku'], MIN_DAYS)).toEqual({ x: 'battery', y: 'hrv', n: 11, left: MIN_DAYS - 11 });
    expect(waitFor(waiting, ['erholung.schlaf'], MIN_DAYS)).toEqual({ x: 'sleepFelt', y: 'mood', n: 9, left: MIN_DAYS - 9 });
  });
  it('leaves out links that no answered question feeds, ready ones and ones it cannot name', () => {
    expect(waitFor([w('steps', 'rhr', 12)], ['erholung.akku'], MIN_DAYS)).toBe(null);
    expect(waitFor([w('battery', 'mood', MIN_DAYS)], ['erholung.akku'], MIN_DAYS)).toBe(null);
    expect(waitFor([w('battery', 'rainMm', 10)], ['erholung.akku'], MIN_DAYS)).toBe(null);
    expect(waitFor([], ['erholung.akku'], MIN_DAYS)).toBe(null);
    expect(waitFor(undefined, undefined)).toBe(null);
  });
  it('names an own number question by its text', () => {
    expect(waitFor([w('own:abc', 'mood', 8)], ['spass.stimmung'], MIN_DAYS, { 'own:abc': 'Kaffee' })).toMatchObject({ x: 'own:abc', left: MIN_DAYS - 8 });
    expect(waitFor([w('own:abc', 'mood', 8)], ['spass.stimmung'], MIN_DAYS, {})).toBe(null);
  });
});
