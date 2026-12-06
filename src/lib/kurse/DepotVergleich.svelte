<script>
  /**
   * «Kursblick» Portfolio (Noah 24.11.2026 «zwei Depots nebeneinander vergleichen»): the chosen portfolio next to another one of the
   * person: value, cash, paid in and profit side by side, and one chart of the profit over time (positions now minus what was paid in net).
   * jr: the journal; basis: the price series the page has; aId: the portfolio shown above. Only what was written down, no advice.
   */
  import Seg from '../ui/Seg.svelte';
  import LineChart from '../charts/LineChart.svelte';
  import { t } from '../i18n.svelte.js';
  import { rechne, bewerteRechnung, kasse as kasseVon, verlauf } from './journal.js';
  import { preiseChf, schlussAm } from './preise.js';
  import { zahl, vorzeichen, tagKurz, tagText, tagMitte } from './format.js';

  let { jr, basis = {}, aId } = $props();

  const andere = $derived(jr.depots.filter((d) => d.id !== aId));
  let wahl = $state('');
  const bId = $derived(andere.some((d) => d.id === wahl) ? wahl : (andere[0]?.id ?? ''));
  const A = $derived(jr.depots.find((d) => d.id === aId));
  const B = $derived(jr.depots.find((d) => d.id === bId));
  const name = (d) => (d.art === 'uebung' ? `${d.name} · ${t('Practice')}` : d.name);
  const chf = (v, dec = 0) => `CHF ${zahl(v, dec)}`;

  function zahlen(d) {
    const r = rechne(d.eintraege);
    const w = bewerteRechnung(r, preiseChf(Object.keys(r.positionen), basis));
    return { w, kasse: kasseVon(d, r) };
  }
  const za = $derived(A ? zahlen(A) : null);
  const zb = $derived(B ? zahlen(B) : null);
  const zeilen = $derived(
    za && zb
      ? [
          { key: 'wert', label: t('Positions now'), a: za.w.fehlt.length ? null : za.w.wert, b: zb.w.fehlt.length ? null : zb.w.wert, f: (v) => chf(v) },
          ...(za.kasse != null || zb.kasse != null ? [{ key: 'kasse', label: t('Cash'), a: za.kasse, b: zb.kasse, f: (v) => chf(v) }] : []),
          { key: 'eingesetzt', label: t('Paid in total'), a: za.w.eingesetzt, b: zb.w.eingesetzt, f: (v) => chf(v) },
          { key: 'gesamt', label: t('Profit or loss'), a: za.w.gesamt, b: zb.w.gesamt, f: (v) => `${vorzeichen(v, 0)} CHF`, ton: true },
          { key: 'pct', label: t('Change in percent'), a: za.w.gesamtPct, b: zb.w.gesamtPct, f: (v) => `${vorzeichen(v, 1)} %`, ton: true },
        ]
      : [],
  );
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : 'down');

  // the chart: the days of the gold series (a business day each) from the first entry of the two on, at most about 160 columns
  const kurve = $derived.by(() => {
    if (!A || !B) return null;
    const erste = [...A.eintraege, ...B.eintraege].map((e) => e.tag).sort()[0];
    const alle = (basis.gold?.points ?? []).map((p) => p[0]).filter((d) => erste && d >= erste);
    if (alle.length < 2) return null;
    const schritt = Math.ceil(alle.length / 160);
    const tage = alle.filter((_, i) => i % schritt === 0 || i === alle.length - 1);
    const preisAm = (titel, tag) => schlussAm(titel, tag, basis)?.preis ?? null;
    const linie = (d) => {
      const v = verlauf(d.eintraege, tage, preisAm);
      const nachTag = new Map((v?.tage ?? []).map((tag, i) => [tag, v.wert[i] - v.netto[i]]));
      return tage.map((tag) => nachTag.get(tag) ?? null);
    };
    return { tage, a: linie(A), b: linie(B) };
  });
  const cols = $derived((kurve?.tage ?? []).map((d, i, all) => ({ key: d, x: i === 0 || i === all.length - 1 ? tagKurz(d) : all.length > 8 && i === Math.floor((all.length - 1) / 2) ? tagMitte(d, true) : '' })));
  const series = $derived(kurve ? [{ key: 'a', color: 'var(--accent)', v: kurve.a }, { key: 'b', color: 'var(--bad)', dash: '8 5', v: kurve.b }] : []);
  const unik = $derived(A && B && A.name === B.name ? [`${A.name} (1)`, `${B.name} (2)`] : [A?.name ?? '', B?.name ?? '']);
  const readout = (i) => ({
    title: tagText(kurve.tage[i]),
    items: [
      { label: unik[0], value: kurve.a[i] == null ? '–' : zahl(kurve.a[i], 0), color: 'var(--accent)' },
      { label: unik[1], value: kurve.b[i] == null ? '–' : zahl(kurve.b[i], 0), color: 'var(--bad)' },
    ],
  });
  const table = $derived(
    kurve
      ? {
          head: [t('Day|kurs'), unik[0], unik[1]],
          rows: kurve.tage.map((d, i) => ({ key: d, cells: [tagText(d), kurve.a[i] == null ? '–' : zahl(kurve.a[i], 0), kurve.b[i] == null ? '–' : zahl(kurve.b[i], 0)] })).reverse(),
        }
      : null,
  );
