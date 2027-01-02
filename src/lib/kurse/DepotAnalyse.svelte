<script>
  /**
   * «Kursblick» Dein Depot genauer (Noah «5 a b c d» 27.12.2026): the biggest position and the currencies (where the money is bunched up),
   * how much the depot swung in the last twelve months if you had held today's pieces all along, and what the funds cost per year (the
   * rate of each fund is typed once, setting `kurse.ter`, private). The past and what the person wrote down, never a forecast or advice.
   * positionen: bewerteRechnung(...).positionen (every value known); reihen: the price series the page has; nameOf: title names.
   */
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { onMount } from 'svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { TER_KEY, klumpen, rueckwaerts, schwankung, liesTer, pruefeTer, setzeTer, terKosten } from './depotanalyse.js';
  import { zahl, vorzeichen, tagKurz } from './format.js';

  let { positionen = [], reihen = {}, nameOf = (k) => k } = $props();

  let ter = $state.raw({});
  let fehler = $state('');
  onMount(() => {
    db.settings.get(TER_KEY).then((r) => (ter = liesTer(r?.value))).catch(() => {});
  });
  function onTer(titel, v) {
    const p = pruefeTer(v);
    if (p?.error) return (fehler = 'ter');
    fehler = '';
    ter = setzeTer(ter, titel, p);
    db.settings.put({ key: TER_KEY, value: JSON.parse(JSON.stringify(ter)) }).catch(() => {});
  }

  const gehalten = $derived(positionen.filter((p) => p.menge > 0));
  const k = $derived(klumpen(gehalten, reihen));
  const rw = $derived(rueckwaerts(gehalten, reihen, localDay(), 12));
  const sw = $derived(rw ? schwankung(rw.punkte) : null);
  const kosten = $derived(terKosten(gehalten, ter, 20));
  const chf = (v, d = 0) => `CHF ${zahl(v, d)}`;
</script>

{#if k}
  <section class="card da-karte" data-analyse aria-labelledby="da-h">
    <h2 id="da-h">{t('Your portfolio, looked at closer')}</h2>

    <h3>{t('Where the money is bunched up')}</h3>
    <p data-da-gross>{t('The biggest position is {name}: {p} % of the portfolio.', { name: nameOf(k.gross.titel), p: zahl(k.gross.anteil, 0) })}</p>
    <p class="muted small" data-da-waehrung>{t('By currency: {liste}.', { liste: k.waehrungen.map((w) => `${w.code === '?' ? t('unknown') : w.code} ${zahl(w.anteil, 0)} %`).join(' · ') })}</p>

    <h3>{t('How much it swung')}</h3>
    {#if sw}
      <p data-da-schwankung>{t('With today’s pieces over the last twelve months: the deepest fall was {p} % (from {a} to {b}), and the value swung about {s} % a year.', { p: zahl(Math.abs(sw.rueckschlag?.pct ?? 0), 1), a: sw.rueckschlag ? tagKurz(sw.rueckschlag.hochTag) : '–', b: sw.rueckschlag ? tagKurz(sw.rueckschlag.tiefTag) : '–', s: zahl(sw.schwankung, 1) })}</p>
      <p class="muted small">{t('Counted back from {a} to {b} as if you had held today’s pieces all along. The past, not a forecast.', { a: tagKurz(sw.von), b: tagKurz(sw.bis) })}</p>
    {:else}
      <p class="muted small" data-da-keine-reihe>{t('Not enough price history for all your titles yet.')}</p>
    {/if}

    <h3>{t('Running costs of the funds')}</h3>
    {#if kosten}
      <p data-da-ter>{t('About {x} a year ({p} % of the value). If the value stayed as it is, that is {y} in {n} years.', { x: chf(kosten.jahr), p: zahl(kosten.anteil ?? 0, 2), y: chf(kosten.jahre.summe), n: kosten.jahre.n })}</p>
      {#if kosten.fehlt.length}<p class="muted small">{t('Not counted, no rate yet: {what}.', { what: kosten.fehlt.map(nameOf).join(', ') })}</p>{/if}
    {:else}
      <p class="muted small" data-da-ter-leer>{t('Write the yearly cost rate of each fund (the «TER» in its fact sheet) and Kursblick works out what they cost per year.')}</p>
    {/if}
    <details class="da-ter" data-ter>
      <KlappZeile>{t('Set the cost rates')}</KlappZeile>
      {#each gehalten as p (p.titel)}
        <label class="da-satz">{nameOf(p.titel)} {t('in % a year')}
          <input class="inp num" inputmode="decimal" value={ter[p.titel] ?? ''} placeholder="0.20" onchange={(e) => onTer(p.titel, e.currentTarget.value)} data-ter-titel={p.titel} />
        </label>
      {/each}
      {#if fehler}<p class="err small" role="alert" data-ter-fehler>{t('Write the rate as a number from 0 to 10.')}</p>{/if}
    </details>
  </section>
{/if}

<style>
  .da-karte {
    padding: var(--sp-3);
  }
  .da-karte h2 {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-sub);
  }
  .da-karte h3 {
    margin: var(--sp-3) 0 var(--sp-1);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .da-karte p {
    margin: 0 0 var(--sp-1);
  }
  .da-ter summary {
    cursor: pointer;
    min-height: var(--tap);
    display: flex;
    align-items: center;
  }
  .da-satz {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
    margin-top: var(--sp-2);
  }
  .err {
    color: var(--bad);
  }
</style>
