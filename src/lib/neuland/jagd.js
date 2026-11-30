/**
 * «Gemeinden abhaken» (Noah 27.11.2026 «1a 2b 3a 4a 5a», Thread «Touren vorschlagen, die neue Gemeinden abhaken»): the goal is every municipality of
 * Switzerland. This file is the counting core, used by the goal card on Neuland and the line on Heute, and later by the tour suggestions:
 *   - goalOf():        how far you are (been of total, new this year, per canton what is still open);
 *   - freshOnLine():   which municipalities a line (a tour, a round) runs through and which of them are new for you;
 *   - the snapshot:    a small copy of the count in db.meta, so that Heute shows the line without working through all rides (Tempo).
 * Pure functions, tested in tests/jagd.test.js. Neuland itself (neuland.js, detect) stays the one place that decides what you have visited.
 */
import { areaAt, gridOf, densify } from './geo.js';

export const SNAP_KEY = 'gemeinden.stand';

/**
 * items: the municipalities ({ id, kt }); visited: Map id → { day } (Neuland visitedOf); year: '2026'; names: { ZH: 'Zürich' … };
 * since: a day (YYYY-MM-DD), the start of the last 12 months, for `last12` (Noah 29.11.2026: the forecast of «Auf Kurs?» needs your pace).
 * → { total, been, left, pct (0 to 100, whole), newYear, last12, cantons: [{ kt, name, all, been, open }] with the most open first }.
 */
export function goalOf(items = [], visited = new Map(), year = '', names = {}, since = '') {
  const by = new Map();
  let been = 0;
  let newYear = 0;
  let last12 = 0;
  for (const it of items) {
    const c = by.get(it.kt) ?? { kt: it.kt, name: names[it.kt] ?? it.kt, all: 0, been: 0, open: 0 };
    c.all++;
    const v = visited.get(it.id);
    if (v) {
      c.been++;
      been++;
      if (year && String(v.day ?? '').startsWith(year)) newYear++;
      if (since && String(v.day ?? '') >= since) last12++;
    } else c.open++;
    by.set(it.kt, c);
  }
  const total = items.length;
  const cantons = [...by.values()].filter((c) => c.kt).sort((a, b) => b.open - a.open || a.name.localeCompare(b.name));
  return { total, been, left: total - been, pct: total ? Math.round((100 * been) / total) : 0, newYear, last12, cantons };
}

/** A grid over the municipalities, made once and handed to freshOnLine. */
export const gridFor = (items) => gridOf(items, 0.1);

/**
 * The municipalities a line [[lat, lon], …] runs through: { all: [item], fresh: [item] } in the order of the line; fresh = not in `visited`.
 * A step is at most 300 m, so no municipality is jumped over; items need rings and bbox (neuland/load.js).
 */
export function freshOnLine(line = [], items = [], grid = gridFor(items), visited = new Map()) {
  const seen = new Map();
  for (const [lat, lon] of densify(line, 0.3)) {
    const i = areaAt(lon, lat, items, grid);
    if (i >= 0 && !seen.has(items[i].id)) seen.set(items[i].id, items[i]);
  }
  const all = [...seen.values()];
  return { all, fresh: all.filter((m) => !visited.has(m.id)) };
}

/** What is kept in db.meta: { total, been, left, pct, newYear, at (day) }; the cantons stay out (Heute needs only the line). */
export const snapOf = (goal, day) => ({ total: goal.total, been: goal.been, left: goal.left, pct: goal.pct, newYear: goal.newYear, at: day });

/** A kept snapshot made safe (anything else is null: Heute shows nothing). */
export function snapRead(v) {
  const n = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
  if (!v || n(v.total) === null || n(v.been) === null || !v.total) return null;
  return { total: v.total, been: v.been, left: v.total - v.been, pct: Math.round((100 * v.been) / v.total), newYear: n(v.newYear) ?? 0, at: typeof v.at === 'string' ? v.at : '' };
}

/** Keeps the count (db: Dexie). Written when Neuland has worked through your rides; nothing happens when the numbers are the same. */
export async function saveSnap(db, goal, day) {
  const next = snapOf(goal, day);
  const old = snapRead((await db.meta.get(SNAP_KEY))?.value);
  if (old && old.been === next.been && old.total === next.total && old.newYear === next.newYear && old.at === next.at) return;
  await db.meta.put({ key: SNAP_KEY, value: next });
}

/** Keeps the count from a computeFrom() result (only when the municipalities are switched on); never throws, Heute works without it. */
export async function keepFrom(db, result, day) {
  try {
    const c = result?.collections?.find((x) => x.id === 'municipalities');
    if (c) await saveSnap(db, goalOf(c.items, c.visited, day.slice(0, 4)), day);
  } catch (err) {
    console.error(err);
  }
}

/** The line on Heute can be switched off (and on again in the goal card on Neuland): db.settings ROW_KEY = { on: false }. */
export const ROW_KEY = 'gemeinden.heute';
export const rowOn = (v) => v?.on !== false;
