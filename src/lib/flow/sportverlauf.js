/**
 * «Verlauf je Sportart» (Noah 09.12.2026 «alle 1-12», thread «Alle Auswertungen mit allen Daten sicherstellen»): how a sport builds up over months,
 * from the summary rows of Strava (`actlite.js`, no raw curves). Pure: the page hands in the rows, the zone bound and today. Never a grade.
 *
 *  efficiencyMonths   watt per heartbeat of the calm rides (average pulse up to the end of zone 2, at least 30 min) per month, the middle of the month
 *  efficiencyChange   the last 90 days against the 90 days before, only with at least 3 rides in each
 *  driftSummary       the long rides (an hour and more, `anstiegPct` of einheitfakten.js): how often and by how much the pulse rose towards the end
 */
import { anstiegPct } from './einheitfakten.js';

export const MIN_S = 1800;
export const MIN_RIDES = 3;
export const MONTHS = 12;
export const WINDOW_DAYS = 90;
export const DRIFT_WINDOW_DAYS = 180;

const fin = (x) => (Number.isFinite(Number(x)) && x !== null && x !== '' ? Number(x) : null);
const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const shiftDay = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Watt per heartbeat of one calm ride, or null: power and pulse known, at least 30 min, average pulse not above the top of zone 2. */
export function wattPerBeat(a, z2top) {
  const w = fin(a?.wAvg);
  const hr = fin(a?.hrAvg);
  if (!(w > 0) || !(hr > 0) || !((fin(a?.movingS) ?? 0) >= MIN_S)) return null;
  if (Number.isFinite(z2top) && hr > z2top) return null;
  return w / hr;
}

/** The calm rides: [{ day, v }], oldest first. */
export function calmRides(rows, z2top) {
  return (rows ?? [])
    .map((a) => ({ day: a.day, v: wattPerBeat(a, z2top) }))
    .filter((r) => r.day && r.v != null)
    .sort((a, b) => a.day.localeCompare(b.day));
}

/** Month by month: [{ month: 'YYYY-MM', n, v }] (v = the middle, 2 decimals), the last `MONTHS` months that hold a ride. */
export function efficiencyMonths(rows, z2top) {
  const by = new Map();
  for (const r of calmRides(rows, z2top)) {
    const m = r.day.slice(0, 7);
    if (!by.has(m)) by.set(m, []);
    by.get(m).push(r.v);
  }
  return [...by.entries()].map(([month, list]) => ({ month, n: list.length, v: Math.round(median(list) * 100) / 100 })).slice(-MONTHS);
}

/** The last 90 days against the 90 days before: { now, before, pct, nNow, nBefore } or null when a window holds fewer than 3 calm rides. */
export function efficiencyChange(rows, z2top, today) {
  const rides = calmRides(rows, z2top);
  const from1 = shiftDay(today, -WINDOW_DAYS);
  const from0 = shiftDay(today, -2 * WINDOW_DAYS);
  const now = rides.filter((r) => r.day > from1 && r.day <= today).map((r) => r.v);
  const before = rides.filter((r) => r.day > from0 && r.day <= from1).map((r) => r.v);
  if (now.length < MIN_RIDES || before.length < MIN_RIDES) return null;
  const a = median(now);
  const b = median(before);
  return { now: Math.round(a * 100) / 100, before: Math.round(b * 100) / 100, pct: Math.round((a / b - 1) * 100), nNow: now.length, nBefore: before.length };
}

/** The long rides of the last half year: { n, rose, mean } (n = rides that can say, rose = those with a rise of 3 % or more, mean = the middle rise in %), or null with fewer than 3. */
export function driftSummary(rows, today) {
  const from = shiftDay(today, -DRIFT_WINDOW_DAYS);
  const list = (rows ?? []).filter((a) => a?.day > from && a.day <= today).map((a) => anstiegPct(a)).filter(Boolean);
  if (list.length < MIN_RIDES) return null;
  return { n: list.length, rose: list.filter((x) => x.pct >= 3).length, mean: Math.round(median(list.map((x) => x.pct))) };
}

/* ---- Laufen: Tempo bei ruhigem Puls, Halbjahr für Halbjahr ---- */
export const RUN_BAND = [130, 150];
export const RUN_MIN_S = 600;
export const MIN_RUNS = 3;

/** Pace of one run in seconds per km if it counts (pulse inside the band, at least 10 min, distance known), else null. */
export function paceAtBand(a, band = RUN_BAND) {
  const hr = fin(a?.hrAvg);
  const km = fin(a?.km);
  const s = fin(a?.movingS);
  if (!(hr >= band[0] && hr <= band[1]) || !(km > 0) || !(s >= RUN_MIN_S)) return null;
  return s / km;
}

/** Half year by half year: [{ key: '2026-H1', year, half, n, v }] (v = the middle pace in s/km), only with at least 3 runs, the last 6. */
export function paceHalves(rows, band = RUN_BAND) {
  const by = new Map();
  for (const a of rows ?? []) {
    const p = paceAtBand(a, band);
    if (p == null || !a.day) continue;
    const half = Number(a.day.slice(5, 7)) <= 6 ? 1 : 2;
    const key = `${a.day.slice(0, 4)}-H${half}`;
    if (!by.has(key)) by.set(key, { key, year: Number(a.day.slice(0, 4)), half, list: [] });
    by.get(key).list.push(p);
  }
  return [...by.values()]
    .filter((x) => x.list.length >= MIN_RUNS)
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((x) => ({ key: x.key, year: x.year, half: x.half, n: x.list.length, v: Math.round(median(x.list)) }))
    .slice(-6);
}

/* ---- Skitour: Höhenmeter je Saison ---- */
const SKI = new Set(['BackcountrySki', 'NordicSki', 'AlpineSki', 'Snowboard']);
/** The ski season of a day: from July to June, named by its two years, «2025/26». */
export const seasonOf = (day) => {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const a = m >= 7 ? y : y - 1;
  return `${a}/${String(a + 1).slice(2)}`;
};

/** Season by season: [{ season, n, hm, km }] for tours with height gain, newest last. */
export function seasonTotals(rows) {
  const by = new Map();
  for (const a of rows ?? []) {
    if (!SKI.has(a?.type) || !a.day || !(fin(a.hm) > 0)) continue;
    const s = seasonOf(a.day);
    const cur = by.get(s) ?? { season: s, n: 0, hm: 0, km: 0 };
    cur.n += 1;
    cur.hm += Math.round(fin(a.hm));
    cur.km += fin(a.km) ?? 0;
    by.set(s, cur);
  }
  return [...by.values()].sort((a, b) => a.season.localeCompare(b.season)).map((x) => ({ ...x, km: Math.round(x.km * 10) / 10 }));
}
