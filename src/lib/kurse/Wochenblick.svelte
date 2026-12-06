<script>
  /**
   * «Kursblick» Wochenrückblick, Teil Zahlen (Noah 01.12.2026 «jeden Samstag … in der App», 06.12.2026 «2b»): one card on the start page
   * with what the SMI, a world ETF, gold, silver, platinum, palladium and the dollar did in the last week. Every row shows the
   * change in percent against the close a week earlier; a move of more than 5 % carries a mark. The series come from the same
   * place as the rest of Kursblick (laden.js: the server, and the last answer stays on the device for offline). Gold, the SMI
   * and the dollar are the ones the page already loaded; the others are fetched here. Only numbers, no advice; nothing private.
   * The helpers are in woche.js.
   */
  import { onMount } from 'svelte';
  import { t } from '../i18n.svelte.js';
  import Spur from './Spur.svelte';
  import { ladeReihe } from './laden.js';
  import { spur } from './liste.js';
  import { zahl, vorzeichen, tagKurz } from './format.js';
  import { WOCHE_EXTRA, wochenZeilen, wochenSpanne, grosseBewegungen, WOCHE_SCHWELLE } from './woche.js';

  let { reihen = {}, goldChf = [] } = $props();
  let extra = $state.raw({}); // 'y:SYMBOL' → points, or null when it did not come

  onMount(async () => {
    const res = await Promise.allSettled(WOCHE_EXTRA.map((id) => ladeReihe(id)));
    const next = {};
    res.forEach((r, i) => (next[WOCHE_EXTRA[i]] = r.status === 'fulfilled' ? r.value.points : null));
    extra = next;
  });

  const punkte = $derived({
    smi: reihen.smi?.points,
    usdchf: reihen.usdchf?.points,
    gold: goldChf.length ? goldChf : reihen.gold ? [] : undefined,
    ...extra,
  });
  const rows = $derived(wochenZeilen(punkte));
  const spanne = $derived(wochenSpanne(rows));
  const gross = $derived(grosseBewegungen(rows));
  const tone = (w) => (!w || !w.pct ? '' : w.pct > 0 ? 'up' : 'down');
  const preis = (r) => (r.points.length ? zahl(r.points[r.points.length - 1][1], r.id === 'usdchf' ? 4 : r.id === 'smi' ? 0 : 2) : '');
</script>

{#if spanne}
  <section class="card w-karte" data-wochenblick>
    <h2>{t('The week in numbers|kurs')}</h2>
    <p class="muted small" data-woche-spanne>{t('Close of {to} against a week earlier ({from}).', { to: tagKurz(spanne.bis), from: tagKurz(spanne.von) })}</p>
    {#if gross.length}
      <p class="w-gross" data-woche-gross>{t('More than {n} % in the week: {names}.', { n: WOCHE_SCHWELLE, names: gross.map((r) => `${t(r.name)} ${vorzeichen(r.w.pct, 1)} %`).join(', ') })}</p>
    {/if}
    <ul class="w-zeilen">
      {#each rows as r (r.id)}
        <li data-woche-zeile={r.id} data-bewegt={r.bewegt ? '' : undefined}>
          <span class="w-name"><b>{t(r.name)}</b>{#if r.points.length}<small class="muted num">{r.id === 'gold' ? 'CHF ' : ''}{preis(r)}</small>{/if}</span>
          <Spur points={spur(r.points, 14)} />
          {#if r.w}
            <b class="num w-pct {tone(r.w)}" data-woche-pct>{vorzeichen(r.w.pct, 1)} %</b>
          {:else if r.geladen}
            <small class="muted" data-woche-fehlt>{t('No prices right now')}</small>
          {:else}
            <small class="muted">…</small>
          {/if}
        </li>
      {/each}
    </ul>
    <p class="muted small">{t('Only numbers, no advice. The sentence on top names moves of more than {n} %.', { n: WOCHE_SCHWELLE })}</p>
  </section>
{/if}

<style>
  .w-karte {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .w-karte h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .w-zeilen {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .w-zeilen li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 5.5rem;
    align-items: center;
    gap: var(--sp-3);
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
  }
  .w-zeilen li:first-child {
    border-top: 0;
  }
  .w-name {
    display: grid;
    min-width: 0;
  }
  .w-pct {
    text-align: right;
  }
  .w-gross {
    margin: 0;
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink);
  }
  [data-bewegt] .w-pct {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
</style>
