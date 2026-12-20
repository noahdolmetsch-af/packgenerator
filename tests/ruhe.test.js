// Bereich: Heute
// «Meditation merkt, wann Ruhe guttut» (Noah 19.12.2026 «1a 2a 3a 4b 5b»): when the card «Für heute» names a few minutes of calm and which exercise.
import { describe, it, expect } from 'vitest';
import { ruheAnlass, bodySigns, markDay, ruheOf, shownBefore, PER_WEEK, helpAsk, noteHelped } from '../src/lib/ruhe/anlass.js';
import { learned, rankFor, pickUebung, exKey, LEARN_MIN, ruheRows } from '../src/lib/ruhe/uebung.js';
import { ruheDaysOf } from '../src/lib/ruhe/push.js';
import { guidedTpls, guidedOf, guidedKey, RUHE_GUIDED_KINDS } from '../src/lib/ruhe/gefuehrt.js';
import { GUIDED } from '../src/lib/hoeren/uebungen.js';
import { dailyItems, DAILY } from '../src/lib/push/taeglich.js';
import { tageslage } from '../src/lib/tag/tageslage.js';
import { seedTemplates3 } from '../src/lib/flowmed.js';
import { walkOutdoors } from '../src/lib/flowdb.js';

const T = '2026-10-09';
const sleep = (v) => ({ key: 'sleep', v, span: { lo: 430, hi: 470, median: 450 } });
const hrv = (v) => ({ key: 'hrv', v, span: { lo: 44, hi: 50, median: 47 } });
const rhr = (v) => ({ key: 'rhr', v, span: { lo: 49, hi: 52, median: 50 } });

describe('bodySigns', () => {
  it('a value just outside the usual range is soft, a far one strong', () => {
    expect(bodySigns([sleep(420)])).toEqual({ strong: [], soft: ['night'] });
    expect(bodySigns([sleep(350)])).toEqual({ strong: ['night'], soft: ['night'] });
    expect(bodySigns([hrv(40)]).strong).toEqual([]);
    expect(bodySigns([hrv(37)]).strong).toEqual(['hrv']);
    expect(bodySigns([rhr(53)]).strong).toEqual([]);
    expect(bodySigns([rhr(55)]).strong).toEqual(['pulse']);
  });
  it('a value without a usual range says nothing', () => {
    expect(bodySigns([{ key: 'sleep', v: 200 }])).toEqual({ strong: [], soft: [] });
  });
});

describe('ruheAnlass', () => {
  it('only clear signs count (Noah «1a»): one soft value is not enough, two are', () => {
    expect(ruheAnlass({ today: T, parts: [sleep(420)] })).toBeNull();
    expect(ruheAnlass({ today: T, parts: [sleep(420), hrv(40)] })).toMatchObject({ kind: 'night', reasons: ['night', 'hrv'] });
    expect(ruheAnlass({ today: T, parts: [sleep(330)] })).toMatchObject({ kind: 'night' });
  });
  it('the battery, a busy week and the evening before a tour count too (Noah «2a»)', () => {
    expect(ruheAnlass({ today: T, low: true })).toMatchObject({ kind: 'akku' });
    expect(ruheAnlass({ today: T, azm: { dir: 1, pct: 60 } })).toMatchObject({ kind: 'week' });
    expect(ruheAnlass({ today: T, azm: { dir: 1, pct: 35 } })).toBeNull();
    expect(ruheAnlass({ today: T, azm: { dir: -1, pct: 60 } })).toBeNull();
    expect(ruheAnlass({ today: T, phase: 'tomorrow', tour: { id: 'x', title: 'Napf' } })).toMatchObject({ kind: 'tour' });
    // in the evening only the tour: a short night does not come back at 19:00
    expect(ruheAnlass({ today: T, phase: 'tomorrow', parts: [sleep(300)] })).toBeNull();
  });
  it('never after a meditation today, never at night', () => {
    expect(ruheAnlass({ today: T, parts: [sleep(300)], medToday: true })).toBeNull();
    expect(ruheAnlass({ today: T, phase: 'gone', parts: [sleep(300)] })).toBeNull();
  });
  it('at most twice in 7 days; a day already named stays the same all day', () => {
    let rec = markDay(null, '2026-10-05', 'night', 'tpl-breath3');
    rec = markDay(rec, '2026-10-07', 'week', 'tpl-scan10');
    expect(shownBefore(rec, T)).toBe(PER_WEEK);
    expect(ruheAnlass({ today: T, parts: [sleep(300)], rec })).toBeNull();
    // a week later the old days no longer count
    expect(ruheAnlass({ today: '2026-10-13', parts: [sleep(300)], rec })).toMatchObject({ kind: 'night' });
    const today = markDay(rec, T, 'akku', 'tpl-walk15');
    expect(ruheAnlass({ today: T, rec: today })).toMatchObject({ kind: 'akku', kept: true });
  });
  it('the record keeps one row per day and ignores rubbish', () => {
    const r = ruheOf({ days: [{ day: T, kind: 'night' }, { day: T, kind: 'hrv', ex: 'a' }, { day: 'x', kind: 'night' }, { day: '2026-10-01', kind: 'nope' }] });
    expect(r.days).toEqual([{ day: T, kind: 'hrv', ex: 'a' }]);
  });
});

