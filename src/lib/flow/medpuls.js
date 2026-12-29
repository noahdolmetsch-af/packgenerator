/**
 * «Puls und Meditation» (Noah 13.12.2026: «fitbit puls nutzen, um intelligente analysen vor, während und danach … mich interessiert sehr, wie sich mein
 * ruhepuls und puls mit der meditation verändert»; «1 pro sitzung: alles plus gesamter verlauf als diagramm mit mouseover und anzeige von tiefstem puls»,
 * «Auswerten: alle und mindestpuls jeder sitzung»): the pulse of the watch around ONE meditation made in the app.
 * The app knows the start and the end of a session (flowSessions: at, endAt); the pulse samples of those minutes come from the server
 * (api/google?step=hr-curve, the same call as for a workout of the watch) as a short curve: 10 minutes BEFORE the start, the session, 3 minutes AFTER the end.
 * The curve and its few numbers are kept on this device (db.meta `med.puls.<session id>`) AND, since «Meditations-Puls speichern» (Noah 21.12.2026 «1b 2a 3a 4b 5a»),
 * in the record of the session itself (flowSessions field `puls`: the numbers and the curve thinned to one value per 30 s, about 1 KB), so the pulse lives in the backup and
 * the sync, shows offline, is asked for once and is not lost when one device loses its storage. db.meta stays the fast cache. Observation only: nothing is rated.
 * Pure helpers plus `loadMedPuls` (the fetch with its cache). tests/medpuls.test.js.
 */
import { cleanCurve } from './uhrkurve.js';
import { tiefOf } from './pulstief.js';
import { recordOf } from './medpulsort.js';
export { tiefOf, tiefAtOf } from './pulstief.js';

export const PULS_PREFIX = 'med.puls.';
/** Minutes of pulse asked for BEFORE the start of the session (the curve's minute 0 is that moment). */
export const LEAD_MIN = 10;
/** Seconds of pulse asked for AFTER the end. */
export const TAIL_S = 180;
/** A session shorter than this has too little pulse to say anything. */
export const MIN_SESSION_SEC = 180;
/** The newest rows that keep the whole curve (about 2 KB each); older rows keep their numbers only. */
export const KEEP_CURVES = 120;
/** Rows kept at all (one row of numbers is about 150 bytes). */
export const KEEP_ROWS = 3000;
/** Sessions asked for with one tap on «Pulsdaten laden». */
export const MAX_PER_RUN = 12;
/** A session that is not much older than this may still be waiting for the watch to hand over its data (the sync with the phone is slow). */
const FRESH_MS = 60 * 60_000;
/** The field of the session record (flowSessions) that carries the pulse. */
export const SESSION_FIELD = 'puls';
/** Seconds per value of the thinned curve kept in the session record. */
export const THIN_S = 30;
/** A drop of this many beats below the average before the start counts as «calm reached» (calmOf). */
export const CALM_DROP = 5;
/** A session without a pulse is not asked for again within this many hours when the watch had none (the key `med.puls.tried` in db.meta). */
export const TRIED_H = 12;
export const TRIED_KEY = 'med.puls.tried';

const avg = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null);

/** The seconds a session ran, from what the record says (sec, else the minutes, else the two moments). */
export const secOf = (s) => {
  const sec = Number(s?.sec);
  if (sec > 0) return sec;
  const a = Date.parse(s?.at ?? '');
  const b = Date.parse(s?.endAt ?? '');
  if (Number.isFinite(a) && Number.isFinite(b) && b > a) return Math.round((b - a) / 1000);
  return Math.round((Number(s?.min) || 0) * 60);
};

/** The two moments of a session as the server wants them: { start, end, lead, endMin } or null for a session without a time or one that is too short. */
export function windowOfSession(s) {
  const a = Date.parse(s?.at ?? '');
  if (!Number.isFinite(a) || secOf(s) < MIN_SESSION_SEC) return null;
  const end = a + secOf(s) * 1000;
  const start = a - LEAD_MIN * 60_000;
  // the server answers at most 12 hours (a session that long is cut)
  const capped = Math.min(end, start + 12 * 3_600_000);
  return { start: new Date(start).toISOString(), end: new Date(capped).toISOString(), lead: LEAD_MIN, endMin: Math.round(((capped - start) / 60_000) * 10) / 10 };
}

