/**
 * «Was dir guttut» im Puls (Noah 21.12.2026 «3a» of «Meditations-Puls speichern und auswerten»): what goes with a big fall of the pulse in a meditation, learned only from
 * YOUR sessions (never a comparison with other people). Observation only: it says what was, never a cause and never «good» or «bad».
 * Pure helpers over the pulse rows (flow/medpuls.js readRows), the session records (flowSessions) and the Fitbit days (healthDays). tests/medpulsmuster.test.js.
 *
 *   - dropFactors: the average drop (lowest below the average before the start) per exercise, mood before, night's sleep, HRV and weekday.
 *   - bestFactor: the one factor whose best and worst group lie furthest apart (at least MIN_DIFF beats, groups of at least MIN_BIN sessions).
 *   - usualDrop: your usual drop (the middle half of your days), through the one «usual» place (auswerten/normal.js).
 *   - belowResting: how far the lowest pulse lies below the resting pulse of the watch on the same day.
 *   - typicalCurve: the middle of your other sessions as a curve, to hold against one session.
 */
import { dropOf, withLow } from './medpuls.js';
import { tiefOf } from './pulstief.js';
import { exKey } from '../ruhe/uebung.js';
import { normalOf, placeIn } from '../auswerten/normal.js';

/** Sessions needed in a group, and beats between the best and the worst group, before a sentence is said. */
export const MIN_BIN = 3;
export const MIN_DIFF = 3;
/** Days with a drop needed before «your usual drop» is shown (the body values need 30; a session is rarer than a night). */
export const USUAL_MIN = 8;

const mean1 = (l) => (l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 10) / 10 : null);
const median = (l) => {
  const s = [...l].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null;
};

/** The groups of the night's sleep (minutes asleep on the day of the session, Fitbit): short under 6 h, long over 7 h 30. */
export const sleepBin = (min) => (!(min > 0) ? null : min < 360 ? 'short' : min > 450 ? 'long' : 'mid');
/** Monday to Friday against the weekend, from a day 'YYYY-MM-DD'. */
export const weekdayBin = (day) => ((d) => (d === 0 || d === 6 ? 'free' : 'work'))(new Date(`${day}T12:00:00Z`).getUTCDay());

/**
 * The groups of every factor: [{ factor: 'exercise' | 'mood' | 'sleep' | 'hrv' | 'weekday', bins: [{ id, n, drop }] }], only factors with at least two groups of
 * at least `minN` sessions that have a drop. Groups are ordered by drop, the biggest first.
 */
export function dropFactors({ rows = [], sessions = [], health = [], minN = MIN_BIN } = {}) {
  const sess = new Map(sessions.map((s) => [s.id, s]));
  const hday = new Map(health.map((h) => [h.date, h]));
  const hrvs = health.map((h) => Number(h?.hrvMs)).filter((x) => x > 0);
  const hrvMid = median(hrvs);
  const list = withLow(rows).filter((r) => dropOf(r) != null && sess.has(r.id));
  const by = {
    exercise: (r) => exKey(sess.get(r.id)),
    mood: (r) => sess.get(r.id)?.moodBefore ?? null,
    sleep: (r) => sleepBin(hday.get(r.day)?.sleep?.asleepMin),
    hrv: (r) => {
      const v = Number(hday.get(r.day)?.hrvMs);
      return hrvMid != null && v > 0 && v !== hrvMid ? (v > hrvMid ? 'high' : 'low') : null; // a day at the middle itself is in neither group
    },
    weekday: (r) => weekdayBin(r.day),
  };
  const out = [];
  for (const [factor, pick] of Object.entries(by)) {
    const groups = new Map();
    for (const r of list) {
      const id = pick(r);
      if (id) groups.set(id, [...(groups.get(id) ?? []), dropOf(r)]);
    }
    const bins = [...groups.entries()].filter(([, l]) => l.length >= minN).map(([id, l]) => ({ id, n: l.length, drop: mean1(l) }));
    if (bins.length >= 2) out.push({ factor, bins: bins.sort((a, b) => b.drop - a.drop) });
  }
  return out;
}

/** The factor with the widest gap between its best and its worst group (at least `minDiff` beats) → { factor, bins, best, worst, diff } or null. */
export function bestFactor(factors = [], minDiff = MIN_DIFF) {
  let top = null;
  for (const f of factors) {
    const best = f.bins[0];
    const worst = f.bins.at(-1);
    const diff = Math.round((best.drop - worst.drop) * 10) / 10;
    if (diff >= minDiff && (!top || diff > top.diff)) top = { factor: f.factor, bins: f.bins, best, worst, diff };
  }
  return top;
}

/** Your usual drop: the middle half of the days with a drop (the biggest drop of a day), and where `value` lies → { q1, q3, median, n, place } or null. */
export function usualDrop(rows = [], today, value = null) {
  const table = new Map();
  for (const r of withLow(rows)) {
    const d = dropOf(r);
    if (d != null && d > 0) table.set(r.day, { drop: Math.max(table.get(r.day)?.drop ?? 0, d) });
  }
  const n = normalOf(table, 'drop', today, 365, USUAL_MIN);
  return n ? { q1: n.q1, q3: n.q3, median: n.median, n: n.n, place: placeIn(n, value) } : null;
}

/** How far the lowest pulse of a session lay below the resting pulse of the watch on that day, on average: { diff, n } or null under `minN` sessions. */
export function belowResting(rows = [], health = [], minN = 3) {
  const hday = new Map(health.map((h) => [h.date, Number(h?.restingHr)]));
  const d = withLow(rows).filter((r) => hday.get(r.day) > 0).map((r) => hday.get(r.day) - tiefOf(r));
  return d.length >= minN ? { diff: mean1(d), n: d.length } : null;
}

/**
 * The typical curve of your OTHER sessions (the middle value of each half minute), on the same minute axis (0 = 10 minutes before the start), to hold against one
 * session: { curve: [[minute, bpm], …], endMin, n } or null with fewer than `minN` other sessions. Sessions of a similar length (0.6 to 1.6 times) are taken when
 * there are enough of them, else all. A stretch needs at least `minN` sessions with a value.
 */
export function typicalCurve(rows = [], id, { min = null, minN = 3 } = {}) {
  const other = rows.filter((r) => r.id !== id && Array.isArray(r.curve) && r.curve.length > 8);
  const like = min > 0 ? other.filter((r) => r.min > 0 && r.min / min >= 0.6 && r.min / min <= 1.6) : [];
  const pool = like.length >= minN ? like : other;
  if (pool.length < minN) return null;
  const step = 0.5;
  const bins = new Map();
  for (const r of pool) {
    for (const [m, v] of r.curve) {
      const i = Math.floor(m / step);
      bins.set(i, [...(bins.get(i) ?? []), v]);
    }
  }
  const curve = [...bins.entries()]
    .filter(([, l]) => l.length >= minN)
    .sort((a, b) => a[0] - b[0])
    .map(([i, l]) => [Math.round((i + 0.5) * step * 10) / 10, Math.round(median(l))]);
  const endMin = median(pool.map((r) => r.endMin).filter((x) => x > 0));
  return curve.length > 8 ? { curve, endMin, n: pool.length } : null;
}
