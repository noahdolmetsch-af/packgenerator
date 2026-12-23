// Bereich: Training, Woche und Challenge
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { canSitLonger, extraSecOf, gongSecOf, withEnd, endAtTime, hhmmOf, clockOf, applyEnd, undoEnd, WINDOW_MIN } from '../src/lib/flow/laenger.js';
import { usualExtra, suggestMinutes, quietNow } from '../src/lib/flow/laengerhinweis.js';
import { longerDrop } from '../src/lib/flow/medpulsmuster.js';
import { sessionRecords } from '../src/lib/flowmed.js';
import { saveSession } from '../src/lib/flowdb.js';
import { PULS_PREFIX } from '../src/lib/flow/medpuls.js';
import { MED_DURATIONS } from '../src/lib/flowmed.js';

// «Länger gesessen» (Noah 23.12.2026 «1a und c 2c 3b 4a 5a»)
const START = Date.parse('2026-12-23T05:34:00.000Z');
const GONG = START + 600_000;
const sess = (extra = {}) => ({ id: 's1', actId: 'meditation', day: '2026-12-23', at: new Date(START).toISOString(), endAt: new Date(GONG).toISOString(), min: 10, sec: 600, target: 10, marks: [], ...extra });
const entry = (extra = {}) => ({ id: 's1', actId: 'meditation', day: '2026-12-23', at: new Date(START).toISOString(), n: 1, min: 10, via: 'timer', ...extra });

describe('Länger gesessen: Regeln', () => {
  it('the button is offered for an hour after the gong, once, never for an open session', () => {
    expect(canSitLonger(sess(), GONG + 5_000)).toBe(true);
    expect(canSitLonger(sess(), GONG + WINDOW_MIN * 60_000)).toBe(true);
    expect(canSitLonger(sess(), GONG + (WINDOW_MIN + 1) * 60_000)).toBe(false);
    expect(canSitLonger(sess(), GONG - 1000)).toBe(false);
    expect(canSitLonger(sess({ gongSec: 600, sec: 800 }), GONG + 5_000)).toBe(false); // it grew already
    expect(canSitLonger(sess({ open: true }), GONG + 5_000)).toBe(false);
    expect(canSitLonger(null, GONG)).toBe(false);
  });

  it('the extra time is counted to the second from the gong to the tap', () => {
    const r = withEnd(sess(), entry(), GONG + 205_000, GONG + 205_000);
    expect(r.session.sec).toBe(805);
    expect(r.session.min).toBe(13);
    expect(r.session.gongSec).toBe(600);
    expect(r.extra).toBe(205);
    expect(clockOf(r.extra)).toBe('3:25');
    expect(r.entry.min).toBe(13);
    expect(new Date(r.session.endAt).getTime()).toBe(GONG + 205_000);
    expect(extraSecOf(r.session)).toBe(205);
    expect(gongSecOf(r.session)).toBe(600);
  });

  it('the old pulse is dropped (the watch is asked again for the whole time)', () => {
    const r = withEnd(sess({ puls: { v: 1, low: 50 } }), entry(), GONG + 120_000, GONG + 120_000);
    expect(r.session.puls).toBeUndefined();
  });

  it('a pause stays out of the seconds', () => {
    // the gong came 12 minutes after the start with 2 minutes of pause: 600 s ran
    const s = sess({ endAt: new Date(START + 720_000).toISOString() });
    const r = withEnd(s, entry(), START + 720_000 + 60_000, START + 800_000);
    expect(r.session.sec).toBe(660);
  });

  it('rejects an end before the start, under a minute, over 12 hours or in the future', () => {
    expect(withEnd(sess(), entry(), START - 1000, GONG)).toBeNull();
    expect(withEnd(sess(), entry(), START + 30_000, GONG)).toBeNull();
    expect(withEnd(sess(), entry(), START + 13 * 3600_000, START + 14 * 3600_000)).toBeNull();
    expect(withEnd(sess(), entry(), GONG + 600_000, GONG)).toBeNull();
    expect(withEnd(null, entry(), GONG, GONG)).toBeNull();
  });

  it('the end can also move earlier (change on the page of the session)', () => {
    const r = withEnd(sess(), entry(), START + 480_000, GONG);
    expect(r.session.sec).toBe(480);
    expect(r.session.min).toBe(8);
    expect(r.extra).toBe(0);
  });

  it('a clock time becomes the end of the same day, the next day when it lies before the start', () => {
    const s = sess();
    const t = endAtTime(s, hhmmOf(GONG + 300_000));
    expect(t - GONG).toBe(300_000);
    expect(endAtTime(s, 'x')).toBeNull();
    const night = sess({ at: new Date(Date.parse('2026-12-23T22:50:00').valueOf()).toISOString(), endAt: new Date(Date.parse('2026-12-23T23:00:00').valueOf()).toISOString() });
    expect(new Date(endAtTime(night, '00:05')).getDate()).toBe(new Date(Date.parse('2026-12-24T00:05:00')).getDate());
  });

  it('«Wie letztes Mal» keeps the planned time (target) in the record the gong writes', () => {
    const rec = sessionRecords({ session: { art: null }, actId: 'meditation', startedAt: START, targetSec: 600, bowls: [], sound: 'x' }, 600, GONG, () => '2026-12-23');
    expect(rec.session.target).toBe(10);
    expect(rec.session.gongSec).toBeUndefined();
  });
});

