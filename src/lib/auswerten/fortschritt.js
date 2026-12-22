/**
 * «Mein Fortschritt» (Noah 21.12.2026 «1a»: eine eigene Seite im Reiter Verlauf; Klicktest Auswerten live, Vorschlag C1): up to eight lines, each says
 * «now against before» with ONE word (higher, the same, lower; faster, the same, slower) and how many units or days stand behind it.
 * Only looking: nothing is rated, nothing is advised. Every number comes from the place that already counts it:
 * hours and units from training/wochenzahlen.js (`unitsIn`), calm rides and calm runs from flow/sportverlauf.js, the mix of zones from weekmore.js,
 * the daily values (resting pulse, HRV, VO₂max) from the catalogue of Analyse (`get`), the metres climbed from flow/msdata.js.
 * → [{ key, now, before, change, word: 'up' | 'same' | 'down', nNow, nBefore, basis: 'units' | 'rides' | 'runs' | 'days' | 'values' }] (only lines with enough data)
 */
import { addDays, daysBetween } from '../flow.js';
import { unitsIn } from '../training/wochenzahlen.js';
import { efficiencyChange, paceHalves } from '../flow/sportverlauf.js';
import { zonesWeek } from '../weekmore.js';

export const FORTSCHRITT_KEYS = ['hours', 'climb', 'watt', 'pace', 'easy', 'rhr', 'hrv', 'vo2'];
const MIN_DAYS = 10; // days with a value on each side (resting pulse, HRV)
const MIN_UNITS = 5; // units on each side (hours)

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const word = (now, before, same) => (Math.abs(now - before) <= same ? 'same' : now > before ? 'up' : 'down');
const pct = (now, before) => (before ? Math.round((now / before - 1) * 100) : 0);
const meanOf = (days, get) => {
  const v = days.map((d) => fin(get(d))).filter((x) => x != null);
  return { n: v.length, mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
};
const span = (end, n) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));
const round1 = (x) => Math.round(x * 10) / 10;

/** The window since 1 January up to `today` and the same days a year before. */
export function yearWindows(today) {
  const y = Number(today.slice(0, 4));
  const from = `${y}-01-01`;
  const days = daysBetween(from, today);
  const pFrom = `${y - 1}-01-01`;
  return { now: { from, to: today }, prev: { from: pFrom, to: addDays(pFrom, days) } };
}

export function fortschritt({ today, units = [], hm = null, rows = [], z2top = null, bounds = null, get = () => () => null } = {}) {
  const out = [];
  const w = yearWindows(today);

  // 1 hours in motion, this year against the same days last year (the units of Auswerten)
  const a = unitsIn(units, w.now);
  const b = unitsIn(units, w.prev);
  if (a.n >= MIN_UNITS && b.n >= MIN_UNITS && b.mins > 0) out.push({ key: 'hours', now: a.mins, before: b.mins, change: pct(a.mins, b.mins), word: word(pct(a.mins, b.mins), 0, 5), nNow: a.n, nBefore: b.n, basis: 'units' });

  // 2 metres climbed by bike, the same two windows
  if (hm) {
    const sum = (win) => {
      let s = 0;
      let n = 0;
      for (const [d, v] of hm) if (d >= win.from && d <= win.to && v > 0) (s += v), n++;
      return { s, n };
    };
    const x = sum(w.now);
    const y = sum(w.prev);
    if (x.n >= 3 && y.n >= 3 && y.s > 0) out.push({ key: 'climb', now: Math.round(x.s), before: Math.round(y.s), change: pct(x.s, y.s), word: word(pct(x.s, y.s), 0, 5), nNow: x.n, nBefore: y.n, basis: 'rides' });
  }

  // 3 watt per heartbeat on calm rides, the last 90 days against the 90 before
  const bike = rows.filter((r) => r.kind === 'bike');
  const eff = efficiencyChange(bike, z2top, today);
  if (eff) out.push({ key: 'watt', now: eff.now, before: eff.before, change: eff.pct, word: word(eff.pct, 0, 2), nNow: eff.nNow, nBefore: eff.nBefore, basis: 'rides' });

  // 4 pace of calm runs, half year against half year (seconds per km: less = faster)
  const halves = paceHalves(rows.filter((r) => r.kind === 'run' || r.kind === 'hike'));
  if (halves.length >= 2) {
    const n1 = halves[halves.length - 1];
    const n0 = halves[halves.length - 2];
    const ch = pct(n1.v, n0.v);
    out.push({ key: 'pace', now: n1.v, before: n0.v, change: ch, word: word(ch, 0, 2) === 'same' ? 'same' : ch < 0 ? 'up' : 'down', nNow: n1.n, nBefore: n0.n, basis: 'runs' }); // 'up' = faster
  }

  // 5 the easy part of the pulse time (zones 1 and 2), the last 90 days against the 90 before
  if (bounds) {
    const now = zonesWeek(rows, addDays(today, -89), today, bounds);
    const bef = zonesWeek(rows, addDays(today, -179), addDays(today, -90), bounds);
    const p = (z) => fin(z?.z?.parts?.locker);
    if (p(now) != null && p(bef) != null) out.push({ key: 'easy', now: p(now), before: p(bef), change: Math.round(p(now) - p(bef)), word: word(p(now), p(bef), 3), nNow: rows.filter((r) => r.day > addDays(today, -90) && r.day <= today && r.hist).length, nBefore: rows.filter((r) => r.day > addDays(today, -180) && r.day <= addDays(today, -90) && r.hist).length, basis: 'units' });
  }

  // 6 and 7 resting pulse and HRV: the last 28 days against the 28 before
  for (const [key, same] of [['rhr', 1], ['hrv', 5]]) {
    const g = get(key);
    const x = meanOf(span(today, 28), g);
    const y = meanOf(span(addDays(today, -28), 28), g);
    if (x.n >= MIN_DAYS && y.n >= MIN_DAYS) {
      const rel = key === 'hrv' ? pct(x.mean, y.mean) : round1(x.mean - y.mean);
      out.push({ key, now: round1(x.mean), before: round1(y.mean), change: rel, word: word(rel, 0, same), nNow: x.n, nBefore: y.n, basis: 'days' });
    }
  }

  // 8 VO₂max: the last 30 days against the 30 days that ended 90 days ago (it moves slowly)
  {
    const g = get('vo2max');
    const x = meanOf(span(today, 30), g);
    const y = meanOf(span(addDays(today, -90), 30), g);
    if (x.n >= 2 && y.n >= 2) out.push({ key: 'vo2', now: round1(x.mean), before: round1(y.mean), change: round1(x.mean - y.mean), word: word(x.mean, y.mean, 0.5), nNow: x.n, nBefore: y.n, basis: 'values' });
  }
  return out;
}
