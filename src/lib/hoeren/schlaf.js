/**
 * «Eingeschlafen und Lesezeichen» on Hören (Hörbuch-Idee 3, Noah 22.12.2026: «Schlaf-Timer lief ab», «5 Minuten fest», «Knopf im Player, Liste
 * im Buch», «Hörbücher und Podcasts», «Eine Zeile im Player»). Pure rules, tested in tests/hoeren-schlaf.test.js.
 *
 * - Fell asleep: when the sleep timer stops a chapter or an episode, the place goes 5 minutes back (SLEPT_BACK). The player says so in one
 *   line («You probably fell asleep: on from 23:10») with «From 28:10 after all». The note stays on this device (db.meta SLEPT_KEY) until
 *   the place is passed, «after all» is tapped or something else plays. A radio station and a calm sound have no place, so nothing goes back.
 * - Bookmarks: a button in the player keeps the place of the chapter or the episode that is on, in the setting `hoeren` (field `bookmarks`,
 *   in the backup). The window «Book» lists the bookmarks of its book, the tab Favourites all of them (also those of episodes).
 */
import { lastFrom, lastOf } from './player.js';

export const SLEPT_BACK = 300; // seconds: 5 minutes, fixed (Noah «5 Minuten fest»)
export const SLEPT_KEY = 'hoeren.slept';
export const SLEPT_DAYS = 7;
export const MARKS_MAX = 200;

/** Where it goes on after falling asleep at `t` seconds. */
export const sleptBack = (t) => Math.max(0, Math.round(Number(t) || 0) - SLEPT_BACK);

/** The note to keep when the sleep timer stopped item `id` at `t` (null for a station or a calm sound, or when nothing would go back). */
export function sleptNote(e, t, now = Date.now()) {
  if (!e?.id || e.live || e.loop) return null;
  const from = Math.round(Number(t) || 0);
  const to = sleptBack(from);
  return from > to ? { id: String(e.id), from, to, at: now } : null;
}

/** The kept note for the item `id` that is on now: { from, to } or null (other item, too old, broken). */
export function sleptFor(raw, id, now = Date.now()) {
  if (!raw || raw.id !== String(id)) return null;
  const from = Number(raw.from);
  const to = Number(raw.to);
  if (!(from > to && to >= 0) || !(now - (Number(raw.at) || 0) <= SLEPT_DAYS * 86400e3)) return null;
  return { from, to };
}

/** The note is done once the place has passed where it stopped. */
export const sleptPassed = (slept, t) => !!slept && Number(t) >= slept.from;

/** A bookmark, cleaned: { e (the item, as the player keeps it), t (seconds), at (ms) } or null. */
function markOf(x) {
  const e = lastOf({ e: x?.e, at: Date.now() });
  const t = Math.round(Number(x?.t));
  const at = Number(x?.at);
  if (!e || e.live || e.loop || !(t >= 0) || !(at > 0)) return null;
  return { e, t, at };
}

/** The bookmarks of a stored state, cleaned (used by hoeren.js stateOf). */
export function bookmarksOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.bookmarks) ? raw.bookmarks : []) {
    const m = markOf(x);
    if (m && !out.some((y) => y.at === m.at && y.e.id === m.e.id)) out.push(m);
  }
  return { bookmarks: out.slice(0, MARKS_MAX) };
}

/** Add a bookmark for item `e` at `t` seconds (newest first; the same place again within 10 s is not added twice). */
export function withBookmark(st, e, t, now = Date.now()) {
  const kept = lastFrom(e, now);
  const all = Array.isArray(st?.bookmarks) ? st.bookmarks : [];
  if (!kept || e.live || e.loop) return st;
  const sec = Math.max(0, Math.round(Number(t) || 0));
  if (all.some((m) => m.e.id === kept.e.id && Math.abs(m.t - sec) < 10)) return st;
  return { ...st, bookmarks: [{ e: kept.e, t: sec, at: now }, ...all].slice(0, MARKS_MAX) };
}

/** Take a bookmark away (by its item and time it was set). */
export const withoutBookmark = (st, m) => ({ ...st, bookmarks: (st?.bookmarks ?? []).filter((x) => !(x.at === m.at && x.e.id === m.e.id)) });

/** The bookmarks of a book, in the order of the book (chapter, then the place). */
export const bookmarksOfBook = (st, bookId) =>
  (st?.bookmarks ?? []).filter((m) => m.e.book === bookId).sort((a, b) => (a.e.chapter ?? 0) - (b.e.chapter ?? 0) || a.t - b.t);
