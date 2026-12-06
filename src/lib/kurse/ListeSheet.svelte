<script>
  /**
   * «Kursblick» Journal (Noah 24.11.2026 «mit stückzahlen»): one window to read a list of titles with pieces and prices into the
   * portfolio at once, as «Opening» purchases on one day. The list is a file (CSV or text) or pasted text, one line a title:
   * title;pieces;price;fee. The price and the fee are optional: without a price the close of the day is used.
   * onsave(text, tag) saves and returns '' or the text of an error. PRIVATE: the file is read here, on the device, and goes nowhere.
   */
  import { X } from '@lucide/svelte';
  import DateInput from '../ui/DateInput.svelte';
  import { backClose } from '../ui/backclose.js';
  import { t, tn } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { leseListe } from './journal.js';
  import '../bikes/velo-dlg.css';

  let { onsave, onclose } = $props();

  let text = $state('');
  let tag = $state(localDay());
  let error = $state('');
  let busy = $state(false);
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const gelesen = $derived(leseListe(text));
  const fehlerNrn = $derived(gelesen.fehler.map((f) => f.nr).join(', '));

  async function datei(e) {
    const f = e.currentTarget.files?.[0];
    if (!f) return;
    text = await f.text();
    error = '';
  }
  async function save(e) {
    e?.preventDefault();
    if (busy) return;
    busy = true;
    error = '';
    try {
      const problem = await onsave?.(text, tag);
      if (problem) return (error = problem);
      dialog.close();
    } finally {
      busy = false;
    }
  }
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="ls-h" data-liste-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="ls-h">{t('Read in a list')}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <form onsubmit={save} novalidate>
    <div class="felder">
      <label>{t('File (CSV or text)')} <input class="inp" type="file" accept=".csv,.txt,text/csv,text/plain" onchange={datei} data-liste-datei /></label>
      <label>{t('Or paste the list')}
        <textarea class="inp" rows="6" bind:value={text} oninput={() => (error = '')} spellcheck="false" placeholder={'NESN.SW;100;90.5\nMSFT;50'} data-liste-text></textarea>
      </label>
      <label>{t('They count from this day')} <DateInput bind:value={tag} aria-label={t('They count from this day')} /></label>
    </div>
    <p class="hint" data-liste-stand aria-live="polite">
      {#if !text.trim()}{t('One line a title: title;pieces;price;fee. The price and the fee are optional: without a price the close of the day is used.')}
      {:else}{tn(gelesen.zeilen.length, '{n} line ready.', '{n} lines ready.')}{#if gelesen.fehler.length}{' '}{t('Not understood: lines {nr}.', { nr: fehlerNrn })}{/if}{/if}
      {t('The real day of the purchase is not known, so each position counts from this day. What you read in stays on your devices.')}
    </p>
    {#if error}<p class="err" role="alert" data-liste-fehler>{error}</p>{/if}
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={busy || !gelesen.zeilen.length} data-liste-save>{t('Read in')}</button>
    </div>
  </form>
</dialog>

<style>
  .felder {
    display: grid;
    gap: var(--sp-3);
  }
  .felder label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  textarea {
    font-family: var(--mono, monospace);
    resize: vertical;
  }
  .hint {
    margin: var(--sp-3) 0 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .err {
    margin: var(--sp-2) 0 0;
    color: var(--bad);
  }
</style>
