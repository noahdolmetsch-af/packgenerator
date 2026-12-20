/**
 * «Quelle und Link» of an imported route (Noah 17.12.2026, Baustein E «Quellen»; «ja» to the link import 17.12.2026 22:37): a route that comes
 * from a Ride with GPS link keeps where it came from, so the page of the route can say «Ride with GPS» and link back (own routes like a suggestion).
 *
 *   trip.route.origin = { name: 'Ride with GPS', url: 'https://ridewithgps.com/routes/12345' }
 *
 * `origin` is a new, optional field (`route.source` is taken: a route made from a suggestion keeps the word «schweizmobil» there) of the route (a route without it is the same as before; no schema change). Only https links on the
 * source's own host are kept. A komoot route keeps its older field `route.komoot` (komoot.js), read here too.
 * Pure, tested in tests/route-quelle.test.js.
 */
import { komootLink } from '../komoot.js';

const RWGPS_HOST = /^(?:[\w-]+\.)*ridewithgps\.com$/i;
const KINDS = { route: 'routes', trip: 'trips' };

/** The source of a route read from a Ride with GPS link ref ({ kind, id, privacy }), or null. */
export function rwgpsSource(ref) {
  const seg = KINDS[ref?.kind];
  if (!seg || !/^\d{1,12}$/.test(String(ref?.id ?? ''))) return null;
  const code = typeof ref.privacy === 'string' && /^[\w-]{1,64}$/.test(ref.privacy) ? `?privacy_code=${ref.privacy}` : '';
  return { name: 'Ride with GPS', url: `https://ridewithgps.com/${seg}/${ref.id}${code}` };
}

/** A stored source as it may be shown: { name, url } with an https link on a known host, or null. */
export function cleanSource(s) {
  if (!s || typeof s.url !== 'string') return null;
  let u;
  try {
    u = new URL(s.url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  if (RWGPS_HOST.test(u.hostname)) return { name: 'Ride with GPS', url: u.href };
  return null;
}

/** Where a route came from: { name, url } or null (nothing known). */
export function sourceOfRoute(route) {
  const own = cleanSource(route?.origin);
  if (own) return own;
  const k = komootLink(route?.komoot);
  return k ? { name: 'komoot', url: k } : null;
}
