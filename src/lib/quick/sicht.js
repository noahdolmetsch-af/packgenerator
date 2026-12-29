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

/**
 * «Favoriten aufräumen» (Noah «alle Befunde lösen» 29.12.2026, Fund F1): the tiles «Often used» only stand above the list when they say something the list does not.
 * «Lately pinned» is the list order itself (the same six names, once as tiles and once as the first rows), and so are tiles that hold every favourite or
 * the first six in the same order. They show when the use re-ordered a list that is longer than the tiles.
 */
export function showTop(s, { byUse, top }) {
  if (!byUse || !top.length || s.pins.length <= top.length) return false;
  return top.some((x, i) => x.pin.id !== s.pins[i]?.id);
}

/** «Favoriten aufräumen» (F2): on a phone a long list shows this many favourites first, the rest behind «Show all {n}». */
export const PHONE_ROWS = 10;
/** A list of at most this many rows is shown whole (hiding two rows behind a button would be silly). */
export const PHONE_FREE = 12;
/** How many rows of a list of `n` a phone shows at first (`all`: the person asked for all of them). */
export const phoneRows = (n, all = false) => (all || n <= PHONE_FREE ? n : PHONE_ROWS);

const VIEW_WORD = { list: 'List|view', table: 'Table|view', week: 'Week|view', month: 'Month|view', year: 'Year|view', map: 'Map|view', cal: 'Calendar|view', calendar: 'Calendar|view' };
/** The word of the view in the address of a favourite («#/flow/training?view=list» → the word for «list»), '' when the address has no view. */
function viewWord(p, tr) {
  const href = p.feature ? featureHref(FEATURE[p.feature]) : p.href;
  const q = typeof href === 'string' ? href.split('?')[1] : '';
  if (!q) return '';
  const v = new URLSearchParams(q).get('view');
  if (!v) return tr('View with its filter');
  return VIEW_WORD[v] ? tr(VIEW_WORD[v]) : tr('View with its filter');
}

/**
 * «Favoriten aufräumen» (F3): favourites that wear the SAME name (two views of «Training», two kinds of «Tour suggestions») get a short word behind the name,
 * so a tile, a row or a line in the sidebar tells them apart: «Training · List». The word is the view of the address, else the last part of the place
 * («Ski tours»), else «Page». A name you typed yourself is left alone (you chose it). Returns Map(pin id → the name to show).
 * `label` is the translated name of a pin (quicklinks.js pinLabel), `place` its place line (place.js pinPlace).
 * `viaPlace`: for the rows of the list, which show the place under the name; favourites with different places keep their plain name there.
 */
export function shownNames(pins, label, place, tr = (x) => x, { viaPlace = false } = {}) {
  const by = new Map();
  for (const p of pins) {
    const k = label(p).trim().toLocaleLowerCase();
    by.set(k, [...(by.get(k) ?? []), p]);
  }
  const out = new Map();
  for (const p of pins) out.set(p.id, label(p));
  for (const group of by.values()) {
    if (group.length < 2) continue;
    // a row shows its place under the name: when the places already tell the favourites apart, the name stays as it is
    if (viaPlace && new Set(group.map((p) => String(place(p) ?? ''))).size === group.length) continue;
    const last = (p) => String(place(p) ?? '').split('›').pop().trim();
    const tries = [(p) => viewWord(p, tr) || tr('Page|quick'), last, (p) => `${place(p)}`];
    const pick = tries.find((f) => new Set(group.map(f)).size === group.length);
    for (const p of group) {
      if (p.name || !pick) continue;
      const w = pick(p);
      if (w && w.toLocaleLowerCase() !== label(p).trim().toLocaleLowerCase()) out.set(p.id, `${label(p)} · ${w}`);
    }
  }
  return out;
}
