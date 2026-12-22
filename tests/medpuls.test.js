// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { windowOfSession, summarize, dropOf, lowCalmOf, tiefOf, tiefAtOf, withTief, pulsRow, needsRefresh, loadMedPuls, pendingSessions, loadMissing, overview, dropBins, restingCompare, withLow, secOf, PULS_PREFIX, KEEP_CURVES, thinCurve, unThin, calmOf, pulsOfRow, rowOfSession, putOnSession, readRows, backfillFromMeta, ensureAll, SESSION_FIELD, TRIED_KEY } from '../src/lib/flow/medpuls.js';
import { lowOf } from '../src/lib/flow/pulsdiagramm.js';

const sess = (id, at, min = 20, extra = {}) => ({ id, day: at.slice(0, 10), at, endAt: new Date(Date.parse(at) + min * 60_000).toISOString(), min, sec: min * 60, ...extra });

// a curve as the server sends it: minute 0 = 10 min before the start; the session runs from minute 10 to `end`
const curveFor = (end, f = (m) => 70, tail = true) => {
  const curve = [];
  for (let m = 0.5; m < end; m += 1) curve.push([m, f(m)]);
  if (tail) for (let m = end + 0.5; m < end + 3; m += 1) curve.push([m, 66]);
  return { curve, stepS: 60, avg: 68, max: 80, n: curve.length, tailS: 180, endMin: end };
};

function fakeDb() {
  const rows = new Map();
  return {
    rows,
    meta: {
      get: async (k) => rows.get(k),
      put: async (r) => void rows.set(r.key, r),
      delete: async (k) => void rows.delete(k),
      where: () => ({ startsWith: (p) => ({ toArray: async () => [...rows.values()].filter((r) => r.key.startsWith(p)) }) }),
    },
  };
}

describe('window of a session', () => {
  it('starts 10 minutes before the session and ends with it', () => {
    const w = windowOfSession(sess('a', '2026-12-13T06:00:00.000Z', 20));
    expect(w.start).toBe('2026-12-13T05:50:00.000Z');
    expect(w.end).toBe('2026-12-13T06:20:00.000Z');
    expect(w.endMin).toBe(30);
  });
  it('has no window without a time or for a session under 3 minutes', () => {
    expect(windowOfSession({ id: 'x', min: 20 })).toBeNull();
    expect(windowOfSession(sess('s', '2026-12-13T06:00:00.000Z', 2))).toBeNull();
  });
  it('takes the exact seconds when they are known', () => {
    expect(secOf({ sec: 335, min: 6 })).toBe(335);
    expect(secOf({ min: 5 })).toBe(300);
  });
});

describe('numbers of a session', () => {
  it('says before, lowest (counted from the start), end, after', () => {
    const c = curveFor(30, (m) => (m < 10 ? 74 : m < 20 ? 66 : m === 24.5 ? 55 : 62));
    const s = summarize(c);
    expect(s.pre).toBe(74);
    expect(s.low).toBe(55);
    expect(s.lowAt).toBe(14.5);
    expect(s.end).toBe(62);
    expect(s.post).toBe(66);
    // since Noah «1b» 21.12.2026 the drop counts from the QUIET low point (the lowest 2-minute average, 58.5 → 59), not from the one dip of 55
    expect(s.low2).toBe(59);
    expect(s.low2At).toBe(14);
    expect(dropOf(s)).toBe(15);
  });
  it('has no «after» without samples after the end and no «before» with one sample', () => {
    const s = summarize({ ...curveFor(30, () => 70, false), curve: curveFor(30, () => 70, false).curve.filter((p) => p[0] > 9) });
    expect(s.post).toBeNull();
    expect(s.pre).toBeNull();
    expect(dropOf(s)).toBeNull();
  });
  it('gives nothing for a curve with too little in the session', () => {
    expect(summarize({ curve: [[1, 70], [2, 70], [11, 70], [12, 70]], endMin: 30 })).toBeNull();
  });
  it('finds the lowest point of a stretch', () => {
    expect(lowOf([[0, 70], [5, 60], [10, 58], [15, 59]], 4, 12)).toEqual([10, 58]);
    expect(lowOf([], 0, 10)).toBeNull();
  });
});

