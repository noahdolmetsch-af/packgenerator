<script module>
  // Heute in Bausteine (Noah 29.11.2026 «a»): every file in ./bausteine/ is a block of Heute and docks itself into a place
  // («slot») with an order; nothing in Home.svelte has to change when a block is added. See README.md in this folder.
  const found = import.meta.glob('./bausteine/*.svelte', { eager: true });
  const ALL = Object.entries(found).map(([path, m]) => ({ path, Comp: m.default, slot: m.slot, order: m.order ?? 100, show: m.show ?? null }));
  /** The blocks of one place, in their order. */
  export const blocksOf = (slot) => ALL.filter((b) => b.slot === slot).sort((a, b) => a.order - b.order || a.path.localeCompare(b.path));
</script>

<script>
  import { heute } from './kontext.js';
  // `mark` (optional): a snippet drawn right after the last block whose order is `markAfter` or smaller («Starte hier» under «Letzte Aktivität»,
  // Noah «1a» 07.12.2026: someone who has done something sees that first; a new person sees «Starte hier» right under the chips)
  let { slot, mark = null, markAfter = 0 } = $props();
  const h = heute();
  const list = $derived(blocksOf(slot));
  const lastBefore = $derived(list.filter((b) => b.order <= markAfter).at(-1) ?? null);
</script>

{#if mark && !lastBefore}{@render mark()}{/if}
{#each list as b (b.path)}
  {#if !b.show || b.show(h)}<b.Comp />{/if}
  {#if mark && b === lastBefore}{@render mark()}{/if}
{/each}
