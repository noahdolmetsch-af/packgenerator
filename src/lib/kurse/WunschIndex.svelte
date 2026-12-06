<script>
  /**
   * «Kursblick» Wunschliste gegen Index (Noah 30.11.2026): the wish list next to the SMI and a world fund since its start day,
   * the change in percent of each, one chart. Only what was written down, no advice.
   * depot: the wish list; basis: the price series the page has (by id).
   */
  import { onMount } from 'svelte';
  import LineChart from '../charts/LineChart.svelte';
  import { t } from '../i18n.svelte.js';
  import { ladeReihe } from './laden.js';
  import { schlussAm } from './preise.js';
  import { INDIZES, indexKurve, letzter } from './wunsch.js';
  import { zahl, vorzeichen, tagKurz, tagText, tagMitte } from './format.js';

  let { depot, basis = {} } = $props();
  let welt = $state.raw(null); // the series of the world fund, or null when it did not come
  onMount(() => {
    ladeReihe('y:SWDA.SW').then((r) => (welt = r)).catch(() => (welt = null));
  });
  const reihenVon = $derived({ smi: basis.smi?.points ?? null, welt: welt?.points ?? null });
  const kurve = $derived.by(() => {
    const gold = basis.gold?.points ?? [];
    const erste = [...(depot?.eintraege ?? [])].map((e) => e.tag).sort()[0];
    const alle = gold.map((p) => p[0]).filter((d) => erste && d >= erste);
    if (alle.length < 2) return null;
    const schritt = Math.ceil(alle.length / 160);
    const tage = alle.filter((_, i) => i % schritt === 0 || i === alle.length - 1);
    const b = welt ? { ...basis, 'y:SWDA.SW': welt } : basis;
    const preisAm = (titel, tag) => schlussAm(titel, tag, b)?.preis ?? null;
    const indizes = Object.fromEntries(Object.entries(reihenVon).filter(([, v]) => v));
    return indexKurve(depot, tage, preisAm, indizes);
  });
  const FARBE = { wunsch: 'var(--accent)', smi: 'var(--bad)', welt: 'var(--ink-2)' };
  const DASH = { wunsch: '', smi: '8 5', welt: '2 4' };
  const namen = $derived({ wunsch: depot?.name ?? '', ...Object.fromEntries(INDIZES.map((i) => [i.key, t(i.name)])) });
  const keys = $derived(kurve ? ['wunsch', ...INDIZES.map((i) => i.key).filter((k) => kurve.indizes[k])] : []);
  const linie = (k) => (k === 'wunsch' ? kurve.wunsch : kurve.indizes[k]);
  const cols = $derived((kurve?.tage ?? []).map((d, i, all) => ({ key: d, x: i === 0 || i === all.length - 1 ? tagKurz(d) : all.length > 8 && i === Math.floor((all.length - 1) / 2) ? tagMitte(d, true) : '' })));
  const series = $derived(kurve ? keys.map((k) => ({ key: k, color: FARBE[k], ...(DASH[k] ? { dash: DASH[k] } : {}), v: linie(k) })) : []);
  const pct = (v) => (v == null ? '–' : `${vorzeichen(v, 1)} %`);
  const readout = (i) => ({
    title: tagText(kurve.tage[i]),
    items: keys.map((k) => ({ label: namen[k], value: pct(linie(k)[i]), color: FARBE[k] })),
  });
  const table = $derived(
    kurve
      ? {
          head: [t('Day|kurs'), ...keys.map((k) => namen[k])],
          rows: kurve.tage.map((d, i) => ({ key: d, cells: [tagText(d), ...keys.map((k) => pct(linie(k)[i]))] })).reverse(),
        }
      : null,
  );
  const tone = (v) => (v == null || !v ? '' : v > 0 ? 'up' : 'down');
</script>

<section class="card w-karte" data-wunsch-index>
  <h2>{t('Wish list against the index')}</h2>
  {#if kurve}
    <p class="muted small">{t('Change in percent since {day}: your wish list (what the positions are worth against what was paid in) next to the SMI and a world fund.', { day: tagKurz(kurve.tage[0]) })}</p>
    <ul class="zahlen" data-wunsch-zahlen>
      {#each keys as k (k)}
        <li data-wunsch-zeile={k}><span>{namen[k]}</span> <b class="num {tone(letzter(linie(k)))}">{pct(letzter(linie(k)))}</b></li>
      {/each}
    </ul>
    <LineChart id="wunschindex" {cols} {series} {readout} {table} label={t('Wish list against the index')} height={200} hint={t('Point at the lines, or touch them and slide, to read the day and the change.')} />
    <ul class="legende">
      {#each keys as k (k)}
        <li><svg class="muster" viewBox="0 0 36 8" aria-hidden="true"><path d="M0 4H36" style:stroke={FARBE[k]} stroke-dasharray={DASH[k] || undefined} /></svg> {namen[k]}</li>
      {/each}
    </ul>
    {#if !kurve.indizes.welt}<p class="muted small" data-welt-fehlt>{t('The world fund has no prices right now; the SMI is shown.')}</p>{/if}
  {:else}
    <p class="muted" data-wunsch-index-leer>{t('The chart needs the wish list with its first entries and the price history.')}</p>
  {/if}
</section>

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
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .zahlen {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .zahlen li {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
  }
  .legende {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-3);
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: var(--fs-small);
  }
  .muster {
    width: 36px;
    height: 8px;
    vertical-align: middle;
    fill: none;
    stroke-width: 2;
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
</style>
