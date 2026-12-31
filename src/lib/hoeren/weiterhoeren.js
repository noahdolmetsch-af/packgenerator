/**
 * «Weiterhören» on Heute (Noah 31.12.2026 «a», thread «Hören-Bereich mit impeccable testen»): one quiet line that takes up the episode or the chapter you
 * began and did not finish, with its place («noch 12 min») and one round tap to go on. Pure rules; the line reads the item the player keeps
 * (player.js LAST_KEY) and only for this long. A station and a calm sound have no place, so they are not offered here; an item heard to its end is done.
 */
import { lastOf, lastPos, finished } from './player.js';

/** The line stays for this many days after the item was last on. */
export const HEUTE_DAYS = 14;
/** localStorage key: the day and the item the line was put away for. */
export const AWAY_KEY = 'hoerenWeiterNichtHeute';

/** Whole minutes left of an item (at least 1), or 0 when its length is not known. */
export const minutesLeft = (t, d) => (Number(d) > 0 ? Math.max(1, Math.round((Number(d) - Number(t || 0)) / 60)) : 0);

/**
 * What the line says now, or null. `raw` is the kept item as the player writes it, `live` the item that is on in the player (it wins: the line
 * shows what is on, with Pause).
 * Returns { id, title, show, left, book } (left in minutes, 0 = unknown).
 */
export function weiterLine(raw, { now = Date.now(), live = null, days = HEUTE_DAYS } = {}) {
  if (live?.e && !live.e.live && !live.e.loop) {
    const { e, t, d } = live;
    if (Number(t) > 0 && finished(t, d)) return null;
    return { id: e.id, title: e.title, show: e.show, left: minutesLeft(t, d), book: !!e.book };
  }
  const e = lastOf(raw, now, days * 24);
  if (!e || e.live || e.loop) return null;
  const pos = lastPos(raw);
  if (!pos || (pos.d > 0 && finished(pos.t, pos.d))) return null;
  return { id: e.id, title: e.title, show: e.book ? e.bookTitle || e.show : e.show, left: minutesLeft(pos.t, pos.d), book: !!e.book };
}

/** The value kept when the line is put away: the day and what it showed. */
export const awayValue = (today, id) => `${today}|${id}`;
export const putAway = (stored, today, id) => !!stored && !!id && stored === awayValue(today, id);
