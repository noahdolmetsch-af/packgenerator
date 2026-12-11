<script>
  /**
   * «App aus einem Guss», B-01 (better-interface 07.12.2026, Noah «Freigeben»): die eine zugeklappte Zeile der App.
   * Jede Zeile, hinter der ein Klappteil liegt, trägt den Pfeil rechts (zu = ›, offen = ⌄), derselbe wie auf Heute
   * («Gut zu wissen»), und ist mindestens so hoch wie eine Tippfläche. Sie ersetzt das nackte `<summary>`.
   * Gebrauch: `<details><KlappZeile>Text</KlappZeile> … </details>`; `class`, `id`, `data-…`, `onclick` gehen an die Zeile.
   */
  import { ChevronRight } from '@lucide/svelte';
  let { children, class: cls = '', ...rest } = $props();
</script>

<summary class="lrow klapp {cls}" {...rest}>
  <span class="m t">{@render children?.()}</span>
  <ChevronRight class="chev" size={16} aria-hidden="true" />
</summary>

<style>
  .klapp {
    min-height: var(--tap);
    padding: 4px 0;
    gap: 8px;
    text-align: start;
  }
  .klapp:hover {
    background: none;
  }
  .klapp .m {
    font-weight: 500;
    overflow-wrap: break-word;
  }
  .klapp .m :global(small),
  .klapp .m :global(.num),
  .klapp .m :global(.n) {
    margin-inline-start: 8px;
  }
  .klapp .m :global(svg:not(.chev)) {
    vertical-align: -3px;
    margin-inline-end: 6px;
  }
</style>
