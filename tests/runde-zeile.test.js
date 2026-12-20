// Bereich: Wi gaht's und Fragen
// «Runden-Zeile» (Noah «3a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): the line on top of Heute says which round is open and how many
// questions wait. Fictional data only.
import { describe, it, expect } from 'vitest';
import { roundLine, ROUND_NAME } from '../src/lib/home/runde-zeile.js';
import { setOn, QUESTION } from '../src/lib/abfragen.js';

const today = '2026-12-14';
const base = { today, cfg: { since: '2026-12-01T00:00', q: {}, own: [] }, answers: [], checks: [], snooze: {} };
const at = (hm) => `${today}T${hm}`;
const answer = (qid, hm = '13:05') => ({ id: `a-${qid}`, qid, day: today, at: at(hm), value: 6 });

describe('Runden-Zeile', () => {
  it('names the round of the clock and counts the questions that wait', () => {
    expect(roundLine({ ...base, now: at('07:30') })).toMatchObject({ part: 'morning' });
    expect(roundLine({ ...base, now: at('13:10') })).toMatchObject({ part: 'midday', n: 2 });
    expect(roundLine({ ...base, now: at('19:00') }).part).toBe('evening');
    expect(typeof roundLine({ ...base, now: at('13:10') }).first.id).toBe('string');
    expect(Object.keys(ROUND_NAME)).toEqual(['morning', 'midday', 'evening']);
  });
  it('counts down while you answer and is gone when the round is done', () => {
    expect(roundLine({ ...base, now: at('13:10'), answers: [answer('spass.stimmung')] })).toMatchObject({ part: 'midday', n: 1 });
    expect(roundLine({ ...base, now: at('13:10'), answers: [answer('spass.stimmung'), answer('erholung.akku')] })).toBeNull();
  });
  it('a question put away does not wait, and «Heute nicht» of the strip puts the whole line away', () => {
    const snooze = { 'spass.stimmung': `${today}T23:59` };
    expect(roundLine({ ...base, now: at('13:10'), snooze })).toMatchObject({ part: 'midday', n: 1 });
    const off = setOn(setOn(base.cfg, 'spass.stimmung', false, at('00:00')), 'erholung.akku', false, at('00:00'));
    expect(roundLine({ ...base, now: at('13:10'), cfg: off })).toBeNull();
    expect(QUESTION['spass.stimmung']).toBeTruthy();
  });
  it('there is no line without the fixed rounds', () => {
    const cfg = { ...base.cfg, rounds: { on: false } };
    expect(roundLine({ ...base, now: at('13:10'), cfg })).toBeNull();
  });
});
