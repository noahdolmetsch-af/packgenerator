/**
 * «Heute frei anordnen» (Noah 14.12.2026 «1-5a»): what the list «Heute anpassen» and the page need to know about the parts of Heute:
 * the name and one line for every block (the tiles bring their own, `tiles.js`), the app's own order of all parts, and which tiles stood
 * under the closed line «Mehr» (they start hidden when the person arranges for the first time, so Heute does not get longer by itself).
 * Pure functions, tested in tests/home-order.test.js. The order itself: order.js.
 */
import { TILE } from './tiles.js';
import { sectionsOf, NONE } from './sections.js';
import { FIXED_BLOCKS, TILE_BLOCK, blockId, tileId } from './order.js';

/** The areas that stand under the closed line «Mehr» on Heute (the same list as in Wall.svelte). */
export const MORE_AREAS = ['body', 'away', 'quick', 'discover'];

/** Name and one line of each block (English keys for t(), German in i18n/de/heute-teile.js). */
export const BLOCK_INFO = {
  AbenteuerZeile: { label: 'A venture a month|teil', pitch: 'One line with the adventure of the month.' },
  AbschnitteZeile: { label: 'Sections line|teil', pitch: 'The calm line that jumps to the parts of this page.' },
  DasBrauchstDu: { label: 'What you need today|teil', pitch: 'Up to three chips for today: rain, a drink, a bike job, a charge.' },
  FrageDesMoments: { label: 'Question of the moment|teil', pitch: 'One question of «Wi gaht\'s?» at a time, right here.' },
  FensterZeile: { label: 'Window of the week|teil', pitch: 'One closed line: the best day of the week for a longer ride, with a tour and a packing list on one tap.' },
  VorschlagDesTages: { label: 'Suggestion of the day|teil', pitch: 'One idea that fits today, by weather, free time and your body, with one button to plan it. Only while no tour is planned.' },
  FuerHeute: { label: 'For today|teil', pitch: 'The one recommendation of the day, with meditation and outdoors.' },
  GemeindenBlock: { label: 'Municipalities|teil', pitch: 'One line: how many municipalities you have ridden.' },
  GesternBlock: { label: 'Yesterday|teil', pitch: 'The review of yesterday: sleep, resting pulse and what you did.' },
  HeuteFaellig: { label: 'Due today|teil', pitch: 'To-dos, birthdays, plants and bike care that are due today.' },
  HoerenBlock: { label: 'Listen today|teil', pitch: 'One episode that fits the day, if you use Listen.' },
  HoerenWeiterBlock: { label: 'Keep listening|teil', pitch: 'The episode or chapter you began, with one tap to go on.' },
  IdeenZeileBlock: { label: 'Never tried|ideas', pitch: 'One function you never opened, with its why.' },
  LetzteAktivitaet: { label: 'Last activity', pitch: 'The newest thing you did, with its numbers.' },
  NeuHeuteZeile: { label: 'New today|teil', pitch: 'One line after a ride: what is new for you.' },
  NeuSeit: { label: 'News since|teil', pitch: 'What the last updates brought, under the content.' },
  Satz: { label: 'Sentence of the day|teil', pitch: 'One personal sentence from your own numbers.' },
  StoppsOben: { label: 'Stops nearby|teil', pitch: 'Shops and stops near you on a ride day.' },
  TascheErinnerung: { label: 'Bag reminder|teil', pitch: 'The evening before a fixed date: pack the bag.' },
  TraumPasstBlock: { label: 'A dream fits|teil', pitch: 'One line when a dream fits today or tomorrow.' },
  Weitermachen: { label: 'Carry on|teil', pitch: 'Things you started and the evening reminders.' },
  WetterOben: { label: 'Weather lines|teil', pitch: 'The calm weather lines of the day.' },
  Wochenrueckblick: { label: 'Week review|teil', pitch: 'Sunday evening to Monday noon: your week in three numbers.' },
  ZieleKarte: { label: 'Goals in view|teil', pitch: 'The entry card to your goals, when a goal has a time frame.' },
};

/** The name and the one line of a part: { label, pitch } as English keys (the caller runs them through t()). */
export function infoOf(id) {
  const tile = id.startsWith('t:') ? TILE[id.slice(2)] : null;
  if (tile) return { label: tile.label, pitch: tile.pitch ?? '' };
  const b = BLOCK_INFO[id.slice(2)];
  return b ?? { label: id.slice(2), pitch: '' };
}

// where each place stands in the app's own order: the places of the blocks, then the wall, then what stands under it
const SLOT_RANK = { gruss: 0, 'unter-gruss': 1, 'vor-abfrage': 2, 'vor-wand': 3, 'nach-wand': 5 };
const WALL_RANK = 4;

/**
 * The app's own order of all parts now: the blocks of the places above the wall by place and order, the tiles of the wall in
 * the order Heute shows them (area by area), then the blocks under the wall. The tiles «Heute abhaken» and «Favoriten» stand where their blocks stand.
 * blocks: [{ name, slot, order }] (every block, also the fixed ones); tiles: the wall [{ id, size }]; areas: the setting «homeAreas».
 * → { ids: [part ids], more: [ids of the tiles that stood under «Mehr»] }
 */
export function defaultParts(blocks = [], tiles = [], areas = null) {
  const onWall = new Set(tiles.map((x) => x.id));
  const ids = [];
  const more = [];
  const rankOf = (b) => SLOT_RANK[b.slot] ?? 0;
  const own = blocks.filter((b) => !FIXED_BLOCKS.includes(b.name)).sort((a, b) => rankOf(a) - rankOf(b) || a.order - b.order);
  const push = (b) => {
    const tile = Object.keys(TILE_BLOCK).find((k) => TILE_BLOCK[k] === b.name);
    if (tile) {
      if (onWall.has(tile)) ids.push(tileId(tile));
      return;
    }
    ids.push(blockId(b.name));
  };
  own.filter((b) => rankOf(b) < WALL_RANK).forEach(push);
  const rest = tiles.filter((x) => !(x.id in TILE_BLOCK));
  for (const g of sectionsOf(rest, areas)) {
    for (const x of g.tiles) {
      ids.push(tileId(x.id));
      if (MORE_AREAS.includes(g.key) && g.key !== NONE) more.push(tileId(x.id));
    }
  }
  own.filter((b) => rankOf(b) > WALL_RANK).forEach(push);
  return { ids, more };
}
