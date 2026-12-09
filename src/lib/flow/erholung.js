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

/** [{ day, drop }] from the rows of the meta table (key + value); drop = beats the pulse fell in the first minute (negative: it rose). */
export function recoveryDrops(rows = []) {
  const out = [];
  for (const r of rows) {
    if (typeof r?.key !== 'string' || !r.key.startsWith(CURVE_PREFIX)) continue;
    const day = r.key.slice(CURVE_PREFIX.length).split('|')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    const c = cleanCurve(r.value ?? r);
    if (!c?.endMin || !c.tailS) continue;
    const one = recoveryOf(c.curve, c.endMin)?.rows.find((x) => x.k === 1);
    if (one) out.push({ day, drop: -one.d });
  }
  return out;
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

/** How far back «load» looks, how many workouts one tap loads (a quiet load on the server), the shortest workout that counts. */
export const LOAD_DAYS = 35;
export const MAX_PER_TAP = 12;
export const MIN_WORKOUT_MIN = 10;

/** Workouts of the watch (healthDays rows) in the span whose kept curve lacks the minutes after the end → [{ date, e }], newest first. */
export function pendingWorkouts(health = [], feel = null, keptRows = [], from, to) {
  const have = new Set();
  for (const r of keptRows) {
    const c = typeof r?.key === 'string' && r.key.startsWith(CURVE_PREFIX) ? cleanCurve(r.value ?? r) : null;
    if (c && c.tailS != null) have.add(r.key.slice(CURVE_PREFIX.length));
  }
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

/** The kept rows of the database and the feel setting (the one read; the pages never name a curve themselves) → { drops, rows, feel }. */
export async function loadRecoveryState(db) {
  const rows = await db.meta.where('key').startsWith(CURVE_PREFIX).toArray().catch(() => []);
  const feel = (await db.settings.get(HEALTH_FEEL_KEY).catch(() => null))?.value ?? null;
  return { drops: recoveryDrops(rows), rows, feel };
}

/**
 * Loads the pulse curves with the minutes after the end for some workouts, one after the other (newest first, at most `max`), through
 * flow/uhrkurve.js loadCurve (kept on the device). Stops when the watch data cannot be reached.
 * → { asked, got, none, failed, left }.
 */
export async function loadMissing(db, list, { call, max = MAX_PER_TAP, onStep = () => {} } = {}) {
  const todo = list.slice(0, max);
  const r = { asked: 0, got: 0, none: 0, failed: 0, left: Math.max(0, list.length - todo.length) };
  for (const w of todo) {
    onStep(r.asked + 1, todo.length);
    const got = await loadCurve(db, w.date, w.e, { call }).catch(() => ({ state: 'error' }));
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
