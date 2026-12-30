/**
 * «Höhenprofil und Karte gemeinsam bewegen» (Noah 20.12.2026: «wenn ich im Höhenprofil entlang der Strecke
 * die Maus bewege, soll sich auch der Punkt auf der Karte gleichzeitig mit verschieben … überall, auf allen
 * Karten»). The one place that turns the km under the finger or the mouse in a profile into the spot on the
 * map, and a zoomed stretch of the profile into the same stretch of the line. Every map next to a profile
 * reads it (ui/StaticMap, review/TourMap, map/MapView), so the dot looks and sits the same everywhere.
 * The line's own length is scaled to route.km (the GPX distance), so the dot stands where the profile's km says.
 */
import { lineKm } from '../race/race.js';
import { placeAt, stretch } from './maplib.js';
import { SPEED_KMH, CLIMB_MH } from '../route.js';

/** The points of a route with their km: [{ lat, lon, km }] ([] without a line). */
export const kmPoints = (route) => lineKm(route);

/** The points of a bare line [[lat, lon], …] scaled to km (the route's distance; null keeps the line's own length). */
export const kmPointsOf = (line, km = null) => lineKm({ line, km });

/** The spot on the map at km of the profile: { lat, lon } or null (no km, no line). */
export function spotAt(pts, km) {
  if (km == null || !Number.isFinite(Number(km)) || !(pts?.length > 1)) return null;
  const p = placeAt(pts, Number(km));
  return p ? { lat: p.lat, lon: p.lon } : null;
}

/** The stretch of the line a zoomed profile shows ({ from, to } in km): [[lat, lon], …], or null for the whole route. */
export function stretchOf(pts, view) {
  if (!view || !(pts?.length > 1) || !(view.to > view.from)) return null;
  const s = stretch(pts, view.from, view.to);
  return s.length > 1 ? s : null;
}

/* ---------- Schritt 2: the stops of a tour in the profile and on the map ---------- */

/**
 * The kind of a stop for its sign: water (fountain), shop (bike shop), repair (pump, repair stand), food (restaurant,
 * hut), cafe, store (food shop). From a place of the fountain search (route/pois.js: water, shop, repair) or of the
 * shared places (orte/strecke.js: food with sub, shop = a food shop, water).
 */
export function stopKind(p, from = 'poi') {
  // Noah «1d» 29.12.2026: the same search also finds shops to eat from (store), petrol stations (fuel) and places to sit down (food, café)
  if (from === 'poi') return ['water', 'shop', 'repair', 'store', 'fuel'].includes(p?.kind) ? p.kind : p?.kind === 'food' ? (p.sub === 'cafe' ? 'cafe' : 'food') : null;
  if (p?.kind === 'food') return p.sub === 'cafe' ? 'cafe' : 'food';
  if (p?.kind === 'shop') return 'store';
  if (p?.kind === 'water') return 'water';
  return null;
}

/**
 * The stops of a tour, one list by km: the places a person planned (planned: true in the shared places: chosen stops to
 * eat, the fuel plan) and the fountains and bike shops found along the route. A planned place stands once even when the
 * search found it too (same spot within nearM metres). label(kind, name) gives the text of a stop.
 * → [{ id, km, kind, name, label, planned, lat, lon }]
 */
export function stopsOf({ pois = null, places = [], label = (k, n) => n || k, nearM = 80 } = {}) {
  const out = [];
  const ok = (p) => p && Number.isFinite(p.km) && Number.isFinite(p.lat) && Number.isFinite(p.lon);
  for (const p of places ?? []) {
    const kind = stopKind(p, 'place');
    if (!p?.planned || !kind || !ok(p)) continue;
    out.push({ id: `pl-${p.id}`, km: p.km, kind, name: p.name ?? '', label: label(kind, p.name ?? ''), planned: true, lat: p.lat, lon: p.lon });
  }
  const near = (a, b) => Math.abs(a.lat - b.lat) * 111000 < nearM && Math.abs(a.lon - b.lon) * 111000 * Math.cos((a.lat * Math.PI) / 180) < nearM;
  for (const p of pois ?? []) {
    const kind = stopKind(p, 'poi');
    if (!kind || !ok(p) || out.some((q) => q.planned && near(q, p))) continue;
    out.push({ id: `poi-${p.id}`, km: p.km, kind, name: p.name ?? '', label: label(kind, p.name ?? ''), planned: false, lat: p.lat, lon: p.lon });
  }
  return out.sort((a, b) => a.km - b.km);
}

/** The English text key of each kind of stop (for t()). */
export const STOP_NAMES = { water: 'Fountain|poi', shop: 'Bike shop|poi', repair: 'Pump or repair stand|poi', food: 'Place to eat|stop', cafe: 'Café|poi', store: 'Shop or bakery|ek', fuel: 'Petrol station' };

