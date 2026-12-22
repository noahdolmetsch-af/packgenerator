/**
 * «Ist das die Tour?» (Noah «3a» 21.12.2026, Thread «Vergangene geplante Touren nachfragen»): when a trip's date passed and nobody
 * said «Yes», the question can name what the app saw on those days: a ride from Strava, the watch, an uploaded file or the app's own
 * recording. One tap «Yes, that was it» answers it. Pure; the reading is in fahrtvorschlag-lesen.js. tests/fahrtvorschlag.test.js.
 *
 * rows: the list `abgeschlossen` (flow/abgeschlossen.js, Strava, watch; ticks without a distance never count); rides: uploaded rides (db.rides);
 * tracks: the app's recordings (db.tracks, kind «rec»). Only rides on the trip's days and not yet linked to another trip count.
 * → { n, km, hours, source: 'strava' | 'watch' | 'file' | 'rec', days } or null. Never saved: it only words the question.
 */
import { hasBike } from '../domains.js';
import { tripEnd } from '../tripstate.js';

const MIN_KM = 3;
const MIN_S = 30 * 60;

export function fahrtVorschlag(trip, { rows = [], rides = [], tracks = [] } = {}) {
  const start = trip?.startDate;
  const end = tripEnd(trip);
  if (!start || !end) return null;
  const inside = (d) => !!d && d >= start && d <= end;
  const bike = hasBike(trip);
  const found = [];
  for (const r of rows ?? []) {
    if (r?.fromTick || !inside(r?.day)) continue;
    if (bike && r.kind !== 'bike') continue;
    const km = Number(r.km) || 0;
    const s = Number(r.movingS) || 0;
    if (km < MIN_KM && s < MIN_S) continue;
    found.push({ day: r.day, km, s, source: r.fromWatch ? 'watch' : 'strava' });
  }
  for (const r of rides ?? []) {
    if (!inside(r?.date) || (r.tripId && r.tripId !== trip.id)) continue;
    const km = Number(r.km) || 0;
    if (km < MIN_KM) continue;
    found.push({ day: r.date, km, s: (Number(r.movingH) || 0) * 3600, source: 'file' });
  }
  for (const r of tracks ?? []) {
    if (r?.kind !== 'rec' || !inside(r.day) || (r.tripId && r.tripId !== trip.id)) continue;
    const km = Number(r.km) || 0;
    if (km < MIN_KM) continue;
    found.push({ day: r.day, km, s: 0, source: 'rec' });
  }
  if (!found.length) return null;
  const best = [...found].sort((a, b) => b.km - a.km || b.s - a.s)[0];
  const days = [...new Set(found.map((x) => x.day))].sort();
  const km = Math.round(found.reduce((s, x) => s + x.km, 0) * 10) / 10;
  const secs = found.reduce((s, x) => s + x.s, 0);
  return { n: found.length, km: km || null, hours: secs ? Math.round(secs / 360) / 10 : null, source: best.source, days };
}
