<script module>
  // Heute in Bausteine (Noah 29.11.2026 «a»): every file in ./bausteine/ is a block of Heute and docks itself into a place
  // («slot») with an order; nothing in Home.svelte has to change when a block is added. See README.md in this folder.
  const found = import.meta.glob('./bausteine/*.svelte', { eager: true });
  const ALL = Object.entries(found).map(([path, m]) => ({ path, name: path.split('/').pop().replace('.svelte', ''), Comp: m.default, slot: m.slot, order: m.order ?? 100, orderOf: m.orderOf ?? null, show: m.show ?? null }));
  /** Every block with its file name, place and usual order (the list «Heute anpassen» and Teile.svelte read it). */
  export const BLOCK_LIST = ALL.map(({ name, slot, order }) => ({ name, slot, order }));
  /** One block by its file name ({ Comp, show, … }) or null. */
  export const blockByName = (name) => ALL.find((b) => b.name === name) ?? null;
  /** The place of a block in the order right now: a block may export `orderOf(h)` (the evening question stands under «Heute abhaken» on a phone); `order` is its usual place. */
  export const orderNow = (b, h = null) => (h && b.orderOf ? b.orderOf(h) : b.order);
  /** The blocks of one place, in their order. */
  export const blocksOf = (slot, h = null) => ALL.filter((b) => b.slot === slot).sort((a, b) => orderNow(a, h) - orderNow(b, h) || a.path.localeCompare(b.path));
</script>

<script>
  import { heute } from './kontext.js';
  import { FIXED_BLOCKS } from '../order.js';
  // `mark` (optional): a snippet drawn right after the last block whose order is `markAfter` or smaller («Starte hier» under «Letzte Aktivität»,
  // Noah «1a» 07.12.2026: someone who has done something sees that first; a new person sees «Starte hier» right under the chips)
  // `h.custom` (Noah 14.12.2026 «1-5a»): with an own order of Heute (setting homeOrder) the blocks stand in the list Teile.svelte draws; this place then keeps only the fixed ones (warnings and questions of the app)
  let { slot, mark = null, markAfter = 0 } = $props();
  const h = heute();
  const list = $derived(blocksOf(slot, h).filter((b) => !h.custom || FIXED_BLOCKS.includes(b.name)));
  const lastBefore = $derived(list.filter((b) => orderNow(b, h) <= markAfter).at(-1) ?? null);
</script>

{#if mark && !lastBefore}{@render mark()}{/if}
{#each list as b (b.path)}
  {#if !b.show || b.show(h)}<b.Comp />{/if}
  {#if mark && b === lastBefore}{@render mark()}{/if}
{/each}
