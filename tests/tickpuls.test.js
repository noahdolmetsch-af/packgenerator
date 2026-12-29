// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { tickWindow, sourceOfEntry, keptOf, loadEntryPuls, pulseOfTickRow, askableTickRow, pendingEntries, autoRun, TICK_PREFIX } from '../src/lib/flow/tickpuls.js';

const NOW = new Date('2026-12-29T12:00:00Z');
// a tap «just now» (with seconds and milliseconds), a typed time (full minutes)
const tap = (over = {}) => ({ id: 'fl-a', actId: 'yoga', day: '2026-12-29', at: '2026-12-29T10:41:17.123Z', min: 30, ...over });
const typed = (over = {}) => ({ id: 'fl-b', actId: 'yoga', day: '2026-12-29', at: '2026-12-29T09:00:00.000Z', min: 45, via: 'hand', ...over });

// a curve as the server sends it: minute 0 = 10 min before the start
const curveFor = (end, f = () => 80) => {
  const curve = [];
  for (let m = 0.5; m < end; m += 1) curve.push([m, f(m)]);
  for (let m = end + 0.5; m < end + 3; m += 1) curve.push([m, 70]);
  return { curve, stepS: 60, avg: 80, max: 95, n: curve.length, tailS: 180, endMin: end };
};

function fakeDb({ log = [], sessions = [], health = [{ date: '2026-12-28' }] } = {}) {
  const rows = new Map();
  return {
    rows,
    meta: {
      get: async (k) => rows.get(k),
      put: async (r) => void rows.set(r.key, r),
      delete: async (k) => void rows.delete(k),
      where: () => ({ startsWith: (p) => ({ toArray: async () => [...rows.values()].filter((r) => String(r.key).startsWith(p)) }) }),
    },
    flowLog: {
      get: async (id) => log.find((e) => e.id === id),
      where: () => ({ between: (a, b) => ({ toArray: async () => log.filter((e) => e.day >= a && e.day <= b) }) }),
    },
    flowSessions: {
      get: async (id) => sessions.find((s) => s.id === id),
      put: async (s) => void sessions.splice(0, sessions.length, ...sessions.filter((x) => x.id !== s.id), s),
    },
    healthDays: { where: () => ({ aboveOrEqual: (d) => ({ count: async () => health.filter((h) => h.date >= d).length }) }) },
  };
}

describe('time of a tick', () => {
  it('a tap without a time ends at the moment of the tap', () => {
    const w = tickWindow(tap(), NOW);
    expect(w.endAt).toBe('2026-12-29T10:41:17.123Z');
    expect(w.at).toBe('2026-12-29T10:11:17.123Z');
    expect(w.sec).toBe(1800);
  });
  it('a typed time starts the tick', () => {
    const w = tickWindow(typed(), NOW);
    expect(w.at).toBe('2026-12-29T09:00:00.000Z');
    expect(w.endAt).toBe('2026-12-29T09:45:00.000Z');
  });
  it('the stopwatch ends at its moment, also on full minutes', () => {
    const w = tickWindow(typed({ via: 'timer' }), NOW);
    expect(w.endAt).toBe('2026-12-29T09:00:00.000Z');
    expect(w.at).toBe('2026-12-29T08:15:00.000Z');
  });
  it('has none without a duration, under 3 minutes, from Strava, the plan or the future', () => {
    expect(tickWindow(tap({ min: undefined }), NOW)).toBeNull();
    expect(tickWindow(tap({ min: 2 }), NOW)).toBeNull();
    expect(tickWindow(tap({ stravaId: 123 }), NOW)).toBeNull();
    expect(tickWindow(tap({ via: 'plan' }), NOW)).toBeNull();
    expect(tickWindow(typed({ at: '2026-12-29T11:50:00.000Z' }), NOW)).toBeNull(); // would end after now
    expect(tickWindow(null, NOW)).toBeNull();
  });
  it('noon of an earlier day is no time', () => {
    const noon = new Date('2026-12-27T12:00:00').toISOString();
    expect(tickWindow(typed({ day: '2026-12-27', at: noon }), NOW)).toBeNull();
    const eight = new Date('2026-12-27T08:00:00').toISOString();
    expect(tickWindow(typed({ day: '2026-12-27', at: eight }), NOW)?.at).toBe(eight);
  });
});

describe('where the pulse comes from', () => {
  it('a tick with a session record uses the session', async () => {
    const s = { id: 'fl-s-1', actId: 'meditation', day: '2026-12-29', at: '2026-12-29T07:17:00.000Z', endAt: '2026-12-29T08:17:00.000Z', min: 60, sec: 3600 };
    const db = fakeDb({ sessions: [s] });
    const src = await sourceOfEntry(db, { id: 'fl-s-1', actId: 'meditation', day: '2026-12-29', at: s.at, min: 60, via: 'timer' }, NOW);
    expect(src.kind).toBe('session');
  });
  it('another tick with a time uses its own window and its own cache key', async () => {
    const src = await sourceOfEntry(fakeDb(), tap(), NOW);
    expect(src.kind).toBe('tick');
    expect(src.prefix).toBe(TICK_PREFIX);
  });
  it('a tick without a time has none', async () => {
    expect(await sourceOfEntry(fakeDb(), tap({ min: undefined }), NOW)).toBeNull();
  });
});

