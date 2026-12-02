/**
 * The store of «Nicht jetzt» (rules in nichtjetzt.js): one record on this device (localStorage, read at once so a card
 * is never drawn and then taken away), shared by every card and by the list under Eigene Werte.
 */
import { NJ_KEY, normNj, putAwayNj, bringBack } from './nichtjetzt.js';

function read() {
  try {
    return normNj(JSON.parse(localStorage.getItem(NJ_KEY) || 'null'));
  } catch {
    return {};
  }
}

export const nj = $state({ rec: read() });

function write(rec) {
  nj.rec = rec;
  try {
    localStorage.setItem(NJ_KEY, JSON.stringify(rec));
  } catch {
    /* the card comes back after a reload */
  }
}

/** Put a card away. Returns what was there before, so the caller can offer Undo. */
export function putAway(id, level, today) {
  const before = nj.rec[id] ?? null;
  write(putAwayNj(nj.rec, id, level, today));
  return before;
}
/** Bring a card back, or set it to a previous value (Undo). */
export function setBack(id, value = null) {
  write(value ? { ...nj.rec, [id]: value } : bringBack(nj.rec, id));
}
