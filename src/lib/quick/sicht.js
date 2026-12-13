/**
 * «Favoriten besser sichtbar» (Noah «1-5a» 13.12.2026, `docs/decisions/favoriten-sichtbar.md`): what makes the favourites easy to see.
 * Pure functions (tests/favsicht.test.js); the page (FavTop, FavList), the sidebar (FavSide) and the star in the phone's top bar (FavButton) draw them.
 *  - `topPins`: the six favourites you open most, from what THIS device counted (usage.js: days a page was opened in the last 14, the day a pin was tapped).
 *    With less than three of them used, the honest heading is «Lately pinned» and the list order (a new favourite first) is the order.
 *  - `areaOf` / `areaChips`: the area of a favourite (the place of the page in the app, nav/seiten.js `wegOf`; an action without a page: the area of the
 *    catalogue), the chips «All · Touren · Velos und Material …» and the icon of the place.
 */
import { FEATURE, FEATURE_GROUPS, featureHref } from '../features.js';
import { wegOf } from '../nav/seiten.js';
import { pinPath, daysBetween, OFTEN_DAYS } from './usage.js';

/** Noah «1a/2a»: this many favourites stand at the top of the page, in the sidebar and in the sheet of the phone. */
export const TOP_N = 6;
/** Fewer favourites than this with a use of their own: the heading says «Lately pinned» instead of «Often used». */
export const TOP_MIN_USED = 3;

/** The places that have an icon (nav/PlaceIcon.svelte); everything else wears the pin. */
const ICON_PLACES = new Set(['today', 'trips', 'gear', 'bikes', 'active', 'equipment', 'week', 'analysis', 'quick', 'weather']);
export const iconPlace = (key) => (ICON_PLACES.has(key) ? key : 'quick');

/** The area of a pin: { key, label (English key, show it through t()), icon (a place key) }. */
export function areaOf(p) {
  const f = p.feature ? FEATURE[p.feature] : null;
  const href = f ? featureHref(f) : p.href;
  const w = href ? wegOf(href) : null;
  if (w) return { key: w.placeKey, label: w.place, icon: iconPlace(w.placeKey) };
  const g = f ? FEATURE_GROUPS.find((x) => x.key === f.group) : null;
  return g ? { key: `f:${g.key}`, label: g.label, icon: 'quick' } : { key: 'other', label: 'Other|fav', icon: 'quick' };
}

/** The chips by area: [{ key, label, icon, count }], the most favourites first (then by name, so the order stays calm). */
export function areaChips(s, tr = (x) => x) {
  const by = new Map();
  for (const p of s.pins) {
    const a = areaOf(p);
    const x = by.get(a.key) ?? { ...a, count: 0 };
    x.count += 1;
    by.set(a.key, x);
  }
  return [...by.values()].sort((a, b) => b.count - a.count || tr(a.label).localeCompare(tr(b.label)));
}

/** The favourites of one area ('' or null: all). */
export const pinsInArea = (s, key) => (key == null ? s.pins : s.pins.filter((p) => areaOf(p).key === key));

/**
 * The favourites you open most: [{ pin, days }], and `byUse` (true: «Often used», false: «Lately pinned»).
 * Rank: days this page was opened in the last OFTEN_DAYS (most first), then the day the pin was tapped (newest first), then the order of the list.
 * Only pins with a use of their own count; with fewer than TOP_MIN_USED of them the list order is the order (a new favourite stands first).
 */
export function topPins(s, u, day, n = TOP_N) {
  const used = u?.used ?? {};
  const scored = s.pins.map((pin, i) => {
    const path = pinPath(pin);
    const days = path ? (u?.days?.[path] ?? []).filter((d) => daysBetween(d, day) >= 0 && daysBetween(d, day) < OFTEN_DAYS).length : 0;
    const tapped = used[pin.id] && daysBetween(used[pin.id], day) < OFTEN_DAYS ? used[pin.id] : '';
    return { pin, i, days, tapped };
  });
  const ranked = scored.filter((x) => x.days > 0 || x.tapped).sort((a, b) => b.days - a.days || b.tapped.localeCompare(a.tapped) || a.i - b.i);
  if (ranked.length >= Math.min(TOP_MIN_USED, s.pins.length) && ranked.length > 0) return { byUse: true, top: ranked.slice(0, n).map((x) => ({ pin: x.pin, days: x.days })) };
  return { byUse: false, top: scored.slice(0, n).map((x) => ({ pin: x.pin, days: x.days })) };
}