describe('Länger gesessen: Datenbank', () => {
  it('writes the entry and the session, drops the pulse of the device, and Undo puts everything back', async () => {
    const db = createDb('laenger-a');
    await saveSession(db, { entry: entry(), session: sess({ puls: { v: 1, low: 50 } }) });
    await db.meta.put({ key: `${PULS_PREFIX}s1`, id: 's1', low: 50 });
    const res = await applyEnd(db, 's1', GONG + 205_000, GONG + 205_000);
    expect(res.extra).toBe(205);
    expect(res.deltaMin).toBe(3);
    const s = await db.flowSessions.get('s1');
    const e = await db.flowLog.get('s1');
    expect(s.sec).toBe(805);
    expect(s.puls).toBeUndefined();
    expect(e.min).toBe(13);
    expect(await db.meta.get(`${PULS_PREFIX}s1`)).toBeUndefined();
    await undoEnd(db, res);
    const s2 = await db.flowSessions.get('s1');
    expect(s2.sec).toBe(600);
    expect(s2.puls?.low).toBe(50);
    expect((await db.flowLog.get('s1')).min).toBe(10);
  });

  it('a second change keeps the first gong seconds', async () => {
    const db = createDb('laenger-b');
    await saveSession(db, { entry: entry(), session: sess() });
    await applyEnd(db, 's1', GONG + 120_000, GONG + 120_000);
    const again = await applyEnd(db, 's1', GONG + 300_000, GONG + 300_000);
    expect(again.after.session.gongSec).toBe(600);
    expect(again.extra).toBe(300);
  });

  it('does nothing for a session that is gone or an end that makes no sense', async () => {
    const db = createDb('laenger-c');
    expect(await applyEnd(db, 'nope', GONG, GONG)).toBeNull();
    await saveSession(db, { entry: entry(), session: sess() });
    expect(await applyEnd(db, 's1', START - 5000, GONG)).toBeNull();
    expect((await db.flowSessions.get('s1')).sec).toBe(600);
  });
});

describe('Du sitzt oft länger (Hinweis)', () => {
  const mk = (i, extra) => sess({ id: `h${i}`, at: new Date(START + i * 86_400_000).toISOString(), gongSec: extra ? 600 : undefined, sec: 600 + extra });
  it('needs at least 3 of the last 10 sessions that ran longer; says the usual extra in minutes', () => {
    expect(usualExtra([mk(1, 200), mk(2, 0), mk(3, 180)])).toBeNull();
    const u = usualExtra([mk(1, 200), mk(2, 0), mk(3, 180), mk(4, 240), mk(5, 0)]);
    expect(u.longer).toBe(3);
    expect(u.n).toBe(5);
    expect(u.min).toBe(3);
  });
  it('an open session and another activity do not count', () => {
    expect(usualExtra([{ ...mk(1, 200), open: true }, { ...mk(2, 200), open: true }, { ...mk(3, 200), open: true }])).toBeNull();
    expect(usualExtra([mk(1, 200), mk(2, 200), mk(3, 200)], 'yoga')).toBeNull();
  });
  it('suggests the nearest longer preset, never a shorter one', () => {
    expect(suggestMinutes(10, 3, MED_DURATIONS)).toBe(15);
    expect(suggestMinutes(10, 7, MED_DURATIONS)).toBe(15);
    expect(suggestMinutes(15, 4, MED_DURATIONS)).toBe(20);
    expect(suggestMinutes(60, 4, MED_DURATIONS)).toBeNull();
    expect(suggestMinutes(10, 0, MED_DURATIONS)).toBeNull();
  });
  it('«Nicht jetzt» is quiet until the day it names', () => {
    expect(quietNow({ until: '2027-01-22' }, '2026-12-23')).toBe(true);
    expect(quietNow({ until: '2026-12-22' }, '2026-12-23')).toBe(false);
    expect(quietNow(null, '2026-12-23')).toBe(false);
  });
});

describe('Muster: Puls-Abfall mit und ohne Zusatzzeit', () => {
  const row = (id, pre, low) => ({ id, day: '2026-12-01', at: '2026-12-01T05:00:00.000Z', pre, low, curve: undefined });
  const ss = (id, grew) => sess({ id, gongSec: grew ? 600 : undefined, sec: grew ? 800 : 600 });
  it('compares the average drop of the sessions that grew with the others, only from 3 sessions in each group', () => {
    const rows = [row('a', 70, 56), row('b', 70, 58), row('c', 70, 57), row('d', 70, 62), row('e', 70, 63), row('f', 70, 61)];
    const sessions = [ss('a', true), ss('b', true), ss('c', true), ss('d', false), ss('e', false), ss('f', false)];
    const r = longerDrop({ rows, sessions });
    expect(r.yes.n).toBe(3);
    expect(r.no.n).toBe(3);
    expect(r.yes.drop).toBeGreaterThan(r.no.drop);
    expect(longerDrop({ rows: rows.slice(0, 5), sessions })).toBeNull();
  });
});
