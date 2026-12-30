/**
 * «Erholungszeit nach langen Tagen», the felt side (Noah «1c 2c 3b 4a 5b» 30.12.2026, Frage 2c): besides the nights of the watch (`zeit.js`), your own morning
 * answer «Energie» (1 to 10, the check «Wi gaht's») on the days after a long day, against your other answered mornings. Observation only.
 * Few answers say little: a verdict needs MIN_DIP answers on the days after, and «none» needs MIN_NONE; below that nothing is said.
 * Pure: the day table (messwerte.js dayTable), the answers { day → { energy } } (form-data.js `feltBy`) and today go in.
 *   → { kind: 'long', n (long days with an answer), steps: [{ k, diff, se, n }], verdict: 'dip' | 'none' | 'thin', days }
 */
import { shiftDays as addDays } from '../daymath.js';
import { loadDays, stat, STEPS, MIN_DIP, MIN_NONE, WINDOW_DAYS } from './zeit.js';

/** A dip: at least this many points less energy than on your other mornings, and clearly so (more than two standard errors). */
export const DIP_POINTS = 1;

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const energyOf = (felt, day) => fin(felt?.get?.(day)?.energy ?? felt?.[day]?.energy);

export function gefuehlNach(table, felt, today) {
  const last = addDays(today, -(STEPS[STEPS.length - 1] + 1));
  const loads = loadDays(table, 'long', addDays(today, -WINDOW_DAYS), last);
  const after = new Set(loads.flatMap((d) => STEPS.map((k) => addDays(d, k))));
  const days = [...(felt?.keys?.() ?? Object.keys(felt ?? {}))];
  const base = stat(days.filter((d) => !after.has(d)).map((d) => energyOf(felt, d)));
  const steps = STEPS.map((k) => {
    const a = stat(loads.map((d) => energyOf(felt, addDays(d, k))));
    if (!a || !base) return { k, diff: null, se: null, n: a?.n ?? 0 };
    return { k, diff: Math.round((a.mean - base.mean) * 10) / 10, se: Math.round(Math.hypot(a.se, base.se) * 10) / 10, n: a.n };
  });
  const dips = steps.filter((s) => s.diff != null && s.n >= MIN_DIP && s.diff <= -DIP_POINTS && -s.diff > 2 * s.se);
  const n = Math.min(...steps.map((s) => s.n));
  const verdict = dips.length ? 'dip' : n >= MIN_NONE ? 'none' : 'thin';
  return { kind: 'long', n: loads.length, steps, verdict, days: dips.length ? dips[dips.length - 1].k : 0 };
}
