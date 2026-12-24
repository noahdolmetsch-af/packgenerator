/**
 * «Seen» (Noah «1a 2b 3a 4b 5a und c» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): the lakes of Neuland as a challenge.
 * The collection «Lakes» holds the 22 big lakes, 39 hand made places and about 1000 named lakes, reservoirs and ponds from OpenStreetMap
 * (data/lakes-osm.js). The small ones (`minor`: under 0.1 km², not in Wikipedia) show only on request, so the goal is the known lakes
 * first and the rest is a bonus. This file is the one place for what that means; Neuland (neuland.js, detect) stays the one place that
 * decides what you have visited. Two stages of the same visit (Noah «3a»): «passed by» (the app found it on a ride, by 'auto') and
 * «been there» (you ticked it, by 'hand', with a date). Pure functions, tested in tests/seen.test.js.
 */
import { goalOf } from './jagd.js';

/** db.settings: { small: true } shows the small ponds too. */
export const SEEN_KEY = 'neuland.seen';
export const seenSmallOn = (v) => v?.small === true;

/** The lakes of the base list that count: without the small ones, unless asked for. */
export const seenBase = (base = [], small = false) => (small ? base : base.filter((b) => !b.minor));

/**
 * How far you are with the lakes. items/visited as in goalOf (the items of the collection «lakes», `visited` from Neuland).
 * → goalOf() with `region` as the canton, plus `been` split in `passed` (found on a ride) and `there` (ticked by hand).
 * `high`: the lakes from 1500 m (the mountain lakes), `highBeen` of them reached.
 */
export const HIGH_M = 1500;
export function seenGoal(items = [], visited = new Map(), year = '', names = {}, since = '') {
  const withKt = items.map((it) => ({ id: it.id, kt: it.region ?? it.kt ?? '' }));
  const goal = goalOf(withKt, visited, year, names, since);
  let there = 0;
  let high = 0;
  let highBeen = 0;
  for (const it of items) {
    const v = visited.get(it.id);
    if (v?.by === 'hand') there++;
    if (Number(it.alt) >= HIGH_M) {
      high++;
      if (v) highBeen++;
    }
  }
  return { ...goal, passed: goal.been - there, there, high, highBeen };
}

/** What a list row says about a visit to a lake (the two stages): 'there' (ticked by hand) or 'passed' (found on a ride). */
export const stageOf = (visit) => (!visit ? '' : visit.by === 'hand' ? 'there' : 'passed');

/** The kept count for the line on Heute: db.meta SEEN_SNAP_KEY = { total, been, there, newYear, at }. */
export const SEEN_SNAP_KEY = 'seen.stand';
export const SEEN_ROW_KEY = 'seen.heute';
export const seenRowOn = (v) => v?.on !== false;

export function seenSnapRead(v) {
  const n = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
  if (!v || n(v.total) === null || n(v.been) === null || !v.total) return null;
  return { total: v.total, been: v.been, left: v.total - v.been, there: n(v.there) ?? 0, newYear: n(v.newYear) ?? 0, at: typeof v.at === 'string' ? v.at : '' };
}

/** Keeps the count from a computeFrom() result (only when the lakes are switched on); never throws, Heute works without it. */
export async function keepSeen(db, result, day) {
  try {
    const c = result?.collections?.find((x) => x.id === 'lakes');
    if (!c) return;
    const g = seenGoal(c.items, c.visited, day.slice(0, 4));
    const next = { total: g.total, been: g.been, there: g.there, newYear: g.newYear, at: day };
    const old = seenSnapRead((await db.meta.get(SEEN_SNAP_KEY))?.value);
    if (old && old.total === next.total && old.been === next.been && old.there === next.there && old.newYear === next.newYear && old.at === next.at) return;
    await db.meta.put({ key: SEEN_SNAP_KEY, value: next });
  } catch (err) {
    console.error(err);
  }
}

/* ---------- the quiet line on Heute for the other collections (Noah «Ja» 24.12.2026, after «5a und c» 23.12.2026) ---------- */

/** The collections that share one quiet line on Heute: passes, huts, lookout towers, suspension bridges, waterfalls. */
export const SAMMEL_IDS = ['passes', 'huts', 'towers', 'bridges', 'waterfalls'];
/** db.meta SAMMEL_SNAP_KEY = { parts: [{ id, total, been }], at }: the kept counts; db.settings SAMMEL_ROW_KEY = { on: false } hides the line. */
export const SAMMEL_SNAP_KEY = 'sammel.stand';
export const SAMMEL_ROW_KEY = 'sammel.heute';
export const sammelRowOn = (v) => v?.on !== false;

export function sammelSnapRead(v) {
  const n = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
  const parts = (Array.isArray(v?.parts) ? v.parts : []).filter((p) => SAMMEL_IDS.includes(p?.id) && n(p.total) && n(p.been) !== null).map((p) => ({ id: p.id, total: p.total, been: p.been }));
  return parts.length ? { parts, at: typeof v.at === 'string' ? v.at : '' } : null;
}

/** The counts of the five collections from a computeFrom() result (only those that are switched on and hold places). */
export function sammelParts(result) {
  const out = [];
  for (const id of SAMMEL_IDS) {
    const c = result?.collections?.find((x) => x.id === id);
    if (!c?.items?.length) continue;
    out.push({ id, total: c.items.length, been: c.items.filter((it) => c.visited?.has?.(it.id)).length });
  }
  return out;
}

/** Keeps those counts for the line on Heute; never throws, Heute works without it. */
export async function keepSammel(db, result, day) {
  try {
    const parts = sammelParts(result);
    if (!parts.length) return;
    const next = { parts, at: day };
    const old = sammelSnapRead((await db.meta.get(SAMMEL_SNAP_KEY))?.value);
    if (old && old.at === day && JSON.stringify(old.parts) === JSON.stringify(parts)) return;
    await db.meta.put({ key: SAMMEL_SNAP_KEY, value: next });
  } catch (err) {
    console.error(err);
  }
}
