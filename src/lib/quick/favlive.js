/**
 * «Favoriten mit Leben» (Noah 27.11.2026 «1, 2, 3, 4», point 1, step 3): the quiet second line of a favourite card says how things stand,
 * e.g. «12 von 20 gepackt» on the packing page or «Kette in 80 km» on a bike's care page. Pure (tests/favlive.test.js); the tile hands in what Heute knows.
 * Only a favourite that is a view (a page with its filter, the star at the page title) gets a line; your own note always wins (favcards.js).
 * ctx: { packed: { packed, of } | null (of the next trip), bikes: [], visits: [], today }.
 */
import { quickHints } from '../quickcare.js';

const PACK = /^#\/pack(\?day)?$/;
const BIKE = /^#\/bikes\?(?:[^#]*&)?bike=([^&#]+)/;

/** The live line of a pin: a text, or '' when there is nothing to say. tr(key, vars) is the app's t(). */
export function liveLine(p, ctx, tr = (s) => s, fmt = (n) => String(n)) {
  if (!ctx || !p || p.feature || typeof p.href !== 'string') return '';
  if (PACK.test(p.href)) {
    const k = ctx.packed;
    return k?.of ? tr('{p} of {n} packed', { p: k.packed, n: k.of }) : '';
  }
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
