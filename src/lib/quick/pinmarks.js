/**
 * «Quick Links» step 2 (Noah 28.10.2026 «1a 2a», ideas 19): a small pin at the top right of every card,
 * table and tab that is a function of the catalogue. A tap pins it into Quick Links; a second tap unpins.
 *
 * Which cards: every function has one home page (know/heimat.js HOME) where it can be seen under its
 * catalogue name (tests/e2e/heimat.spec.js checks that). So on a page the app looks for the functions whose
 * home it is and finds their title there, the same way the robot test does. No page needs its own code.
 * Pure helpers here (tests/pinmarks.test.js); lib/quick/PinMarks.svelte places the pins.
 */
import { HOME, GAPS } from '../know/heimat.js';
import { FEATURE } from '../features.js';

/** Settings keys: pins on or off (on unless switched off), the first-time hint seen, the short tour closed. */
export const MARK_KEYS = { on: 'quickLinks.marks', hint: 'quickLinks.hint', tour: 'quickLinks.tour' };

/** The part of a hash before «?» and the query (as a string, '' when none). */
function split(hash) {
  const h = String(hash ?? '').replace(/^#?/, '#');
  const i = h.indexOf('?');
  const path = (i < 0 ? h : h.slice(0, i)).replace(/\/+$/, '') || '#';
  return { path: path === '#' ? '#/' : path, query: i < 0 ? '' : h.slice(i + 1) };
}

/**
 * Does a home page (as in HOME: «:trip», «:race», «:note», «:entry» stand for any one id) match the
 * shown address? A home with «?open=…» needs that query; a home without a query matches any query.
 */
export function homeMatches(home, hash) {
  const a = split(home);
  const b = split(hash);
  const re = new RegExp('^' + a.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:(trip|race|note|entry)/g, '[^/]+') + '$');
  if (!re.test(b.path)) return false;
  if (!a.query) return true;
  const want = new URLSearchParams(a.query);
  const have = new URLSearchParams(b.query);
  return [...want].every(([k, v]) => have.get(k) === v);
}

/** The functions whose home is this address and that the page shows (not in GAPS), as catalogue ids. */
export function featuresOn(hash, home = HOME, gaps = GAPS, known = FEATURE) {
  return Object.keys(home).filter((id) => known[id] && !gaps[id] && homeMatches(home[id], hash));
}

/** A shown name made comparable: without brackets, «», ★ and extra spaces, in lower case. */
export const cleanName = (s) =>
  String(s ?? '')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/[«»★›]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** Does an element's shown text start with a function's name? (Short names must match whole words.) */
export function textFits(text, name) {
  const t = cleanName(text);
  const n = cleanName(name);
  if (!n || !t.startsWith(n)) return false;
  return t.length === n.length || !/[\p{L}\p{N}]/u.test(t[n.length]);
}

/**
 * Where a pin sits on a card (document coordinates, 44 px box): first straddling the card's top right
 * corner, else at the end of the title, else just above the card's top right, else under the title at the right. `free(box)` says whether the box
 * covers nothing to tap; `lines` are the boxes of the title's text lines ({ left, right, top, bottom }): the pin's
 * 30 px dot must not cover any of them (a long title on a phone ran under the pin, frontend walk E1-005).
 * The first free candidate wins, none: null. The box never leaves the page (width w).
 */
export function placePin(card, title, w, free = () => true, size = 44, lines = []) {
  const clamp = (x) => Math.max(0, Math.min(x, w - size));
  const cands = [
    { x: clamp(card.right - size + 10), y: card.top - 14 },
    { x: clamp(title.right + 2), y: title.top + (title.height - size) / 2 },
    { x: clamp(card.right - size), y: card.top - size + 6 },
    { x: clamp(card.right - size), y: title.top + title.height - 6 }, // under the title, at the right (a title that runs the full width, with a bar of links above)
  ];
  const inset = (size - (size * 30) / 44) / 2; // the dot sits in the middle of the box
  const covers = (b) =>
    lines.some((l) => Math.min(l.right, b.x + size - inset) - Math.max(l.left, b.x + inset) > 2 && Math.min(l.bottom, b.y + size - inset) - Math.max(l.top, b.y + inset) > 2);
  return cands.find((b) => !covers(b) && free({ ...b, w: size, h: size })) ?? null;
}

