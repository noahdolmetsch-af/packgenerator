<script>
  /**
   * «Kursblick» Ideen: the window «Ins Beispielkonto». A practice purchase of one firm at the last close, in francs, written into the
   * example portfolio (made when there is none). Nothing is bought; the amount stays on the device (the price server only hears symbols).
   *
   * titel: { symbol, name }; schluss: { preis (francs per piece), tag, kurs (close in its own currency), waehrung } or null when
   * the close or the exchange rate is missing; neu: there is no example portfolio yet; onkauf({ betrag }): saves, returns '' or an error text.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import { zahl, anzahl, tagKurz } from './format.js';
  import { stueck } from './ideen.js';
  import { BEISPIEL } from './journal.js';
  import '../bikes/velo-dlg.css';

  let { titel, schluss = null, neu = false, onkauf, onclose } = $props();

  let betrag = $state(1000);
  let error = $state('');
  let busy = $state(false);
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const n = $derived(Number(String(betrag).replace(',', '.')) || 0);
  const menge = $derived(schluss ? stueck(n, schluss.preis) : 0);

  async function save(e) {
    e?.preventDefault();
    if (busy || !schluss) return;
    if (!(menge > 0)) return (error = t('Write an amount in francs that buys at least a small part of one piece.'));
    busy = true;
    error = '';
    try {
      const problem = await onkauf?.({ betrag: n });
      if (problem) return (error = problem);
      dialog.close();
    } finally {
      busy = false;
    }
  }
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="ks-h" data-kauf-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="ks-h">{t('{name} into the example portfolio', { name: titel.name })}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <form onsubmit={save} novalidate>
    {#if schluss}
      <p class="hint" data-kauf-kurs>{t('Close of {day}: {p} {c}, in francs CHF {chf} per piece.', { day: tagKurz(schluss.tag), p: zahl(schluss.kurs, 2), c: schluss.waehrung, chf: zahl(schluss.preis, 2) })}</p>
      <div class="felder">
        <label>{t('Amount in francs')} <input class="inp num" type="text" inputmode="decimal" bind:value={betrag} autocomplete="off" data-kauf-betrag /></label>
      </div>
      <p class="hint" data-kauf-stueck>{t('That is {n} pieces, bought at the close above, without a fee.', { n: anzahl(menge, 4) })}</p>
      {#if neu}<p class="hint">{t('There is no example portfolio yet. It is made now, with a start capital of CHF {n}.', { n: zahl(BEISPIEL.start, 0) })}</p>{/if}
      <p class="hint">{t('Only for practice: nothing is bought. The pieces and the amount stay on your devices.')}</p>
    {:else}
      <p class="hint" data-kauf-fehlt>{t('The close or the exchange rate is not there right now, so nothing can be worked out. Try again in a moment.')}</p>
    {/if}
    {#if error}<p class="err" role="alert" data-kauf-fehler>{error}</p>{/if}
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={busy || !schluss} data-kauf-save>{t('Take over')}</button>
    </div>
  </form>
</dialog>

<style>
  .felder {
    display: grid;
    gap: var(--sp-3);
    margin: var(--sp-3) 0;
  }
  .felder label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  .hint {
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .err {
    margin: var(--sp-2) 0 0;
    color: var(--bad);
  }
</style>
