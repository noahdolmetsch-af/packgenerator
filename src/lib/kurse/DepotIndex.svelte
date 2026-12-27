<script>
  /**
   * «Kursblick» Depot gegen den Index (Noah «1a» 19.12.2026, Idee 15 des Befunds «Kursblick mit vielen neuen Ideen ausbauen»):
   * the same money, on the same days, in the SMI and in a world fund instead. Every purchase of the portfolio (with its fee)
   * buys the index at that day's close, every sale takes the same cash out again; the portfolio side is its positions today
   * plus the dividends. The wish list has its own chart (WunschIndex). Counted on the device; the past, never advice.
   * depot: the portfolio; basis: the price series the page has (by id); wert: bewerteRechnung of the portfolio.
   */
  import { onMount } from 'svelte';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { ladeReihe } from './laden.js';
  import { schlussAm } from './preise.js';
  import { closeOnOrBefore } from './rechnen.js';
  import { gleichesGeld } from './analysen.js';
  import LineChart from '../charts/LineChart.svelte';
  import { depotKurve, kurvenTage } from './depotkurve.js';
  import { geordnet } from './journal.js';
  import { zahl, tagKurz, tagText, tagMitte } from './format.js';

  let { depot, basis = {}, wert } = $props();
  const WELT = 'SWDA.SW';
  let welt = $state.raw(undefined); // the series of the world fund; null when it did not come
  onMount(() => {
    ladeReihe(`y:${WELT}`).then((r) => (welt = r)).catch(() => (welt = null));
  });

  // «today» of an index is its last close (at most today): a fund whose close lags a few days still counts
  const letzterTag = (points) => {
    const d = points?.length ? points[points.length - 1][0] : '';
    const h = localDay();
    return d && d < h ? d : h;
  };
  const smiAm = (tag) => closeOnOrBefore(basis.smi?.points, tag)?.[1] ?? null;
  const weltAm = (tag) => (welt ? (schlussAm(WELT, tag, { ...basis, [`y:${WELT}`]: welt })?.preis ?? null) : null);
  const meins = $derived(wert && !wert.fehlt.length ? wert.wert + wert.dividenden : null);
  const zeilen = $derived(
    meins == null
      ? []
      : [
          { key: 'smi', name: t('SMI'), g: gleichesGeld(depot?.eintraege, smiAm, letzterTag(basis.smi?.points)) },
          { key: 'welt', name: t('World ETF|kurs'), g: gleichesGeld(depot?.eintraege, weltAm, letzterTag(welt?.points)) },
        ].filter((z) => z.g),
  );
  const chf = (v) => `CHF ${zahl(v, 0)}`;

  // the course over time (Noah «5a» 27.12.2026): the portfolio and the same money in the indexes, the days of the purchases marked
  const kurve = $derived.by(() => {
    const es = depot?.eintraege ?? [];
    const erster = geordnet(es).find((e) => e.art === 'kauf' || e.art === 'verkauf')?.tag;
    if (!erster || !basis.smi?.points?.length) return null;
    const tage = kurvenTage(basis.smi.points.map((p) => p[0]), erster);
    const preisAm = (titel, tag) => schlussAm(titel, tag, basis)?.preis ?? null;
    const indexe = [{ key: 'smi', preisAm: smiAm }, ...(welt ? [{ key: 'welt', preisAm: weltAm }] : [])];
    return depotKurve(es, tage, preisAm, indexe);
  });
  const farbe = { smi: 'var(--bad)', welt: 'var(--warn)' };
  const strich = { smi: '8 5', welt: '2 4' };
  const namen = $derived({ depot: depot?.name ?? '', smi: t('SMI'), welt: t('World ETF|kurs') });
  const cols = $derived((kurve?.tage ?? []).map((d, i, all) => ({ key: d, x: i === 0 || i === all.length - 1 ? tagKurz(d) : all.length > 8 && i === Math.floor((all.length - 1) / 2) ? tagMitte(d, true) : '' })));
  const keys = $derived(['depot', ...Object.keys(kurve?.indexe ?? {})]);
  const wertVon = (key, i) => (key === 'depot' ? kurve.depot[i] : kurve.indexe[key][i]);
  const series = $derived(kurve ? keys.map((k) => ({ key: k, color: k === 'depot' ? 'var(--accent)' : farbe[k], dash: k === 'depot' ? undefined : strich[k], v: k === 'depot' ? kurve.depot : kurve.indexe[k] })) : []);
  const readout = (i) => ({ title: tagText(kurve.tage[i]), items: keys.map((k) => ({ label: namen[k], value: wertVon(k, i) == null ? '–' : zahl(wertVon(k, i), 0), color: k === 'depot' ? 'var(--accent)' : farbe[k] })) });
  const table = $derived(kurve ? { head: [t('Day|kurs'), ...keys.map((k) => namen[k])], rows: kurve.tage.map((d, i) => ({ key: d, cells: [tagText(d), ...keys.map((k) => (wertVon(k, i) == null ? '–' : zahl(wertVon(k, i), 0)))] })).reverse() } : null);
  const artText = (arten) => (arten.length > 1 ? t('Purchase and sale') : arten[0] === 'verkauf' ? t('Sale') : t('Buy'));
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : 'down');
</script>

