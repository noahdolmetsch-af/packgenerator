/**
 * «Bestes Material»: one card per best piece, in the area it belongs to. Stored in the setting `bestesMaterial` (every backup
 * carries it, no new table). A card is only a note with a link; «Hab ich» and «Will ich» make a piece in Material (owned or on the
 * wishlist, with weight, price and the link in its note) and remember its id on the card. The state of a card is always read from
 * Material, so a piece you delete or change there shows right here.
 *
 *   card: { id, area, name, url, g, priceChf, note, itemId, addedAt }
 *
 * Pure apart from the small db helpers at the end. Tested in tests/bestes-material.test.js.
 */
import { newItem } from '../gearimport.js';
import { fold } from '../gearimport.js';
import { isInventory, isWish } from '../gear.js';
import { fullUrl, domainOf } from '../rig.js';
import { BEREICHE, isBereich, categoryOfBereich } from './bereiche.js';

export const BESTES_KEY = 'bestesMaterial';
/** The example card stays away once it was put away (setting, so it does not come back). */
export const BEISPIEL_KEY = 'bestesBeispiel';
/** At most this many cards (a guard against a runaway list; the page is for the best, not for everything). */
export const MAX_CARDS = 200;

const numOrNull = (v) => {
  const n = Number(`${v ?? ''}`.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** A new card from the fields of the window. The address is completed to https; the name falls back to the site. */
export function newCard({ area, name, url = '', g = null, priceChf = null, note = '' }, { id, now = new Date().toISOString() }) {
  const href = fullUrl(url);
  const title = `${name ?? ''}`.trim() || domainOf(href);
  return {
    id,
    area: isBereich(area) ? area : BEREICHE[0].key,
    name: title.length > 80 ? `${title.slice(0, 79)}…` : title,
    url: href,
    g: numOrNull(g) ? Math.round(numOrNull(g)) : null,
    priceChf: numOrNull(priceChf) ? Math.round(numOrNull(priceChf) * 100) / 100 : null,
    note: `${note ?? ''}`.trim().slice(0, 300),
    itemId: null,
    addedAt: now,
  };
}

/** The cards of a list, cleaned (a setting from an old backup or by hand may hold anything). */
export const cardsOf = (value) => (Array.isArray(value) ? value.filter((c) => c && typeof c === 'object' && c.id && isBereich(c.area) && c.name) : []);
export const inArea = (cards, area) => cardsOf(cards).filter((c) => c.area === area).sort((a, b) => (a.addedAt ?? '').localeCompare(b.addedAt ?? ''));
export const upsertCard = (cards, card) => {
  const list = cardsOf(cards);
  return list.some((c) => c.id === card.id) ? list.map((c) => (c.id === card.id ? { ...c, ...card } : c)) : [...list, card].slice(-MAX_CARDS);
};
export const dropCard = (cards, id) => cardsOf(cards).filter((c) => c.id !== id);
/** Card that moves to another area (the Move verb). */
export const moveCard = (cards, id, area) => (isBereich(area) ? cardsOf(cards).map((c) => (c.id === id ? { ...c, area } : c)) : cardsOf(cards));
export const copyCard = (cards, id, { newId, now = new Date().toISOString() }) => {
  const from = cardsOf(cards).find((c) => c.id === id);
  return from ? [...cardsOf(cards), { ...from, id: newId, name: `${from.name} 2`, itemId: null, addedAt: now }] : cardsOf(cards);
};

/**
 * Where a card stands in Material: 'owned' (you have it), 'wish' (on the wishlist) or null. First the piece the card made itself
 * (itemId); when that is gone or there is none, a piece with the same name counts (you may have had it before the card).
 */
export function stateOf(card, items) {
  const list = items ?? [];
  const mine = card.itemId ? list.find((i) => i.id === card.itemId) : null;
  const same = mine ?? list.find((i) => fold(i.name) === fold(card.name) && (isInventory(i) || isWish(i)));
  if (!same) return { state: null, item: null };
  return { state: isInventory(same) ? 'owned' : isWish(same) ? 'wish' : null, item: same };
}

/** The piece for Material made from a card ('owned' or 'wish'); the link, the price and the note are in its note. */
export function itemFromCard(card, own, items, now = new Date().toISOString()) {
  const base = newItem({ name: card.name, owned: own, weightG: card.g }, items, now, { category: categoryOfBereich(card.area) });
  const price = card.priceChf ? `CHF ${card.priceChf}` : '';
  const note = [card.note, price, card.url].filter(Boolean).join(' · ');
  return { ...base, ...(card.priceChf ? { priceChf: card.priceChf } : {}), note: [base.note, note].filter(Boolean).join(' · ') };
}

/** «Hab ich» / «Will ich» for an existing piece: the ownership changes, nothing else. */
export const withOwnership = (item, own, now = new Date().toISOString()) => ({ ...item, ownership: own ? 'owned' : 'wishlist', updatedAt: now });

/**
 * «Was kostet mir das Fehlende?» (Noah «4a» 01.01.2027, Paket 2): the sum of the pieces on the wishlist (state 'wish'), by area and in all.
 * The price is the one of the card, else the one of the piece in Material. A piece without a price is counted in `open`, not guessed.
 * → { areas: [{ area, n, chf, open }], n, chf, open }
 */
export function wunschSumme(cards, items) {
  const areas = BEREICHE.map((b) => ({ area: b.key, n: 0, chf: 0, open: 0 }));
  for (const c of cardsOf(cards)) {
    const { state, item } = stateOf(c, items);
    if (state !== 'wish') continue;
    const row = areas.find((a) => a.area === c.area);
    const price = Number(c.priceChf ?? item?.priceChf) || 0;
    row.n += 1;
    if (price > 0) row.chf += price;
    else row.open += 1;
  }
  const shown = areas.filter((a) => a.n).map((a) => ({ ...a, chf: Math.round(a.chf * 100) / 100 }));
  return { areas: shown, n: shown.reduce((s, a) => s + a.n, 0), chf: Math.round(shown.reduce((s, a) => s + a.chf, 0) * 100) / 100, open: shown.reduce((s, a) => s + a.open, 0) };
}

/** A made-up card for the empty page (never stored; «Example» says so). */
export const exampleCard = () => ({
  id: 'beispiel', area: 'sleep', name: 'Example: light tent for two nights', url: '', g: 850, priceChf: null, note: 'A made-up card. Yours look the same, with the link to the shop.', itemId: null, addedAt: '',
});
