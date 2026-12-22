/**
 * «Was bewirkt dieser Haken?» (Noah 21.12.2026 «2c», Klicktest Auswerten live, Vorschlag C2): for ONE sport or ring, what the NEXT morning looks like after a day
 * with a tick, against after the days without. The values come from the catalogue of Analyse (`get`: sleep in minutes, HRV, resting pulse, energy felt 0–10);
 * the units come from training/wochenzahlen.js. Only looking: a difference is an observation, never a cause (the callers write «Beobachtung, keine Ursache»),
 * and a metric with too few days on one side says nothing.
 *
 * → [{ key, withMean, withoutMean, diff, word: 'up' | 'same' | 'down', nWith, nWithout, withSpan: [lo, hi], withoutSpan: [lo, hi] }]
 *   (spans = the middle half of the values, so the person sees how much they scatter)
 */
import { addDays } from '../flow.js';

export const WIRKUNG_KEYS = ['sleep', 'hrv', 'rhr', 'energy'];
/** days with a value on EACH side before a line shows */
export const WIRKUNG_MIN = 10;
/** the window: the last 12 months */
export const WIRKUNG_DAYS = 365;
/** a difference up to this counts as «the same» (sleep in minutes, HRV in ms, pulse in bpm, energy on the scale 0–10) */
const SAME = { sleep: 15, hrv: 2, rhr: 1, energy: 0.3 };

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const quant = (sorted, q) => {
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
};
const spanOf = (v) => {
  const s = [...v].sort((a, b) => a - b);
  return [quant(s, 0.25), quant(s, 0.75)];
};
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;

/**
 * @param {{ today: string, days: Set<string>|string[], get: (key: string) => ((day: string) => number|null) }} p
 *   `days`: the days with a tick of the sport; `get(key)` gives the reader of one metric by day (the morning AFTER the day is read).
 */
export function hakenWirkung({ today, days = [], get = () => () => null } = {}) {
  const set = days instanceof Set ? days : new Set(days);
  const from = addDays(today, -WIRKUNG_DAYS);
  const out = [];
  for (const key of WIRKUNG_KEYS) {
    const read = get(key);
    const a = [];
    const b = [];
    // a day counts only when its morning after has passed (day + 1 up to today)
    for (let d = from; addDays(d, 1) <= today; d = addDays(d, 1)) {
      const v = fin(read(addDays(d, 1)));
      if (v == null) continue;
      (set.has(d) ? a : b).push(v);
    }
    if (a.length < WIRKUNG_MIN || b.length < WIRKUNG_MIN) continue;
    const dec = key === 'sleep' || key === 'hrv' ? 0 : 1;
    const ma = mean(a);
    const mb = mean(b);
    const diff = ma - mb;
    out.push({
      key,
      withMean: round(ma, dec),
      withoutMean: round(mb, dec),
      diff: round(diff, dec),
      word: Math.abs(diff) <= SAME[key] ? 'same' : diff > 0 ? 'up' : 'down',
      nWith: a.length,
      nWithout: b.length,
      withSpan: spanOf(a).map((x) => round(x, dec)),
      withoutSpan: spanOf(b).map((x) => round(x, dec)),
    });
  }
  return out;
}

/**
 * The sports (or rings) that have enough days to say something: a list `[{ sport, days: Set, lines }]`, the one with most lines and most days first.
 * `units` are the units of the last 12 months (`all` of loadSportUnits so that Sauna, Kaltwasser or Meditation are in); `names` gives the sport its label.
 */
export function wirkungen({ today, units = [], get, minDays = WIRKUNG_MIN } = {}) {
  const from = addDays(today, -WIRKUNG_DAYS);
  const by = new Map();
  for (const u of units) {
    if (!u?.day || u.day < from || u.day > today || !u.sport) continue;
    if (!by.has(u.sport)) by.set(u.sport, { sport: u.sport, actId: u.actId ?? null, stravaType: u.stravaType, days: new Set() });
    by.get(u.sport).days.add(u.day);
  }
  const rows = [];
  for (const r of by.values()) {
    if (r.days.size < minDays) continue;
    const lines = hakenWirkung({ today, days: r.days, get });
    if (lines.length) rows.push({ ...r, lines });
  }
  return rows.sort((x, y) => y.lines.length - x.lines.length || y.days.size - x.days.size);
}
