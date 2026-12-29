/**
 * «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026, Thread «Detaillierten Pulsverlauf überall zeigen»): the pulse of the watch around ONE tick, for every tick
 * that has a duration (Meditation, Yoga, Sauna, Spaziergang, Gym …), not only for a session of the meditation timer.
 *   • A tick that has a session record (flowSessions, same id) uses the pulse of the session (flow/medpuls.js, kept in db.meta `med.puls.<id>` and in the record).
 *   • Any other tick gets a time window from its own moment and duration (`tickWindow`) and the same fetch (`loadMedPuls` with the prefix `tick.puls.`), so the
 *     curve is asked once, kept on this device and never mixed into the meditation patterns (they read `med.puls.` only).
 *   • `autoRun` asks for the missing ones by itself, quietly, when Heute opens (the watch hands its data over only at the next sync: a tick the watch knew nothing
 *     about is asked again after a few hours, not at every visit).
 * Observation only: it says what the watch measured, never whether it was good. Pure helpers plus the loads. tests/tickpuls.test.js.
 */
import { loadMedPuls, windowOfSession, rowOfSession, curveOfRow, withTief, needsRefresh, readTried, markTried, PULS_PREFIX } from './medpuls.js';

/** db.meta keys of the pulse kept for a tick that has no session record. */
export const TICK_PREFIX = 'tick.puls.';
/** A tick needs at least this many minutes to have a pulse worth showing (windowOfSession wants 3 minutes). */
export const MIN_TICK_MIN = 3;
/** The ticks `autoRun` looks at: the last days only (older ones are fetched when their page opens). */
export const AUTO_DAYS = 10;
/** At most this many are asked per run. */
export const AUTO_MAX = 8;
/** A tick the watch had nothing for is asked again after this many hours. */
export const AUTO_TRIED_H = 3;
/** The quiet run happens at most once in this many minutes. */
export const AUTO_EVERY_MIN = 10;

const dayOf = (d) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const shift = (day, n) => dayOf(new Date(new Date(`${day}T12:00:00`).getTime() + n * 864e5));

/**
 * The time of a tick as the session fetch wants it: { id, day, at (start, ISO), endAt (ISO), min, sec } or null when no pulse can be asked for.
 * What is known: a tick made by the stopwatch ends at its moment; a tick with a typed time (the field «Time (optional)» writes full minutes) starts at that time; a tap
 * without a time ends at the moment of the tap («I just did it»). A tick on an earlier day without a time sits at noon: that is no real time, so no pulse.
 * Needs a duration of at least 3 minutes, and no Strava link (the pulse of Strava or the watch belongs to that activity). Only hand and stopwatch ticks
 * (a tick from the plan carries the planned minutes, not the real ones).
 */
export function tickWindow(e, now = new Date()) {
  if (!e?.id || !e.day || !e.at || e.stravaId != null) return null;
  if (e.via && e.via !== 'hand' && e.via !== 'timer') return null;
  const min = Math.round(Number(e.min));
  if (!(min >= MIN_TICK_MIN) || min > 600) return null;
  const at = Date.parse(e.at);
  if (!Number.isFinite(at)) return null;
  const d = new Date(at);
  const typed = d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0;
  if (typed && e.day !== dayOf(now) && at === new Date(`${e.day}T12:00:00`).getTime()) return null; // noon of an earlier day = «no time given»
  const endsAtTick = e.via === 'timer' || !typed;
  const start = endsAtTick ? at - min * 60_000 : at;
  const end = start + min * 60_000;
  if (end > now.getTime()) return null; // not over yet
  return { id: e.id, day: e.day, at: new Date(start).toISOString(), endAt: new Date(end).toISOString(), min, sec: min * 60 };
}

/**
 * Where the pulse of a tick comes from: { kind: 'session', s (the session record), prefix } for a tick with a session record, { kind: 'tick', s (the window), prefix }
 * for another tick with a time, null for a tick that has no pulse to ask for.
 */
export async function sourceOfEntry(db, e, now = new Date()) {
  if (!e?.id) return null;
  const s = db.flowSessions ? await db.flowSessions.get(e.id).catch(() => null) : null;
  if (s) return windowOfSession(s) ? { kind: 'session', s, prefix: PULS_PREFIX } : null;
  const w = tickWindow(e, now);
  return w ? { kind: 'tick', s: w, prefix: TICK_PREFIX } : null;
}

/** The pulse kept for a source (the session record or the device cache), or null. */
export async function keptOf(db, src) {
  if (!src) return null;
  let meta = withTief((await db.meta.get(src.prefix + src.s.id).catch(() => null)) || null);
  // a tick whose time or duration was changed since the pulse was kept (another chip on «Geschafft») has an old pulse: it counts as missing
  if (src.kind === 'tick' && meta && (meta.at !== src.s.at || Number(meta.min) !== Number(src.s.min))) meta = null;
  const inSess = src.kind === 'session' ? rowOfSession(src.s) : null;
  const best = meta?.low != null && !(inSess && String(inSess.fetchedAt ?? '') > String(meta.fetchedAt ?? '')) ? meta : (inSess ?? meta);
  return best?.low != null ? best : null;
}

/** Asks the watch for a source (or reads the kept pulse): `loadMedPuls` trusts what is kept, so a pulse kept for another time or duration of the tick is asked for again. */
async function askSource(db, src, { call, force = false, now = new Date() } = {}) {
  const old = src.kind === 'tick' ? await db.meta.get(src.prefix + src.s.id).catch(() => null) : null;
  const changed = !!old && (old.at !== src.s.at || Number(old.min) !== Number(src.s.min));
  return loadMedPuls(db, src.s, { call, force: force || changed, now, prefix: src.prefix });
}

