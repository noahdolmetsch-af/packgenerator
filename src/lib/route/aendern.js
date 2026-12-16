/**
 * «Route ändern» (Noah «1 2 4 5» 16.12.2026, Idee 2): the route of a trip can be changed without a route planner. You tap a place on
 * the map where the route should pass; the bike router (reroute.js askRouter) plans the way from a point a little before the nearest
 * place of the route, over your place, to a point a little after it; the rest of the route stays as it is. The new route has its
 * kilometres, climb and profile counted again. Pure; the router is asked by the window (route/RouteAendern.svelte). Tested in tests/route-aendern.test.js.
 */
import { distKm, routeStats } from '../route.js';
import { fineFromSeries } from '../map/fineprofile.js';

/** The stretch of the route that the new way replaces, on each side of the nearest place (km). */
export const WINDOW_KM = 2;
/** A place closer than this to the route (m) changes nothing: the route already passes it. */
export const NEAR_M = 80;
/** A place farther than this from the route (km) is not offered: it is not a detour any more. */
export const FAR_KM = 15;

const fin = (v) => Number.isFinite(Number(v));
const pt = (p) => (Array.isArray(p) ? { lat: Number(p[0]), lon: Number(p[1]) } : { lat: Number(p?.lat), lon: Number(p?.lon) });

/** The km of every point of a line [[lat, lon], …] from its start. */
export function kmsOf(line = []) {
  const out = [0];
  for (let i = 1; i < line.length; i++) out.push(out[i - 1] + distKm(pt(line[i - 1]), pt(line[i])));
  return out;
}

/** The place of the line nearest to p ([lat, lon] or { lat, lon }): { i, km, offM } or null. */
export function nearestOnLine(line = [], p, kms = kmsOf(line)) {
  const q = pt(p);
  if (line.length < 2 || !fin(q.lat) || !fin(q.lon)) return null;
  let best = null;
  for (let i = 0; i < line.length; i++) {
    const d = distKm(q, pt(line[i])) * 1000;
    if (!best || d < best.offM) best = { i, km: kms[i], offM: Math.round(d) };
  }
  return best;
}

/**
 * The part of the route that is replaced when the way goes over `via`: the points a and b (indexes of the line) about `w` km before and after the
 * nearest place; near the start or the end the stretch is shorter. null for a place on the route (NEAR_M) or too far away (FAR_KM).
 */
export function windowOf(line = [], via, w = WINDOW_KM) {
  const kms = kmsOf(line);
  const near = nearestOnLine(line, via, kms);
  if (!near || near.offM <= NEAR_M || near.offM > FAR_KM * 1000) return null;
  let a = near.i;
  while (a > 0 && near.km - kms[a] < w) a--;
  let b = near.i;
  while (b < line.length - 1 && kms[b] - near.km < w) b++;
  if (a === b) return null;
  return { a, b, kmA: kms[a], kmB: kms[b], near };
}

/** The height at km of a stored profile [[km, m], …] (straight between two points), or null without a usable profile. */
export function eleAt(profile = [], km = 0) {
  const p = (Array.isArray(profile) ? profile : []).filter((x) => Array.isArray(x) && fin(x[0]) && fin(x[1]));
  if (p.length < 2) return null;
  if (km <= p[0][0]) return p[0][1];
  if (km >= p.at(-1)[0]) return p.at(-1)[1];
  let j = 0;
  while (j < p.length - 2 && p[j + 1][0] < km) j++;
  const [k0, e0] = p[j];
  const [k1, e1] = p[j + 1];
  return k1 > k0 ? e0 + ((e1 - e0) * (km - k0)) / (k1 - k0) : e0;
}

/** The points of a trip route with their heights: [{ lat, lon, ele }] (ele null without a profile). The profile runs over the length of the route. */
export function pointsOf(route) {
  const line = route?.line ?? [];
  const kms = kmsOf(line);
  const total = kms.at(-1) || 0;
  const prof = route?.profile ?? [];
  const last = prof.length ? prof.at(-1)[0] : 0;
  const scale = total > 0 && last > 0 ? last / total : 1; // the stored profile is counted along the track, the line is thinned: both end at the same place
  return line.map((p, i) => {
    const e = eleAt(prof, kms[i] * scale);
    return { ...pt(p), ele: e == null ? null : Math.round(e) };
  });
}

/**
 * The route with the stretch a..b replaced by the way of the router.
 * routed: { line: [[lat, lon, ele?], …] } of askRouter. → the new route (the same shape as a stored route: km, gainM, lossM, line, profile, …).
 */
export function spliceRoute(route, win, routed) {
  const old = pointsOf(route);
  const mid = (routed?.line ?? []).map((p) => ({ lat: Number(p[0]), lon: Number(p[1]), ele: fin(p[2]) ? Math.round(Number(p[2])) : null }));
  const points = [...old.slice(0, win.a), ...mid, ...old.slice(win.b + 1)];
  const hasEle = points.every((p) => p.ele != null);
  const base = { ...route };
  if (hasEle) {
    // the stored line is thinned and the stored numbers come from the raw track: the change is counted on the thinned points of both (before and after)
    // and added to the stored numbers, so a detour of 3 km adds about 3 km and the length does not jump by the thinning
    const sNew = routeStats({ name: route.name, points }, route.file ?? '');
    const sOld = routeStats({ name: route.name, points: old }, route.file ?? '');
    const km = Math.round((Number(route.km) + (sNew.km - sOld.km)) * 10) / 10;
    const f = sNew.km > 0 ? km / sNew.km : 1;
    const ks = [];
    let acc = 0;
    points.forEach((p, i) => {
      if (i) acc += distKm(points[i - 1], p);
      ks.push(acc * f);
    });
    return {
      ...base,
      ...sNew,
      name: route.name,
      file: route.file ?? sNew.file,
      km,
      gainM: Math.max(0, Math.round((Number(route.gainM) || 0) + (sNew.gainM - sOld.gainM))),
      lossM: Math.max(0, Math.round((Number(route.lossM) || 0) + (sNew.lossM - sOld.lossM))),
      profile: sNew.profile.map(([k, e]) => [Math.round(k * f * 100) / 100, e]),
      profileFine: fineFromSeries(ks, points.map((p) => p.ele), km),
    };
  }
  // without heights along the whole route only the length is counted again; the climb grows by the climb of the new stretch
  let km = 0;
  for (let i = 1; i < points.length; i++) km += distKm(points[i - 1], points[i]);
  let kmOld = 0;
  for (let i = 1; i < old.length; i++) kmOld += distKm(old[i - 1], old[i]);
  km = Number(route.km) + (km - kmOld);
  const line = points.map((p) => [Math.round(p.lat * 1e5) / 1e5, Math.round(p.lon * 1e5) / 1e5]);
  return { ...base, km: Math.round(km * 10) / 10, line, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, profile: [], profileFine: undefined };
}

/** What the change does: { km, gainM } as differences (rounded; km to 0.1). */
export const deltaOf = (before, after) => ({
  km: Math.round((Number(after?.km) - Number(before?.km)) * 10) / 10,
  gainM: fin(after?.gainM) && fin(before?.gainM) ? Math.round(Number(after.gainM) - Number(before.gainM)) : null,
});

/** The three points the router is asked about: the point before, the place, the point after. */
export const wayOf = (line, win, via) => [pt(line[win.a]), pt(via), pt(line[win.b])];