{#if zeilen.length}
  <section class="card di" aria-labelledby="di-h" data-depot-index>
    <h2 id="di-h">{t('The same money in the index')}</h2>
    <p class="muted small">{t('As if every purchase, with its fee, had gone into the index on the same day, and every sale had taken the same money out again.')}</p>
    <dl class="di-rech">
      <div class="di-meins"><dt>{t('{name}: positions and dividends', { name: depot.name })}</dt><dd class="num" data-di-meins>{chf(meins)}</dd></div>
      {#each zeilen as z (z.key)}
        <div data-di-zeile={z.key}>
          <dt>{t('In the {index}', { index: z.name })}</dt>
          <dd class="num">{chf(z.g.wert)}</dd>
          <small class="di-diff {tone(meins - z.g.wert)}">{#if Math.abs(meins - z.g.wert) < 1}{t('About the same as your portfolio.')}{:else if meins > z.g.wert}{t('Your portfolio is {d} ahead.', { d: chf(meins - z.g.wert) })}{:else}{t('Your portfolio is {d} behind.', { d: chf(z.g.wert - meins) })}{/if}</small>
        </div>
      {/each}
    </dl>
    {#if kurve}
      <figure class="di-kurve" data-di-kurve>
        <figcaption class="muted small">{t('Your portfolio and the same money in the index, day by day. The numbers mark your purchases and sales.')}</figcaption>
        <LineChart id="depotindex" {cols} {series} {readout} {table} marks={kurve.marken.map((m) => ({ at: m.at, nr: m.nr }))} label={t('Portfolio and index over time')} height={200} maxTop={0} hint={t('Point at the lines, or touch them and slide, to read the day and the value of each.')} />
        <ul class="di-legende">
          {#each keys as k (k)}
            <li><svg class="di-muster" viewBox="0 0 36 8" aria-hidden="true"><path d="M0 4H36" style:stroke={k === 'depot' ? 'var(--accent)' : farbe[k]} stroke-dasharray={k === 'depot' ? null : strich[k]} /></svg> {namen[k]}</li>
          {/each}
        </ul>
        <ol class="di-marken" data-di-marken>
          {#each kurve.marken as m (m.nr)}<li data-di-marke={m.nr}><b class="num">{m.nr}</b> {tagKurz(m.tag)} · {artText(m.arten)}</li>{/each}
        </ol>
      </figure>
    {/if}
    <p class="muted small">{t('The SMI without its dividends; the world fund keeps them inside. The past, not a forecast.')}</p>
  </section>
{/if}

<style>
  .di {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .di h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .di p {
    margin: 0;
  }
  .di-rech {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .di-rech div {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-3);
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
  }
  .di-rech .di-meins {
    border-top: 0;
    padding-top: 0;
    font-weight: 600;
  }
  .di-rech dt,
  .di-rech dd {
    margin: 0;
  }
  .di-rech dd {
    text-align: right;
  }
  .di-diff {
    flex-basis: 100%;
    text-align: right;
    font-size: var(--fs-small);
  }
  .di-kurve {
    margin: 0;
  }
  .di-legende,
  .di-marken {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-3);
    list-style: none;
    margin: var(--sp-2) 0 0;
    padding: 0;
    font-size: var(--fs-small);
  }
  .di-muster {
    width: 36px;
    height: 8px;
    vertical-align: middle;
    fill: none;
    stroke-width: 2;
  }
  .muted {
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
