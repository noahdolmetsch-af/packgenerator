/**
 * «Puls in Zahlen»: THE one place that turns the seconds per heart rate zone of one activity (or of a span of activities) into the numbers the app shows
 * (Noah 08.12.2026 «Maximalpuls überall», «Zone 2 insb. wichtig», «Locker · Tempo · Hart»): minutes and percent per zone Z1–Z5, the minutes and share of
 * zone 2 («Grundlage»), the minutes in the top zone, and the three parts that always add up to 100 %.
 * Every page that shows such a number reads it here and never counts the zones again (guard: tests/zahlen-stellen.test.js; Block «Neue Zahl nur an der gemeinsamen Stelle»).
 * Pure, no texts: the words are in pulszahlentext.js. secs: [Z1..Z5] seconds (training.js zoneSecs); max: the highest pulse (number) or null.
 */

/** Whole percents of the parts that add up to exactly 100 (largest remainder), or all 0 without time. */
export function percents(parts) {
  const all = parts.reduce((s, x) => s + (x > 0 ? x : 0), 0);
  if (!all) return parts.map(() => 0);
  const raw = parts.map((x) => ((x > 0 ? x : 0) / all) * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((s, x) => s + x, 0);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k][1]] += 1;
  return out;
}

/**
 * The numbers of one set of zone seconds.
 * → { max, total (s), min: [5] whole minutes, pct: [5] adding up to 100, z2: { min, pct }, top: { min }, parts: { locker, tempo, hart } adding up to 100 } or null without time.
 */
export function pulsZahlen(secs, max = null) {
  if (!Array.isArray(secs) || secs.length !== 5) return null;
  const total = secs.reduce((s, x) => s + (x > 0 ? x : 0), 0);
  if (!total) return null;
  const pct = percents(secs);
  const [locker, tempo, hart] = percents([secs[0] + secs[1], secs[2], secs[3] + secs[4]]);
  const min = secs.map((s) => Math.round(s / 60));
  const m = Number(max);
  return { max: Number.isFinite(m) && m > 0 ? Math.round(m) : null, total, min, pct, z2: { min: min[1], pct: pct[1] }, top: { min: min[4] }, parts: { locker, tempo, hart } };
}

/** The three parts of the week or of a span: the same rule over the summed seconds of many activities (each [5] or null). */
export function sumSecs(list) {
  const out = [0, 0, 0, 0, 0];
  let any = false;
  for (const s of list) if (Array.isArray(s) && s.length === 5) (any = true), s.forEach((x, i) => (out[i] += x > 0 ? x : 0));
  return any ? out : null;
}
