/**
 * «Enough for the tour?» (Noah 30.11.2026 «5a»): one answer for the hints about light and power of a tour, the answer first.
 * Pure; tested in tests/reicht.test.js. The numbers come from toursky.js (lights against the dark) and power.js (power banks);
 * food is not judged here (it only tells how much water to fill on the way), it stands in the card as a line.
 *
 * light: the result of lightTip() or null; battery: lightBattery() of it; budget: powerBudget() or null.
 * → { level: 'ok' | 'tight' | 'short' | null, parts: [{ key: 'light' | 'power', level, names }] }
 * null = nothing to judge (no lights typed, no devices): the card then shows no answer, only its lines.
 */
const RANK = { ok: 0, tight: 1, short: 2 };

/** The light part: the worst state of your lights against the dark hours, with the names of the lights that are not ok. */
export function lightPart(light, battery = []) {
  if (!light?.load?.darkH || !battery.length) return null;
  const bad = battery.filter((b) => b.state !== 'ok');
  const level = bad.some((b) => b.state === 'short') ? 'short' : bad.length ? 'tight' : 'ok';
  return { key: 'light', level, names: bad.map((b) => b.light?.name || '').filter(Boolean) };
}

/** The power part: your power banks against the devices of the tour. */
export function powerPart(budget) {
  if (!budget?.devices?.length || !(budget.needWh > 0)) return null;
  return { key: 'power', level: budget.banks?.enough ? 'ok' : 'short', names: [] };
}

export function reichtOf({ light = null, battery = [], budget = null } = {}) {
  const parts = [lightPart(light, battery), powerPart(budget)].filter(Boolean);
  if (!parts.length) return { level: null, parts: [] };
  const level = parts.reduce((w, p) => (RANK[p.level] > RANK[w] ? p.level : w), 'ok');
  return { level, parts };
}