describe('keeping and fetching', () => {
  it('asks the server once and keeps the answer', async () => {
    const db = fakeDb();
    let calls = 0;
    const call = async (step, { params }) => {
      calls++;
      expect(step).toBe('hr-curve');
      expect(params.tail).toBe(180);
      expect(params.start).toBe('2026-12-13T05:50:00.000Z');
      return curveFor(30, (m) => (m < 10 ? 72 : 60));
    };
    const s = sess('a', '2026-12-13T06:00:00.000Z', 20);
    const first = await loadMedPuls(db, s, { call, now: new Date('2026-12-13T09:00:00Z') });
    expect(first.state).toBe('ok');
    expect(first.row.low).toBe(60);
    expect(first.curve.endMin).toBe(30);
    const again = await loadMedPuls(db, s, { call, now: new Date('2026-12-13T09:01:00Z') });
    expect(again.kept).toBe(true);
    expect(calls).toBe(1);
    expect(db.rows.has(PULS_PREFIX + 'a')).toBe(true);
  });
  it('keeps nothing when the watch has no samples yet', async () => {
    const db = fakeDb();
    const r = await loadMedPuls(db, sess('a', '2026-12-13T06:00:00.000Z'), { call: async () => ({ ok: true, curve: [], n: 0 }) });
    expect(r.state).toBe('none');
    expect(db.rows.size).toBe(0);
  });
  it('says error and keeps nothing when the call fails', async () => {
    const r = await loadMedPuls(fakeDb(), sess('a', '2026-12-13T06:00:00.000Z'), { call: async () => { throw Object.assign(new Error('x'), { code: 'network' }); } });
    expect(r).toEqual({ state: 'error', code: 'network' });
  });
  it('asks again for a fresh session whose time after the end is still missing', async () => {
    const db = fakeDb();
    const s = sess('a', '2026-12-13T06:00:00.000Z', 20);
    let withTail = false;
    const call = async () => curveFor(30, () => 66, withTail);
    const first = await loadMedPuls(db, s, { call, now: new Date('2026-12-13T06:25:00Z') });
    expect(first.row.post).toBeNull();
    expect(needsRefresh(first.row, new Date('2026-12-13T06:27:00Z'))).toBe(false); // asked 2 minutes ago
    expect(needsRefresh(first.row, new Date('2026-12-13T06:40:00Z'))).toBe(true);
    withTail = true;
    const second = await loadMedPuls(db, s, { call, now: new Date('2026-12-13T06:40:00Z') });
    expect(second.row.post).toBe(66);
    expect(needsRefresh(second.row, new Date('2026-12-13T07:40:00Z'))).toBe(false);
    // an old session never asks again for its missing tail
    expect(needsRefresh({ ...first.row, fetchedAt: '2026-12-14T06:25:00Z' }, new Date('2026-12-14T07:40:00Z'))).toBe(false);
  });
  it('lists the sessions that miss their pulse, newest first, and loads them one by one', async () => {
    const db = fakeDb();
    const sessions = [sess('a', '2026-12-10T06:00:00.000Z'), sess('b', '2026-12-12T06:00:00.000Z'), sess('c', '2026-12-11T06:00:00.000Z', 2)];
    const todo = pendingSessions(sessions, [], '2026-12-01', '2026-12-13');
    expect(todo.map((s) => s.id)).toEqual(['b', 'a']); // c is too short
    const r = await loadMissing(db, todo, { call: async () => curveFor(30) });
    expect(r).toMatchObject({ asked: 2, got: 2, failed: 0, left: 0 });
    expect(pendingSessions(sessions, [...db.rows.values()], '2026-12-01', '2026-12-13', new Date('2026-12-14T12:00:00Z'))).toEqual([]);
  });
  it('stops at the first failure', async () => {
    const todo = [sess('a', '2026-12-10T06:00:00.000Z'), sess('b', '2026-12-11T06:00:00.000Z')];
    const r = await loadMissing(fakeDb(), todo, { call: async () => { throw Object.assign(new Error('x'), { code: 'not_connected' }); } });
    expect(r).toMatchObject({ asked: 1, failed: 1, left: 1 });
  });
  it('drops the curve of the oldest rows beyond the limit but keeps their numbers', async () => {
    const db = fakeDb();
    for (let i = 0; i < KEEP_CURVES + 2; i++) {
      const at = new Date(Date.parse('2026-01-01T06:00:00Z') + i * 864e5).toISOString();
      await loadMedPuls(db, sess(`s${i}`, at), { call: async () => curveFor(30, (m) => (m < 10 ? 72 : 60)) });
    }
    const oldest = db.rows.get(PULS_PREFIX + 's0');
    expect(oldest.low).toBe(60);
    expect(oldest.curve).toBeUndefined();
    expect(db.rows.get(PULS_PREFIX + `s${KEEP_CURVES + 1}`).curve).toBeTruthy();
  });
});

