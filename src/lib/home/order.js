/**
 * «Heute frei anordnen» (Noah 14.12.2026 «1-5a», `docs/decisions/heute-anordnen.md`): ONE order for everything that stands on
 * Heute under the greeting, the blocks of the code (`heute/bausteine/*`) and the tiles of the wall (`tiles.js`) together.
 * One settings row «homeOrder» = { v: 1, order: [ids], hidden: [ids] } (in every backup and in the sync like «homeWall»).
 * Without it Heute looks and orders exactly as before (the areas, «Mehr», the order of the code); with it Heute shows the parts in this one list.
 *
 * Ids: `b:<Name of the block file>` for a block, `t:<tile id>` for a tile of the wall. The tiles «Heute abhaken» (haken) and
 * «Favoriten» (pins) are shown by their blocks, but they stay tiles of the wall: their id is `t:haken` and `t:pins`.
 * Pure functions, tested in tests/home-order.test.js.
 */

export const ORDER_KEY = 'homeOrder';

/** Blocks that are no parts of the list: warnings and questions of the app itself stay where they are, and the km line belongs to the trip card. */
export const FIXED_BLOCKS = ['RundenZeile', 'AppWartet', 'StravaFragen', 'WarnZeile', 'KmZeile', 'SkiTourtag', 'BeispieleBand', 'ErsteKarte']; // SkiTourtag: the ski tour on its day stays on top (Noah 19.12.2026 «1-5a»); BeispieleBand: the band «These are examples» (Noah «5a» 01.01.2027); ErsteKarte: the calm card of the first days (Noah «1-5a» 01.01.2027, 4a)

/** The tiles of the wall that a block draws (the block stands at the place of the tile). */
export const TILE_BLOCK = { haken: 'AbhakenOben', pins: 'FavoritenOben' };
export const BLOCK_TILE = Object.fromEntries(Object.entries(TILE_BLOCK).map(([tile, block]) => [block, tile]));

export const blockId = (name) => `b:${name}`;
export const tileId = (id) => `t:${id}`;
export const isBlockId = (id) => typeof id === 'string' && id.startsWith('b:');
export const isTileId = (id) => typeof id === 'string' && id.startsWith('t:');
/** The block file name of a part id (`b:Satz` → `Satz`) or the tile id (`t:fn:km` → `fn:km`). */
export const nameOf = (id) => String(id).slice(2);

const valid = (x) => typeof x === 'string' && /^[bt]:.+$/.test(x);
const uniq = (list) => list.filter((x, i) => list.indexOf(x) === i);

/** A stored value made safe: only ids, no doubles. → { order, hidden } */
export function normOrder(v) {
  const order = Array.isArray(v?.order) ? uniq(v.order.filter(valid)) : [];
  const hidden = Array.isArray(v?.hidden) ? uniq(v.hidden.filter(valid)) : [];
  return { order, hidden };
}

/** Is there an own order? (A stored row with at least one part.) */
export const isCustom = (v) => !!v && Array.isArray(v.order) && v.order.length > 0;

/** The record that is stored. */
export const orderRecord = (cfg) => ({ v: 1, ...normOrder(cfg) });

/**
 * The parts in the person's order. `defaults` is the list of all parts that exist now, in the app's own order.
 * A stored id that no part has any more is dropped; a part the order does not know (a new one) stands right after
 * its predecessor in `defaults`, so a new part of a later release never lands at a strange place.
 * → { all: every part in order (hidden ones where they stand), shown: [ids], hidden: [ids] }
 */
export function arrange(defaults = [], cfg = null) {
  const known = new Set(defaults);
  const c = normOrder(cfg);
  const all = c.order.filter((id) => known.has(id));
  const have = new Set(all);
  defaults.forEach((id, i) => {
    if (have.has(id)) return;
    let at = 0;
    for (let j = i - 1; j >= 0; j--) {
      const p = all.indexOf(defaults[j]);
      if (p >= 0) {
        at = p + 1;
        break;
      }
    }
    all.splice(at, 0, id);
    have.add(id);
  });
  const hide = new Set(c.hidden.filter((id) => known.has(id)));
  return { all, shown: all.filter((id) => !hide.has(id)), hidden: all.filter((id) => hide.has(id)) };
}

const rec = (all, hidden) => ({ order: all, hidden });

/** A new order from the app's own: everything in its place, `hidden` away (the tiles that stood under «Mehr»). */
export const startOrder = (defaults = [], hidden = []) => rec([...defaults], hidden.filter((id) => defaults.includes(id)));

/** One place up (dir −1) or down (+1) among the parts that show; hidden parts stay where they are. */
export function moveStep(defaults, cfg, id, dir) {
  const a = arrange(defaults, cfg);
  const i = a.shown.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= a.shown.length) return rec(a.all, a.hidden);
  const all = [...a.all];
  const p = all.indexOf(id);
  const q = all.indexOf(a.shown[j]);
  all[p] = a.shown[j];
  all[q] = id;
  return rec(all, a.hidden);
}

/** To the very top or the very bottom of the page. */
export function moveEdge(defaults, cfg, id, edge) {
  const a = arrange(defaults, cfg);
  if (!a.all.includes(id)) return rec(a.all, a.hidden);
  const all = a.all.filter((x) => x !== id);
  if (edge === 'top') all.unshift(id);
  else all.push(id);
  return rec(all, a.hidden);
}

/** Takes a part off the page (it stays in the list under «Hidden» and comes back at its place). */
export function hidePart(defaults, cfg, id) {
  const a = arrange(defaults, cfg);
  if (!a.all.includes(id)) return rec(a.all, a.hidden);
  return rec(a.all, uniq([...a.hidden, id]));
}

/** Shows a hidden part again, where it stands in the order. */
export function showPart(defaults, cfg, id) {
  const a = arrange(defaults, cfg);
  return rec(a.all, a.hidden.filter((x) => x !== id));
}
