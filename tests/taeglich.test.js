// Bereich: Wi gaht's und Fragen
// «Täglich» (Noah 13.12.2026 «4a»): the daily messages from the one place push/taeglich.js; the same time becomes one message.
import { describe, it, expect } from 'vitest';
import { DAILY, DAILY_KINDS, dailyItems, FOLLOW_MIN, hmAfter } from '../src/lib/push/taeglich.js';
import { KINDS, PUSH_GROUPS } from '../src/lib/push/schedule.js';
import { CORE } from '../src/lib/abfragen/kern.js';
import { MORNING_IDS } from '../src/lib/abfragen/erinnerung.js';

const tr = (s) => s.replace(/\|[a-z]+$/, '');
const on = (...kinds) => (k) => kinds.includes(k);
// the follow-up messages («Nachfassen») have their own tests at the end
const plain = (o) => dailyItems(o).filter((x) => !x.key.startsWith('follow:'));
const base = { today: '2026-12-14', nowHm: '05:00', ahead: 2, tr };

describe('Täglich', () => {
  it('every entry has a switch in KINDS and the morning ids are the core questions', () => {
    for (const e of DAILY) expect(KINDS.some((k) => k.key === e.kind)).toBe(true);
    expect([...MORNING_IDS].sort()).toEqual([...CORE.morning].sort());
    for (const k of DAILY_KINDS) expect(PUSH_GROUPS.some((g) => g.keys.includes(k))).toBe(true);
  });
  it('the morning comes at 6:45 until you set a time, the evening at 20:30', () => {
    const items = plain({ ...base, on: on('qmorning', 'moment'), data: { settings: {} } });
    expect(items.filter((x) => x.key.startsWith('qmorning:')).map((x) => x.hm)).toEqual(['06:45', '06:45', '06:45']);
    expect(items.filter((x) => x.key.startsWith('moment:')).map((x) => x.hm)).toEqual(['20:30', '20:30', '20:30']);
  });
  it('a switched off kind gives nothing, a day answered gives no message today, a passed time none today', () => {
    expect(plain({ ...base, on: on(), data: { settings: {} } })).toEqual([]);
    const done = plain({ ...base, on: on('qmorning'), data: { settings: {}, qmorningDone: true } });
    expect(done.map((x) => x.day)).toEqual(['2026-12-15', '2026-12-16']);
    const late = plain({ ...base, nowHm: '07:00', on: on('qmorning'), data: { settings: {} } });
    expect(late.map((x) => x.day)).toEqual(['2026-12-15', '2026-12-16']);
  });
  it('your own time is used', () => {
    const items = plain({ ...base, on: on('qmorning'), data: { settings: { qmorningRemind: { at: '07:10' } } } });
    expect(items[0].hm).toBe('07:10');
  });
  it('two entries at the same time become one message', () => {
    const entries = [...DAILY, { id: 'med', kind: 'med', rec: 'medRemind', std: '06:45', title: 'Meditation|reminder', body: 'Early sitting?', url: '#/flow', doneKey: 'medDone' }];
    const items = plain({ ...base, entries, on: on('qmorning', 'med'), data: { settings: {} } });
    expect(items).toHaveLength(3);
    expect(items[0].key).toBe('taeglich:2026-12-14:06:45');
    expect(items[0].body).toBe('One tap: how did you sleep? · Early sitting?');
    const apart = plain({ ...base, entries, on: on('qmorning', 'med'), data: { settings: { medRemind: { at: '06:30' } } } });
    expect(apart).toHaveLength(6);
  });
  it('the meditation reminder: 6:45 with the morning as ONE message, not on a day with a session', () => {
    const items = plain({ ...base, on: on('qmorning', 'meditation'), data: { settings: {} } });
    expect(items).toHaveLength(3);
    expect(items[0].key).toBe('taeglich:2026-12-14:06:45');
    expect(items[0].body).toBe('One tap: how did you sleep? · early morning sitting 15 mins - ERLEDIGT?');
    const alone = plain({ ...base, on: on('meditation'), data: { settings: { meditationRemind: { at: '06:30' } }, meditationDone: true } });
    expect(alone.map((x) => [x.day, x.hm, x.body])).toEqual([
      ['2026-12-15', '06:30', 'early morning sitting 15 mins - ERLEDIGT?'],
      ['2026-12-16', '06:30', 'early morning sitting 15 mins - ERLEDIGT?'],
    ]);
    expect(DAILY.find((e) => e.kind === 'meditation').url).toBe('#/flow/act/meditation');
  });
  it('the weekly reminder: only Sundays at 18:00, not when the next week is planned already', () => {
    // 2026-12-13 is a Sunday, 12-14 a Monday; ahead 14 days reaches the Sundays 12-20 and 12-27
    const sun = { ...base, today: '2026-12-13', nowHm: '10:00', ahead: 14, on: on('weekplan') };
    const items = plain({ ...sun, data: { settings: {} } });
    expect(items.map((x) => [x.day, x.hm, x.title])).toEqual([['2026-12-13', '18:00', 'Plan next week'], ['2026-12-20', '18:00', 'Plan next week'], ['2026-12-27', '18:00', 'Plan next week']]);
    expect(items[0].url).toBe('#/week');
    // the Monday of the next week is planned: that Sunday stays quiet, the ones after still come
    const planned = plain({ ...sun, data: { settings: {}, weekPlanned: '2026-12-14' } });
    expect(planned.map((x) => x.day)).toEqual(['2026-12-20', '2026-12-27']);
    // a week planned further ahead keeps two quiet; an older plan keeps none quiet
    expect(plain({ ...sun, data: { settings: {}, weekPlanned: '2026-12-21' } }).map((x) => x.day)).toEqual(['2026-12-27']);
    expect(plain({ ...sun, data: { settings: {}, weekPlanned: '2026-12-07' } })).toHaveLength(3);
    // after 18:00 today's message is past; your own time is used
    expect(plain({ ...sun, nowHm: '18:30', data: { settings: {} } }).map((x) => x.day)).toEqual(['2026-12-20', '2026-12-27']);
    expect(plain({ ...sun, data: { settings: { weekplanRemind: { at: '17:30' } } } })[0].hm).toBe('17:30');
    // off by default
    expect(plain({ ...sun, on: on(), data: { settings: {} } })).toEqual([]);
  });
  it('«Nachfassen» (Noah 4a 20.12.2026): one quiet message 90 minutes after a round while it is open, none once it is answered', () => {
    expect(FOLLOW_MIN).toBe(90);
    expect(hmAfter('13:00', 90)).toBe('14:30');
    const open = dailyItems({ ...base, nowHm: '13:20', ahead: 1, on: on('qmidday'), data: { settings: {} } });
    expect(open.filter((x) => x.key.startsWith('follow:')).map((x) => [x.key, x.day, x.hm])).toEqual([
      ['follow:qmidday:2026-12-14', '2026-12-14', '14:30'],
      ['follow:qmidday:2026-12-15', '2026-12-15', '14:30'],
    ]);
    // answered today: the follow-up of today is gone, tomorrow's stays
    const done = dailyItems({ ...base, nowHm: '13:20', ahead: 1, on: on('qmidday'), data: { settings: {}, qmiddayDone: true } });
    expect(done.filter((x) => x.key.startsWith('follow:')).map((x) => x.day)).toEqual(['2026-12-15']);
    // its time passed already: nothing for today
    const late = dailyItems({ ...base, nowHm: '14:40', ahead: 0, on: on('qmidday'), data: { settings: {} } });
    expect(late.filter((x) => x.key.startsWith('follow:'))).toEqual([]);
  });
  it('the follow-up never comes late in the evening, and a switched off round has none', () => {
    const late = dailyItems({ ...base, ahead: 0, on: on('moment'), data: { settings: { momentRemind: { at: '21:30' } } } });
    expect(late.filter((x) => x.key.startsWith('follow:'))).toEqual([]);
    expect(dailyItems({ ...base, on: on(), data: { settings: {} } })).toEqual([]);
    const evening = dailyItems({ ...base, ahead: 0, on: on('moment'), data: { settings: {} } });
    expect(evening.filter((x) => x.key.startsWith('follow:')).map((x) => x.hm)).toEqual(['22:00']);
  });
  it('the weekly and weigh-in messages get no follow-up', () => {
    expect(DAILY.filter((e) => e.follow).map((e) => e.kind).sort()).toEqual(['moment', 'qmidday', 'qmorning']);
  });
});
