// Bereich: Wi gaht's und Fragen
// «Und gestern Abend?» und die Knöpfe in der Morgen-Mitteilung (Noah «1-5a» 19.12.2026, Frage 2a): the rules that ask a missed evening the next
// morning, and the taps of the morning message that wait in a small inbox. Fictional data only; days by calendar arithmetic.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CORE, gesternOf, gesternKey, gesternId, GESTERN_UNTIL_HOUR, GESTERN_RECENT_DAYS } from '../src/lib/abfragen/kern.js';
import { rowsOfInbox } from '../src/lib/push/inbox.js';
import { addDays } from '../src/lib/flow.js';
import { DAILY } from '../src/lib/push/taeglich.js';
import DE from '../src/lib/i18n/de/stimmung-nachtragen.js';

const D0 = '2026-10-09';
const d = (n) => addDays(D0, n);
const row = (qid, day, value, extra = {}) => ({ id: `ab-${qid}-${day}`, qid, day, value, at: `${day}T21:00`, ...extra });
const recent = [row('spass.stimmung', d(-3), 6)];
const at = (hm, day = D0) => `${day}T${hm}`;

describe('«Und gestern Abend?»', () => {
  it('asks the two evening questions for yesterday in the morning when yesterday evening stayed open', () => {
    const g = gesternOf({ now: at('08:00'), today: D0, answers: recent });
    expect(g.day).toBe(d(-1));
    expect(g.items.map((x) => x.q.id)).toEqual(CORE.evening);
    expect(g.next.q.id).toBe('spass.stimmung');
    expect(g.left).toBe(2);
  });

  it('only in the morning until noon, never in the evening or after midnight', () => {
    expect(gesternOf({ now: at('11:59'), today: D0, answers: recent })).not.toBeNull();
    expect(gesternOf({ now: at(`${GESTERN_UNTIL_HOUR}:00`), today: D0, answers: recent })).toBeNull();
    expect(gesternOf({ now: at('19:00'), today: D0, answers: recent })).toBeNull();
    expect(gesternOf({ now: at('02:00'), today: D0, answers: recent })).toBeNull();
  });

  it('who did not answer an evening question in the last 14 days is not asked', () => {
    expect(gesternOf({ now: at('08:00'), today: D0, answers: [] })).toBeNull();
    expect(gesternOf({ now: at('08:00'), today: D0, answers: [row('spass.stimmung', d(-GESTERN_RECENT_DAYS - 1), 6)] })).toBeNull();
    expect(gesternOf({ now: at('08:00'), today: D0, answers: [row('erholung.schlaf', d(-2), 6)] })).toBeNull(); // a morning answer does not count
  });

  it('an evening answered yesterday is not asked again; a question put away yesterday evening neither', () => {
    const g = gesternOf({ now: at('08:00'), today: D0, answers: [...recent, row('spass.stimmung', d(-1), 7)] });
    expect(g.items.map((x) => x.q.id)).toEqual(['erreicht.zufrieden']);
    const put = gesternOf({ now: at('08:00'), today: D0, answers: recent, snooze: { 'spass.stimmung': `${d(-1)}T23:59`, 'erreicht.zufrieden': `${d(-1)}T23:59` } });
    expect(put).toBeNull();
  });

  it('a late answer shows as done; «Nicht jetzt» puts the rest away for today only', () => {
    const late = row('spass.stimmung', d(-1), 5, { id: gesternId('spass.stimmung', d(-1)), at: null });
    const g = gesternOf({ now: at('08:00'), today: D0, answers: [...recent, late] });
    expect(g.items.find((x) => x.q.id === 'spass.stimmung')).toMatchObject({ done: true, value: 5 });
    expect(g.next.q.id).toBe('erreicht.zufrieden');
    const away = { [gesternKey('erreicht.zufrieden')]: `${D0}T23:59` };
    const h = gesternOf({ now: at('08:00'), today: D0, answers: [...recent, late], snooze: away });
    expect(h.next).toBeNull();
    expect(h.left).toBe(0);
    expect(gesternOf({ now: at('08:00'), today: D0, answers: recent, snooze: away }).next.q.id).toBe('spass.stimmung');
    // the next day the key of yesterday is old: it does not hold back
    expect(gesternOf({ now: at('08:00', d(1)), today: d(1), answers: recent, snooze: away })).not.toBeNull();
  });

  it('a question switched off is not asked; the old daily check counts as an evening answer', () => {
    const cfg = { q: { 'spass.stimmung': { on: false }, 'erreicht.zufrieden': { on: false } } };
    expect(gesternOf({ now: at('08:00'), today: D0, answers: recent, cfg })).toBeNull();
    const g = gesternOf({ now: at('08:00'), today: D0, answers: [], checks: [{ day: d(-2), mood: 6 }] });
    expect(g?.items.length).toBe(2);
  });

  it('has German for every new text', () => {
    for (const k of ['And yesterday evening?', 'Not now|gestern', '{name} yesterday evening: {v}']) expect(DE[k]).toBeTruthy();
  });
});

describe('the two buttons in the morning message', () => {
  it('the worker gives the morning message «Gut» and «Müde» and keeps the battery 7 or 3', () => {
    const sw = readFileSync(new URL('../public/push-sw.js', import.meta.url), 'utf8');
    expect(DAILY.find((e) => e.id === 'morning').url).toBe('#/check/morning');
    expect(sw).toContain("const MORNING_URL = '#/check/morning'");
    expect(sw).toContain("'akku-gut': 7");
    expect(sw).toContain("'akku-muede': 3");
    expect(sw).toContain("title: de ? 'Müde' : 'Tired'");
  });

  it('a waiting tap becomes the core answer of that day; an answer already given wins; nonsense is dropped', () => {
    const items = [
      { id: `akku-${D0}`, qid: 'erholung.akku', value: 7, at: `${D0}T07:46` },
      { id: 'x1', qid: 'nope', value: 7, at: `${D0}T07:46` },
      { id: 'x2', qid: 'erholung.akku', value: 11, at: `${D0}T07:46` },
      { id: 'x3', qid: 'erholung.akku', value: 3, at: 'gestern' },
    ];
    const rows = rowsOfInbox(items);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: `ab-kern-erholung.akku-${D0}`, qid: 'erholung.akku', day: D0, value: 7, at: `${D0}T07:46` });
    expect(rowsOfInbox(items, (id) => id === `ab-kern-erholung.akku-${D0}`)).toEqual([]);
  });
});