describe('fetching', () => {
  it('asks the watch once, keeps the pulse and then reads it without a call', async () => {
    const db = fakeDb({ log: [tap()] });
    let calls = 0;
    const call = async (step, { params }) => {
      calls++;
      expect(step).toBe('hr-curve');
      expect(params.start).toBe('2026-12-29T10:01:17.123Z'); // 10 minutes before the start
      return { ok: true, ...curveFor(40) };
    };
    const r = await loadEntryPuls(db, tap(), { call, now: NOW });
    expect(r.state).toBe('ok');
    expect(r.kind).toBe('tick');
    expect(r.row.mean).toBe(80);
    expect(db.rows.has(TICK_PREFIX + 'fl-a')).toBe(true);
    expect([...db.rows.keys()].some((k) => k.startsWith('med.puls.fl-a'))).toBe(false); // never mixed into the meditation patterns
    const again = await loadEntryPuls(db, tap(), { call, now: NOW, ask: false });
    expect(again.state).toBe('ok');
    expect(calls).toBe(1);
    expect((await pulseOfTickRow(db, { id: 'fl-a' }, { now: NOW }))?.avg).toBe(80);
  });
  it('asks again when the duration was changed', async () => {
    const db = fakeDb({ log: [tap()] });
    let calls = 0;
    const call = async () => (calls++, { ok: true, ...curveFor(40) });
    await loadEntryPuls(db, tap(), { call, now: NOW });
    expect(await keptOf(db, await sourceOfEntry(db, tap({ min: 45 }), NOW))).toBeNull();
    await loadEntryPuls(db, tap({ min: 45 }), { call, now: NOW });
    expect(calls).toBe(2);
  });
  it('says «none» when the watch has nothing yet', async () => {
    const r = await loadEntryPuls(fakeDb(), tap(), { call: async () => ({ ok: true, curve: [], n: 0 }), now: NOW });
    expect(r.state).toBe('none');
  });
  it('a row of the list without a time cannot be asked', async () => {
    expect(await askableTickRow(fakeDb({ log: [tap({ min: undefined })] }), { id: 'fl-a' }, NOW)).toBe(false);
    expect(await askableTickRow(fakeDb({ log: [tap()] }), { id: 'fl-a' }, NOW)).toBe(true);
  });
});

describe('quiet run', () => {
  const sessionEntry = { id: 'fl-s-2', actId: 'meditation', day: '2026-12-28', at: '2026-12-28T07:00:00.000Z', min: 20, via: 'timer' };
  const session = { id: 'fl-s-2', actId: 'meditation', day: '2026-12-28', at: '2026-12-28T07:00:00.000Z', endAt: '2026-12-28T07:20:00.000Z', min: 20, sec: 1200 };
  it('lists the ticks and sessions of the last days that miss their pulse, newest first', async () => {
    const db = fakeDb({ log: [sessionEntry, tap(), tap({ id: 'fl-old', day: '2026-12-01', at: '2026-12-01T08:00:00.000Z' })], sessions: [session] });
    const list = await pendingEntries(db, { today: '2026-12-29', now: NOW });
    expect(list.map((x) => x.e.id)).toEqual(['fl-a', 'fl-s-2']);
  });
  it('fetches them, writes the pulse into the session record and keeps tried ones quiet for a few hours', async () => {
    const db = fakeDb({ log: [sessionEntry, tap()], sessions: [session] });
    let calls = 0;
    const call = async () => (calls++, { ok: true, ...curveFor(30) });
    const r = await autoRun(db, { call, today: '2026-12-29', now: NOW });
    expect(r).toMatchObject({ asked: 2, got: 2, failed: 0 });
    expect(db.flowSessions.get).toBeTypeOf('function');
    expect((await db.flowSessions.get('fl-s-2')).puls?.mean).toBe(80);
    const r2 = await autoRun(db, { call, today: '2026-12-29', now: NOW });
    expect(r2.asked).toBe(0);
    expect(calls).toBe(2);
  });
  it('asks nobody without a watch (no health days lately) and stops at the first failure', async () => {
    expect(await autoRun(fakeDb({ log: [tap()], health: [] }), { call: async () => ({}), today: '2026-12-29', now: NOW })).toBeNull();
    const db = fakeDb({ log: [tap(), tap({ id: 'fl-c', at: '2026-12-29T08:30:33.000Z' })] });
    let calls = 0;
    const r = await autoRun(db, { call: async () => (calls++, Promise.reject(Object.assign(new Error('x'), { code: 'not_connected' }))), today: '2026-12-29', now: NOW });
    expect(calls).toBe(1);
    expect(r.failed).toBe(1);
    expect(r.left).toBe(1);
  });
  it('a tick the watch had nothing for is not asked again at once', async () => {
    const db = fakeDb({ log: [tap()] });
    let calls = 0;
    const call = async () => (calls++, { ok: true, curve: [], n: 0 });
    await autoRun(db, { call, today: '2026-12-29', now: NOW });
    await autoRun(db, { call, today: '2026-12-29', now: new Date(NOW.getTime() + 60 * 60_000) });
    expect(calls).toBe(1);
    await autoRun(db, { call, today: '2026-12-29', now: new Date(NOW.getTime() + 4 * 3_600_000) });
    expect(calls).toBe(2);
  });
});