/**
 * «Time to calm»: the minute (counted from the START of the session, in half minutes) at which the average of the following 2 minutes is CALM_DROP beats or more
 * below the average before the start (the first such minute); null without «before» or when it never got there. Observation only, not a score.
 */
export function calmOf(curve, lead, pre, endMin = Infinity) {
  if (!Array.isArray(curve) || pre == null) return null;
  const during = curve.filter((p) => p[0] >= lead && p[0] <= endMin);
  for (const [m] of during) {
    const win = during.filter((p) => p[0] >= m && p[0] < m + 2);
    if (win.length >= 2 && win.reduce((a, p) => a + p[1], 0) / win.length <= pre - CALM_DROP) return Math.round((m - lead) * 2) / 2;
  }
  return null;
}

/** The «quiet low» is the lowest average over this many minutes (Noah «1b» 21.12.2026, «tiefster Puls intelligenter»): one odd reading of the watch cannot make it. */
export const LOW_WIN_MIN = 2;

/**
 * The quiet low point: the lowest average of the pulse over LOW_WIN_MIN minutes inside the session (a window needs at least two points that span a minute or more).
 * → { v (whole beats), at (the middle of that window, minute counted from the START of the session) } or null when no window fits.
 */
export function lowCalmOf(curve, lead = LEAD_MIN, endMin = Infinity) {
  if (!Array.isArray(curve)) return null;
  const during = curve.filter((p) => Array.isArray(p) && p[1] > 0 && p[0] >= lead && p[0] <= endMin);
  let best = null;
  for (const [m] of during) {
    const win = during.filter((p) => p[0] >= m && p[0] < m + LOW_WIN_MIN);
    if (win.length < 2 || win.at(-1)[0] - win[0][0] < 0.9) continue;
    const v = win.reduce((a, p) => a + p[1], 0) / win.length;
    if (!best || v < best.v) best = { v, at: (win[0][0] + win.at(-1)[0]) / 2 - lead };
  }
  return best ? { v: Math.round(best.v), at: Math.round(best.at * 10) / 10 } : null;
}

/** A curve ([[minute, bpm], …], minute 0 = 10 min before the start) thinned to one whole beat per `stepS` seconds: [bpm | null, …] (the index is the stretch). */
export function thinCurve(curve, stepS = THIN_S) {
  const w = stepS / 60;
  const bins = [];
  for (const p of curve ?? []) {
    if (!Array.isArray(p) || !(p[1] > 0) || !(p[0] >= 0)) continue;
    const i = Math.floor(p[0] / w);
    (bins[i] ??= []).push(p[1]);
  }
  return Array.from(bins, (b) => (b?.length ? Math.round(b.reduce((a, x) => a + x, 0) / b.length) : null));
}

/** The thinned curve as points again: the middle of each stretch. */
export const unThin = (c, stepS = THIN_S) => (Array.isArray(c) ? c.flatMap((v, i) => (Number.isFinite(v) && v > 0 ? [[Math.round(((i + 0.5) * stepS) / 6) / 10, v]] : [])) : []);

/**
 * The few numbers of the pulse around a session from its cleaned curve (uhrkurve.js cleanCurve) → null when too little was measured:
 * { pre (average of the 10 minutes before), low + lowAt (the lowest point and its minute counted from the START of the session), end (average of the last
 *   2 minutes), post (average of the 3 minutes after, null without), mean (average of the session), top (highest point of the session), calm (calmOf) }.
 * The points are averages of a few seconds each, so «low» is the lowest stretch of the watch, not a single beat.
 */
export function summarize(c, lead = LEAD_MIN) {
  if (!c?.curve?.length || !(c.endMin > lead)) return null;
  const before = c.curve.filter((p) => p[0] < lead);
  const during = c.curve.filter((p) => p[0] >= lead && p[0] <= c.endMin);
  const after = c.curve.filter((p) => p[0] > c.endMin);
  if (during.length < 3) return null;
  let low = during[0];
  let top = during[0];
  for (const p of during) {
    if (p[1] < low[1]) low = p;
    if (p[1] > top[1]) top = p;
  }
  const last = during.filter((p) => p[0] >= c.endMin - 2);
  const calmLow = lowCalmOf(c.curve, lead, c.endMin);
  return {
    pre: before.length >= 2 ? avg(before.map((p) => p[1])) : null,
    low: low[1],
    lowAt: Math.round((low[0] - lead) * 10) / 10,
    low2: calmLow?.v ?? null,
    low2At: calmLow?.at ?? null,
    end: avg((last.length ? last : during.slice(-2)).map((p) => p[1])),
    post: after.length ? avg(after.map((p) => p[1])) : null,
    mean: avg(during.map((p) => p[1])),
    top: top[1],
    calm: calmOf(c.curve, lead, before.length >= 2 ? avg(before.map((p) => p[1])) : null, c.endMin),
  };
}

