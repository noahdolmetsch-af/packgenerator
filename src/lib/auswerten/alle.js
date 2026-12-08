/**
 * «Alle Auswertungen» (Noah «a» 01.12.2026, Vereinfachungen: «Auswerten wird der eine Einstieg, aber nichts wird umgezogen»): the five
 * areas of everything the app evaluates, each with 2 to 4 ways in. A way in is a function of the catalogue (`f: 'f.id'`, its name and its
 * address) or a page of Auswerten itself (`nav`). Nothing is moved: every evaluation stays where you need it (the pulse course at the
 * session, the wear at the bike); this list only says where they all are. Pure; AlleBereiche.svelte shows it, MehrInAuswerten.svelte
 * uses `MEHR` for the line at the end of an evaluation outside Auswerten, tests/alle-bereiche.test.js guards both.
 */
import { FEATURE } from '../features.js';

/** A page of Auswerten itself: the English key of its tab (nav.js), its address. */
const NAV = {
  today: { title: 'Status|tab', href: '#/auswerten' },
  week: { title: 'Week|tab', href: '#/auswerten/woche' },
  course: { title: 'Course|tab', href: '#/auswerten/verlauf' },
  reached: { title: 'Reached|tab', href: '#/flow/milestones' },
  lookback: { title: 'Look back|page', href: '#/debrief' },
  bodytoday: { title: 'Body today', href: '#/auswerten' },
};

export const AREAS = [
  { key: 'training', title: 'Training and week', items: [{ f: 'f.training' }, { f: 'f.analyses' }, { f: 'f.form' }, { f: 'f.weekreview' }] },
  { key: 'body', title: 'Body and feeling', items: [{ f: 'f.abfragen' }, { f: 'f.insights' }, { f: 'f.weight' }, { f: 'f.ownbody' }] },
  { key: 'trips', title: 'Trips and packing', items: [{ nav: 'lookback' }, { f: 'f.gelernt' }, { f: 'f.race' }, { f: 'f.jahr' }] },
  { key: 'bikes', title: 'Bikes|place', items: [{ f: 'f.partwear' }, { f: 'f.bikeyear' }, { f: 'f.workshop' }, { f: 'f.wearcosts' }] },
  { key: 'today', title: 'Today and everyday', items: [{ nav: 'bodytoday' }, { f: 'f.medlog' }, { f: 'f.tennistop' }] },
];

/** The way in as a link: { id, title (English key for t), href } or null where the catalogue has no such function. */
export function wayOf(item) {
  if (item.nav) return { id: `nav:${item.nav}`, ...NAV[item.nav] };
  const f = FEATURE[item.f];
  return f?.href ? { id: f.id, title: f.title, href: f.href } : null;
}

/** The areas with their ways in, ready for the screen. */
export const areas = () => AREAS.map((a) => ({ ...a, ways: a.items.map(wayOf).filter(Boolean) })).filter((a) => a.ways.length);

/**
 * «Mehr in Auswerten» (Noah «a» 01.12.2026): the evaluations that stand outside Auswerten get a quiet line at their end that leads in.
 * address pattern → the page of Auswerten that fits best (a key of NAV or an address). Pages that already stand in Auswerten
 * (nav.js placeOf) are never in this list.
 */
export const MEHR = [
  { match: /^#\/flow\/training(\/|\?|$)/, to: 'week' },
  { match: /^#\/flow\/act\/[^/?]+\/log(\/|\?|$)/, to: 'week' },
  { match: /^#\/flow\/sport\/act%3Atennis(\/|\?|$)/, to: 'week' },
  { match: /^#\/bikes\?(?:[^#]*&)?tab=care(?:&|$)/, to: 'course' },
  { match: /^#\/(debrief|pack\/past)(\/|\?|$)/, to: 'reached' },
];

/** The line for an address: { href, title } or null. */
export function mehrOf(hash = '') {
  const h = String(hash);
  const m = MEHR.find((x) => x.match.test(h));
  return m ? { href: NAV[m.to].href, title: NAV[m.to].title } : null;
}
