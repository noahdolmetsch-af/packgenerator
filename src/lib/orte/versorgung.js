/**
 * «Versorgung an der Strecke» in Stücken (Noah 29.12.2026 «3a», Thread «Verpflegung entlang der Rennstrecke zeigen»): the places along a
 * route (shops, petrol stations, restaurants, water, beds, trains …) asked from OpenStreetMap piece by piece, one piece of SECTION_KM
 * after the other, and kept in the shared place of the route (`orte/strecke.js`, `race-poi:<route id>`).
 *
 * Before, the race page asked the whole route with ONE question (up to 120 points, 1500 m wide). On a long race (La Gloria, 291 km) that ran
 * out of time, and the page said «Load the places first» for good. Now each piece is kept as soon as it is there, a piece that gets no answer
 * is written down as a hole (km from, km to, in the record `race-poi-stand:<route id>`), and the next opening asks only the holes again.
 * The servers, their pauses and the Swiss server first are those of `route/pois.js` (`fetchOverpass`).
 *
 * Pure parts (tested in tests/versorgung.test.js): the pieces, the holes, the text of how many km are missing.
 */
import { poiQuery, poisFrom } from '../race/outside.js';
import { fetchOverpass, overpassUrls, SECTION_KM } from '../route/pois.js';
import { stretches } from '../live/stops.js';
import { cacheGet, cacheSet } from '../race/store.js';
import { mergePlaces, readRoute, keyOf } from './strecke.js';

export const PIECE_KM = SECTION_KM;
/** The time one piece may take at one server (ms); the question itself says 60 s. */
export const PIECE_MS = 45_000;
/** Two pieces in a row where every server was busy: the rest is not asked now (asking on gets the address blocked for hours). */
export const BUSY_STOP = 2;
/** A list with holes asks them again when the page is opened, not more often than this (ms). */
export const REASK_MS = 10 * 60 * 1000;

export const standKey = (routeId) => `race-poi-stand:${routeId}`;

/** The stand of the last search of a route: { v, fetchedAt, askedAt, pieces, holes: [[kmFrom, kmTo], …] } or null. */
export async function readStand(routeId) {
  const rec = await cacheGet(standKey(routeId));
  const d = rec?.data;
  return d && typeof d === 'object' && Array.isArray(d.holes) ? d : null;
}

/** The pieces of a route [{ a, b, part }]: km from, km to, the points of the piece. `pts` are [{ lat, lon, km }]. */
export function piecesOfRoute(pts = [], len = PIECE_KM) {
  const good = (pts ?? []).filter((p) => p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isFinite(p.km));
  if (good.length < 2) return [];
  return stretches(good, 0, Infinity, len).map((part) => ({ a: part[0].km, b: part.at(-1).km, part }));
}

// two neighbouring pieces lie over each other by the distance of one point; a piece «touches» a hole when they share more than that seam
// (2 km, or half of the shorter one when that is less)
const touches = (piece, [a, b]) => Math.min(piece.b, b) - Math.max(piece.a, a) > Math.min(2, 0.5 * Math.min(piece.b - piece.a, b - a));

/** Which pieces to ask: all of them, or (onlyHoles) the ones that touch a hole of the last search. */
export function piecesToAsk(pieces = [], holes = [], onlyHoles = false) {
  if (!onlyHoles) return pieces;
  return pieces.filter((p) => holes.some((h) => touches(p, h)));
}

/** The holes of a search that asked `asked` pieces: the failed ones, plus the old holes that were not asked this time. */
export function holesAfter(oldHoles = [], asked = [], failed = []) {
  const kept = oldHoles.filter((h) => !asked.some((p) => touches(p, h)));
  const out = [...kept, ...failed.map((p) => [p.a, p.b])];
  return out.sort((x, y) => x[0] - y[0]);
}

/** The km of the route without an answer (holes may touch at the seams: the pieces lie over each other by a few hundred metres). */
export function missingKm(stand, totalKm = 0) {
  const sum = (stand?.holes ?? []).reduce((s, [a, b]) => s + Math.max(0, b - a), 0);
  const cap = totalKm > 0 ? totalKm : Infinity;
  return sum > 0 ? Math.min(cap, Math.max(1, Math.round(sum))) : 0;
}

/** Is it time to ask the holes again by itself (a list with holes, the last question older than REASK_MS)? */
export function reaskDue(stand, now = Date.now()) {
  if (!stand?.holes?.length) return false;
  const at = Date.parse(stand.askedAt ?? stand.fetchedAt ?? '');
  return !Number.isFinite(at) || now - at > REASK_MS;
}

/**
 * Ask the places of a route piece by piece and keep them. `pts` = [{ lat, lon, km }] (lineKm of the route).
 * → { list (the kept places by km), stand, asked (pieces asked now), ok (pieces that answered), failed (pieces without an answer),
 *     why ('busy' | 'net' | 'failed' | null, of the last failure), until (ms, when every server asked to wait, or null) }
 * Nothing is thrown: a search where some pieces fail is a search with holes. Without any answer the old list stays.
 */
export async function loadAlongPieces(routeId, pts, { fetcher, urls, wait, onprogress = null, onlyHoles = false, now = Date.now() } = {}) {
  const pieces = piecesOfRoute(pts);
  const old = await readStand(routeId);
  const todo = piecesToAsk(pieces, old?.holes ?? [], onlyHoles && !!old);
  let list = await readRoute(routeId);
  const failedPieces = [];
  let ok = 0;
  let why = null;
  let until = null;
  let busyRow = 0;
  for (const [i, piece] of todo.entries()) {
    if (busyRow >= BUSY_STOP) {
      failedPieces.push(piece);
      continue;
    }
    if (todo.length > 1) onprogress?.(i + 1, todo.length);
    try {
      const json = await fetchOverpass(poiQuery(piece.part), { ...(fetcher ? { fetcher } : {}), ...(wait ? { wait } : {}), timeout: PIECE_MS, urls: urls ?? overpassUrls(piece.part) });
      // the places are placed on the whole route (km along it), then a new answer for the piece replaces the old one; a place the person planned stays
      list = mergePlaces(list, poisFrom(json, pts), { replaceKm: [piece.a, piece.b] });
      await cacheSet(keyOf(routeId), list);
      ok++;
      busyRow = 0;
    } catch (err) {
      failedPieces.push(piece);
      why = err?.why ?? 'failed';
      until = err?.paused && err.until ? err.until : until;
      busyRow = why === 'busy' ? busyRow + 1 : 0;
    }
  }
  const stand = {
    v: 1,
    fetchedAt: ok ? new Date(now).toISOString() : (old?.fetchedAt ?? null),
    askedAt: new Date(now).toISOString(),
    pieces: pieces.length,
    holes: holesAfter(old?.holes ?? [], todo, failedPieces),
  };
  if (todo.length) await cacheSet(standKey(routeId), stand);
  return { list, stand, asked: todo.length, ok, failed: failedPieces.length, why: failedPieces.length ? why : null, until };
}
