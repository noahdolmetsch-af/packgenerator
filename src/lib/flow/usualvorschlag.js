/**
 * «Übliche Dauer aus deinen Einträgen» (Noah 09.12.2026 «a», thread «Alle Auswertungen mit allen Daten sicherstellen»): where you typed
 * the minutes yourself (by hand or with the timer, never Strava or the watch), the middle of your latest entries is a better guess than a fixed
 * list. The app only PROPOSES it in the fold «Übliche Dauer»; nothing changes until you tap «Use». Nothing is written into a tick.
 * Pure: no database, no clock.
 */
import { usualFor, cleanMin } from './usualmin.js';

/** At least this many own entries before a proposal comes. */
export const MIN_ENTRIES = 4;
/** Only the latest entries count, so a changed habit shows. */
export const LATEST = 12;
/** A proposal comes only when it differs from the usual duration by this many minutes AND by a fifth. */
export const MIN_GAP = 10;

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Own entries of one activity with minutes: not Strava, not the watch, not automatic. */
export const ownEntries = (log, actId) => (log ?? []).filter((e) => e.actId === actId && !e.auto && !['strava', 'fitbit'].includes(e.via) && cleanMin(e.min) > 0);

/**
 * The proposals: [{ actId, min, n, now }] — min = middle of the latest own entries, rounded to 5 minutes; now = the usual duration that counts today.
 * An activity set to «Tick only» gets none.
 */
export function usualSuggestions(log, acts, map) {
  const out = [];
  for (const a of acts ?? []) {
    if (a.paused) continue;
    const u = usualFor(map, a.id, a);
    if (u.only) continue;
    const own = ownEntries(log, a.id).sort((x, y) => String(y.at ?? y.day).localeCompare(String(x.at ?? x.day))).slice(0, LATEST);
    if (own.length < MIN_ENTRIES) continue;
    const min = cleanMin(Math.round(median(own.map((e) => cleanMin(e.min))) / 5) * 5);
    if (!min || Math.abs(min - u.min) < Math.max(MIN_GAP, u.min / 5)) continue;
    out.push({ actId: a.id, min, n: own.length, now: u.min });
  }
  return out;
}
