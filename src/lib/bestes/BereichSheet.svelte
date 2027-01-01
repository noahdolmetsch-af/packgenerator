<script>
  /**
   * «Bestes Material»: «Move …» for a card: the eight areas to tap, the one the card is in marked. The same small window as the other
   * sheets of the app (from below on a phone, small on a computer; the head and the foot stay, the middle scrolls).
   * title: what moves; current: the area it is in; onpick(key); onclose.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { BEREICHE } from './bereiche.js';
  import { t } from '../i18n.svelte.js';
  import '../ui/daumen.css';

  let { title = '', current = '', onpick, onclose } = $props();
  let dialog;
  $effect(() => {
    dialog.showModal();
  });
  function pick(key) {
    if (key !== current) onpick?.(key);
    dialog.close();
  }
</script>

<dialog class="sheet from-below bk-sheet" bind:this={dialog} use:backClose={() => dialog.close()} {onclose} aria-labelledby="bs-h" data-bestes-move>
  <div class="head">
    <h2 id="bs-h">{title}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <div class="opts" role="group" aria-label={t('Area|part')}>
    {#each BEREICHE as b (b.key)}
      <button type="button" class="chip" class:on={b.key === current} aria-pressed={b.key === current} onclick={() => pick(b.key)} data-bestes-move-to={b.key}>{t(b.name)}</button>
    {/each}
  </div>
  <div class="foot daumen-foot">
    <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
  </div>
</dialog>

<style>
  .bk-sheet {
    width: min(440px, calc(100vw - 24px));
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 10px;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-section) / 1.25 var(--font-body);
    overflow-wrap: break-word;
  }
  .opts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