/**
 * The pulse of one tick: the same answer as `loadMedPuls` ({ state: 'ok', row, curve } | 'short' | 'none' | 'error'), plus `kind` and `window` (the moments asked for).
 * ask: false reads only what is kept (no call to the watch).
 */
export async function loadEntryPuls(db, e, { call, ask = true, force = false, now = new Date() } = {}) {
  const src = await sourceOfEntry(db, e, now);
  if (!src) return { state: 'short', kind: null };
  const window = { at: src.s.at, endAt: src.s.endAt ?? new Date(Date.parse(src.s.at) + (Number(src.s.sec) || (Number(src.s.min) || 0) * 60) * 1000).toISOString() };
  if (!ask) {
    const row = force ? null : await keptOf(db, src);
    return row ? { state: 'ok', row, curve: curveOfRow(row), kept: true, kind: src.kind, window } : { state: 'none', kind: src.kind, window };
  }
  const r = await askSource(db, src, { call, force, now });
  return { ...r, kind: src.kind, window };
}

/** Has the tick behind a list row a time and a duration, so the watch can be asked for its pulse? */
export async function askableTickRow(db, row, now = new Date()) {
  const e = row?.id ? await db.flowLog.get(row.id).catch(() => null) : null;
  return !!(e && (await sourceOfEntry(db, e, now)));
}

/** What a list row shows: { avg, max, source: 'watch' } from a pulse row, or null. */
export const summaryOfRow = (row) => (row?.mean != null ? { secs: null, avg: row.mean, max: row.top ?? null, source: 'watch' } : null);

/** The pulse of the tick behind a list row (its id is the tick's id): the summary, or null. `ask` fetches a missing one from the watch. */
export async function pulseOfTickRow(db, row, { call = null, ask = false, now = new Date() } = {}) {
  const e = row?.id ? await db.flowLog.get(row.id).catch(() => null) : null;
  if (!e) return null;
  const r = await loadEntryPuls(db, e, { call, ask: ask && !!call, now });
  return r.state === 'ok' ? summaryOfRow(r.row) : null;
}

/** The days a quiet run looks at: from → today. */
export const autoFrom = (today) => shift(today, -(AUTO_DAYS - 1));

/**
 * The ticks (flowLog) of the last days that have a pulse to ask for and do not have it yet, newest first: [{ src, e }].
 * A tick whose time after the end may still come (needsRefresh) counts as missing, a tick the watch had nothing for lately (tried) does not.
 */
export async function pendingEntries(db, { today, now = new Date(), tried = {}, triedH = AUTO_TRIED_H } = {}) {
  const fresh = (id) => Number.isFinite(Date.parse(tried[id])) && now.getTime() - Date.parse(tried[id]) < triedH * 3_600_000;
  const log = await db.flowLog.where('day').between(autoFrom(today), today, true, true).toArray().catch(() => []);
  const out = [];
  for (const e of (log ?? []).sort((a, b) => String(b.at ?? b.day).localeCompare(String(a.at ?? a.day)))) {
    if (fresh(e.id)) continue;
    const src = await sourceOfEntry(db, e, now);
    if (!src) continue;
    const kept = await keptOf(db, src);
    if (kept && !needsRefresh(kept, now)) continue;
    out.push({ src, e });
  }
  return out;
}

/**
 * «Von selbst holen» (Noah «1a» 29.12.2026): asks the watch, one after the other, for the ticks of the last days that miss their pulse (newest first, at most `max`).
 * Only when the watch gave data lately (healthDays of the last 3 days), so nobody without a watch makes a call. Stops at the first failure (not connected, no network).
 * → { asked, got, none, failed, left } or null when it did not run. Never throws.
 */
export async function autoRun(db, { call, today, now = new Date(), max = AUTO_MAX } = {}) {
  try {
    if (!db?.flowLog || !call) return null;
    const lately = db.healthDays ? await db.healthDays.where('date').aboveOrEqual(shift(today, -3)).count().catch(() => 0) : 0;
    if (!lately) return null;
    const tried = await readTried(db);
    const all = await pendingEntries(db, { today, now, tried });
    const todo = all.slice(0, max);
    const r = { asked: 0, got: 0, none: 0, failed: 0, left: Math.max(0, all.length - todo.length) };
    const gone = [];
    for (const { src, e } of todo) {
      r.asked += 1;
      const got = await askSource(db, src, { call, now }).catch(() => ({ state: 'error' }));
      if (got.state === 'ok') r.got += 1;
      else if (got.state === 'none' || got.state === 'short') {
        r.none += 1;
        gone.push(e.id);
      } else {
        r.failed += 1;
        r.left += todo.length - r.asked;
        break;
      }
    }
    await markTried(db, gone, now);
    return r;
  } catch {
    return null;
  }
}

let lastRun = 0;
/** `autoRun` at most once every AUTO_EVERY_MIN minutes, so opening Heute again and again never asks the watch again and again. */
export function autoRunQuiet(db, opts = {}) {
  const now = opts.now ?? new Date();
  if (now.getTime() - lastRun < AUTO_EVERY_MIN * 60_000) return Promise.resolve(null);
  lastRun = now.getTime();
  return autoRun(db, { ...opts, now });
}
