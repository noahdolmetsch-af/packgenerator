/**
 * «Runde für mich», last reserve: when neither the bike router nor the reserve router answers, the app offers rounds you rode
 * yourself that start at home (your own trips with a route), the ones nearest to the wished length. Nothing is asked from anywhere.
 * Pure; tested in tests/runde.test.js.
 */
import { distKm } from '../route.js';
import { winterMinutes } from './bewerten.js';

const fin = (v) => Number.isFinite(Number(v));
const pt = (p) => (Array.isArray(p) ? { lat: Number(p[0]), lon: Number(p[1]) } : { lat: Number(p?.lat), lon: Number(p?.lon) });

/**
 * Rounds from the trips: the route starts within `nearKm` of `home`, ends within `nearKm` of its start (a loop) and is between
 * 60 % and 150 % of the wished `km` long. → at most `n` rounds like the router's ({ line, km, gainM, min, maxEle: null, surface: null,
 * stock: true, name }), nearest to `km` first, each different from the others.
 */
export function stockRounds(trips = [], home, km, { n = 3, nearKm = 3 } = {}) {
  const H = pt(home);
  if (!fin(H.lat) || !fin(H.lon)) return [];
  const seen = new Set();
  return trips
    .map((t) => ({ trip: t, r: t?.route }))
    .filter(({ r }) => Array.isArray(r?.line) && r.line.length > 1 && fin(r.km) && r.km >= km * 0.6 && r.km <= km * 1.5)
    .filter(({ r }) => distKm(H, pt(r.line[0])) <= nearKm && distKm(pt(r.line[0]), pt(r.line.at(-1))) <= nearKm)
    .sort((a, b) => Math.abs(a.r.km - km) - Math.abs(b.r.km - km))
    .filter(({ r }) => {
      const k = `${Math.round(r.km)}:${Math.round(r.gainM ?? 0)}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, n)
    .map(({ trip, r }) => ({
      line: r.line,
      km: r.km,
      gainM: fin(r.gainM) ? Number(r.gainM) : null,
      min: winterMinutes(r.km, r.gainM),
      maxEle: null,
      surface: null,
      stock: true,
      name: trip.title || r.name || '',
    }));
}