describe('the exercise', () => {
  const tpls = [{ id: 'tpl-oah30', art: 'omahhung', minutes: 30 }, ...seedTemplates3()];
  it('the three short ones exist with their clocks', () => {
    expect(seedTemplates3().map((x) => [x.id, x.minutes, x.art])).toEqual([
      ['tpl-breath3', 3, 'count'],
      ['tpl-scan10', 10, 'bodyscan'],
      ['tpl-walk15', 15, 'walking'],
    ]);
    expect(seedTemplates3()[0].clock.view).toBe('breath');
  });
  it('before it has learned, a short one that suits the reason comes first', () => {
    expect(pickUebung({ kind: 'night', tpls }).tpl.id).toBe('tpl-breath3');
    expect(pickUebung({ kind: 'week', tpls }).tpl.id).toBe('tpl-scan10');
    expect(pickUebung({ kind: 'akku', tpls }).learned).toBe(false);
  });
  it('«Other exercise» goes through all of them, and a reload names the one of the record', () => {
    expect(pickUebung({ kind: 'night', tpls, skip: 1 }).tpl.id).toBe('tpl-scan10');
    expect(pickUebung({ kind: 'night', tpls, skip: 4 }).tpl.id).toBe('tpl-breath3');
    expect(pickUebung({ kind: 'night', tpls, from: 'tpl-oah30' }).tpl.id).toBe('tpl-oah30');
  });
  it('learns from sessions on days named calm: the deepest first, from LEARN_MIN sessions with a depth', () => {
    let rec = null;
    for (const d of ['2026-09-01', '2026-09-05', '2026-09-10', '2026-09-15']) rec = markDay(rec, d, 'night', null);
    const sessions = [
      { id: 's1', day: '2026-09-01', tplId: 'tpl-oah30', depth: 5 },
      { id: 's2', day: '2026-09-05', tplId: 'tpl-oah30', depth: 4 },
      { id: 's3', day: '2026-09-10', tplId: 'tpl-breath3', depth: 2 },
      { id: 's4', day: '2026-09-15', tplId: 'tpl-breath3', depth: 3 },
      { id: 's5', day: '2026-09-20', tplId: 'tpl-breath3', depth: 5 }, // not a calm day: does not count
    ];
    const stats = learned({ rec, sessions, pulse: [{ id: 's1', pre: 60, low: 50 }, { id: 's2', pre: 60, low: 52 }] });
    expect(stats.get('night').get('tpl-oah30')).toEqual({ n: 2, depth: 4.5, dN: 2, drop: 9, pN: 2, yes: 0, asked: 0 });
    expect(stats.get('night').get('tpl-breath3')).toMatchObject({ n: 2, depth: 2.5 });
    const pick = pickUebung({ kind: 'night', tpls, stats });
    expect(pick.tpl.id).toBe('tpl-oah30');
    expect(pick.learned).toBe(true);
    // another reason has learned nothing yet
    expect(pickUebung({ kind: 'hrv', tpls, stats }).tpl.id).toBe('tpl-scan10');
    expect(LEARN_MIN).toBe(2);
  });
  it('a session without a template counts by its kind; a template without an end is never named', () => {
    expect(exKey({ art: 'metta' })).toBe('art:metta');
    expect(rankFor('night', [{ id: 'o', open: true }], new Map())).toEqual([]);
  });
});

describe('tageslage with a reason for calm', () => {
  const ruhe = { kind: 'night', reasons: ['night'] };
  it('the card names calm during the day, in the evening only before a tour', () => {
    expect(tageslage({ day: T, hour: 9, level: 'hard', ruhe }).card.kind).toBe('ruhe');
    expect(tageslage({ day: T, hour: 19, level: 'hard', ruhe }).card.kind).not.toBe('ruhe');
    expect(tageslage({ day: T, hour: 19, ruhe: { kind: 'tour', reasons: [] } }).card).toMatchObject({ kind: 'ruhe', title: 'Tonight: {n} minutes of calm' });
    expect(tageslage({ day: T, hour: 23, ruhe }).card).toBeNull();
  });
});

