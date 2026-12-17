/**
 * «Ein Haken der Uhr neben derselben Einheit» (Noah 16.12.2026): the small pure parts that say whether a tick the watch made itself is the same
 * session as a Strava activity or a workout of the watch. Used by the list (abgeschlossen.js) and by the tidying (doppelt-aufraeumen.js).
 * Imports only dieselbe.js, so no file of the evaluations is pulled in.
 */
import { sameSession } from './dieselbe.js';

const pad = (n) => String(n).padStart(2, '0');
/** The clock time (HH:MM, this device) of an ISO moment. */
export const tickClock = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '12:00' : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
/** The kind (the filter chips of the list) of a sport that has no Strava type: bike, run or other. */
export const tickKind = (actId) => (/^(bike|spin)/.test(String(actId ?? '')) ? 'bike' : /^run/.test(String(actId ?? '')) ? 'run' : 'other');

const FAMILY = { bike: 'BIKING', run: 'RUNNING', other: 'OTHER' };
const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/**
 * Is this tick, made by the watch itself, the same session as a row of Strava or of the watch's own list (so it would stand twice)?
 * tick: { day, time (HH:MM), min, kind }; strava: Strava rows; watch: rows of the watch. Strava: the rule of dieselbe.js (the times touch, or the
 * same sport at most 30 minutes apart; «other» fits every sport). Watch: the times touch and the sport fits (no neighbour at some distance).
 */
export function watchTickCovered(tick, strava = [], watch = []) {
  const ex = { start: tick.time, min: tick.min, type: FAMILY[tick.kind] ?? 'OTHER' };
  if (strava.some((a) => sameSession(tick.day, ex, a))) return true;
  const fs = toMin(tick.time);
  if (fs == null) return false;
  const fe = fs + Math.max(1, Number(tick.min) || 1);
  return watch.some((w) => {
    const ws = toMin(w.time);
    if (w.day !== tick.day || ws == null) return false;
    const we = ws + Math.max(1, Math.round((w.movingS || 0) / 60));
    const fits = w.kind === tick.kind || w.kind === 'other' || tick.kind === 'other';
    return fits && fs < we && ws < fe;
  });
}

