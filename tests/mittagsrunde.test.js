// Bereich: Wi gaht's und Fragen
// «Mittagsrunde» (Noah «1a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): the third round at 13:00 for what asks between 11:00 and 17:59.
// Fictional data only.
import { describe, it, expect } from 'vitest';
import { roundQuestions, roundTime, setOn, moreQuestions } from '../src/lib/abfragen.js';
import { eveningItems } from '../src/lib/home/AbendRunde.svelte';
import { dailyItems, DAILY } from '../src/lib/push/taeglich.js';
import { MIDDAY_IDS } from '../src/lib/abfragen/erinnerung.js';

const day = '2026-12-14';
const ids = (rows) => rows.map((d) => d.q.id);
const tr = (s) => s.replace(/\|[a-z]+$/, '');

describe('Mittagsrunde', () => {
  it('between 11:00 and 17:59 a question asks at 13:00; the morning and the evening keep theirs', () => {
    expect(roundTime('12:00', null)).toBe('13:00');
    expect(roundTime('17:59', null)).toBe('13:00');
    expect(roundTime('18:00', null)).toBe('20:30');
    expect(roundTime('10:59', null)).toBe('07:00');
  });
  it('the round has the battery and the mood at the start; the evening still asks the mood and the battery', () => {
    expect(ids(roundQuestions(null, 'midday', day)).sort()).toEqual([...MIDDAY_IDS].sort());
    expect(ids(roundQuestions(null, 'evening', day))).toEqual(expect.arrayContaining(['spass.stimmung', 'erholung.akku']));
    expect(ids(roundQuestions(null, 'morning', day))).not.toContain('spass.stimmung');
  });
  it('a question switched on that asks at noon joins the midday round', () => {
    const c = setOn(null, 'achtsamkeit.kopf', true, `${day}T06:00`);
    expect(ids(roundQuestions(c, 'midday', day))).toContain('achtsamkeit.kopf');
    expect(ids(roundQuestions(c, 'evening', day))).not.toContain('achtsamkeit.kopf');
    // the pages are the morning and the evening: a switched-off question of the middle of the day is offered on the evening page
    expect(moreQuestions(null, 'evening', day).map((d) => d.q.id)).toContain('achtsamkeit.schultern');
    expect(moreQuestions(null, 'morning', day).map((d) => d.q.id)).not.toContain('achtsamkeit.schultern');
  });
  it('the card asks the mood first, then the battery', () => {
    const items = eveningItems({ cfg: null, today: day, part: 'midday' });
    expect(items.map((x) => x.q.id)).toEqual(['spass.stimmung', 'erholung.akku']);
    expect(items.every((x) => !x.done)).toBe(true);
    const done = eveningItems({ cfg: null, today: day, part: 'midday', answers: [{ day, qid: 'spass.stimmung', value: 4, at: `${day}T13:05` }] });
    expect(done.find((x) => x.q.id === 'spass.stimmung').done).toBe(true);
  });
  it('the message of 13:00 sits in «Täglich», off until switched on, left out after an answer at noon', () => {
    expect(DAILY.find((e) => e.kind === 'qmidday').std).toBe('13:00');
    const base = { today: day, nowHm: '05:00', ahead: 2, tr, data: { settings: {} } };
    expect(dailyItems({ ...base, on: () => false })).toEqual([]);
    const items = dailyItems({ ...base, on: (k) => k === 'qmidday' }).filter((x) => !x.key.startsWith('follow:'));
    expect(items.map((x) => x.hm)).toEqual(['13:00', '13:00', '13:00']);
    const done = dailyItems({ ...base, on: (k) => k === 'qmidday', data: { settings: {}, qmiddayDone: true } }).filter((x) => !x.key.startsWith('follow:'));
    expect(done.map((x) => x.day)).toEqual(['2026-12-15', '2026-12-16']);
  });
});
