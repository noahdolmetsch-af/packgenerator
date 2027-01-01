/**
 * «Vereinfachen» 5 Stufe 1 (Noah 01.12.2026 «Stufe 1 jetzt»): the page Ich › «Träume, Wunschliste, Ideen» (#/me/ideen).
 * Three words, each with every place it lives in. Nothing moves and nothing is stored here: the page only reads
 *   Träume     – the dreams of Touren › Abenteuer (DREAMS_KEY), the box «Dreams» of Mein Kompass, the thoughts of Freie Zeit › Reisewünsche
 *   Wunschliste – things of Material with ownership «wishlist» or «to-buy»
 *   Ideen      – the box «Ideas» of Mein Kompass and the open points of the list «Meine Ideen» (Merken)
 * Every row says where it comes from and leads there. Pure; tested in tests/ideen-uebersicht.test.js.
 * Labels are English keys for t().
 */
import { storeOf, wordsKey } from '../dreams.js';
import { compassOf, entriesOf } from '../compass.js';
import { IDEAS_ID } from '../ownlists.js';

export const IDEEN_HASH = '#/me/ideen';
/** The three words in the order of the page (Vorschlag 3: also the filter chips «Alle · Träume · Wunschliste · Ideen»). */
export const WORD_KEYS = ['dreams', 'wishes', 'ideas'];
/** The page with one word chosen: #/me/ideen?zeige=wishes. «Träume» is the page of the dream tours under the same row (Noah «1a» 30.12.2026). An unknown word shows all. */
export const DREAMS_HASH = '#/trips/dreams';
export const ideenHref = (word) => (word === 'dreams' ? DREAMS_HASH : WORD_KEYS.includes(word) ? `${IDEEN_HASH}?zeige=${word}` : IDEEN_HASH);
/** The word of an address (?zeige=…), '' for all. */
export const wordOf = (hash = '') => { const w = new URLSearchParams(String(hash).split('?')[1] ?? '').get('zeige') ?? ''; return WORD_KEYS.includes(w) ? w : ''; };
/** How many rows a word shows before «All …» takes over. */
export const SHOWN = 5;

/** A wish opens its own item in Material (the page reads ?item=); an idea of «My ideas» opens that list (Noah «1a» 29.12.2026: a row leads to the thing). */
export const gearHref = (id) => `#/gear?item=${encodeURIComponent(id)}`;
export const IDEAS_LIST_HASH = `#/calendar/list/${IDEAS_ID}`;
/** A word shows where each row comes from only when its rows come from more than one place (Noah «3a» 29.12.2026). */
export const mixedOrigins = (rows = []) => new Set(rows.map((r) => r.from)).size > 1;

const clean = (s, n = 90) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

/** The first words of a thought: its place, else its text. */
const thoughtText = (x) => clean(x?.data?.dest) || clean(x?.text, 90);

/** The same words once (no case, one blank): a dream that sits twice (also in two places) shows as ONE row, the first place wins. Nothing is deleted. */
export function once(rows) {
  const seen = new Set();
  return rows.filter((r) => { const k = wordsKey(r.text); if (seen.has(k)) return false; seen.add(k); return true; });
}

/**
 * input: { dreams (record), compass (record), lists (array of Merken lists), longings (rows of Freie Zeit), items (Material) }
 * → { dreams, wishes, ideas }: each { rows: [{ id, text, from (English key), href }], n, homes: [{ label, href }] }
 */
export function overview({ dreams = null, compass = null, lists = [], longings = [], items = [] } = {}) {
  const d = storeOf(dreams);
  const c = compassOf(compass);
  const ownIdeas = (Array.isArray(lists) ? lists : []).find((l) => l?.id === IDEAS_ID);
  const dreamRows = once([
    ...d.dreams.filter((x) => !x.tripId).map((x) => ({ id: `dr-${x.id}`, kind: 'dream', rid: x.id, text: clean(x.title), from: 'Adventure', href: '#/trips/dreams' })),
    ...entriesOf(c, 'dreams').map((x) => ({ id: `ce-${x.id}`, kind: 'compass', rid: x.id, text: clean(x.text), from: 'My compass', href: '#/me/compass' })),
    ...longings.filter((x) => thoughtText(x)).map((x) => ({ id: `lg-${x.id}`, kind: 'longing', rid: x.id, text: thoughtText(x), from: 'Travel wishes', href: '#/me/frei/reise' })),
  ].filter((r) => r.text));
  const wishRows = items
    .filter((i) => i && (i.ownership === 'wishlist' || i.ownership === 'to-buy'))
    .map((i) => ({ id: `gw-${i.id}`, kind: 'wish', rid: i.id, text: clean(i.name), from: 'Wishlist|put', href: gearHref(i.id) }))
    .filter((r) => r.text);
  const ideaRows = once([
    ...entriesOf(c, 'ideas').map((x) => ({ id: `ci-${x.id}`, kind: 'compass', rid: x.id, text: clean(x.text), from: 'My compass', href: '#/me/compass' })),
    ...((ownIdeas?.items ?? []).filter((x) => !x.done).map((x) => ({ id: `mi-${x.id}`, kind: 'idea', rid: x.id, text: clean(x.text), from: 'My ideas', href: IDEAS_LIST_HASH }))),
  ].filter((r) => r.text));
  return {
    dreams: { rows: dreamRows, n: dreamRows.length, homes: [{ label: 'Adventure', href: '#/trips/dreams' }, { label: 'My compass', href: '#/me/compass' }, { label: 'Travel wishes', href: '#/me/frei/reise' }] },
    wishes: { rows: wishRows, n: wishRows.length, homes: [{ label: 'Wishlist|put', href: '#/gear?tab=wishlist' }] },
    ideas: { rows: ideaRows, n: ideaRows.length, homes: [{ label: 'My compass', href: '#/me/compass' }, { label: 'My ideas', href: IDEAS_LIST_HASH }, { label: 'Impulses', href: '#/flow/impulse' }] },
  };
}
