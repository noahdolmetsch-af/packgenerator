/**
 * «Rennsetups» (Noah «1a 2a 3a 4a 5a» 01.01.2027, `docs/decisions/rennsetups-bestes-material.md`): a setup you saw in a video or an article
 * is a «Vorbild» of «Mein Setup» (the rig links, setting `rigLinks`, `src/lib/rig.js`); it now also holds its parts, bag by bag.
 * The link stays where it was, so nothing is kept twice: what you add in Mein Setup shows here and the other way round.
 *
 *   link.teile: [{ id, name, bag, area, g, note }]   bag: free text («Lenkertasche»), '' = no bag; area: one of the eight of «Bestes Material» or ''
 *
 * «Als Vorlage übernehmen» makes a template from the parts you already have in Material (same name); the others are listed as «fehlt dir noch»
 * and can go to the wishlist. Pure. Tested in tests/rennsetup.test.js.
 */
import { fold } from '../gearimport.js';
import { isInventory, isWish } from '../gear.js';
import { isBereich, BEREICHE } from '../bestes/bereiche.js';
import { blankTemplate, linkEntries, freeName } from '../templates.js';

export const MAX_TEILE = 120;

const gOrNull = (v) => {
  const n = Number(`${v ?? ''}`.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};

export const newTeil = ({ name, bag = '', area = '', g = null, note = '' }, { id }) => ({
  id,
  name: `${name ?? ''}`.trim().slice(0, 80),
  bag: `${bag ?? ''}`.trim().slice(0, 40),
  area: isBereich(area) ? area : '',
  g: gOrNull(g),
  note: `${note ?? ''}`.trim().slice(0, 200),
});

export const teileOf = (link) => (Array.isArray(link?.teile) ? link.teile.filter((x) => x && x.id && x.name) : []);
export const withTeil = (link, teil) => {
  const list = teileOf(link);
  return { ...link, teile: list.some((x) => x.id === teil.id) ? list.map((x) => (x.id === teil.id ? { ...x, ...teil } : x)) : [...list, teil].slice(0, MAX_TEILE) };
};
export const withoutTeil = (link, id) => ({ ...link, teile: teileOf(link).filter((x) => x.id !== id) });
export const moveTeil = (link, id, bag) => ({ ...link, teile: teileOf(link).map((x) => (x.id === id ? { ...x, bag: `${bag ?? ''}`.trim().slice(0, 40) } : x)) });
export const copyTeil = (link, id, { newId }) => {
  const from = teileOf(link).find((x) => x.id === id);
  return from ? { ...link, teile: [...teileOf(link), { ...from, id: newId, name: `${from.name} 2` }] } : link;
};

/** The grams of the parts that have a weight, and how many have none. */
export const gramsOf = (teile) => ({ g: teile.reduce((s, x) => s + (x.g ?? 0), 0), missing: teile.filter((x) => x.g == null).length });

/** By bag: [{ bag, teile, g }] in the order the bags first appear; the parts without a bag last (bag ''). */
export function byBag(teile) {
  const order = [];
  for (const x of teile) if (x.bag && !order.includes(x.bag)) order.push(x.bag);
  const groups = order.map((bag) => ({ bag, teile: teile.filter((x) => x.bag === bag) }));
  const loose = teile.filter((x) => !x.bag);
  return [...groups, ...(loose.length ? [{ bag: '', teile: loose }] : [])].map((g) => ({ ...g, ...gramsOf(g.teile) }));
}

/** By area of «Bestes Material»: [{ area, teile, g }] in the order of the eight; parts without an area last (area ''). */
export function byArea(teile) {
  const groups = BEREICHE.map((b) => ({ area: b.key, teile: teile.filter((x) => x.area === b.key) })).filter((g) => g.teile.length);
  const loose = teile.filter((x) => !isBereich(x.area));
  return [...groups, ...(loose.length ? [{ area: '', teile: loose }] : [])].map((g) => ({ ...g, ...gramsOf(g.teile) }));
}

/** The bags used in this setup (for the list of the field «Bag»). */
export const bagsOf = (teile) => [...new Set(teile.map((x) => x.bag).filter(Boolean))];

/**
 * Which parts you have in Material (an owned or unclear piece with the same name), which are on the wishlist and which are missing.
 * → { have: [{ teil, item }], wish: [{ teil, item }], missing: [teil] }
 */
export function matchGear(teile, items) {
  const have = [];
  const wish = [];
  const missing = [];
  for (const teil of teile) {
    const same = (items ?? []).filter((i) => fold(i.name) === fold(teil.name));
    const own = same.find(isInventory);
    const wanted = same.find(isWish);
    if (own) have.push({ teil, item: own });
    else if (wanted) wish.push({ teil, item: wanted });
    else missing.push(teil);
  }
  return { have, wish, missing };
}

/**
 * A template from a setup: only the parts you have in Material (no block, no Standard), named after the setup. The bag a part sat in
 * in the video is not taken along (the template brings the bags of the bike you choose there). fromSetup: the id of the link.
 */
export function templateFromSetup(link, items, existing, { id, now = new Date().toISOString(), setsValue = [] }) {
  const { have } = matchGear(teileOf(link), items);
  const tpl = { ...blankTemplate({ id, name: freeName(link.title || 'Race setup', existing), now }), blocks: [], fromSetup: link.id };
  const ids = [...new Set(have.map((x) => x.item.id))];
  return { tpl: linkEntries(tpl, ids.map((itemId) => ({ itemId, qty: 1 })), items, setsValue), n: ids.length };
}

/** A made-up setup for the empty page (never stored; the card says «Example»). */
export const exampleSetup = () => ({
  id: 'beispiel',
  kind: 'rig',
  title: 'Example: a 1000 km race, two nights',
  url: '',
  year: null,
  notes: [],
  packKg: null,
  star: false,
  teile: [
    { id: 'b1', name: 'Sleeping bag 600 g', bag: 'Saddle bag', area: 'sleep', g: 600, note: '' },
    { id: 'b2', name: 'Bivy bag', bag: 'Saddle bag', area: 'sleep', g: 380, note: '' },
    { id: 'b3', name: 'Rain jacket', bag: 'Saddle bag', area: 'clothes', g: 290, note: '' },
    { id: 'b4', name: 'Tool and spare tube', bag: 'Frame bag', area: 'repair', g: 420, note: '' },
    { id: 'b5', name: 'Power bank 10000 mAh', bag: 'Handlebar bag', area: 'elec', g: 240, note: '' },
    { id: 'b6', name: 'Toothbrush and sun cream', bag: 'Handlebar bag', area: 'hyg', g: 90, note: '' },
  ],
});
