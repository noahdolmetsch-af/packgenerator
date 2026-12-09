/**
 * «Erholung nach einer Minute» as a weekly trend in Auswerten (Noah 08.12.2026 «1a 2a 3a 4a», step D): how many beats the pulse fell in the first minute
 * after the end of a workout, per week. The drops come from the kept pulse curves of the watch (flow/uhrkurve.js, key `watch.curve.<day>|<start>|<TYPE>`)
 * that were fetched WITH the time after the end (tailS), and from the one calculation of the recovery (flow/pulsdiagramm.js recoveryOf). Observation only.
 * Pure; no texts.
 */
import { cleanCurve, CURVE_PREFIX } from './uhrkurve.js';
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

/** The drops from the kept curves of the database (the one read; the pages never name a curve themselves). */
export async function loadRecoveryDrops(db) {
  const rows = await db.meta.where('key').startsWith(CURVE_PREFIX).toArray().catch(() => []);
  return recoveryDrops(rows);
}