/** The places of «A stop on the way» on the tour suggestions (vorschlaege/Einkehr.svelte: kind restaurant, cafe, hut, shop, fountain) as stops. */
export function stopsOfEinkehr(list = [], label = (k, n) => n || k) {
  const KIND = { restaurant: 'food', hut: 'food', cafe: 'cafe', shop: 'store', fountain: 'water' };
  return (list ?? [])
    .filter((p) => p && Number.isFinite(p.km) && KIND[p.kind])
    .map((p) => ({ id: `ek-${p.id}`, km: p.km, kind: KIND[p.kind], name: p.name ?? '', label: label(KIND[p.kind], p.name ?? ''), planned: false, lat: p.lat, lon: p.lon }))
    .sort((a, b) => a.km - b.km);
}

/** The stop nearest to km within tol km (a planned one wins a tie), or null. */
export function nearStop(stops, km, tol = 0.3) {
  if (km == null || !stops?.length) return null;
  let best = null;
  for (const s of stops) {
    const d = Math.abs(s.km - km);
    if (d > tol) continue;
    if (!best || d < best.d - 1e-9 || (Math.abs(d - best.d) < 1e-9 && s.planned && !best.s.planned)) best = { s, d };
  }
  return best ? best.s : null;
}

/*
 * Wasser und Zahlen im Profil (Noah 29.12.2026 «1a 2a 5a», best practice wie Strava und komoot): one place for the next
 * fountain from a spot, the longest stretch without a known fountain and the riding time of a stretch, so the profile and
 * the card «Supplies along the route» say the same.
 */

/** The next fountain after km (a planned water stop counts too): { stop, distKm } or null. */
export function nextWater(stops, km) {
  if (km == null || !stops?.length) return null;
  const s = stops.find((x) => x.kind === 'water' && x.km > km + 0.05);
  return s ? { stop: s, distKm: s.km - km } : null;
}

/**
 * The longest stretch of the tour without a place to fill the bottle: { fromKm, toKm, km } (the start and the end of the tour count as the edges).
 * null when the tour has no length. Items [{ kind, km }]; only kind 'water' counts. (Was vorschlaege/rast.js, which reads it from here.)
 */
export function waterGap(items = [], totalKm = 0) {
  if (!(totalKm > 0)) return null;
  const marks = [0, ...items.filter((p) => p.kind === 'water').map((p) => Math.min(totalKm, Math.max(0, p.km))), totalKm].sort((a, b) => a - b);
  let top = null;
  for (let i = 1; i < marks.length; i++) {
    const km = marks[i] - marks[i - 1];
    if (!top || km > top.km) top = { fromKm: Math.round(marks[i - 1] * 10) / 10, toKm: Math.round(marks[i] * 10) / 10, km: Math.round(km * 10) / 10 };
  }
  return top;
}

/** Shortest stretch the route card names as «without a known fountain» (shorter gaps are normal). */
export const DRY_MIN_KM = 15;

/**
 * The longest stretch without a known fountain on a planned tour (waterGap), but only once at least one fountain is known (else the
 * card already says «nothing found») and only from DRY_MIN_KM on: { fromKm, toKm, km } or null. stops: [{ kind, km }].
 */
export function dryStretch(stops, totalKm, minKm = DRY_MIN_KM) {
  const water = (stops ?? []).filter((s) => s?.kind === 'water' && Number.isFinite(s.km));
  if (!water.length) return null;
  const gap = waterGap(water, totalKm);
  return gap && gap.km >= minKm ? gap : null;
}

/**
 * Riding minutes for dist km with up metres climbing, with the pace of the tour ({ kmh, climbMh }, pack/tourpace.js; the
 * standard guess without): the same rule as the riding time of the route card. Rounded to 5 minutes, at least 5.
 */
export function rideMinutes(distKm, upM, pace = null) {
  if (!(distKm > 0)) return null;
  const h = distKm / (pace?.kmh || SPEED_KMH) + Math.max(0, upM || 0) / (pace?.climbMh || CLIMB_MH);
  return Math.max(5, Math.round((h * 60) / 5) * 5);
}

/*
 * «Untergrund» under the profile (Noah 29.12.2026 «3a»): the ground letters of a route (route/pois.js groundOf: one per 100 m of the line,
 * s single trail, u gravel or path, p paved, - no way found) spread evenly over the profile's km, so they follow its zoom.
 */
/** The letters of the stretch vf..vt of a profile with total km (the whole string without a view). */
export function groundIn(ground = '', total = 0, vf = 0, vt = total) {
  const g = String(ground ?? '');
  if (!g || !(total > 0)) return '';
  const a = Math.max(0, Math.floor((vf / total) * g.length));
  const b = Math.min(g.length, Math.max(a + 1, Math.ceil((vt / total) * g.length)));
  return g.slice(a, b);
}

/** The runs of the same letter in km of the profile: [{ c, fromKm, toKm }], only those inside vf..vt. */
export function groundRuns(ground = '', total = 0, vf = 0, vt = total) {
  const g = String(ground ?? '');
  if (!g || !(total > 0)) return [];
  const per = total / g.length;
  const out = [];
  for (let i = 0; i < g.length; i++) {
    const from = i * per;
    const to = from + per;
    if (to <= vf || from >= vt) continue;
    const last = out.at(-1);
    if (last && last.c === g[i] && Math.abs(last.toKm - from) < 1e-9) last.toKm = to;
    else out.push({ c: g[i], fromKm: from, toKm: to });
  }
  return out;
}
