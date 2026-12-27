/**
 * «Länger gesessen» (Noah 23.12.2026 «1a und c 2c 3b 4a 5a», thread «Länger meditiert automatisch erfassen»): the timer's gong saves the session at once with its
 * planned time; whoever sits on afterwards says so with one tap («Jetzt aufgestanden», right after the gong) or changes the end later (page of the session,
 * «Ändern»). The app counts the seconds from the gong to the tap itself, the session grows (end, seconds, minutes) and its pulse is asked from the watch again for
 * the whole new time. Everything that counts minutes (best time, goal, challenge, streak, week) reads the log entry, so the total counts everywhere (Noah «5a»).
 *
 * The session record keeps `gongSec` (the seconds at the gong, set once); the extra time is `sec - gongSec`. Pure helpers plus `applyEnd` (the database write with
 * the data for «Rückgängig»). tests/laenger.test.js.
 */
import { PULS_PREFIX, SESSION_FIELD, TRIED_KEY } from './medpuls.js';
import { OUTDOOR_KEY, outdoorOf, addMin, undoMin, runningToday } from '../outdoor.js';

/** «Jetzt aufgestanden» is offered this long after the gong (minutes); later the end is changed on the page of the session. */
export const WINDOW_MIN = 60;
/** Less extra time than this is no extra time (a tap by mistake). */
export const MIN_EXTRA_SEC = 10;
/** A session cannot be longer than this (hours). */
export const MAX_HOURS = 12;
/** From this many seconds on a session counts as «sat longer» in the patterns. */
export const LONGER_SEC = 60;

const pad = (n) => String(n).padStart(2, '0');
/** «3:25» for 205 seconds. */
export const clockOf = (sec) => `${Math.floor(Math.max(0, sec) / 60)}:${pad(Math.round(Math.max(0, sec)) % 60)}`;

/** The seconds the session ran when the gong saved it (or the whole session when it never grew). */
export const gongSecOf = (s) => (Number(s?.gongSec) > 0 ? Number(s.gongSec) : Number(s?.sec) > 0 ? Number(s.sec) : Math.round((Number(s?.min) || 0) * 60));
/** The seconds after the gong: 0 when the session never grew. */
export const extraSecOf = (s) => {
  const g = Number(s?.gongSec);
  const sec = Number(s?.sec);
  return g > 0 && sec > g ? Math.round(sec - g) : 0;
};

/** Is «Jetzt aufgestanden» offered for this session at `nowMs`? A timer session with a fixed time, saved at the gong a short while ago, not grown yet. */
export function canSitLonger(s, nowMs = Date.now()) {
  if (!s?.id || s.open || Number(s.gongSec) > 0 || !(Number(s.sec) >= 60)) return false;
  const end = Date.parse(s.endAt ?? '');
  if (!Number.isFinite(end)) return false;
  const since = nowMs - end;
  return since >= 0 && since <= WINDOW_MIN * 60_000;
}

/**
 * The session and its log entry with another end (`endMs`), or null when that does not make sense (before the start, under a minute, over MAX_HOURS, or later
 * than `nowMs` plus a minute). The seconds of a pause stay out: seconds = (end - start) - the pauses the session had. → { session, entry, extra } (extra: seconds
 * after the gong, 0 or more).
 */
export function withEnd(sess, entry, endMs, nowMs = Date.now()) {
  const at = Date.parse(sess?.at ?? '');
  const oldEnd = Date.parse(sess?.endAt ?? '');
  if (!sess?.id || !entry || !Number.isFinite(at) || !Number.isFinite(oldEnd) || !Number.isFinite(endMs)) return null;
  const was = gongSecOf(sess);
  const sec0 = Number(sess.sec) > 0 ? Number(sess.sec) : Math.round((oldEnd - at) / 1000);
  const pauses = Math.max(0, Math.round((oldEnd - at) / 1000) - sec0);
  const sec = Math.round((endMs - at) / 1000) - pauses;
  if (!(sec >= 60) || sec > MAX_HOURS * 3600 || endMs > nowMs + 60_000) return null;
  const min = Math.max(1, Math.round(sec / 60));
  const gongSec = sess.open ? undefined : was;
  const session = { ...sess, endAt: new Date(endMs).toISOString(), sec, min, ...(gongSec ? { gongSec } : {}) };
  delete session[SESSION_FIELD]; // the pulse belongs to the old time: it is asked from the watch again
  return { session, entry: { ...entry, min }, extra: gongSec ? Math.max(0, sec - gongSec) : 0 };
}

