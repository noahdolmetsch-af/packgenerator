# Heute in Bausteine

Since 29.11.2026 (Noah «a», thread «Heute in Bausteine aufteilen») Today (`src/pages/Home.svelte`) is a thin frame. What you see on it is
made of blocks, each in a file of its own, so that several pull requests can change Heute at the same time without touching the same file.

## The frame and its shared state

`Home.svelte` keeps the data (Dexie queries, the wall, the trip it leads with, the rows of «Up now») and hands what the blocks need to them with
`setHeute(heuteState)`, an object of getters (`kontext.js`). A block reads it with `const h = heute()` (getters: always current, read-only; to change
something call one of its functions, for example `h.startQuick()`). A block may also read Dexie, the stores and `src/lib/*` itself, as every
other component does: it needs `heute()` only for what Home owns. A new thing Home alone knows goes into that one object.

## Docking a block

A file in `bausteine/` docks itself, nothing in `Home.svelte` changes. Its module script says where and in which order:

```svelte
<script module>
  export const slot = 'gruss'; // the place (below)
  export const order = 25; // smaller comes first; two blocks with the same order stand in the order of their file names
  export const show = (h) => h.ready && !h.editing; // optional: when it shows (nothing is drawn, no empty wrapper)
  export const orderOf = (h) => (h.night ? 3 : 25); // optional: its place for the state right now (`order` is the usual place), e.g. «Frage des Moments» on a phone in the evening
</script>

<script>
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<p>…</p>
```

A block draws no wrapper element for the place: its root is what you see (the places are grids and columns whose gaps are made for that).
CSS of a block lives in the block's own `<style>`.

| Place (`slot`) | Where on Heute |
|---|---|
| `gruss` | in the greeting band, under the chips: the line «Abschnitte» (0, Noah «d» 08.12.2026), the ski tour on its day (`SkiTourtag`, 3, stands at 0.5 through `orderOf`, fixed; Noah «1-5a» 19.12.2026), «Weiterhören» (`HoerenWeiterBlock`, stands at 1.5 through `orderOf`, one line only when an episode or chapter is begun; Noah «a» 31.12.2026), Heute abhaken (4, since 05.12.2026 before «Für heute»), «Für heute» (5), Favoriten (20), «Was ist neu» banner (30), the sentence (40), the day's sentence (50), the idea (60) |
| `unter-gruss` | rows under the greeting, before «Starte hier»: Weitermachen (20), due today (30), bag (40), «Gestern» (45), week review (50), new today (60), Gemeinden (70), adventure (80), «your dream fits» (85) |
| `vor-abfrage` | above the round window: Strava questions (10) |
| `vor-wand` | between the windows and the wall: warning line (10), weather (20), stops nearby (30) |
| `nach-wand` | under the wall: weekly km check (10), «N Neuheiten seit …» (20) |

A new row of «Up now»: `jetzt/<name>.js` with `export const rows = (h) => [{ key, tone, text, act }]` (the row shape of `allImportant` in `Home.svelte`;
`dockedRows` in `jetzt.js` adds them before the rows are sorted, hidden and put off like all others; the `key` must be unique).

A new tile of the wall: `kacheln/<Name>.svelte` with `export const id = 'name'` in its module script (the id of its row in `lib/home/tiles.js`);
`Kacheln.svelte` draws it when no tile of its own list knows the id. It gets the tile as `{x}` (id, size).

## The other files

| File | What it is |
|---|---|
| `Gruss.svelte` | the greeting band: greeting, date and weather, «What do I wear?», the chips, the home place form; then the place `gruss` |
| `TourKarte.svelte` | the trip card (countdown, boxes, packed bar, steps, the main button) |
| `JetztKarte.svelte` | «Up now» with «Good to know», «Choose rows» (the rows themselves are made in `Home.svelte`, `allImportant`) |
| `Kacheln.svelte` | what each tile of the wall shows |
| `Ende.svelte` | the end of Heute (stops, all areas, «Arrange Today», online line); the old customise mode with its bar is gone, its parts live in the window `../HeuteListe.svelte` |
| `Bausteine.svelte` | draws the blocks of one place; `tests/heute-bausteine.test.js` guards the form |

Rule: no visible change by moving. Before and after a split, the same states of Heute (morning, noon, evening, night, English, no trip, trip
under way, trip ended, customising, windows, empty device) must have the same elements, styles and positions.
| `Teile.svelte` | with an own order (setting `homeOrder`, `src/lib/home/order.js`) it draws all blocks and tiles under the greeting in ONE list (Noah «1-5a» 14.12.2026); the places then keep only the fixed blocks (`FIXED_BLOCKS`: warnings and questions of the app, the km line) |

## Own order of Heute («Heute anpassen»)

`HeuteListe.svelte` (link at the end of Heute) changes the order: every block and every tile of the wall is one part (`b:<file name>` / `t:<tile id>`); ▲ ▼, hide, «Order as at the start».
A **new block** needs a row in `BLOCK_INFO` (`src/lib/home/teile.js`: name and one line, German in `i18n/de`) unless it is fixed (`FIXED_BLOCKS` in `order.js`) or draws a tile (`TILE_BLOCK`); `tests/home-order.test.js` fails otherwise.


### Short menu of a part (`TeilMenu.svelte`)
With an own order a right click or a long press on a part (a block through the wrapper `.pm` in `Teile.svelte`, a tile through `Wall` with `menu`) sets `menuId` in `Home.svelte`; `TeilMenu` opens the one menu of the app (`ui/itemverbs.js`: up, down, top, hide, move) as a sheet (`MoreActions` prop `sheet`) and calls the same `ordMove`/`ordEdge`/`ordHide` as the window. Without an own order a long press on a tile still opens the window.