/** How far the lowest pulse of the session lies below the average before it (beats), or null without «before». */
/** A row with its quiet low point worked out from its curve when it has none yet (rows kept before 21.12.2026); the same row when nothing can be added. */
export function withTief(r) {
  if (!r || r.low == null || r.low2 != null || !Array.isArray(r.curve)) return r;
  const c = lowCalmOf(r.curve, LEAD_MIN, r.endMin ?? Infinity);
  return c ? { ...r, low2: c.v, low2At: c.at } : r;
}

export const dropOf = (r) => (r?.pre != null && tiefOf(r) != null ? r.pre - tiefOf(r) : null);

/** The row to keep for one session: its numbers and (while it is among the newest) its curve. */
export function pulsRow(s, c, now = new Date(), lead = LEAD_MIN, prefix = PULS_PREFIX) {
  const sum = summarize(c, lead);
  if (!sum || !s?.id) return null;
  return { key: prefix + s.id, id: s.id, day: s.day ?? String(s.at ?? '').slice(0, 10), at: s.at, endAt: s.endAt ?? null, min: Number(s.min) || null, ...sum, fetchedAt: now.toISOString(), curve: c.curve, stepS: c.stepS, endMin: c.endMin, avgAll: c.avg, maxAll: c.max };
}

/** A kept row whose time after the end is still missing, fetched soon after the session: the watch may have handed over more by now. */
export function needsRefresh(row, now = new Date()) {
  if (!row || row.post != null) return false;
  const end = Date.parse(row.endAt ?? row.at ?? '');
  const got = Date.parse(row.fetchedAt ?? '');
  if (!Number.isFinite(end) || !Number.isFinite(got)) return false;
  return got - end < FRESH_MS && now.getTime() - got > 5 * 60_000;
}

/** A kept row as the page uses it: the cleaned curve and the numbers, or null when the row has no curve any more (only numbers). */
export function curveOfRow(row) {
  const c = row?.curve ? cleanCurve({ curve: row.curve, stepS: row.stepS, endMin: row.endMin, avg: row.avgAll, max: row.maxAll, tailS: TAIL_S }) : null;
  return c ? { ...c, endMin: row.endMin } : null;
}

/** Keeps a row; the rows beyond KEEP_CURVES lose their curve, the rows beyond KEEP_ROWS go (oldest day first). */
export async function keepRow(db, row, prefix = PULS_PREFIX) {
  await db.meta.put(row);
  const all = (await db.meta.where('key').startsWith(prefix).toArray()).sort((a, b) => String(b.at ?? b.day).localeCompare(String(a.at ?? a.day)));
  for (const old of all.slice(KEEP_CURVES, KEEP_ROWS)) if (old.curve) await db.meta.put({ ...old, curve: undefined, stepS: undefined });
  for (const old of all.slice(KEEP_ROWS)) await db.meta.delete(old.key);
}

/** The pulse as the session record keeps it (flowSessions field `puls`): the numbers and the thinned curve; null for a row without numbers. */
export function pulsOfRow(row) {
  if (row?.low == null) return null;
  const c = row.curve ? thinCurve(row.curve) : row.c ?? null;
  const w = withTief(row);
  return { v: 1, pre: row.pre ?? null, low: row.low, lowAt: row.lowAt ?? null, l2: w.low2 ?? null, l2At: w.low2At ?? null, end: row.end ?? null, post: row.post ?? null, mean: row.mean ?? null, top: row.top ?? null, calm: row.calm ?? null, endMin: row.endMin ?? null, s: THIN_S, c, at: row.fetchedAt ?? null };
}