describe('what the sessions say together', () => {
  const mk = (id, at, min, pre, low) => ({ id, at, day: at.slice(0, 10), min, pre, low });
  const rows = [mk('a', '2026-12-01T06:00:00Z', 10, 72, 62), mk('b', '2026-12-02T06:00:00Z', 10, 70, 60), mk('c', '2026-12-03T06:00:00Z', 10, 74, 66), mk('d', '2026-12-04T19:00:00Z', 25, 80, 64), mk('e', '2026-12-05T19:00:00Z', 25, 78, 62), mk('f', '2026-12-06T19:00:00Z', 25, 76, 61), mk('g', '2026-12-07T06:00:00Z', 10, null, 59)];
  it('gives the overview and the best session', () => {
    const o = overview(rows);
    expect(o.n).toBe(7);
    expect(o.best.id).toBe('g');
    expect(o.drops).toBe(6);
    expect(o.drop).toBeGreaterThan(9);
  });
  it('groups the drop by length and by time of day, only with 3 sessions', () => {
    const b = dropBins(rows, (r) => new Date(r.at).getUTCHours());
    expect(b.length.map((x) => x.id)).toEqual(['mid', 'long']); // 10 minutes already count as «10 to 20»
    expect(b.daytime.map((x) => x.id)).toEqual(['morning', 'evening']);
  });
  it('lists only rows with a lowest value', () => {
    expect(withLow([{ id: 'x' }, ...rows]).length).toBe(7);
  });
  it('compares the resting pulse on days with and without meditation', () => {
    const days = [];
    const med = new Set();
    for (let i = 1; i <= 12; i++) {
      const date = `2026-12-${String(i).padStart(2, '0')}`;
      days.push({ date, restingHr: i % 2 ? 58 : 60 });
      if (i % 2) med.add(date);
    }
    const r = restingCompare(days, med, '2026-12-01', '2026-12-12', 5, (d) => `2026-12-${String(Number(d.slice(8)) - 1).padStart(2, '0')}`);
    expect(r.same).toMatchObject({ withDays: 6, withoutDays: 6, withAvg: 58, withoutAvg: 60, diff: -2 });
    expect(r.next.diff).toBe(2); // the day after a meditation day is a non-meditation day with 60
    expect(restingCompare(days.slice(0, 4), med, '2026-12-01', '2026-12-12').same).toBeNull();
  });
  it('builds a row from a session and a curve', () => {
    const row = pulsRow(sess('a', '2026-12-13T06:00:00.000Z'), curveFor(30), new Date('2026-12-13T07:00:00Z'));
    expect(row.key).toBe(PULS_PREFIX + 'a');
    expect(row.curve.length).toBeGreaterThan(10);
  });
});

// «Meditations-Puls speichern» (Noah 21.12.2026 «1b 2a 3a 4b 5a»): the pulse lives in the session record
function fakeDb2(sessions = []) {
  const db = fakeDb();
  const rec = new Map(sessions.map((x) => [x.id, x]));
  db.sess = rec;
  db.flowSessions = { get: async (id) => rec.get(id), put: async (r) => void rec.set(r.id, r), toArray: async () => [...rec.values()] };
  return db;
}
const falling = (m) => (m < 10 ? 74 : m < 14 ? 70 : 62);

