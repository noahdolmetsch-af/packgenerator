/**
 * «Wege» (thread «Navigation ohne Sackgassen», Noah 23.11.2026 «ja»): the beginning of the path above a page comes
 * from the one map of the app, src/lib/nav.js (pageOf → placeOf → tabOf, the same that lights the sidebar), and no
 * longer from a name every page wrote by hand («Aktiv › …» when the place had become «Woche»).
 *   trailOf(hash)           the canonical start: the place and, when the page is under a tab, the tab.
 *   keepSteps(hash, passed) the steps a page passes itself (its crumbs) that still make sense after that start:
 *                           only steps inside the same place, and none that is a place or a tab (the start says that).
 * Pure (no screen, no translation): the labels stay English keys; the components translate them (wege.svelte.js).
 * Tested in tests/wege.test.js; the browser check of every address is tests/e2e/wege-waechter.spec.js.
 */
import { pageOf, placeOf, tabOf, subOf, PLACE_TABS, ALL_PLACES } from '../nav.js';

/** «Ich» is no place of the sidebar (a card under it), but it is the start of the path of its pages. */
export const ME = { key: 'me', href: '#/me', label: 'Me|place' };

const entryOf = (key) => (key === 'me' ? ME : ALL_PLACES.find((p) => p.key === key) ?? null);

/** The place an address belongs to (the one the sidebar lights), or null for a page of a guest. «Quick Links» stands under Heute. */
export function placeKeyOf(hash = '') {
  const key = placeOf(pageOf(hash, false), hash);
  return key === 'quick' ? 'today' : key;
}

/** The addresses that are a place or a tab: «#/bikes» (without a query), «#/bikes?tab=care» (exactly). */
function roots() {
  const out = new Set(['#/', ...ALL_PLACES.map((p) => p.href), ME.href]);
  out.add('#/trips/abenteuer/naechstes'); // «Für heute» (the old chip «Als Nächstes»): a switch of the area «Vorschläge» since 02.01.2027 (Noah «1-5a», Frage 2a), still no path above its title
  out.add('#/flow/training?view=ana'); // the tab «Analysen» of Training › Woche: a view of the same page, no path above its title (Impeccable Training 01.01.2027 N7)
  for (const tabs of Object.values(PLACE_TABS)) for (const t of tabs) for (const x of [t, ...(t.subs ?? [])]) if (x.href) out.add(x.href);
  return out;
}
const ROOTS = roots();

/** A place or a tab (of any place): a step like this is what the canonical start says already. */
export const isRoot = (href = '') => ROOTS.has(href) || (!String(href).includes('?') && ROOTS.has(String(href)));

/**
 * The canonical start of the path: [{ kind: 'place', place, entry, href }, { kind: 'tab', place, entry, href }?, { kind: 'tab' (the chip under the tab) }?].
 * null when the address belongs to no place (a page for someone without the app).
 */
export function trailOf(hash = '') {
  const place = placeKeyOf(hash);
  const p = place ? entryOf(place) : null;
  if (!p) return null;
  const out = [{ kind: 'place', place, entry: p, href: p.href }];
  const tab = (PLACE_TABS[place] ?? []).find((x) => x.key === tabOf(place, hash));
  if (tab) out.push({ kind: 'tab', place, entry: tab, href: tab.href });
  // a chip under the tab («Training › Erholung»): the page is named after the chip it lives under, not only the tab
  const sub = tab ? subOf(place, hash) : null;
  if (sub && sub.href && sub.href !== tab.href) out.push({ kind: 'tab', place, entry: sub, href: sub.href });
  return out;
}

/** The steps a page passes that stay: inside the same place, and no place or tab. [{ href, label }] */
export function keepSteps(hash = '', passed = []) {
  const place = placeKeyOf(hash);
  return (passed ?? []).filter((s) => s?.href && !isRoot(s.href) && placeKeyOf(s.href) === place);
}

/**
 * The path ends before the page itself: when its last step carries the name of the page («Auswerten › Verlauf › Wi gaht's?» above
 * the page «Wi gaht's?»), that step goes, so the page is named once (impeccable F-10, Noah 27.11.2026 «gerne normal einreihen»).
 * steps: [{ href, label }] (labels already translated), page: the name the head shows for the page.
 */
export function withoutPage(steps = [], page = '') {
  const name = String(page ?? '').trim();
  if (!name || !steps.length) return steps;
  return String(steps[steps.length - 1]?.label ?? '').trim() === name ? steps.slice(0, -1) : steps;
}

/**
 * «Pfad-Baustein» (Noah «1-5a» 01.12.2026, Test «App aus einem Guss», F1): ONE rule for the path above every page.
 *   1. At most three steps with the page itself: the place, one step in between, the page. A longer path keeps its first step (the place)
 *      and the step just above the page.
 *   2. No word twice: a step with the name of an earlier step or of the page itself goes («Velos › Pflege › Velo › Pflege › Verschleiss»).
 * steps: [{ href, label }] (labels translated), page: the name the head shows for the page. Pure.
 */
export const PFAD_STUFEN = 3;
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
export function pfadRegel(steps = [], page = '') {
  const seen = new Set();
  const own = norm(page);
  const out = [];
  for (const s of steps ?? []) {
    const k = norm(s?.label);
    if (!k || seen.has(k)) continue;
    if (k === own && out.length) continue; // the page itself is named once; the first step (the place) always stays
    seen.add(k);
    out.push(s);
  }
  const room = PFAD_STUFEN - 1; // the page itself is the last step
  return out.length > room ? [out[0], ...out.slice(out.length - (room - 1))] : out;
}

/** A page that is a place, a tab or a chip itself (the bars on top say where you are): it has no path (F3). «#/bikes?tab=care&bike=7» counts as «#/bikes?tab=care». */
export function isRootPage(hash = '') {
  const h = String(hash ?? '').replace(/\/+$/, '');
  if (!h || h === '#' || h === '#/') return true;
  if (ROOTS.has(h)) return true;
  const [path, query = ''] = h.split('?');
  const q = new URLSearchParams(query);
  const keep = ['tab', 'view'].filter((k) => q.has(k)).map((k) => `${k}=${q.get(k)}`);
  const base = keep.length ? `${path}?${keep.join('&')}` : path;
  return ROOTS.has(base);
}
