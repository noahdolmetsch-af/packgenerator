/**
 * «Fakten der Einheit» (Noah 08.12.2026 «Daten 1a 2a 3a 4a»): the quiet lines under the numbers of one activity, each only when it says something and
 * never a grade: the rise of the pulse towards the end of a long ride, the recovery after the end, the night before, the cardio fitness (VO₂max).
 * Pure; the page hands in what it has. Nothing is stored.
 */
const fin = (x) => (Number.isFinite(Number(x)) && x !== null && x !== '' ? Number(x) : null);

export const DRIFT_MIN_S = 3600; // a ride of an hour and more
export const DRIFT_MIN_PCT = 3; // a rise below this says nothing
export const DRIFT_POWER_SAME = 0.08; // with power: the two halves must be about equally hard, else the rise is the effort, not the drift

/**
 * The rise of the heart rate from the first to the second half: { from, to, pct } or null (also a small rise, which pulsAnstieg leaves out; null only when the ride cannot say). act: { halves: [{ s, hr, w }, { s, hr, w }] }; usable: the pulse of
 * the ride makes sense (flow/pulsquelle.js), else null. A half of an interval session (power far apart) is no drift.
 */
export function anstiegPct(act, usable = true) {
  const h = act?.halves;
  if (!usable || !Array.isArray(h) || h.length !== 2 || !h.every((x) => x && fin(x.hr) > 0)) return null;
  const secs = h.reduce((s, x) => s + (fin(x.s) ?? 0), 0);
  if (secs < DRIFT_MIN_S) return null;
  if (h.every((x) => fin(x.w) > 0) && Math.abs(h[1].w / h[0].w - 1) > DRIFT_POWER_SAME) return null;
  return { from: Math.round(h[0].hr), to: Math.round(h[1].hr), pct: Math.round((h[1].hr / h[0].hr - 1) * 100) };
}

export function pulsAnstieg(act, usable = true) {
  const a = anstiegPct(act, usable);
  return a && a.pct >= DRIFT_MIN_PCT ? a : null;
}

/** The night before, from the day row of the watch: { sleepMin, hrv, rhr } with the values that exist, or null. */
export function vorherOf(row) {
  if (!row) return null;
  const sleepMin = fin(row.sleep?.asleepMin);
  const hrv = fin(row.hrvMs);
  const rhr = fin(row.restingHr);
  return sleepMin > 0 || hrv > 0 || rhr > 0 ? { sleepMin: sleepMin > 0 ? sleepMin : null, hrv: hrv > 0 ? Math.round(hrv) : null, rhr: rhr > 0 ? Math.round(rhr) : null } : null;
}

const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** The cardio fitness (VO₂max) of the day and the nearest value 3 to 5 weeks before: { now, before } or null. rows: healthDays rows. */
export function kardioFitness(rows, day) {
  const by = new Map((rows ?? []).filter((r) => r?.date && fin(r.vo2max) > 0).map((r) => [r.date, Math.round(fin(r.vo2max) * 10) / 10]));
  let now = null;
  for (let i = 0; i <= 3 && now == null; i++) now = by.get(addDays(day, -i)) ?? null;
  if (now == null) return null;
  let before = null;
  for (let i = 21; i <= 35 && before == null; i++) before = by.get(addDays(day, -i)) ?? null;
  return { now, before };
}