describe('the pulse in the session record', () => {
  it('thins a curve to one value per 30 seconds and back', () => {
    const curve = [[0.1, 70], [0.3, 72], [0.6, 68], [3.2, 60]];
    const c = thinCurve(curve);
    expect(c[0]).toBe(71);
    expect(c[1]).toBe(68);
    expect(c[2]).toBeNull();
    expect(c.length).toBe(7);
    expect(unThin(c)).toEqual([[0.3, 71], [0.8, 68], [3.3, 60]]);
    expect(thinCurve(null)).toEqual([]);
  });
  it('says when calm is reached: the next 2 minutes average 5 beats under the average before', () => {
    const c = curveFor(30, falling);
    const pre = summarize(c).pre;
    expect(pre).toBe(74);
    expect(calmOf(c.curve, 10, pre, 30)).toBe(3.5); // the 2 minutes from minute 13.5 on average 66, five under 74
    expect(summarize(c).calm).toBe(3.5);
    expect(calmOf(c.curve, 10, null, 30)).toBeNull();
    expect(calmOf(curveFor(30, () => 74).curve, 10, 74, 30)).toBeNull();
  });
  it('writes the numbers and the thin curve into the record of the session and reads them back as a row', async () => {
    const s = sess('a', '2026-12-13T06:00:00.000Z', 20);
    const db = fakeDb2([s]);
    const r = await loadMedPuls(db, s, { call: async () => curveFor(30, falling), now: new Date('2026-12-13T09:00:00Z') });
    expect(r.state).toBe('ok');
    const stored = db.sess.get('a')[SESSION_FIELD];
    expect(stored).toMatchObject({ v: 1, pre: 74, low: 62, post: 66, calm: 3.5, s: 30 });
    expect(stored.c.length).toBeGreaterThan(30);
    expect(JSON.stringify(stored).length).toBeLessThan(1500);
    const row = rowOfSession(db.sess.get('a'));
    expect(row).toMatchObject({ id: 'a', pre: 74, low: 62, lowAt: stored.lowAt, calm: 3.5, inSession: true });
    expect(row.curve.length).toBeGreaterThan(30);
  });
  it('two loads of the same session at the same time ask the watch once', async () => {
    const s = sess('a', '2026-12-13T06:00:00.000Z', 20);
    const db = fakeDb2([s]);
    let calls = 0;
    const call = async () => (calls++, await new Promise((r) => setTimeout(r, 20)), curveFor(30, falling));
    const [x, y] = await Promise.all([loadMedPuls(db, s, { call, now: new Date('2026-12-13T09:00:00Z') }), loadMedPuls(db, s, { call, now: new Date('2026-12-13T09:00:00Z') })]);
    expect(calls).toBe(1);
    expect(x.state).toBe('ok');
    expect(y.state).toBe('ok');
  });
  it('a device without the cache (a backup, the sync) shows the pulse and asks the watch nothing', async () => {
    const s = sess('a', '2026-12-13T06:00:00.000Z', 20);
    const first = fakeDb2([s]);
    await loadMedPuls(first, s, { call: async () => curveFor(30, falling), now: new Date('2026-12-13T09:00:00Z') });
    const fromBackup = JSON.parse(JSON.stringify(first.sess.get('a')));
    const other = fakeDb2([fromBackup]); // no db.meta rows
    expect((await readRows(other)).map((r) => r.id)).toEqual(['a']);
    let calls = 0;
    const r = await loadMedPuls(other, fromBackup, { call: async () => (calls++, curveFor(30)), now: new Date('2026-12-14T09:00:00Z') });
    expect(r.state).toBe('ok');
    expect(r.kept).toBe(true);
    expect(r.curve.endMin).toBe(30);
    expect(calls).toBe(0);
  });
  it('copies the rows of the device cache into the session records, once', async () => {
    const s = sess('a', '2026-12-13T06:00:00.000Z', 20);
    const db = fakeDb2([]);
    await loadMedPuls(db, s, { call: async () => curveFor(30, falling), now: new Date('2026-12-13T09:00:00Z') }); // no record yet: kept in the cache only
    expect(await backfillFromMeta(db)).toBe(0);
    db.sess.set('a', s);
    expect(await backfillFromMeta(db)).toBe(1);
    expect(db.sess.get('a')[SESSION_FIELD].low).toBe(62);
    expect(await backfillFromMeta(db)).toBe(0); // nothing changed
  });
  it('never writes a pulse into a session that does not exist', async () => {
    const db = fakeDb2([]);
    expect(await putOnSession(db, pulsRow(sess('x', '2026-12-13T06:00:00.000Z'), curveFor(30), new Date('2026-12-13T07:00:00Z')))).toBe(false);
    expect(pulsOfRow({ id: 'x' })).toBeNull();
    expect(rowOfSession({ id: 'x', puls: { low: null } })).toBeNull();
  });
  it('catches up on all sessions one by one, remembers a session without pulse and stops when the watch is out of reach', async () => {
    const list = [sess('a', '2026-12-10T06:00:00.000Z'), sess('b', '2026-12-11T06:00:00.000Z'), sess('c', '2026-12-12T06:00:00.000Z')];
    const db = fakeDb2(list);
    const now = new Date('2026-12-20T09:00:00Z');
    const steps = [];
    const call = async (_s, { params }) => (params.start.startsWith('2026-12-11') ? { ok: true, curve: [], n: 0 } : curveFor(30, falling));
    const r = await ensureAll(db, list, { call, now, onStep: (k, n) => steps.push([k, n]) });
    expect(r).toMatchObject({ asked: 3, got: 2, none: 1, failed: 0 });
    expect(steps).toEqual([[1, 3], [2, 3], [3, 3]]);
    expect(db.sess.get('a')[SESSION_FIELD].low).toBe(62);
    expect(db.sess.get('b')[SESSION_FIELD]).toBeUndefined();
    expect(Object.keys(db.rows.get(TRIED_KEY).map)).toEqual(['b']);
    // the next run asks for nothing: a and c have it, b was tried a moment ago
    let calls = 0;
    const again = await ensureAll(db, list, { call: async () => (calls++, curveFor(30)), now: new Date('2026-12-20T10:00:00Z') });
    expect(again.asked).toBe(0);
    expect(calls).toBe(0);
    // 12 hours later b is asked for again; the watch is out of reach
    const late = await ensureAll(db, list, { call: async () => { throw Object.assign(new Error('x'), { code: 'not_connected' }); }, now: new Date('2026-12-20T22:00:00Z') });
    expect(late).toMatchObject({ asked: 1, failed: 1 });
  });
});

