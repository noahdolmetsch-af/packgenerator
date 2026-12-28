<script>
  /**
   * «Kursblick» Journal (Noah 24.11.2026 «mit stückzahlen»): one window to read a list of titles with pieces and prices into the
   * portfolio at once, as «Opening» purchases on one day. The list is a file (CSV or text) or pasted text, one line a title:
   * title;pieces;price;fee. The price and the fee are optional: without a price the close of the day is used.
   * A fifth cell may give the real day of the purchase (Noah «1c» 27.12.2026). The transactions of a bank app can be pasted as they are
   * (bank.js): then each bank name gets its symbol once, Kursblick remembers it (`namen`, name → symbol).
   * onsave(text, tag, symbole) saves and returns '' or the text of an error. PRIVATE: the file is read here, on the device, and goes nowhere.
   */
  import { X } from '@lucide/svelte';
  import DateInput from '../ui/DateInput.svelte';
  import { backClose } from '../ui/backclose.js';
  import { t, tn } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { leseListe, titelKey } from './journal.js';
  import { leseBank, verschiedeneNamen, symbolFuer, betragEin, gebuehrenAusNetto } from './bank.js';
  import { zahl } from './format.js';
  import '../bikes/velo-dlg.css';

  let { onsave, onclose, namen = {}, uebung = false } = $props();

  let text = $state('');
  let tag = $state(localDay());
  let error = $state('');
  let busy = $state(false);
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const gelesen = $derived(leseListe(text));
  // the transactions of a bank app, pasted as they are: one symbol per bank name
  const bank = $derived(leseBank(text));
  const bankNamen = $derived(verschiedeneNamen(bank.zeilen));
  let eingabe = $state({});
  const symbolVon = (name) => eingabe[name] ?? symbolFuer(namen, name);
  const symbolFehlt = $derived(bankNamen.some((n) => !titelKey(symbolVon(n))));
  // the net amount of the bank: found in the pasted text or typed; the fees of the buys are worked out from it (Noah «a» 27.12.2026)
  let nettoEingabe = $state('');
  const nettoWert = $derived(nettoEingabe.trim() ? betragEin(nettoEingabe) : bank.netto);
  const nettoFehlerhaft = $derived(nettoEingabe.trim() !== '' && nettoWert == null);
  const aus = $derived(bank.zeilen.length && nettoWert != null ? gebuehrenAusNetto(bank.zeilen, { netto: nettoWert, zahlungen: bank.zahlungen }) : null);
  const bereit = $derived(bank.zeilen.length ? !symbolFehlt : gelesen.zeilen.length > 0);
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
      const problem = await onsave?.(text, tag, Object.fromEntries(bankNamen.map((n) => [n, symbolVon(n)])), aus && !aus.fehler ? nettoWert : null);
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
      {#if !bank.zeilen.length}<label>{t('They count from this day')} <DateInput bind:value={tag} aria-label={t('They count from this day')} /></label>{/if}
      {#each bankNamen as n (n)}
        <label data-bank-name={n}>{t('Symbol for «{name}»', { name: n })}
          <input class="inp" value={symbolVon(n)} oninput={(e) => (eingabe = { ...eingabe, [n]: e.currentTarget.value })} placeholder="NESN.SW" autocapitalize="characters" spellcheck="false" data-bank-symbol />
        </label>
      {/each}
      {#if bank.zeilen.length}
        <label data-bank-netto-feld>{t('Net amount of your bank (optional)')}
          <input class="inp" inputmode="decimal" value={nettoEingabe} placeholder={bank.netto != null ? zahl(bank.netto, 2) : "-1'234.50"} oninput={(e) => (nettoEingabe = e.currentTarget.value)} data-bank-netto />
        </label>
      {/if}
    </div>
    {#if aus}
      <p class="hint" data-bank-gebuehr aria-live="polite">
        {#if aus.fehler}{t('The net amount does not fit the lines (the fees would be below 0 or above 5 %). The buys are read in without fees.')}
        {:else}{tn(bank.zeilen.length, 'Fees worked out from the net amount: CHF {sum} for {n} order, shared by what each would cost.', 'Fees worked out from the net amount: CHF {sum} for {n} orders, shared by what each would cost.', { sum: zahl(aus.gesamt, 2) })}{/if}
      </p>
    {:else if bank.zeilen.length}
      <p class="hint" data-bank-gebuehr-hinweis>{t('Give the net amount shown above your transactions and Kursblick works out the fees of each buy. Without it the buys are read in without fees.')}</p>
    {/if}
    {#if uebung && bank.zeilen.length}<p class="hint" data-bank-uebung>{t('This is a practice portfolio: what you read in here never counts for your whole picture or your goals. For the real transactions of your bank, change its kind to «Real» first or add a real portfolio.')}</p>{/if}
    {#if nettoFehlerhaft}<p class="err" role="alert">{t('Write the net amount as a number, for example -1234.50.')}</p>{/if}
    <p class="hint" data-liste-stand aria-live="polite">
      {#if !text.trim()}{t('One line a title: title;pieces;price;fee;day. The price, the fee and the day are optional: without a price the close of the day is used. Or paste the transactions of your bank as they are.')}
      {:else if bank.zeilen.length}{tn(bank.zeilen.length, '{n} buy or sale found with its real day. Give each name its symbol once; Kursblick remembers it.', '{n} buys and sales found with their real days. Give each name its symbol once; Kursblick remembers it.')}
      {:else}{tn(gelesen.zeilen.length, '{n} line ready.', '{n} lines ready.')}{#if gelesen.fehler.length}{' '}{t('Not understood: lines {nr}.', { nr: fehlerNrn })}{/if}{/if}
      {#if !bank.zeilen.length && !gelesen.zeilen.some((z) => z.tag)}{t('The real day of the purchase is not known, so each position counts from this day. What you read in stays on your devices.')}{:else}{t('What you read in stays on your devices.')}{/if}
    </p>
    {#if error}<p class="err" role="alert" data-liste-fehler>{error}</p>{/if}
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={busy || !bereit} data-liste-save>{t('Read in')}</button>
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