/** A row as the pages use it, made from the pulse in a session record (flowSessions); null without one. */
export function rowOfSession(s) {
  const p = s?.[SESSION_FIELD];
  if (!s?.id || p?.low == null) return null;
  return withTief({
    key: PULS_PREFIX + s.id, id: s.id, day: s.day ?? String(s.at ?? '').slice(0, 10), at: s.at, endAt: s.endAt ?? null, min: Number(s.min) || null,
    pre: p.pre ?? null, low: p.low, lowAt: p.lowAt ?? null, low2: p.l2 ?? null, low2At: p.l2At ?? null, end: p.end ?? null, post: p.post ?? null, mean: p.mean ?? null, top: p.top ?? null, calm: p.calm ?? null,
    fetchedAt: p.at ?? null, curve: p.c ? unThin(p.c, p.s ?? THIN_S) : undefined, stepS: p.s ?? THIN_S, endMin: p.endMin ?? undefined, avgAll: p.mean ?? undefined, maxAll: p.top ?? undefined, inSession: true,
  });
}

/** Writes the pulse of a kept row into the record of its session (only when the session exists and the pulse differs) → true when it wrote. */
export async function putOnSession(db, row) {
  const p = pulsOfRow(row);
  if (!p || !row?.id || !db?.flowSessions) return false;
  const s = await db.flowSessions.get(row.id).catch(() => null);
  if (!s) return false;
  const was = s[SESSION_FIELD];
  if (was && JSON.stringify({ ...was, at: 0 }) === JSON.stringify({ ...p, at: 0 })) return false;
  await db.flowSessions.put(JSON.parse(JSON.stringify({ ...s, [SESSION_FIELD]: p })));
  return true;
}

/** Pulse rows kept on this device (db.meta), newest first. */
const metaRows = async (db) => ((await db.meta.where('key').startsWith(PULS_PREFIX).toArray().catch(() => [])) ?? []).map(withTief);
const newest = (a, b) => String(b.at ?? b.day).localeCompare(String(a.at ?? a.day));

/**
 * All pulse rows, newest first: those kept on this device and those in the session records (flowSessions) — a phone that got its sessions from a backup
 * or the sync has the pulse without asking the watch again. The same session in both: the one fetched later (the device cache has the full curve).
 */
export async function readRows(db) {
  const by = new Map();
  const sessions = db.flowSessions ? await db.flowSessions.toArray().catch(() => []) : [];
  for (const s of sessions ?? []) {
    const r = rowOfSession(s);
    if (r) by.set(r.id, r);
  }
  for (const m of await metaRows(db)) {
    const have = by.get(m.id);
    if (!have || String(m.fetchedAt ?? '') >= String(have.fetchedAt ?? '')) by.set(m.id, m);
  }
  return [...by.values()].sort(newest);
}

/** The pulse rows of the meditations of the days from..to (the light version of readRows for Heute and the week: it reads only those days), newest first. */
export async function rowsOfRange(db, from, to) {
  const sessions = db.flowSessions ? await db.flowSessions.where('day').between(from, to, true, true).toArray().catch(() => []) : [];
  const out = [];
  for (const s of sessions ?? []) {
    if (s?.actId !== 'meditation') continue;
    const r = rowOfSession(s) ?? withTief((await db.meta.get(PULS_PREFIX + s.id).catch(() => null)) || null);
    if (r?.low != null) out.push(r);
  }
  return out.sort(newest);
}
export const rowsOfDay = (db, day) => rowsOfRange(db, day, day);

/** Copies the rows kept on this device into the session records that miss them (no watch needed) → how many were written. */
export async function backfillFromMeta(db) {
  let n = 0;
  for (const m of await metaRows(db)) if (m.low != null && (await putOnSession(db, m).catch(() => false))) n++;
  return n;
}

/**
 * The pulse around a session: from this device when it is kept, else from the server (and kept). Never throws:
 * { state: 'ok', row, curve } | { state: 'short' } (too short for a pulse) | { state: 'none' } (the watch has no samples for that time yet: it hands them over
 * after the next sync, nothing is kept) | { state: 'error', code }.
 * db: the app's database; call: health.js `call`; now: a Date.
 */
