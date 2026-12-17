/**
 * «Karte speichern» also keeps the places along the route (map/PoiKeepAlong.svelte, poisearch.js keepAlong, db.meta
 * `poi-search:route:<trip>`). The live page keeps its own stops (stops.js, `race-poi:<trip>`), so «Rast» stayed empty
 * although the places were on the phone (Noah 16.12.2026). This only READS the kept answer and gives it the shape of the
 * live stops: nothing is written, moved or added to the backup.
 */
import { lineHash } from '../route/pois.js';
import { snap } from '../race/race.js';
import { cacheKeyOf } from '../map/poisearch.js';

/** The kinds of the kept places the live page knows (camp sites count as a place to sleep, like in outside.js kindOf). */
const KIND = { shop: 'shop', fuel: 'fuel', food: 'food', water: 'water', sleep: 'sleep', camp: 'sleep', shelter: 'shelter', station: 'station', bike: 'bike', toilet: 'toilet', atm: 'atm', pharmacy: 'pharmacy', repair: 'repair' };

/** The meta key of the kept places along a trip's route. */
export const keptKeyOf = (tripId) => cacheKeyOf('route', tripId || '');

/**
 * The kept places that belong to this very route: [{ id, kind, name, lat, lon, km, offKm, hours, sub, phone }] by km.
 * rec: the db.meta record; line: the route line [[lat, lon]]; pts: the route with km (lineKm). [] for another line.
 */
export function keptPois(rec, line, pts) {
  const v = rec?.value;
  if (!v || !Array.isArray(v.list) || !Array.isArray(line) || line.length < 2 || pts.length < 2 || v.hash !== lineHash(line)) return [];
  const out = [];
  for (const p of v.list) {
    const kind = KIND[p?.kind];
    const lat = Number(p?.lat);
    const lon = Number(p?.lon);
    if (!kind || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const s = snap(pts, { lat, lon });
    out.push({ id: p.id, kind, name: p.name || '', lat, lon, km: s.km, offKm: s.offKm, hours: p.hours || '', sub: p.sub || '', phone: p.phone || '' });
  }
  return out.sort((a, b) => a.km - b.km);
}
