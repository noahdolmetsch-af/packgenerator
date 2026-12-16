/**
 * «Die Live-Karte liest den Stern» (Noah «1a 2a 3a 4b 5a» 13.12.2026, `docs/decisions/live-sterne.md`): the stars a person set on a place
 * (orte/sterne.js, kept once) show on the live map and in the lists of stops; «Rast suchen» puts them first. The live map keeps NOTHING of its own:
 * it reads the stars and decorates the places it already has with `star` = 'must' | 'tired' | 'maybe'. No voice and no line on the quiet screen (4b).
 * Pure (tests/sterne-live.test.js).
 */
import { starOf, TIERS } from '../orte/sterne.js';

/** The rank of a kind of star: must first, then «when I am too tired», then maybe; no star last. */
export const starRank = (tier) => (TIERS.includes(tier) ? TIERS.indexOf(tier) : TIERS.length);

/** The places with `star` set where the person starred them (a place without a star stays as it is). */
export function withStars(places = [], value = null) {
  if (!value) return places;
  return places.map((p) => {
    const s = starOf(value, p);
    return s ? { ...p, star: s.tier } : p;
  });
}

/** The kind of a point on the map: a starred place is drawn as a star of its kind, the others as before. */
export const mapKind = (p) => (p?.star ? `star-${p.star}` : p?.kind);

/** The place as the star button wants it (the star keeps a copy of these facts). */
export const placeOf = (p) => ({ id: String(p.id), name: p.name ?? '', kind: p.kind ?? '', sub: p.sub ?? '', lat: Number(p.lat), lon: Number(p.lon), phone: p.phone ?? '' });