export function loadMedPuls(db, s, opts = {}) {
  // two cards (or one card built twice while the page loads) never ask the watch for the same session at the same time: the second one gets the answer of the first
  const key = `${opts.prefix ?? ''}${s?.id}:${opts.force ? 'f' : ''}`;
  if (s?.id && inflight.has(key)) return inflight.get(key);
  const p = loadMedPulsOnce(db, s, opts).finally(() => inflight.delete(key));
  if (s?.id) inflight.set(key, p);
  return p;
}
const inflight = new Map();
async function loadMedPulsOnce(db, s, { call, now = new Date(), force = false, prefix = PULS_PREFIX } = {}) {
  const w = windowOfSession(s);
  if (!w) return { state: 'short' };
  const keptMeta = withTief(await db.meta.get(prefix + s.id).catch(() => null));
  const inSess = rowOfSession(s);
  // the device cache and the session record carry the same pulse; the later one is the better
  const kept = force ? null : keptMeta?.low != null && !(inSess && String(inSess.fetchedAt ?? '') > String(keptMeta.fetchedAt ?? '')) ? keptMeta : inSess ?? keptMeta;
  if (kept?.low != null && !needsRefresh(kept, now)) {
    if (!kept.inSession) await putOnSession(db, kept).catch(() => {});
    return { state: 'ok', row: kept, curve: curveOfRow(kept), kept: true };
  }
  let res;
  try {
    res = await call('hr-curve', { params: { start: w.start, end: w.end, tail: TAIL_S } });
  } catch (err) {
    return kept?.low != null ? { state: 'ok', row: kept, curve: curveOfRow(kept), kept: true } : { state: 'error', code: String(err?.code ?? err?.message ?? 'error') };
  }
  const c = cleanCurve(res);
  const row = c ? pulsRow(s, { ...c, endMin: c.endMin ?? w.endMin }, now, w.lead, prefix) : null;
  if (!row) return kept?.low != null ? { state: 'ok', row: kept, curve: curveOfRow(kept), kept: true } : { state: 'none' };
  await keepRow(db, row, prefix).catch(() => {});
  await putOnSession(db, row).catch(() => {});
  return { state: 'ok', row, curve: curveOfRow(row), kept: false };
}

