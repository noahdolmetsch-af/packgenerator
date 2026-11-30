/**
 * «Favoriten mit Leben» (Noah 27.11.2026 «1, 2, 3, 4», point 1, step 3): the quiet second line of a favourite card says how things stand,
 * e.g. «12 von 20 gepackt» on the packing page or «Kette in 80 km» on a bike's care page. Pure (tests/favlive.test.js); the tile hands in what Heute knows.
 * Only a favourite that is a view (a page with its filter, the star at the page title) gets a line; your own note always wins (favcards.js).
 * ctx: { packed: { packed, of } | null (of the next trip), packedId: id of that trip, trips: [{ id, startDate, days }], bikes: [], visits: [], today }.
 * «Stern an Packseite und Tour» (Noah 29.11.2026 «b»): a favourite tour says when it is («In 5 days», «Tomorrow», «Day 2 of 3») and, for the next one, how much is packed.
 */
import { quickHints } from '../quickcare.js';
import { daysBetween } from './usage.js';

const PACK = /^#\/pack(\?day)?$/;
const TOUR = /^#\/tour\/(t%3A[^/?#]+)/;
const BIKE = /^#\/bikes\?(?:[^#]*&)?bike=([^&#]+)/;

/** The live line of a pin: a text, or '' when there is nothing to say. tr(key, vars) is the app's t(). */
export function liveLine(p, ctx, tr = (s) => s, fmt = (n) => String(n)) {
  if (!ctx || !p || p.feature || typeof p.href !== 'string') return '';
  if (PACK.test(p.href)) {
    const k = ctx.packed;
    return k?.of ? tr('{p} of {n} packed', { p: k.packed, n: k.of }) : '';
  }
  const tour = TOUR.exec(p.href);
  if (tour) return tourLine(tour[1], ctx, tr);
  const m = BIKE.exec(p.href);
  if (m) {
    let id = m[1];
    try {
      id = decodeURIComponent(id);
    } catch {
      /* a broken address: use it as it is */
    }
    const bike = (ctx.bikes ?? []).find((b) => b.id === id);
    const chain = bike ? quickHints(bike, { visits: ctx.visits ?? [], today: ctx.today }).chain : null;
    if (!chain) return '';
    const km = Math.round(chain.left);
    return km < 0 ? tr('Chain: {km} km overdue', { km: fmt(-km) }) : tr('Chain in {km} km', { km: fmt(km) });
  }
  return '';
}

/** The line of a favourite tour: when it is, and how much is packed while it is still to come ('' when it is over or unknown). */
function tourLine(enc, ctx, tr) {
  let id = enc;
  try {
    id = decodeURIComponent(enc).replace(/^t:/, '');
  } catch {
    id = enc.replace(/^t%3A/, '');
  }
  const trip = (ctx.trips ?? []).find((x) => x.id === id);
  if (!trip?.startDate || !ctx.today) return '';
  const away = daysBetween(ctx.today, trip.startDate);
  const length = Math.max(1, Number(trip.days) || 1);
  let when = '';
  if (away > 1) when = tr('In {n} days|fav', { n: away });
  else if (away === 1) when = tr('Tomorrow|fav');
  else if (away === 0) when = length > 1 ? tr('Day {d} of {n}|fav', { d: 1, n: length }) : tr('Today|countdown');
  else if (-away < length) when = tr('Day {d} of {n}|fav', { d: -away + 1, n: length });
  if (!when) return '';
  const k = ctx.packedId === id ? ctx.packed : null;
  return k?.of && away >= 0 ? `${when} · ${tr('{p} of {n} packed', { p: k.packed, n: k.of })}` : when;
}
