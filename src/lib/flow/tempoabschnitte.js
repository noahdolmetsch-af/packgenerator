/**
 * «Vorlagen» und «Vorschlag aus dem Puls» für die Abschnitte auf dem Laufband (Noah 01.01.2027 «können wir a und b und c kombinieren?», Schritt 3):
 * a run on the treadmill is a list of sections with their own minutes and speed (healthfeel.js `seg`). Two helps fill the minutes, the person only types the speed
 * of each level: the templates (Zone 2, intervals, over-under, fartlek) and a suggestion that reads the sections from the pulse curve.
 * A section here is { m: minutes, lv: 'e' | 'm' | 'h' } (easy, steady, hard); the speeds per level are typed by the person (they are personal).
 * Pure functions, tests/tempoabschnitte.test.js.
 */
import { SEG_MAX } from './healthfeel.js';

/** The levels and the words the window shows for them. */
export const LEVELS = ['e', 'm', 'h'];

/** Every list summed up to exactly `total` minutes: the last section takes the rest, or gives back what is too much. */
export function fit(parts, total) {
  const out = [];
  let left = total;
  for (const x of parts) {
    const m = Math.min(Math.round(x.m), left);
    if (m > 0) out.push({ ...x, m });
    left -= m;
    if (left <= 0) break;
  }
  if (left > 0) {
    if (out.length) out[out.length - 1].m += left;
    else out.push({ m: left, lv: 'e' });
  }
  return out.slice(0, SEG_MAX);
}

/** Repeats a pattern of [minutes, level] as often as it fits between a warm-up and a cool-down of `warm` minutes. */
function block(total, warm, pattern) {
  const len = pattern.reduce((a, x) => a + x[0], 0);
  const w = Math.min(warm, Math.round(total * 0.2));
  const n = Math.max(1, Math.min(Math.floor((SEG_MAX - 2) / pattern.length), Math.floor((total - 2 * w) / len)));
  const parts = [{ m: w, lv: 'e' }];
  for (let i = 0; i < n; i++) for (const [m, lv] of pattern) parts.push({ m, lv });
  parts.push({ m: total, lv: 'e' }); // the cool-down takes what is left (fit() trims it)
  return fit(parts, total);
}

/** The templates: key, the English name (it goes through t()), and the sections for a given number of minutes. */
export const VORLAGEN = [
  { key: 'zone2', name: 'Zone 2 run', build: (total) => [{ m: total, lv: 'e' }] },
  { key: 'short', name: 'Short intervals', build: (total) => block(total, 10, [[2, 'h'], [2, 'e']]) },
  { key: 'long', name: 'Long intervals', build: (total) => block(total, 10, [[4, 'h'], [3, 'e']]) },
  { key: 'overunder', name: 'Over-under', build: (total) => block(total, 10, [[4, 'm'], [2, 'h']]) },
  { key: 'fartlek', name: 'Fartlek', build: (total) => block(total, 10, [[2, 'h'], [2, 'e'], [1, 'h'], [1, 'e'], [3, 'm'], [2, 'e']]) },
];

/** The sections of a template for `total` minutes ([{ m, lv }], summing to total), or [] for an unknown key. */
export function fromVorlage(key, total) {
  const v = VORLAGEN.find((x) => x.key === key);
  const n = Math.round(Number(total));
  return v && n > 0 ? v.build(n) : [];
}

/**
 * The sections the pulse curve shows. Every minute is easy or hard by where its heart rate lies between the calm and the high end of this very run (the mean of the lowest fifth and of the highest few
 * minutes): a change only counts when the rate crosses 60 % going up or 40 % going down, so the half-way minutes of a ramp change nothing; short stretches of
 * less than two minutes join their neighbours, and because the pulse follows the speed a little late every section begins a minute earlier than the pulse shows.
 * curve: [[minute, bpm], …] of the counted part; total: the minutes that count.
 * → [{ m, lv }] summing to total, or null when the curve has less than 25 beats between calm and high (one even run: the whole run is one section) or is too thin.
 * The steady level («zügig») only comes from the templates: the pulse cannot tell it from the others reliably.
 */
export function fromPuls(curve, total) {
  const n = Math.round(Number(total));
  if (!Array.isArray(curve) || !(n >= 6)) return null;
  const sum = new Array(n).fill(0);
  const cnt = new Array(n).fill(0);
  for (const [min, bpm] of curve) {
    const i = Math.floor(min);
    if (i >= 0 && i < n && bpm > 30) {
      sum[i] += bpm;
      cnt[i]++;
    }
  }
  if (cnt.filter(Boolean).length < n * 0.7) return null;
  const mean = [];
  let last = null;
  for (let i = 0; i < n; i++) {
    last = cnt[i] ? sum[i] / cnt[i] : last;
    mean.push(last);
  }
  const first = mean.find((x) => x != null);
  const vals = mean.map((x) => x ?? first);
  const sorted = [...vals].sort((a, b) => a - b);
  const avgOf = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length;
  const lo = avgOf(sorted.slice(0, Math.max(2, Math.ceil(n * 0.2)))); // the calm end: the lowest fifth of the minutes
  const range = avgOf(sorted.slice(-Math.max(2, Math.ceil(n * 0.07)))) - lo; // the high end: the highest few minutes (one jumpy minute alone does not make it)
  if (!(range >= 25)) return null;
  let hard = (vals[0] - lo) / range >= 0.5;
  const lv = vals.map((x) => {
    const pos = (x - lo) / range;
    if (!hard && pos >= 0.6) hard = true;
    else if (hard && pos <= 0.4) hard = false;
    return hard ? 'h' : 'e';
  });
  // runs
  let runs = [];
  for (const l of lv) {
    if (runs.length && runs.at(-1).lv === l) runs.at(-1).m++;
    else runs.push({ m: 1, lv: l });
  }
  // short runs (under 2 minutes) go to the neighbour that lasts longer, then equal neighbours join
  const mergeShort = () => {
    let changed = true;
    while (changed && runs.length > 1) {
      changed = false;
      const i = runs.findIndex((r) => r.m < 2);
      if (i < 0) break;
      const left = runs[i - 1];
      const right = runs[i + 1];
      const into = !left ? right : !right ? left : left.m >= right.m ? left : right;
      into.m += runs[i].m;
      runs.splice(i, 1);
      const joined = [];
      for (const r of runs) {
        if (joined.length && joined.at(-1).lv === r.lv) joined.at(-1).m += r.m;
        else joined.push({ ...r });
      }
      runs = joined;
      changed = true;
    }
  };
  mergeShort();
  while (runs.length > SEG_MAX) {
    let k = 0;
    runs.forEach((r, i) => {
      if (r.m < runs[k].m) k = i;
    });
    runs[k > 0 ? k - 1 : 1].m += runs[k].m;
    runs.splice(k, 1);
    const joined = [];
    for (const r of runs) {
      if (joined.length && joined.at(-1).lv === r.lv) joined.at(-1).m += r.m;
      else joined.push({ ...r });
    }
    runs = joined;
  }
  if (new Set(runs.map((r) => r.lv)).size < 2) return null;
  // the pulse is late: every section after the first begins one minute earlier
  for (let i = 1; i < runs.length; i++) {
    if (runs[i - 1].m > 1) {
      runs[i - 1].m -= 1;
      runs[i].m += 1;
    }
  }
  return fit(runs, n);
}
