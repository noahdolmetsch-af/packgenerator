/**
 * «Puls und Meditation» (Noah 13.12.2026: «fitbit puls nutzen, um intelligente analysen vor, während und danach … mich interessiert sehr, wie sich mein
 * ruhepuls und puls mit der meditation verändert»; «1 pro sitzung: alles plus gesamter verlauf als diagramm mit mouseover und anzeige von tiefstem puls»,
 * «Auswerten: alle und mindestpuls jeder sitzung»): the pulse of the watch around ONE meditation made in the app.
 * The app knows the start and the end of a session (flowSessions: at, endAt); the pulse samples of those minutes come from the server
 * (api/google?step=hr-curve, the same call as for a workout of the watch) as a short curve: 10 minutes BEFORE the start, the session, 3 minutes AFTER the end.
 * The curve and its few numbers are kept on this device (db.meta `med.puls.<session id>`, never in a backup or the sync), so they show offline and are asked
 * for once. The newest KEEP_CURVES rows keep the curve, older ones only their numbers. Observation only: nothing is rated, nothing is written to the person's data.
 * Pure helpers plus `loadMedPuls` (the fetch with its cache). tests/medpuls.test.js.
 */
import { cleanCurve } from './uhrkurve.js';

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
 * The few numbers of the pulse around a session from its cleaned curve (uhrkurve.js cleanCurve) → null when too little was measured:
 * { pre (average of the 10 minutes before), low + lowAt (the lowest point and its minute counted from the START of the session), end (average of the last
 *   2 minutes), post (average of the 3 minutes after, null without), mean (average of the session), top (highest point of the session) }.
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
  return {
    pre: before.length >= 2 ? avg(before.map((p) => p[1])) : null,
    low: low[1],
    lowAt: Math.round((low[0] - lead) * 10) / 10,
    end: avg((last.length ? last : during.slice(-2)).map((p) => p[1])),
    post: after.length ? avg(after.map((p) => p[1])) : null,
    mean: avg(during.map((p) => p[1])),
    top: top[1],
  };
}

/** How far the lowest pulse of the session lies below the average before it (beats), or null without «before». */
export const dropOf = (r) => (r?.pre != null && r?.low != null ? r.pre - r.low : null);

/** The row to keep for one session: its numbers and (while it is among the newest) its curve. */
export function pulsRow(s, c, now = new Date(), lead = LEAD_MIN) {
  const sum = summarize(c, lead);
  if (!sum || !s?.id) return null;
  return { key: PULS_PREFIX + s.id, id: s.id, day: s.day ?? String(s.at ?? '').slice(0, 10), at: s.at, endAt: s.endAt ?? null, min: Number(s.min) || null, ...sum, fetchedAt: now.toISOString(), curve: c.curve, stepS: c.stepS, endMin: c.endMin, avgAll: c.avg, maxAll: c.max };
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
export async function keepRow(db, row) {
  await db.meta.put(row);
  const all = (await db.meta.where('key').startsWith(PULS_PREFIX).toArray()).sort((a, b) => String(b.at ?? b.day).localeCompare(String(a.at ?? a.day)));
  for (const old of all.slice(KEEP_CURVES, KEEP_ROWS)) if (old.curve) await db.meta.put({ ...old, curve: undefined, stepS: undefined });
  for (const old of all.slice(KEEP_ROWS)) await db.meta.delete(old.key);
}

/** All kept rows, newest first. */
export async function readRows(db) {
  const rows = await db.meta.where('key').startsWith(PULS_PREFIX).toArray().catch(() => []);
  return rows.sort((a, b) => String(b.at ?? b.day).localeCompare(String(a.at ?? a.day)));
}

/**
 * The pulse around a session: from this device when it is kept, else from the server (and kept). Never throws:
 * { state: 'ok', row, curve } | { state: 'short' } (too short for a pulse) | { state: 'none' } (the watch has no samples for that time yet: it hands them over
 * after the next sync, nothing is kept) | { state: 'error', code }.
 * db: the app's database; call: health.js `call`; now: a Date.
 */
export async function loadMedPuls(db, s, { call, now = new Date(), force = false } = {}) {
  const w = windowOfSession(s);
  if (!w) return { state: 'short' };
  const kept = force ? null : await db.meta.get(PULS_PREFIX + s.id).catch(() => null);
  if (kept?.low != null && !needsRefresh(kept, now)) return { state: 'ok', row: kept, curve: curveOfRow(kept), kept: true };
  let res;
  try {
    res = await call('hr-curve', { params: { start: w.start, end: w.end, tail: TAIL_S } });
  } catch (err) {
    return kept?.low != null ? { state: 'ok', row: kept, curve: curveOfRow(kept), kept: true } : { state: 'error', code: String(err?.code ?? err?.message ?? 'error') };
  }
  const c = cleanCurve(res);
  const row = c ? pulsRow(s, { ...c, endMin: c.endMin ?? w.endMin }, now, w.lead) : null;
  if (!row) return kept?.low != null ? { state: 'ok', row: kept, curve: curveOfRow(kept), kept: true } : { state: 'none' };
  await keepRow(db, row).catch(() => {});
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
  const best = r.reduce((b, x) => (x.low < b.low ? x : b));
  return { n: r.length, pre: meanOf(r.map((x) => x.pre)), low: meanOf(r.map((x) => x.low)), drop: drops.length ? Math.round((drops.reduce((a, b) => a + b, 0) / drops.length) * 10) / 10 : null, drops: drops.length, best };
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
