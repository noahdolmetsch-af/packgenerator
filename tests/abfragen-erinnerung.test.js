// Bereich: Wi gaht's und Fragen
// «Eine freiwillige Erinnerung aufs Handy» (Noah 30.11.2026 «1-5a», Datenanalyse Teil D): the offer after three evenings,
// the time, «No, thanks» and the days that get a message. Fictional data only; days by calendar arithmetic.
import { describe, it, expect } from 'vitest';
import { CORE } from '../src/lib/abfragen/kern.js';
import { REMIND_KEY, EVENING_IDS, STD_AT, remindOf, withAt, declined, eveningTimes, offerOf, remindDays } from '../src/lib/abfragen/erinnerung.js';
import { buildList, KINDS, PUSH_GROUPS, atMs } from '../src/lib/push/schedule.js';
import { addDays } from '../src/lib/flow.js';
import DE from '../src/lib/i18n/de/frage-moment.js';

const D0 = '2026-10-09';
const d = (n) => addDays(D0, n);
const ev = (day, hm, qid = 'spass.stimmung') => ({ qid, day, value: 4, at: `${day}T${hm}` });

describe('the evening questions', () => {
  it('are the same as the evening core questions of the strip', () => {
    expect([...EVENING_IDS].sort()).toEqual([...CORE.evening].sort());
  });
  it('count the first answer of each day from 18:00 on', () => {
    const t = eveningTimes([ev(d(0), '20:40'), ev(d(0), '20:10', 'erreicht.zufrieden'), ev(d(1), '17:30'), ev(d(2), '21:05'), { qid: 'bewegung.x', day: d(3), at: `${d(3)}T20:00` }]);
    expect(t).toEqual([{ day: d(0), min: 20 * 60 + 10 }, { day: d(2), min: 21 * 60 + 5 }]);
  });
});

describe('the offer', () => {
  const three = [ev(d(0), '20:40'), ev(d(1), '20:50'), ev(d(2), '21:10')];
  it('needs three evenings with an answer', () => {
    expect(offerOf({ answers: three.slice(0, 2), today: d(3) })).toBeNull();
    expect(offerOf({ answers: three, today: d(3) })).not.toBeNull();
  });
  it('names a time 15 minutes before the usual answer, on a step of 15', () => {
    expect(offerOf({ answers: three, today: d(3) })).toEqual({ at: '20:30' }); // middle 20:50 → 20:35 → 20:30
  });
  it('stays between 18:00 and 22:45', () => {
    const early = [ev(d(0), '18:05'), ev(d(1), '18:10'), ev(d(2), '18:20')];
    expect(offerOf({ answers: early, today: d(3) }).at).toBe('18:00');
    const late = [ev(d(0), '23:40'), ev(d(1), '23:50'), ev(d(2), '23:55')];
    expect(offerOf({ answers: late, today: d(3) }).at).toBe('22:45');
  });
  it('is not made when it is already on', () => {
    expect(offerOf({ answers: three, today: d(3), on: true })).toBeNull();
  });
  it('waits 30 days after «No, thanks» and then comes again', () => {
    const rec = declined(null, d(3));
    expect(offerOf({ answers: three, rec, today: d(20) })).toBeNull();
    expect(offerOf({ answers: three, rec, today: d(33) })).not.toBeNull();
  });
});

describe('the record', () => {
  it('is made safe', () => {
    expect(remindOf(null)).toEqual({ at: '', no: '' });
    expect(remindOf({ at: '25:00', no: 'x' })).toEqual({ at: '', no: '' });
    expect(withAt({ no: d(1) }, '19:45')).toEqual({ at: '19:45', no: d(1) });
    expect(withAt(null, 'bad').at).toBe(STD_AT);
    expect(REMIND_KEY).toBe('momentRemind');
  });
});

describe('the days that get a message', () => {
  it('starts today while the time is ahead and no evening question is answered', () => {
    const r = remindDays({ rec: { at: '20:30' }, today: d(0), nowHm: '19:00' });
    expect(r.at).toBe('20:30');
    expect(r.days).toHaveLength(15);
    expect(r.days[0]).toBe(d(0));
  });
  it('leaves today out when the time has passed or an evening question is answered', () => {
    expect(remindDays({ rec: { at: '20:30' }, today: d(0), nowHm: '20:30' }).days[0]).toBe(d(1));
    expect(remindDays({ rec: { at: '20:30' }, today: d(0), nowHm: '19:00', answeredToday: true }).days[0]).toBe(d(1));
  });
  it('takes the evening round time when nothing is set', () => {
    expect(remindDays({ today: d(0) }).at).toBe(STD_AT);
  });
});

describe('the phone message', () => {
  const now = new Date(2026, 9, 20, 10, 0);
  const only = (over = {}) => ({ trips: [], repairs: [], bikes: [], now, settings: { push: { on: true, kinds: { fog: false, moment: true } }, momentRemind: { at: '20:15' }, ...over.settings }, ...over.data });
  it('comes every day at the set time, with the title and one line', () => {
    const l = buildList(only());
    expect(l.items[0].key).toBe('moment:2026-10-20');
    expect(l.items[0].at).toBe(atMs('2026-10-20', '20:15'));
    expect(l.items[0].url).toBe('#/');
    // the follow-up («Runde noch offen», 90 minutes later) has its own rows (key follow:…); here only the message of the evening itself counts
    expect(l.items.filter((i) => !String(i.key).startsWith('follow:'))).toHaveLength(14); // the 15th 20:15 is past 14 days from 10:00
  });
  it('leaves a day out that is answered already, and sends nothing when switched off', () => {
    expect(buildList(only({ data: { momentDone: true } })).items[0].key).toBe('moment:2026-10-21');
    expect(buildList(only({ settings: { push: { on: true, kinds: { fog: false, moment: false } } } })).items).toEqual([]);
  });
  it('is one kind in exactly one group with German text', () => {
    const k = KINDS.find((x) => x.key === 'moment');
    expect(k).toBeTruthy();
    expect(PUSH_GROUPS.filter((g) => g.keys.includes('moment'))).toHaveLength(1);
    for (const x of ['Evening question', k.hint, 'How are you?|reminder', 'One tap: how was your day?', 'Time of the message']) expect(DE[x], x).toBeTruthy();
  });
});