/** The end of `endAt` moved to the clock time «HH:MM» on the same day (the next day when that lies before the start). */
export function endAtTime(sess, hhmm) {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(hhmm ?? ''));
  const at = Date.parse(sess?.at ?? '');
  const end = Date.parse(sess?.endAt ?? '');
  if (!m || !Number.isFinite(at) || !Number.isFinite(end)) return null;
  const d = new Date(end);
  d.setHours(Number(m[1]), Number(m[2]), Number(m[3] ?? 0), 0);
  if (d.getTime() < at) d.setDate(d.getDate() + 1);
  return d.getTime();
}

/** The «HH:MM» of a moment on the clock of this device. */
export const hhmmOf = (ms) => (Number.isFinite(ms) ? `${pad(new Date(ms).getHours())}:${pad(new Date(ms).getMinutes())}` : '');

/** A walking meditation counted its minutes for the challenge «Outdoors»: the minutes that came on top count too (and «Rückgängig» takes them away). */
async function outdoors(db, session, deltaMin, undo = false) {
  if (session?.art !== 'walking' || !(deltaMin >= 1)) return;
  await db.transaction('rw', db.settings, async () => {
    const rec = outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value);
    if (!rec || !runningToday(rec, session.day)) return;
    const next = undo ? undoMin(rec, session.day) : addMin(rec, session.day, Math.round(deltaMin));
    await db.settings.put({ key: OUTDOOR_KEY, value: JSON.parse(JSON.stringify(next)) });
  });
}

/** The pulse kept on this device for the session is dropped (its time changed); the next look at the session asks the watch again. */
async function forgetPuls(db, id) {
  await db.meta.delete(PULS_PREFIX + id).catch(() => {});
  const tried = await db.meta.get(TRIED_KEY).catch(() => null);
  if (tried?.map?.[id]) {
    const map = { ...tried.map };
    delete map[id];
    await db.meta.put({ key: TRIED_KEY, map }).catch(() => {});
  }
}

/**
 * Writes the new end of a session (log entry and details in one go) and drops its old pulse.
 * → { before: { entry, session }, after: { entry, session }, extra, deltaMin } or null (the session is gone or the end does not make sense).
 * `before` is what «Rückgängig» puts back (`undoEnd`).
 */
export async function applyEnd(db, id, endMs, nowMs = Date.now()) {
  let out = null;
  await db.transaction('rw', db.flowLog, db.flowSessions, async () => {
    const [s, e] = await Promise.all([db.flowSessions.get(id), db.flowLog.get(id)]);
    const r = withEnd(s, e, endMs, nowMs);
    if (!r) return;
    await db.flowLog.put(r.entry);
    await db.flowSessions.put(JSON.parse(JSON.stringify(r.session)));
    out = { before: { entry: e, session: s }, after: { entry: r.entry, session: r.session }, extra: r.extra, deltaMin: r.entry.min - (Number(e.min) || 0) };
  });
  if (!out) return null;
  await forgetPuls(db, id);
  await outdoors(db, out.after.session, out.deltaMin).catch(() => {});
  return out;
}

/** «Rückgängig»: the session as it was, with its pulse. */
export async function undoEnd(db, res) {
  if (!res?.before?.session) return;
  await db.transaction('rw', db.flowLog, db.flowSessions, async () => {
    await db.flowLog.put(res.before.entry);
    await db.flowSessions.put(JSON.parse(JSON.stringify(res.before.session)));
  });
  await outdoors(db, res.after.session, res.deltaMin, true).catch(() => {});
}
