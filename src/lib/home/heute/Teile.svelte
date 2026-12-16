<script>
  // «Heute frei anordnen» (Noah 14.12.2026 «1-5a», docs/decisions/heute-anordnen.md): with an own order (setting homeOrder) Heute draws everything under the
  // greeting in ONE list: the blocks of the code (bausteine/) and the tiles of the wall together, in the order of the person, without areas and without
  // the closed line «Mehr». A run of tiles between two blocks is one wall (Wall.svelte, no areas); a block is drawn when its own rule says so (`show`).
  // The roots of the blocks and the walls are children of Heute itself (the gaps are Heute's), as the blocks of the places are.
  import Wall from '../Wall.svelte';
  import { blockByName } from './Bausteine.svelte';
  import { TILE_BLOCK, isBlockId, nameOf, tileId } from '../order.js';
  import { heute } from './kontext.js';
  import { longPress } from '../../ui/longpress.js';

  // ids: the parts that show, in order; tiles: the tiles of the wall that can show now (quiet ones are left out); body: the tile snippet;
  // onmenu(id): a long press or a right click on a part opens its short menu (TeilMenu.svelte), id is «b:Name» or «t:id»
  let { ids = [], tiles = [], body, onmenu } = $props();
  const h = heute();

  /** The list as items: a block (or a tile that a block draws) or a run of tiles. */
  const items = $derived.by(() => {
    const byId = new Map(tiles.map((x) => [x.id, x]));
    const out = [];
    for (const id of ids) {
      const name = nameOf(id);
      if (isBlockId(id) || name in TILE_BLOCK) {
        const block = blockByName(isBlockId(id) ? name : TILE_BLOCK[name]);
        if (isBlockId(id) || byId.has(name)) out.push({ key: id, block });
        continue;
      }
      const x = byId.get(name);
      if (!x) continue;
      const last = out.at(-1);
      if (last?.run) last.run.push(x);
      else out.push({ key: id, run: [x] });
    }
    return out;
  });
</script>

{#each items as it (it.key)}
  {#if it.run}
    <Wall tiles={it.run} {body} sections={false} noAdd run menu onedit={(id) => onmenu?.(tileId(id))} />
  {:else if it.block && (!it.block.show || it.block.show(h))}
    <div class="pm" use:longPress={() => onmenu?.(it.key)}><it.block.Comp /></div>
  {/if}
{/each}

<style>
  /* the wrapper only carries the long press and the right click; it adds no box (the gaps stay Heute's) */
  .pm {
    display: contents;
  }
</style>
