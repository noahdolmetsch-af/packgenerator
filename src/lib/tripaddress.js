/**
 * «Jede Tour, eine eigene Adresse» (Noah 27.12.2026, Tour-Pfad La Gloria öffnete «Anreise und Unterkunft» einer anderen Tour):
 * the pages Plan/Pack (#/pack), On the way (#/ride) and the departure page (#/abfahrt) show the tour that was last opened on
 * this device (`pack.currentTrip`). A link that belongs to ONE tour therefore carries it: #/pack?trip=<id>,
 * #/pack?day&trip=<id>. The App takes the id from the address before the page is built (App.svelte `follow`), makes that tour
 * the open one and leaves the clean address (#/pack, #/pack?day). Pure functions, tested in tests/tripaddress.test.js.
 */

/** The pages that show «the open tour». */
const TRIP_PAGES = /^#\/(?:pack(?!\/(?:templates|past)(?:\/|$))|ride|abfahrt)(?:\/[^?]*)?$/;

/** href of a page of the open tour → the same page for this tour (id empty or another page: unchanged). */
export function withTrip(href, id) {
  if (!id || !href) return href;
  const [h, query = ''] = href.split('?');
  if (!TRIP_PAGES.test(h)) return href;
  const rest = query.split('&').filter((p) => p && !p.startsWith('trip='));
  return `${h}?${[...rest, `trip=${encodeURIComponent(id)}`].join('&')}`;
}

/** An address with `trip=<id>` on one of those pages → { id, hash } (hash without the trip part), else null. */
export function tripParam(hash = '') {
  const [h, query = ''] = (hash || '').split('?');
  if (!TRIP_PAGES.test(h) || !query) return null;
  const parts = query.split('&');
  const own = parts.find((p) => p.startsWith('trip='));
  if (!own) return null;
  let id = '';
  try {
    id = decodeURIComponent(own.slice(5));
  } catch {
    return null;
  }
  if (!id) return null;
  const rest = parts.filter((p) => p && p !== own);
  return { id, hash: rest.length ? `${h}?${rest.join('&')}` : h };
}
