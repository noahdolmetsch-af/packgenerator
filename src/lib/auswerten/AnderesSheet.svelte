<script>
  /**
   * «Ich sehe das anders» (Impeccable Auswerten 01.01.2027, F7, Noah «alles lösen», Frage 3a): a small window under the answer of the day on Stand.
   * Three taps say how today really is against what the page shows: better, as shown, worse. The tap is saved as the same note that «Für heute»
   * keeps (lage-lokal.js: «better» = the card was too calm → 'easy', «worse» = too hard → 'hard', «as shown» = 'ok'); only on this device, nothing is sent.
   * onpick(reason) saves; onclose closes. The window never asks for a reason and never changes the answer of the page: it only teaches «Für heute».
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import './../ui/daumen.css';

  let { onpick, onclose } = $props();
  let dialog;

  $effect(() => {
    dialog.showModal();
  });

  async function pick(reason) {
    await onpick?.(reason);
    dialog.close();
  }
</script>

<dialog class="sheet from-below anders" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="an-h" data-anders-sheet>
  <div class="head">
    <h2 id="an-h">{t('How is today for you?')}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <p class="det">{t('Against what the page shows. «For today» learns from your tap; it stays on this device.')}</p>
  <div class="foot daumen-foot">
    <button type="button" class="btn" onclick={() => pick('easy')} data-anders="better">{t('Better than shown')}</button>
    <button type="button" class="btn hi" onclick={() => pick('ok')} data-anders="ok">{t('As shown')}</button>
    <button type="button" class="btn" onclick={() => pick('hard')} data-anders="worse">{t('Worse than shown')}</button>
  </div>
</dialog>

<style>
  .anders {
    width: min(540px, calc(100vw - 24px));
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 10px;
  }
  h2 {
    margin: 2px 0 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .ib {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    margin: -6px -6px 0 0;
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .det {
    margin: 0 0 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .foot .btn {
    flex: 1 1 10rem;
  }
</style>