describe('walkOutdoors', () => {
  const store = (value) => {
    const rows = new Map(value ? [['outdoor', { key: 'outdoor', value }]] : []);
    return {
      rows,
      settings: { get: async (k) => rows.get(k), put: async (r) => rows.set(r.key, r) },
      transaction: async (_m, _t, fn) => fn(),
    };
  };
  const rec = { name: 'Outdoors', goalMin: 60, from: '2026-10-01', until: '2026-12-31', hand: {} };
  it('a walking meditation adds its minutes while the challenge runs', async () => {
    const db = store(rec);
    await walkOutdoors(db, { art: 'walking', min: 15, day: T });
    expect(db.rows.get('outdoor').value.hand[T]).toEqual([15]);
  });
  it('other kinds, or no running challenge, add nothing', async () => {
    const db = store(rec);
    await walkOutdoors(db, { art: 'count', min: 15, day: T });
    expect(db.rows.get('outdoor').value.hand).toEqual({});
    const none = store(null);
    await walkOutdoors(none, { art: 'walking', min: 15, day: T });
    expect(none.rows.size).toBe(0);
    const before = store(rec);
    await walkOutdoors(before, { art: 'walking', min: 15, day: '2026-09-01' });
    expect(before.rows.get('outdoor').value.hand).toEqual({});
  });
});

// Schritt 2 (Noah «4b», «5b»)
describe('Hat es geholfen? (the morning after)', () => {
  const rec = markDay(null, '2026-10-08', 'night', 'tpl-breath3');
  it('asks the morning after a calm day, once', () => {
    expect(helpAsk(rec, T)).toMatchObject({ day: '2026-10-08', kind: 'night' });
    expect(helpAsk(rec, '2026-10-10')).toBeNull();
    const done = noteHelped(rec, '2026-10-08', 'yes');
    expect(helpAsk(done, T)).toBeNull();
    expect(done.days[0].helped).toBe('yes');
  });
  it('keeps the answer when the day is noted again, ignores rubbish and unknown days', () => {
    const done = noteHelped(rec, '2026-10-08', 'no');
    expect(markDay(done, '2026-10-08', 'night', 'tpl-scan10').days[0]).toEqual({ day: '2026-10-08', kind: 'night', ex: 'tpl-scan10', helped: 'no' });
    expect(noteHelped(rec, '2026-10-08', 'maybe').days[0].helped).toBeUndefined();
    expect(noteHelped(rec, '2026-10-01', 'yes')).toEqual(ruheOf(rec));
    expect(ruheOf({ days: [{ day: T, kind: 'hrv', helped: 'sure' }] }).days[0].helped).toBeUndefined();
  });
  it('learns from the answers: an exercise that did not help goes last', () => {
    const tpls = [{ id: 'tpl-oah30', art: 'omahhung', minutes: 30 }, ...seedTemplates3()];
    let r = null;
    for (const d of ['2026-09-01', '2026-09-05', '2026-09-10']) r = noteHelped(markDay(r, d, 'night', 'tpl-oah30'), d, 'no');
    const sessions = ['2026-09-01', '2026-09-05', '2026-09-10'].map((day, i) => ({ id: `s${i}`, day, tplId: 'tpl-oah30', depth: 5 }));
    const stats = learned({ rec: r, sessions });
    expect(stats.get('night').get('tpl-oah30')).toMatchObject({ n: 3, yes: 0, asked: 3 });
    const order = rankFor('night', tpls, stats).map((x) => x.tpl.id);
    expect(order[0]).toBe('tpl-breath3');
    expect(order.at(-1)).toBe('tpl-oah30');
  });
});

describe('Was dir hilft per reason', () => {
  it('one row per reason in the order of the reasons, the most helpful first', () => {
    let r = null;
    r = noteHelped(markDay(r, '2026-09-01', 'week', null), '2026-09-01', 'yes');
    r = markDay(r, '2026-09-02', 'week', null);
    r = noteHelped(markDay(r, '2026-09-03', 'night', null), '2026-09-03', 'yes');
    const sessions = [
      { id: 'a', day: '2026-09-01', tplId: 'tpl-scan10', depth: 3 },
      { id: 'b', day: '2026-09-02', tplId: 'tpl-walk15', depth: 5 },
      { id: 'c', day: '2026-09-03', tplId: 'tpl-breath3', depth: 4 },
    ];
    const rows = ruheRows(learned({ rec: r, sessions }));
    expect(rows.map((x) => [x.kind, x.ex])).toEqual([
      ['night', 'tpl-breath3'],
      ['week', 'tpl-scan10'],
    ]);
    expect(rows[1]).toMatchObject({ yes: 1, asked: 1, depth: 3, n: 1 });
    expect(ruheRows(new Map())).toEqual([]);
  });
});

