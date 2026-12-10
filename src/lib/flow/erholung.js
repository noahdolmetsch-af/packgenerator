/**
 * «Erholung nach einer Minute» as a weekly trend in Auswerten (Noah 08.12.2026 «1a 2a 3a 4a», step D): how many beats the pulse fell in the first minute
 * after the end of a workout, per week. The drops come from the kept pulse curves of the watch (flow/uhrkurve.js, key `watch.curve.<day>|<start>|<TYPE>`)
 * that were fetched WITH the time after the end (tailS), and from the one calculation of the recovery (flow/pulsdiagramm.js recoveryOf). Observation only.
 * Pure; no texts.
 */
import { cleanCurve, CURVE_PREFIX, loadCurve, watchId } from './uhrkurve.js';
import { joinPieces } from './dieselbe.js';
import { saneExercises, HEALTH_FEEL_KEY } from './healthfeel.js';
import { recoveryOf } from './pulsdiagramm.js';
import { shiftDay } from '../training.js';
import { RECOV_PREFIX, recovId, recovRow, knownIds } from './erholungspeicher.js';

/**
 * [{ day, drop }] from the rows of the meta table (key + value); drop = beats the pulse fell in the first minute (negative: it rose).
 * Two kinds of rows: the small kept results (`watch.recov.<id>`, for good) and the kept curves (`watch.curve.<id>`, only the newest 60); a workout counts once, by its result when it has one.
 */
export function recoveryDrops(rows = []) {
  const out = new Map();
  for (const r of rows) {
    if (typeof r?.key !== 'string') continue;
    if (r.key.startsWith(RECOV_PREFIX)) {
      const v = r.value ?? r;
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(v.day)) && Number.isFinite(v.drop)) out.set(recovId(r.key), { day: v.day, drop: v.drop });
      continue;
    }
    if (!r.key.startsWith(CURVE_PREFIX)) continue;
    const id = r.key.slice(CURVE_PREFIX.length);
    const day = id.split('|')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || out.has(id)) continue;
    const c = cleanCurve(r.value ?? r);
    if (!c?.endMin || !c.tailS) continue;
    const one = recoveryOf(c.curve, c.endMin)?.rows.find((x) => x.k === 1);
    if (one) out.set(id, { day, drop: -one.d });
  }
  return [...out.values()];
}

const mean = (list) => Math.round((list.reduce((s, x) => s + x.drop, 0) / list.length) * 10) / 10;

/** The drops of the days → { n, mean } or null without one. */
export function recoverySpan(drops, from, to) {
  const list = drops.filter((d) => d.day >= from && d.day <= to);
  return list.length ? { n: list.length, mean: mean(list) } : null;
}

/** This week and the four weeks before it → { week: { n, mean } | null, before: { n, mean } | null }; null when neither has a value. */
export function recoveryWeek(drops, monday, upto) {
  const week = recoverySpan(drops, monday, upto);
  const before = recoverySpan(drops, shiftDay(monday, -28), shiftDay(monday, -1));
  return week || before ? { week, before } : null;
}

/**
 * How far back «load» looks, how many workouts one run loads (one after the other, newest first; a run stops at the first error), the shortest workout that counts.
 * A run loads all of them (Noah «Ja, automatisch im Hintergrund» 09.12.2026): a card that counts 1 of 77 workouts is no basis. The page starts the run by itself.
 */
export const LOAD_DAYS = 35;
export const MAX_PER_RUN = 120;
export const MIN_WORKOUT_MIN = 10;

/** Workouts of the watch (healthDays rows) in the span whose kept curve lacks the minutes after the end → [{ date, e }], newest first. */
export function pendingWorkouts(health = [], feel = null, keptRows = [], from, to) {
  const have = new Set();
  for (const r of keptRows) {
    const c = typeof r?.key === 'string' && r.key.startsWith(CURVE_PREFIX) ? cleanCurve(r.value ?? r) : null;
    if (c && c.tailS != null) have.add(r.key.slice(CURVE_PREFIX.length));
  }
  for (const id of knownIds(keptRows)) have.add(id); // asked once: the small result stays, also when the curve itself was dropped
  const out = [];
  for (const row of health) {
    if (!row?.date || row.date < from || row.date > to || !Array.isArray(row.exercises)) continue;
    for (const e of joinPieces(saneExercises(row.date, row.exercises, feel))) {
      if (!e?.start || !(Number(e.min) >= MIN_WORKOUT_MIN) || have.has(watchId(row.date, e))) continue;
      out.push({ date: row.date, e });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || String(b.e.start).localeCompare(String(a.e.start)));
}

/**
 * The kept rows of the database and the feel setting (the one read; the pages never name a curve themselves) → { drops, rows, feel }.
 * A curve kept before the small results existed (with the time after the end) gets its result row here once, so dropping the curve later loses nothing.
 */
export async function loadRecoveryState(db) {
  const rows = await db.meta.where('key').startsWith('watch.').toArray().catch(() => []);
  const feel = (await db.settings.get(HEALTH_FEEL_KEY).catch(() => null))?.value ?? null;
  const have = knownIds(rows);
  for (const r of rows) {
    if (typeof r?.key !== 'string' || !r.key.startsWith(CURVE_PREFIX)) continue;
    const id = r.key.slice(CURVE_PREFIX.length);
    if (have.has(id)) continue;
    const row = recovRow(id, cleanCurve(r.value ?? r), new Date(r.at ?? Date.now()));
    if (!row) continue;
    await db.meta.put(row).catch(() => {});
    rows.push(row);
  }
  return { drops: recoveryDrops(rows), rows, feel };
}

/**
 * Loads the pulse curves with the minutes after the end for some workouts, one after the other (newest first, at most `max`), through
 * flow/uhrkurve.js loadCurve (kept on the device). Stops when the watch data cannot be reached.
 * → { asked, got, none, failed, left }.
 */
const busy = new Set(); // workouts a run is fetching right now: a second card on the same page never asks for them again
export async function loadMissing(db, list, { call, max = MAX_PER_RUN, onStep = () => {} } = {}) {
  const todo = list.filter((w) => !busy.has(watchId(w.date, w.e))).slice(0, max);
  const r = { asked: 0, got: 0, none: 0, failed: 0, left: Math.max(0, list.length - todo.length) };
  for (const w of todo) {
    onStep(r.asked + 1, todo.length);
    const id = watchId(w.date, w.e);
    busy.add(id);
    const got = await loadCurve(db, w.date, w.e, { call }).catch(() => ({ state: 'error' })).finally(() => busy.delete(id));
    r.asked += 1;
    if (got.state === 'ok') r.got += 1;
    else if (got.state === 'none') r.none += 1;
    else {
      r.failed += 1;
      r.left += todo.length - r.asked; // the rest was not tried
      break; // not connected or the server is away: do not ask again and again
    }
  }
  return r;
}