const half = (end, f) => {
  const curve = [];
  for (let m = 0.25; m < end; m += 0.5) curve.push([m, f(m)]);
  return { curve, stepS: 30, avg: 66, max: 80, n: curve.length, tailS: 0, endMin: end };
};
describe('the quiet low point (Noah «1b» 21.12.2026)', () => {
  it('is the lowest average over 2 minutes: one odd reading cannot make it', () => {
    // one point every 30 seconds; one odd reading of 41 among 64: the window average (41 + 3 × 64) / 4 = 58.25 is the low point
    const c = half(30, (m) => (m < 10 ? 74 : m === 20.25 ? 41 : 64));
    const s = summarize(c);
    expect(s.low).toBe(41);
    expect(s.low2).toBe(58);
    expect(tiefOf(s)).toBe(58);
    expect(tiefAtOf(s)).toBe(s.low2At);
    expect(dropOf(s)).toBe(16);
  });
  it('needs a window of two points that spans a minute, else the single value counts', () => {
    expect(lowCalmOf([[10.5, 60]], 10, 30)).toBeNull();
    expect(lowCalmOf([[10.5, 60], [10.9, 58]], 10, 30)).toBeNull();
    expect(tiefOf({ low: 55, low2: null })).toBe(55);
    expect(tiefAtOf({ low: 55, lowAt: 8, low2: null })).toBe(8);
  });
  it('is worked out from the curve for rows kept before, and is stored in the session record', async () => {
    const row = { id: 'q', low: 41, lowAt: 10.25, pre: 74, endMin: 30, curve: half(30, (m) => (m < 10 ? 74 : m === 20.25 ? 41 : 64)).curve };
    expect(row.low2).toBeUndefined();
    expect(withTief(row).low2).toBe(58);
    expect(pulsOfRow(row).l2).toBe(58);
    const back = rowOfSession({ id: 'q', day: '2026-12-01', at: '2026-12-01T05:00:00.000Z', min: 20, puls: pulsOfRow(row) });
    expect(back.low).toBe(41);
    expect(back.low2).toBe(58);
  });
});