</script>

{#if andere.length && A && B}
  <section class="card p-karte" data-vergleich-depots>
    <h2>{t('Compare portfolios')}</h2>
    <Seg label={t('Compare with')} value={bId} options={andere.map((d) => ({ key: d.id, name: name(d) }))} onchange={(k) => (wahl = k)} />
    <table class="vgl num">
      <thead>
        <tr><th scope="col"><span class="kv-sr">{t('Figure')}</span></th><th scope="col">{A.name}</th><th scope="col">{B.name}</th></tr>
      </thead>
      <tbody>
        {#each zeilen as z (z.key)}
          <tr data-vergleich-zeile={z.key}>
            <th scope="row">{z.label}</th>
            <td class={z.ton ? tone(z.a) : ''}>{z.a == null ? '–' : z.f(z.a)}</td>
            <td class={z.ton ? tone(z.b) : ''}>{z.b == null ? '–' : z.f(z.b)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    {#if kurve}
      <figure class="kurve" data-vergleich-kurve>
        <figcaption class="muted small">{t('Profit over time: positions now minus what was paid in, in francs')}</figcaption>
        <LineChart id="depotvergleich" {cols} {series} {readout} {table} label={t('Profit of two portfolios over time')} height={200} maxTop={0} hint={t('Point at the lines, or touch them and slide, to read the day and the value of each.')} />
        <ul class="legende">
          <li><svg class="muster" viewBox="0 0 36 8" aria-hidden="true"><path d="M0 4H36" style:stroke="var(--accent)" /></svg> {A.name}</li>
          <li><svg class="muster" viewBox="0 0 36 8" aria-hidden="true"><path d="M0 4H36" style:stroke="var(--bad)" stroke-dasharray="8 5" /></svg> {B.name}</li>
        </ul>
      </figure>
    {:else}
      <p class="muted small">{t('The chart needs at least one entry and the price history.')}</p>
    {/if}
  </section>
{/if}

<style>
  .vgl {
    width: 100%;
    border-collapse: collapse;
    margin: var(--sp-3) 0;
    font-size: var(--fs-small);
  }
  .vgl th,
  .vgl td {
    padding: var(--sp-1) var(--sp-2);
    text-align: right;
    border-bottom: 1px solid var(--line);
  }
  .vgl th:first-child {
    text-align: left;
    font-weight: normal;
    color: var(--ink-2);
  }
  .kurve {
    margin: 0;
  }
  .kv-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .legende {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-3);
    list-style: none;
    margin: var(--sp-2) 0 0;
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
    color: var(--good, var(--accent));
  }
  .down {
    color: var(--bad);
  }
</style>
