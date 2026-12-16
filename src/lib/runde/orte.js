/**
 * «Runde für mich»: the places along a round (Einkehr and fountains) and the GPX for the Edge. The places come from the one place that
 * knows them, `vorschlaege/einkehr.js` (OpenStreetMap through the free Overpass servers, kept on this device); the builder only
 * picks a few to name on the card and hands the rest to the GPX as waypoints. Opening hours are what OpenStreetMap says, never a promise.
 * Tested in tests/runde.test.js.
 */
import { BITE, GAP_NOTE_KM, gapsOf, loadFood } from '../vorschlaege/einkehr.js';
import { lineHash } from '../route/pois.js';

export const RECENT_KEY = 'runde.recent';
export const KEEP = 9;
/** The id under which the places of a round are kept (loadFood adds its own prefix). */
export const idOf = (round) => `runde-${lineHash(round.line, round.km)}`;

/**
 * The few places to name on a card: up to `max`, around 30, 55 and 80 % of the way, each the nearest place for a bite within 10 km of
 * that mark and at most 300 m off the way. → [{ name, km, kind, open }] by km.
 */
export function picksOf(items = [], km = 0, max = 3) {
  const bites = items.filter((s) => BITE.includes(s.kind) && s.off <= 300).sort((a, b) => a.km - b.km);
  const marks = [0.3, 0.55, 0.8].slice(0, max).map((x) => x * km);
  const out = [];
  for (const m of marks) {
    const near = bites.filter((s) => !out.includes(s)).map((s) => [s, Math.abs(s.km - m)]).filter(([, d]) => d <= 10).sort((a, b) => a[1] - b[1])[0];
    if (near) out.push(near[0]);
  }
  return out.sort((a, b) => a.km - b.km).map((s) => ({ name: s.name, km: Math.round(s.km), kind: s.kind, open: s.open || '' }));
}

/** The summary of the places of a round: { bites, fountains, gapKm (the longest stretch without a place for a bite, or 0), picks }. */
export function placesOf(items = [], km = 0) {
  const bites = items.filter((s) => BITE.includes(s.kind) && s.off <= 300);
  const gap = gapsOf(bites, km, 1)[0];
  return { bites: bites.length, fountains: items.filter((s) => s.kind === 'fountain').length, gapKm: gap ? Math.round(gap.km) : 0, longGap: !!gap && gap.km >= GAP_NOTE_KM, picks: picksOf(items, km) };
}

/** The places for the GPX as waypoints: the places for a bite and the fountains within 150 m of the way, at most `max` (the Edge slows down with many). */
export function stopsOf(items = [], max = 60) {
  const as = { restaurant: 'food', cafe: 'food', hut: 'food', shop: 'shop', fountain: 'water' };
  return items
    .filter((s) => as[s.kind] && s.off <= (s.kind === 'fountain' ? 150 : 300))
    .sort((a, b) => (a.kind === 'fountain') - (b.kind === 'fountain') || a.km - b.km)
    .slice(0, max)
    .map((s) => ({ lat: s.lat, lon: s.lon, name: s.name, kind: as[s.kind], note: s.open || '' }));
}

/** The places of a round, from the device or from the free servers. → { items, error? } (items null when nothing is known). */
export async function loadPlaces(db, round, { fetcher } = {}) {
  const res = await loadFood(db, { id: idOf(round), line: round.line, km: round.km }, { ...(fetcher ? { fetcher } : {}) });
  return res;
}

/**
 * Keeps only the places of the last KEEP rounds on this device (meta `runde.recent`): older answers (the places and the forest number)
 * are removed, so a few searches do not fill the browser. → the ids that were removed.
 */
export async function remember(db, round, { waldKey = null } = {}) {
  const id = idOf(round);
  const list = ((await db.meta.get(RECENT_KEY))?.value ?? []).filter((x) => x.id !== id);
  list.unshift({ id, waldKey });
  const gone = list.splice(KEEP);
  for (const g of gone) {
    await db.meta.delete(`einkehr.${g.id}`);
    if (g.waldKey) await db.meta.delete(g.waldKey);
  }
  await db.meta.put({ key: RECENT_KEY, value: list });
  return gone.map((g) => g.id);
}
