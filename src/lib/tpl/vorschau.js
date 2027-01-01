/**
 * «Vorschau statt Editor» und «Zwei Vorlagen vergleichen» (Noah «alles verbessern» 01.01.2027, Impeccable Vorlagen): what a template
 * holds right now, as pure functions for the window tpl/Vorschau.svelte. Nothing is stored; the rules of what is in a template stay in templates.js.
 */
import { templateItems, templateWeight } from '../templates.js';
import { itemWeight } from '../gear.js';
import { nameOf } from '../i18n.svelte.js';
import { blockRows, blockName } from './view.js';

/** How many of the heaviest items the preview names. */
export const SHOW_HEAVY = 5;

const alive = (tpl, items, setsValue) => {
  const byId = new Map(items.map((i) => [i.id, i]));
  return templateItems(tpl, items, setsValue)
    .filter((e) => byId.has(e.itemId) && byId.get(e.itemId).ownership !== 'gone')
    .map((e) => ({ ...e, item: byId.get(e.itemId) }));
};

/** → { n, g, missing, blocks: [{ key, name, n, g, missing, without }], single, heavy: [{ id, name, qty, g }] } */
export function previewOf(tpl, items, setsValue = []) {
  const list = alive(tpl, items, setsValue);
  const w = templateWeight(tpl, items, setsValue);
  const blocks = blockRows(tpl, items, setsValue)
    .filter((b) => b.n > 0)
    .map(({ key, name, n, g, missing, without }) => ({ key, name, n, g, missing, without }));
  const heavy = list
    .map((e) => {
      const one = itemWeight(e.item);
      return { id: e.itemId, name: nameOf(e.item), qty: e.qty, g: one == null ? null : one * e.qty };
    })
    .filter((x) => x.g != null && x.g > 0)
    .sort((a, b) => b.g - a.g || a.name.localeCompare(b.name))
    .slice(0, SHOW_HEAVY);
  return { ...w, blocks, single: list.filter((e) => e.block === null).length, heavy };
}

/**
 * What differs between two templates: the items and the blocks only one of them has, and how many they share.
 * → { both, onlyA: [name], onlyB: [name], blocksA: [name], blocksB: [name], gA, gB, exact } (gA, gB: known weight; exact: the same items and blocks)
 */
export function compareOf(a, b, items, setsValue = []) {
  const la = alive(a, items, setsValue);
  const lb = alive(b, items, setsValue);
  const idsA = new Set(la.map((e) => e.itemId));
  const idsB = new Set(lb.map((e) => e.itemId));
  const names = (list, other) => list.filter((e) => !other.has(e.itemId)).map((e) => nameOf(e.item)).sort((x, y) => x.localeCompare(y));
  const onlyA = names(la, idsB);
  const onlyB = names(lb, idsA);
  const ka = new Set(a.blocks ?? []);
  const kb = new Set(b.blocks ?? []);
  const blocksA = [...ka].filter((k) => !kb.has(k)).map((k) => blockName(k, setsValue));
  const blocksB = [...kb].filter((k) => !ka.has(k)).map((k) => blockName(k, setsValue));
  const wa = templateWeight(a, items, setsValue);
  const wb = templateWeight(b, items, setsValue);
  return { both: la.length - onlyA.length, onlyA, onlyB, blocksA, blocksB, gA: wa.g, gB: wb.g, exact: !onlyA.length && !onlyB.length && !blocksA.length && !blocksB.length };
}
