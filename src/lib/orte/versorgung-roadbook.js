/**
 * «Orte aus dem Roadbook auf der Versorgungs-Karte» (Noah «a) ja» 31.12.2026, `docs/decisions/versorgung-roadbook.md`): the places the
 * organisers of a race list in their road book (shops, bars, water fountains, bike shops, with opening hours) and that «Roadbook
 * einlesen» (race/roadbookkeep.js) wrote into the race, show on the supplies card of the tour next to what OpenStreetMap knows.
 * Nothing is copied: the card reads them from the race itself, so reading the road book again or taking it out changes the card too.
 *
 * Pure parts (tests/versorgung-roadbook.test.js): the translation of a place of the race into a place of the card, and the merge.
 * A place that OpenStreetMap knows too (same kind of place, within MERGE_KM along the route) stays OpenStreetMap's (its spot is exact);
 * the road book only adds the opening hours that OpenStreetMap does not have. Places to sleep are no supplies and stay on the race page.
 */
import { racesOf } from '../race/race.js';
import { chipOf } from './versorgung-karte.js';

/** Along the route: a road book place and an OpenStreetMap place of the same kind closer than this are one place. */
export const MERGE_KM = 0.5;

export const isRoadbookPlace = (p) => String(p?.id ?? '').startsWith('rb-');

/** The kinds of the race page → the kinds of the card (sleep, other: none). */
const KIND = { water: 'water', shop: 'store', food: 'food', bike: 'shop' };

/** A place of the race (roadbookkeep.js: { id, kind, name, lat, lon, km, offKm, hours, desc }) → a place of the card, or null. */
export function fromRoadbook(p) {
  if (!isRoadbookPlace(p)) return null;
  const kind = KIND[p.kind];
  if (!kind || [p.km, p.lat, p.lon].some((v) => v == null || !Number.isFinite(Number(v)))) return null;
  return {
    id: String(p.id),
    kind,
    name: p.name ?? '',
    lat: Number(p.lat),
    lon: Number(p.lon),
    km: Number(p.km),
    off: Math.round((Number(p.offKm) || 0) * 1000),
    open: p.hours || '',
    ...(kind === 'store' ? { sub: 'general' } : kind === 'food' ? { sub: 'restaurant' } : {}),
    rb: 'place',
  };
}

/** The places of the road book of a race, as places of the card. race: the stored race of the trip (or null). */
export const roadbookOf = (race) => (Array.isArray(race?.pois) ? race.pois.map(fromRoadbook).filter(Boolean) : []);

/** The stored race of a trip out of the settings value `races` (db.settings.get('races')?.value). */
export const raceOf = (value, tripId) => racesOf(value)[tripId] ?? null;

/**
 * The places of the card plus the road book's: new places are added; a road book place next to a place of the same kind (MERGE_KM)
 * adds its opening hours to that place when it has none (`rb: 'hours'`) and is otherwise left out. → by km.
 */
export function withRoadbook(items = [], rb = []) {
  const out = [...(items ?? [])];
  for (const r of rb ?? []) {
    const i = out.findIndex((x) => !isRoadbookPlace(x) && chipOf(x) === chipOf(r) && Math.abs(x.km - r.km) <= MERGE_KM);
    if (i < 0) {
      if (!out.some((x) => x.id === r.id)) out.push(r);
    } else if (!out[i].open && r.open && !out[i].rb) out[i] = { ...out[i], open: r.open, rb: 'hours' };
  }
  return out.sort((a, b) => a.km - b.km || String(a.id).localeCompare(String(b.id)));
}
