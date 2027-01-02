/**
 * «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027, Frage 2a, `docs/decisions/vorschlaege-ein-dach.md`): the tour suggestions that lived in
 * several places (Als Nächstes, Mountainbike, Ski, Runde für mich, Neue Gemeinden) are ONE area with one row of switches on top.
 * Pure: the list of the five switches, which one an address lights, and the address a switch goes to. Every old address stays valid.
 */
export const SPORT_KEY = 'vorschlaege.sport';

/** The five switches, in this order. `href` is where a switch goes; `window` is a switch that opens a window instead of a page. */
export const BEREICH = [
  { key: 'heute', name: 'For today|vs', href: '#/trips/abenteuer/naechstes' },
  { key: 'mtb', name: 'Mountain bike|vs', href: '#/trips/vorschlaege' },
  { key: 'ski', name: 'Ski tours|vs', href: '#/trips/vorschlaege/ski' },
  { key: 'runde', name: 'Round|vs', href: null, window: true },
  { key: 'neu', name: 'Something new|vs', href: '#/trips/gemeinden' },
];

export const BEREICH_KEYS = BEREICH.map((b) => b.key);

/** The addresses that belong to the area: «Für heute» and «Neues» keep their old addresses, the bike and the ski side are the suggestions page. */
const HEUTE = /^#\/trips\/abenteuer\/naechstes(?:[/?]|$)/;
const NEU = /^#\/trips\/gemeinden(?:[/?]|$)/;
const VORSCHLAEGE = /^#\/trips\/vorschlaege(?:[/?]|$)/;
const SKI = /^#\/trips\/vorschlaege\/(?:ski(?:[/?]|$)|sk-)/;

/** Is this address a page of the area «Vorschläge»? */
export const inBereich = (hash = '') => HEUTE.test(hash) || NEU.test(hash) || VORSCHLAEGE.test(hash);

/** Which switch an address lights: 'heute' | 'mtb' | 'ski' | 'neu', or null outside the area. The window «Runde» never stays lit. */
export function bereichOf(hash = '') {
  if (HEUTE.test(hash)) return 'heute';
  if (NEU.test(hash)) return 'neu';
  if (SKI.test(hash)) return 'ski';
  if (VORSCHLAEGE.test(hash)) return 'mtb';
  return null;
}

/** The address of a switch (null for the window). */
export const hrefOf = (key) => BEREICH.find((b) => b.key === key)?.href ?? null;
