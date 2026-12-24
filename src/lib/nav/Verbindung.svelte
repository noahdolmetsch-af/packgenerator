<script>
  /**
   * «Hängt zusammen mit: …» (Noah «1-5a» 07.12.2026; moved 24.12.2026, Impeccable-Test «Touren», Noah «1a»): the pages that usually come next
   * stand in the «?» window of a Touren page, not as two or three lines above the title (Content first). The list comes from the path line
   * of the page (PfadZeile, `verbunden.list`), so a step that already stands in the path is not named again («Nichts doppelt»).
   */
  import { t } from '../i18n.svelte.js';
  import { verbunden } from './verbindung.svelte.js';

  // hash: the page the «?» window belongs to; onpick: the window closes when a link is taken
  let { hash = '', onpick = () => {} } = $props();
  const list = $derived(verbunden.hash === hash ? verbunden.list : []);
</script>

{#if list.length}
  <nav class="vb" aria-labelledby="vb-h" data-verbindung>
    <h3 id="vb-h">{t('Goes with|path')}</h3>
    <ul>
      {#each list as r (r.href)}
        <li><a class="chip" href={r.href} onclick={onpick}>{t(r.label)}</a></li>
      {/each}
    </ul>
  </nav>
{/if}

<style>
  .vb {
    margin: 0;
  }
  h3 {
    margin: 0 0 6px;
    font: 600 var(--fs-small)/1.3 var(--font-body);
    color: var(--ink-2);
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    text-decoration: none;
  }
</style>