/** Sessions (flowSessions rows) of a span of days that have no row yet (or whose time after the end may still come) → newest first. */
export function pendingSessions(sessions = [], rows = [], from, to, now = new Date()) {
  const have = new Map(rows.map((r) => [r.id, r]));
  return sessions
    .filter((s) => s?.id && s.day >= from && s.day <= to && windowOfSession(s) && (!have.has(s.id) || needsRefresh(have.get(s.id), now)))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

const busy = new Set(); // sessions a run is fetching right now: a second card on the same page never asks for them again
/** Loads the pulse of some sessions one after the other (newest first, at most `max`). Stops at the first failure (not connected, no network). → { asked, got, none, failed, left }. */
export async function loadMissing(db, list, { call, max = MAX_PER_RUN, onStep = () => {}, now = new Date() } = {}) {
  const todo = list.filter((s) => !busy.has(s.id)).slice(0, max);
  const r = { asked: 0, got: 0, none: 0, failed: 0, left: Math.max(0, list.length - todo.length) };
  for (const s of todo) {
    onStep(r.asked + 1, todo.length);
    busy.add(s.id);
    const got = await loadMedPuls(db, s, { call, now }).catch(() => ({ state: 'error' })).finally(() => busy.delete(s.id));
    r.asked += 1;
    if (got.state === 'ok') r.got += 1;
    else if (got.state === 'none' || got.state === 'short') r.none += 1;
    else {
      r.failed += 1;
      r.left += todo.length - r.asked;
      break;
    }
  }
  return r;
}

/** The sessions the watch had no pulse for lately: { id: ISO time asked } (db.meta `med.puls.tried`, this device only). */
export async function readTried(db) {
  return (await db.meta.get(TRIED_KEY).catch(() => null))?.map ?? {};
}
export const markTried = async (db, ids, now) => {
  if (!ids.length) return;
  const map = { ...(await readTried(db)) };
  for (const id of ids) map[id] = now.toISOString();
  // keep the file small: only the newest 300
  const keep = Object.entries(map).sort((a, b) => String(b[1]).localeCompare(String(a[1]))).slice(0, 300);
  await db.meta.put({ key: TRIED_KEY, map: Object.fromEntries(keep) }).catch(() => {});
};

/**
 * «Nachtragen» (Noah 21.12.2026 «3a»): brings every session of the span up to date once, one after the other: first the pulse kept on this device goes into the
 * session records (no watch needed), then the watch is asked for the sessions that still miss it (newest first, at most `max`). A session the watch had nothing
 * for is asked again after TRIED_H hours only. Stops at the first failure (not connected, no network). → { copied, asked, got, none, failed, left }.
 * onStep(k, n) tells the progress. Never throws.
 */
export async function ensureAll(db, sessions = [], { call, from, to, max = 150, onStep = () => {}, now = new Date() } = {}) {
  const r = { copied: 0, asked: 0, got: 0, none: 0, failed: 0, left: 0 };
  try {
    r.copied = await backfillFromMeta(db);
    const rows = await readRows(db);
    const tried = await readTried(db);
    const fresh = (id) => Number.isFinite(Date.parse(tried[id])) && now.getTime() - Date.parse(tried[id]) < TRIED_H * 3_600_000;
    const all = pendingSessions(sessions, rows, from ?? '0000-01-01', to ?? '9999-12-31', now).filter((s) => !fresh(s.id));
    const todo = all.filter((s) => !busy.has(s.id)).slice(0, max);
    r.left = Math.max(0, all.length - todo.length);
    const gone = [];
    for (const s of todo) {
      onStep(r.asked + 1, todo.length);
      busy.add(s.id);
      const got = await loadMedPuls(db, s, { call, now }).catch(() => ({ state: 'error' })).finally(() => busy.delete(s.id));
      r.asked += 1;
      if (got.state === 'ok') r.got += 1;
      else if (got.state === 'none' || got.state === 'short') {
        r.none += 1;
        gone.push(s.id);
      } else {
        r.failed += 1;
        r.left += todo.length - r.asked;
        break;
      }
    }
    await markTried(db, gone, now);
  } catch {
    r.failed += 1;
  }
  return r;
}

let lastAuto = 0;
/**
 * The quiet version of ensureAll for the pages that show sessions (the log, the review, the patterns): at most once every 10 minutes, so opening
 * page after page never asks the watch again and again. → the result of ensureAll, or null when it ran a moment ago.
 */
export function autoEnsure(db, sessions, { call, now = new Date(), ...rest } = {}) {
  if (now.getTime() - lastAuto < 10 * 60_000 || !sessions?.length) return Promise.resolve(null);
  lastAuto = now.getTime();
  return ensureAll(db, sessions, { call, now, ...rest });
}

/**
 * «Meditations-Puls» message (Noah 21.12.2026 «4b»): the mornings that get one. A meditation of `today` or the day before whose pulse the app does not have yet (and that is long
 * enough for a pulse) sends the message the NEXT morning, when the watch has handed its data over. Only for a watch that gave data lately (healthDays of the last 3 days).
 * → { pulsDays: ['YYYY-MM-DD', …], pulsLinks: { 'YYYY-MM-DD': '#/flow/act/meditation/s/<id>' } }.
 */
export async function pulsDaysAhead(db, today) {
  const none = { pulsDays: [], pulsLinks: {}, pulsRecords: {} };
  const shift = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  if (!db.flowSessions) return none;
  const lately = db.healthDays ? await db.healthDays.where('date').aboveOrEqual(shift(today, -3)).count().catch(() => 0) : 0;
  const sessions = await db.flowSessions.where('day').between(shift(today, -1), today, true, true).toArray().catch(() => []);
  const out = { pulsDays: [], pulsLinks: {}, pulsRecords: {} };
  let rows = null;
  for (const s of (sessions ?? []).sort((a, b) => String(a.at).localeCompare(String(b.at)))) {
    if (s?.actId !== 'meditation') continue;
    const day = shift(s.day, 1);
    if (day < today) continue; // yesterday's meditation sends this morning's message (when the time has not passed yet), nothing older
    if (s.puls) {
      // «Rekord» (Noah «2c» 21.12.2026): the morning after a session with the quietest low point in weeks, one message without a value
      rows ??= await readRows(db).catch(() => []);
      const rec = recordOf(rows, s.id);
      if (rec) {
        if (!out.pulsDays.includes(day)) out.pulsDays.push(day);
        out.pulsLinks[day] = `#/flow/act/meditation/s/${encodeURIComponent(s.id)}`;
        out.pulsRecords[day] = rec.kind;
      }
      continue;
    }
    if (!lately || !windowOfSession(s)) continue;
    if (!out.pulsDays.includes(day)) out.pulsDays.push(day);
    out.pulsLinks[day] = `#/flow/act/meditation/s/${encodeURIComponent(s.id)}`;
  }
  return out;
}

/** The rows with a number (the ones the lists and charts use), oldest first. */
export const withLow = (rows) => rows.filter((r) => r?.low != null).sort((a, b) => String(a.at ?? a.day).localeCompare(String(b.at ?? b.day)));

/** The mean of a list of numbers, rounded to a whole beat, or null. */
export const meanOf = (l) => avg(l.filter((x) => Number.isFinite(x)));

/**
 * What the sessions say together: { n, pre, low, drop (average drop of the lowest below the one before), sessions with a drop, best: the row with the
 * lowest «low» }. Only rows with a number; null without any.
 */
export function overview(rows) {
  const r = withLow(rows);
  if (!r.length) return null;
  const drops = r.map(dropOf).filter((d) => d != null);
  const best = r.reduce((b, x) => (tiefOf(x) < tiefOf(b) ? x : b));
  return { n: r.length, pre: meanOf(r.map((x) => x.pre)), low: meanOf(r.map(tiefOf)), drop: drops.length ? Math.round((drops.reduce((a, b) => a + b, 0) / drops.length) * 10) / 10 : null, drops: drops.length, best };
}

/** Length bins of a session in minutes. */
export const LENGTHS = [
  { id: 'short', from: 0, to: 10 },
  { id: 'mid', from: 10, to: 20 },
  { id: 'long', from: 20, to: 1e9 },
];
/** Time-of-day bins (hour the session began). */
export const DAYTIMES = [
  { id: 'morning', from: 4, to: 11 },
  { id: 'noon', from: 11, to: 17 },
  { id: 'evening', from: 17, to: 28 },
];

/**
 * «Wann sinkt der Puls am meisten?»: the average drop (lowest below the average before) for each length and each time of day, only bins with at least
 * `minN` sessions that have a drop. hourOf(row) → the local hour of the start. → { length: [{ id, n, drop }], daytime: [{ id, n, drop }] }.
 */
export function dropBins(rows, hourOf, minN = 3) {
  const list = withLow(rows).filter((r) => dropOf(r) != null);
  const part = (bins, pick) =>
    bins
      .map((b) => {
        const ds = list.filter((r) => pick(r) >= b.from && pick(r) < b.to).map(dropOf);
        return { id: b.id, n: ds.length, drop: ds.length ? Math.round((ds.reduce((a, c) => a + c, 0) / ds.length) * 10) / 10 : null };
      })
      .filter((b) => b.n >= minN);
  return { length: part(LENGTHS, (r) => Number(r.min) || 0), daytime: part(DAYTIMES, (r) => ((h) => (h < 4 ? h + 24 : h))(hourOf(r))) };
}

/**
 * The resting pulse of the watch on days with and without meditation (days of `days`: [{ date, restingHr }], the days with a meditation as a Set of «YYYY-MM-DD»):
 * { withDays, withoutDays, withAvg, withoutAvg, diff } over the days from..to that have a resting pulse. Also the same for the day AFTER a meditation (the resting pulse
 * is measured over the night, so it can only follow a meditation of the day before). Needs at least `minN` days on both sides, else null. Observation only.
 */
export function restingCompare(days, medDays, from, to, minN = 5, shift = (d) => d) {
  const rows = days.filter((d) => d?.date >= from && d.date <= to && Number(d.restingHr) > 0);
  const side = (pick) => {
    const a = rows.filter((d) => pick(d.date)).map((d) => Number(d.restingHr));
    const b = rows.filter((d) => !pick(d.date)).map((d) => Number(d.restingHr));
    if (a.length < minN || b.length < minN) return null;
    const ma = a.reduce((x, y) => x + y, 0) / a.length;
    const mb = b.reduce((x, y) => x + y, 0) / b.length;
    return { withDays: a.length, withoutDays: b.length, withAvg: Math.round(ma * 10) / 10, withoutAvg: Math.round(mb * 10) / 10, diff: Math.round((ma - mb) * 10) / 10 };
  };
  return { same: side((d) => medDays.has(d)), next: side((d) => medDays.has(shift(d))) };
}