/**
 * «Stern auf jeder Seite» (Noah «1-5a» 01.12.2026, Test «App aus einem Guss» F11, «5a»): the star of a PAGE (view pin) always has a place,
 * at the right end of the title row, even where something to tap lies near (placePin found no free box). First the right end of the title
 * row, then above it at the right, then just under the title; the dot never covers a letter of the title or of the line under it. The first
 * box that covers no text wins; where all do (a title that runs the whole width), the one above at the right. title: { top, right, height },
 * w: the page width, lines: boxes of the text lines. Pure.
 */
export function titleRowPin(title, w, size = 44, lines = [], dotFree = () => true, graze = () => false) {
  const clamp = (x) => Math.max(0, Math.min(x, w - size));
  const inset0 = (size - (size * 30) / 44) / 2;
  // P-1 (Noah 04.12.2026): a title that is only as wide as its words (Velos) has its star right behind the words, on the title row, if the dot fits there without covering anything; the star above the title lay on the tabs
  const after = { x: title.right + 1 - inset0, y: title.top + (title.height - size) / 2 };
  const cands = [
    ...(after.x + size <= w && dotFree(after) ? [after] : []), // only when there is room behind the words; a title as wide as the page keeps its place
    { x: clamp(title.right - size + 6), y: title.top + (title.height - size) / 2 },
    { x: clamp(title.right - size + 6), y: title.top - size + 8 },
    { x: clamp(title.right - size + 6), y: title.top + title.height - 6 },
  ];
  const inset = (size - (size * 30) / 44) / 2;
  const covers = (b) =>
    lines.some((l) => Math.min(l.right, b.x + size - inset) - Math.max(l.left, b.x + inset) > 2 && Math.min(l.bottom, b.y + size - inset) - Math.max(l.top, b.y + inset) > 2);
  // First a place with no letter box and nothing to tap under the dot. Then one where the dot, a little smaller than the check measures it, has nothing to
  // tap and no letter under it (`graze`: a line box or the tap area of a link under the title only grazes the dot by a pixel or two). Only then, as before,
  // a place with no letter box. Before, a star with no clean place went above the title and lay on the tabs («Alle 9») whenever the link under the title
  // (Touren: «5 Touren gefahren in 12 Monaten», in a font wider than Inter) reached up into the title row: the old fallback asked for letters only.
  return cands.find((b) => !covers(b) && dotFree({ ...b, w: size, h: size })) ?? cands.find((b) => graze({ ...b, w: size, h: size })) ?? cands.find((b) => !covers(b)) ?? cands[1];
}

/**
 * Stern im Titelzeile am Handy (Noah «1a» 01.01.2027, Impeccable-Test der Vorlagen-Seite): the star of a PAGE never sits in the line under the title.
 * The two places ON the title row, and only those: right behind the words (a title as wide as its words, room left), else at the right end of the
 * row. `dotFree(box)` says whether the dot covers nothing to tap and no letter. The first place where no letter box lies under the dot and the dot is free
 * wins, else the first where a slightly smaller dot (`graze`) is free; none: null (the caller keeps its old order of places). title: { top, right, height }, w: the page width, lines: boxes of the text lines. Pure.
 */
export function rowPin(title, w, size = 44, lines = [], dotFree = () => true, graze = () => false) {
  const clamp = (x) => Math.max(0, Math.min(x, w - size));
  const inset = (size - (size * 30) / 44) / 2;
  const y = title.top + (title.height - size) / 2;
  const after = { x: title.right + 1 - inset, y };
  const cands = [...(after.x + size <= w ? [after] : []), { x: clamp(title.right - size + 6), y }];
  const covers = (b) =>
    lines.some((l) => Math.min(l.right, b.x + size - inset) - Math.max(l.left, b.x + inset) > 2 && Math.min(l.bottom, b.y + size - inset) - Math.max(l.top, b.y + inset) > 2);
  const box = (b) => ({ ...b, w: size, h: size });
  return cands.find((b) => !covers(b) && dotFree(box(b))) ?? cands.find((b) => !covers(b) && graze(box(b))) ?? null; // `graze`: the tap area of a link under the title only touches the dot by a pixel or two (Touren)
}
