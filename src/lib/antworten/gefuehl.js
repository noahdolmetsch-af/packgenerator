/**
 * «Gefühlt und gemessen» (Noah «1a» 08.12.2026, Paket «Antworten überall nutzen»): your answer about the night next to what the watch measured,
 * and the weeks next to each other. Pure: series are { day: value } as dailyValues() and the day table make them (tests/antworten.test.js).
 * Observation only: no cause, no grade. A sentence needs MIN_PAIRS days with both values.
 *
 *   feltVsWatch(felt, watch, today)  the last 7 days side by side and one sentence about the last 30 days
 *   periodMeans(rows, qids, from, to) the mean of a question in a period, with the days answered
 */
import { addDays } from '../flow.js';
import { dailyValues } from '../abauswertung.js';

/** Days with both values (felt and watch) in the window before a sentence is told. */
export const MIN_PAIRS = 10;
/** A day counts as «different» when the two ranks (0–1, among your own days) lie at least this far apart. */
export const GAP = 0.35;
/** The window for the sentence, in days. */
export const WINDOW = 30;

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);

/** The rank of every value among the list: 0 for the lowest, 1 for the highest (ties share the mean rank). */
function ranks(values) {
  const n = values.length;
  if (n < 2) return values.map(() => 0.5);
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const out = new Array(n);
  let k = 0;
  while (k < n) {
    let j = k;
    while (j + 1 < n && order[j + 1].v === order[k].v) j++;
    const rank = (k + j) / 2 / (n - 1);
    for (let m = k; m <= j; m++) out[order[m].i] = rank;
    k = j + 1;
  }
  return out;
}

/**
 * felt: { day: 1–10 } (your answer), watch: { day: hours } (the night of the watch). today: «YYYY-MM-DD».
 * → { week: [{ day, felt, watch }] (7 days, null where a value is missing), pairs, worse, better, same, state }
 *   worse: days you felt worse than the watch says (your rank is at least GAP below the rank of the watch), better the other way round
 *   state: 'few' (fewer than MIN_PAIRS days with both), 'worse' | 'better' (clearly more of one kind, at least 3 days), 'together'
 */
export function feltVsWatch(felt = {}, watch = {}, today) {
  const days = Array.from({ length: WINDOW }, (_, i) => addDays(today, i - WINDOW + 1));
  const both = days.filter((d) => felt[d] != null && watch[d] != null);
  const week = days.slice(-7).map((day) => ({ day, felt: r1(felt[day] ?? null), watch: r1(watch[day] ?? null) }));
  if (both.length < MIN_PAIRS) return { week, pairs: both.length, worse: 0, better: 0, same: 0, state: 'few' };
  const rf = ranks(both.map((d) => felt[d]));
  const rw = ranks(both.map((d) => watch[d]));
  let worse = 0;
  let better = 0;
  both.forEach((_, i) => {
    const gap = rf[i] - rw[i];
    if (gap <= -GAP) worse++;
    else if (gap >= GAP) better++;
  });
  const same = both.length - worse - better;
  const state = worse >= 3 && worse > better ? 'worse' : better >= 3 && better > worse ? 'better' : 'together';
  return { week, pairs: both.length, worse, better, same, state };
}

/**
 * The mean of one or more questions over the days from..to, and on how many days there was an answer.
 * rows: the history; qids: the questions of one value (the answers of the days are averaged first). → { mean, days }
 */
export function periodMean(rows = [], qid, from, to, forms = {}) {
  const per = dailyValues(rows, qid, forms);
  const vs = Object.entries(per).filter(([d]) => d >= from && d <= to).map(([, v]) => v);
  return { mean: r1(mean(vs)), days: vs.length };
}

/** Weeks with an answer on at least this many days count for the comparison of hard and easy weeks. */
export const WEEK_MIN_DAYS = 3;
/** At least this many weeks in each group before a sentence about hard and easy weeks is told. */
export const WEEK_MIN_EACH = 4;
/** The two groups must lie at least this far apart (on 1–10). */
export const WEEK_MIN_DIFF = 0.5;

/**
 * Hard weeks and easy weeks: the weeks are cut at the MEDIAN of your own weekly hours (the hours come from the one week calculation,
 * training/wochenzahlen.js); the mean of one answer (the battery) of the weeks above and of the weeks at or below the cut.
 * weeks: [{ monday, hours, mean, days }] — mean/days: the mean of the answer in that week and on how many days it was answered.
 * → { state: 'few' | 'close' | 'ready', cut, hard: { mean, n }, easy: { mean, n } }
 */
export function weekEffect(weeks = []) {
  const ok = weeks.filter((w) => w && Number.isFinite(w.hours) && w.hours > 0 && w.mean != null && (w.days ?? 0) >= WEEK_MIN_DAYS);
  if (ok.length < WEEK_MIN_EACH * 2) return { state: 'few', cut: null, hard: { mean: null, n: 0 }, easy: { mean: null, n: 0 } };
  const hs = ok.map((w) => w.hours).sort((a, b) => a - b);
  const cut = hs.length % 2 ? hs[hs.length >> 1] : (hs[hs.length / 2 - 1] + hs[hs.length / 2]) / 2;
  const hard = ok.filter((w) => w.hours > cut);
  const easy = ok.filter((w) => w.hours <= cut);
  const g = (l) => ({ mean: r1(mean(l.map((w) => w.mean))), n: l.length });
  const out = { cut: Math.round(cut * 10) / 10, hard: g(hard), easy: g(easy) };
  if (hard.length < WEEK_MIN_EACH || easy.length < WEEK_MIN_EACH) return { state: 'few', ...out };
  return { state: Math.abs(out.hard.mean - out.easy.mean) >= WEEK_MIN_DIFF ? 'ready' : 'close', ...out };
}
