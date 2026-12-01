<script>
  /**
   * «Kursblick» Gold-Seite (Noah 30.11.2026 «1a»): the card «My reference value». The reference day (standard 1 Nov 2026)
   * and the amount of the purchase (standard CHF 500) are both changeable; what that amount bought then is worth today
   * is worked out with every new close. The amount is kept in the setting `kurse.einkauf` (device).
   * goldChf: the series in francs per kilogram; referenz: the reference day; onreferenz(day).
   */
  import { onMount } from 'svelte';
  import DateInput from '../ui/DateInput.svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { EINKAUF_STANDARD, einkaufWert } from './rechnen.js';
  import { zahl, vorzeichen, tagText } from './format.js';

  let { goldChf, referenz, onreferenz } = $props();
  const KEY = 'kurse.einkauf';
  let betrag = $state(EINKAUF_STANDARD);
  const jetzt = $derived(goldChf.length ? goldChf[goldChf.length - 1] : null);
  const w = $derived(einkaufWert(goldChf, referenz, betrag));
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : v < 0 ? 'down' : '');

  onMount(() => {
    db.settings.get(KEY).then((r) => r?.value != null && Number(r.value) >= 0 && (betrag = Number(r.value))).catch(() => {});
  });
  function setBetrag(v) {
    const x = Math.max(0, Number(String(v).replace(',', '.')) || 0);
    betrag = x;
    db.settings.put({ key: KEY, value: x }).catch(() => {});
  }
</script>

<section class="card k-card" data-referenz>
  <h2>{t('My reference value')}</h2>
  <div class="felder">
    <div class="feld"><span>{t('Reference day')}</span> <DateInput value={referenz} onchange={onreferenz} aria-label={t('Reference day')} /></div>
    <label>{t('Amount of my purchase in CHF')} <input class="inp num" type="number" inputmode="decimal" min="0" step="50" value={betrag} onchange={(e) => setBetrag(e.currentTarget.value)} data-einkauf /></label>
  </div>
  {#if w}
    <p class="big num {tone(w.abs)}" data-einkauf-jetzt>CHF {zahl(w.jetzt, 0)} <small>{t('worth today')}</small></p>
    <p class="row"><span>{t('Since the reference day')}</span> <b class={tone(w.abs)} data-gold-ref>{vorzeichen(w.abs, 0)} CHF · {vorzeichen(w.pct, 1)} %</b></p>
    <p class="muted small" data-ref-text>{t('On {day} gold closed at CHF {p} per kg, so CHF {b} bought {g} g. Today (close of {today}) gold stands at CHF {now} per kg.', { day: tagText(w.from[0]), p: zahl(w.from[1], 0), b: zahl(Number(betrag), 0), g: zahl(w.gramm, 2), today: tagText(w.to[0]), now: zahl(w.to[1], 0) })}</p>
    {#if w.kurz}<p class="muted small">{t('The history starts later than this day.')}</p>{:else if w.from[0] !== referenz}<p class="muted small">{t('The reference day had no trading, so the close of {day} counts.', { day: tagText(w.from[0]) })}</p>{/if}
  {:else if jetzt}
    <p class="muted" data-einkauf-leer>{t('Write the amount of your purchase to see what it is worth today.')}</p>
  {/if}
  <p class="muted small">{t('Worked out again with every new close. The reference day and the amount are yours to change.')}</p>
</section>

<style>
  .k-card {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .k-card h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .big {
    margin: 0;
    font-size: var(--fs-num);
    font-weight: 700;
    line-height: 1.1;
  }
  .big small {
    font-size: var(--fs-small);
    font-weight: 400;
    color: var(--ink-2);
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
    margin: 0;
    flex-wrap: wrap;
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
  .felder {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--sp-3);
  }
  .felder label,
  .felder .feld {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
</style>