describe('the reminder at 6:45 on a calm day (Noah «5b»)', () => {
  // 35 days of zone minutes: 20 a day, the last 7 days 60 a day = a busy week
  const health = Array.from({ length: 35 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 9, 9 - i)).toISOString().slice(0, 10);
    return { date: d, azm: i < 7 ? 60 : 20 };
  });
  it('a busy week or a day named calm already: today and tomorrow', () => {
    const days = ruheDaysOf({ rec: null, health, today: T });
    expect(days).toEqual([T, '2026-10-10']);
    expect(ruheDaysOf({ rec: markDay(null, T, 'night', null), health: [], today: T })).toEqual([T]);
    expect(ruheDaysOf({ rec: null, health: [], today: T })).toEqual([]);
  });
  it('the message says the one sentence, never a value; other days stay as they are', () => {
    const data = { settings: { meditationRemind: { at: '06:45' } }, ruheDays: ['2026-10-10'] };
    const items = dailyItems({ on: (k) => k === 'meditation', data, today: T, nowHm: '21:00', ahead: 2, tr: (x) => x, entries: DAILY });
    const by = Object.fromEntries(items.map((x) => [x.day, x.body]));
    expect(by['2026-10-10']).toBe('Today 10 minutes of calm fit.');
    expect(by['2026-10-11']).toBe('early morning sitting 15 mins - ERLEDIGT?');
  });
});

describe('the guided exercises of Hoeren join the choice (Schritt 3)', () => {
  const own = [{ id: 'tpl-breath3', name: 'Breath 3', minutes: 3 }, { id: 'tpl-scan10', name: 'Body scan 10', minutes: 10 }, { id: 'tpl-walk15', name: 'Walk 15', minutes: 15 }];
  const g = guidedTpls();
  it('only breathing and meditation, each with its address on Hoeren', () => {
    expect(g.length).toBe(GUIDED.filter((x) => RUHE_GUIDED_KINDS.includes(x.kind)).length);
    expect(g.every((x) => x.id.startsWith('guided:') && x.href.startsWith('#/hoeren?tab=uebungen&play=') && x.minutes > 0)).toBe(true);
    expect(g.some((x) => x.guided === 'velo')).toBe(false); // stretching is no calm exercise
    expect(guidedOf(guidedKey('box'))).toMatchObject({ id: 'box', kind: 'breath' });
    expect(guidedOf('tpl-breath3')).toBe(null);
    expect(guidedTpls((s) => `de:${s}`)[0].name.startsWith('de:')).toBe(true);
  });
  it('every exercise named in PREFER exists', () => {
    const ids = new Set([...own.map((x) => x.id), ...g.map((x) => x.id)]);
    for (const k of ['night', 'hrv', 'pulse', 'akku', 'week', 'tour']) for (const x of rankFor(k, [...own, ...g]).slice(0, 3)) expect(ids.has(x.tpl.id)).toBe(true);
  });
  it('a short night: own short ones first, then the calm breathing of Hoeren', () => {
    expect(rankFor('night', [...own, ...g]).slice(0, 3).map((x) => x.tpl.id)).toEqual(['tpl-breath3', 'tpl-scan10', 'guided:ruhig']);
  });
  it('a session entered from Hoeren counts for its exercise; two yes answers make it learned without a depth', () => {
    expect(exKey({ guided: 'box', tplId: null, art: 'guided' })).toBe('guided:box');
    let r = null;
    r = noteHelped(markDay(r, '2026-09-01', 'night', 'guided:box'), '2026-09-01', 'yes');
    r = noteHelped(markDay(r, '2026-09-04', 'night', 'guided:box'), '2026-09-04', 'yes');
    const sessions = [
      { id: 'a', day: '2026-09-01', art: 'guided', guided: 'box', min: 4 },
      { id: 'b', day: '2026-09-04', art: 'guided', guided: 'box', min: 4 },
    ];
    const stats = learned({ rec: r, sessions });
    expect(stats.get('night').get('guided:box')).toMatchObject({ n: 2, yes: 2, asked: 2, dN: 0 });
    const p = pickUebung({ kind: 'night', tpls: [...own, ...g], stats });
    expect(p.tpl.id).toBe('guided:box');
    expect(p.learned).toBe(true);
  });
  it('a guided exercise that did not help goes last', () => {
    let r = null;
    r = noteHelped(markDay(r, '2026-09-01', 'night', 'guided:ruhig'), '2026-09-01', 'no');
    r = noteHelped(markDay(r, '2026-09-04', 'night', 'guided:ruhig'), '2026-09-04', 'no');
    const sessions = [
      { id: 'a', day: '2026-09-01', art: 'guided', guided: 'ruhig', min: 5 },
      { id: 'b', day: '2026-09-04', art: 'guided', guided: 'ruhig', min: 5 },
    ];
    const list = rankFor('night', [...own, ...g], learned({ rec: r, sessions }));
    expect(list.at(-1).tpl.id).toBe('guided:ruhig');
  });
});
