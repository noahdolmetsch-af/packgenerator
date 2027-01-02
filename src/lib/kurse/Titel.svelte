<script>
  /**
   * «Kursblick» Titel-Seite (Noah 01.12.2026 «A mit Veränderung gegenüber Vortag und mit Diagramm aus C»): #/kurse/titel/<id>
   * for gold, the SMI and every title of «Märkte». On top the close and the change; then the «Price history» («Kursverlauf»):
   * the title, gold and the SMI on one chart, every line 100 on the reference day, the period 3 months, 12 months or 5 years, up to
   * five lines (more titles can be switched on). A slider moves the day the lines are 100 on: only the view changes, it goes back
   * when the page is left, and «Save as reference day» makes it the new reference day (with Undo). Only numbers, no advice.
   * reihen: gold, usdchf, smi from the page; goldChf: gold in francs per kg; arg: the id of the page.
   */
  import { onMount, untrack } from 'svelte';
  import { TrendingUp, ArrowLeft, ArrowRight } from '@lucide/svelte';
  import Empty from '../ui/Empty.svelte';
  import Seg from '../ui/Seg.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import Linien from './Linien.svelte';
  import Hintergrund from './Hintergrund.svelte';
  import Analysen from './Analysen.svelte';
  import Notiz from './Notiz.svelte';
  import { aufHundertAn, umschalten, wirklicherZeitraum, VERLAUF_ZEITRAEUME, MAX_LINIEN } from './vergleich.js';
  import { ladeReihe } from './laden.js';
  import { backBy } from './rechnen.js';
  import { zahl, vorzeichen, tagKurz, tagText, ton } from './format.js';
  import { MAERKTE_KEY, lies, titelName, reihenId } from './maerkte.js';
  import { aenderung, ANSICHTEN } from './liste.js';

  let { reihen = {}, goldChf = [], referenz, onreferenz, arg = '', onname } = $props();

  let st = $state.raw(lies(null));
  let geladen = $state(false);
  let titelReihen = $state.raw({});
  let wahl = $state.raw(null); // the ids of the lines on the chart
  let voll = $state(false);
  let zeit = $state('jahr');
  let schieber = $state(null); // a day the person slid to, or null (the reference day counts)

  const smi = $derived(reihen.smi?.points ?? []);
  const answerOf = (x) => titelReihen[reihenId(x.symbol)];
  // everything that can be drawn: gold, the SMI and the titles of «Märkte» whose prices came
  const kandidaten = $derived([
    { id: 'gold', name: t('Gold'), points: goldChf },
    { id: 'smi', name: t('SMI'), points: smi },
    ...st.titel.map((x) => ({ id: x.id, name: titelName(x, answerOf(x)?.name, t), symbol: x.symbol, art: x.art, points: answerOf(x)?.points ?? null, answer: answerOf(x) })),
  ]);
  const selbst = $derived(kandidaten.find((k) => k.id === arg) ?? null);
  // the page names the title in its big title (Kursblick aufräumen, Noah «1a» 19.12.2026): «Gold», «Nestlé» instead of «Today»
  $effect(() => onname?.(selbst?.name ?? ''));
  const aktiv = $derived((wahl ?? []).map((id) => kandidaten.find((k) => k.id === id)).filter((k) => k?.points?.length >= 2));
  const namen = $derived(Object.fromEntries(kandidaten.map((k) => [k.id, k.name])));
  const ende = $derived(aktiv.reduce((m, k) => (k.points[k.points.length - 1][0] > m ? k.points[k.points.length - 1][0] : m), ''));
  const basis = $derived(schieber ?? referenz);
  const wz = $derived(ende ? wirklicherZeitraum(ende, basis, zeit) : { period: VERLAUF_ZEITRAEUME[1], sprung: false });
  const anfang = $derived(ende ? backBy(ende, wz.period) : '');
  const ergebnis = $derived(aufHundertAn(aktiv.map((k) => ({ id: k.id, points: k.points })), anfang, basis));
  // the days of the slider: the days of the title (or gold) on the chart
  const tage = $derived.by(() => {
    const quelle = (selbst?.points?.length >= 2 ? selbst.points : goldChf) ?? [];
    return quelle.filter((p) => p[0] >= anfang).map((p) => p[0]);
  });
  const schieberIndex = $derived.by(() => {
    let k = 0;
    tage.forEach((d, i) => {
      if (d <= basis) k = i;
    });
    return k;
  });

  async function laden(ids) {
    const todo = st.titel.filter((x) => ids.includes(x.id) && titelReihen[reihenId(x.symbol)] === undefined);
    await Promise.all(
      todo.map(async (x) => {
        const id = reihenId(x.symbol);
        let r = null;
        try {
          r = await ladeReihe(id);
        } catch {
          r = null;
        }
        titelReihen = { ...titelReihen, [id]: r };
      }),
    );
  }
  onMount(async () => {
    try {
      st = lies((await db.settings.get(MAERKTE_KEY))?.value);
    } catch {
      /* nothing saved: the suggestions */
    }
    geladen = true;
    wahl = [...new Set([arg, 'gold', 'smi'])].slice(0, MAX_LINIEN);
  });
  $effect(() => {
    const ids = wahl;
    if (!geladen || !ids) return;
    untrack(() => laden(ids));
  });

  function schalte(id) {
    const r = umschalten(wahl ?? [], id);
    wahl = r.wahl;
    voll = r.voll;
  }
  function saveBasis() {
    const prev = referenz;
    const tag = schieber;
    if (!tag || tag === prev) return;
    onreferenz(tag);
    schieber = null;
    offerDone(t('Reference day set to {day}.', { day: tagKurz(tag) }), () => onreferenz(prev));
  }

  const dec = (v) => (v >= 1000 ? 0 : 2);
  const tone = (v) => (v ? ton(v.pct, 1) : '');
  const preis = $derived.by(() => {
    if (!selbst?.points?.length) return '';
    const last = selbst.points[selbst.points.length - 1];
    if (selbst.id === 'gold') return `CHF ${zahl(last[1], 0)}`;
    if (selbst.id === 'smi') return zahl(last[1], 0);
    return `${selbst.answer?.currency ? `${selbst.answer.currency} ` : ''}${zahl(last[1], dec(last[1]))}`;
  });
  const einheit = $derived(selbst?.id === 'gold' ? t('CHF per kg') : selbst?.id === 'smi' ? t('points') : (selbst?.symbol ?? ''));
  const stand = $derived(selbst?.points?.length ? selbst.points[selbst.points.length - 1][0] : '');
  const zeilen = $derived(ANSICHTEN.filter((a) => a.key !== 'einkauf').map((a) => ({ a, v: selbst?.points ? aenderung(selbst.points, a.key, { referenz }) : null })));
  const labelOf = (a) => (a.key === 'quartal' ? t('3 months') : a.key === 'jahr' ? t('12 months') : t(a.name));
  // the chips of the titles: the first eight and the chosen ones, the rest behind «More titles» (Impeccable-Test Kursblick 01.01.2027, F10)
  let alleLinien = $state(false);
  const sichtbar = $derived(alleLinien ? kandidaten : kandidaten.filter((k, i) => i < 8 || (wahl ?? []).includes(k.id)));
  const zeitName = (p) => (p.key === 'quartal' ? t('3 months') : p.key === 'jahr' ? t('12 months') : p.key === 'y5' ? t('5 years') : t('{n} years', { n: p.n }));
</script>

<div class="titel" data-titel-seite>
  <p class="zurueck"><a href="#/kurse" data-zurueck><ArrowLeft size={16} aria-hidden="true" /> {t('Back to the list')}</a></p>

  {#if !geladen}
    <p class="muted" role="status">{t('Fetching prices …')}</p>
  {:else if !selbst}
    <Empty icon={TrendingUp} title={t('This title is not in your list')} text={t('It may have been deleted under Markets. Go back to the list and choose another one.')} action={{ label: t('Back to the list'), onclick: () => (location.hash = '#/kurse') }} />
  {:else}
    <section class="card t-kopf" data-titel-kopf>
      <h2>{selbst.name}</h2>
      {#if preis}
        <p class="gross num" data-titel-preis>{preis} <small>{einheit}</small></p>
        <p class="muted small">{t('Close of {day}', { day: tagText(stand) })}</p>
      {:else if selbst.answer === null}
        <p class="muted" data-fehlt>{t('No prices right now')}</p>
      {:else}
        <p class="muted" role="status">{t('Fetching prices …')}</p>
      {/if}
      {#if selbst.points?.length >= 2}
        <dl class="t-aend" data-titel-aend>
          {#each zeilen as { a, v } (a.key)}
            <div data-aend={a.key}><dt>{labelOf(a)}</dt><dd class="num {tone(v)}">{v ? `${vorzeichen(v.pct, 1)} %` : '–'}{#if v?.kurz}{' '}<small class="muted">{t('since {day}', { day: tagKurz(v.from[0]) })}</small>{/if}</dd></div>
          {/each}
        </dl>
      {/if}
      {#if selbst.id === 'gold'}<a class="btn sm t-gold-weg" href="#/kurse/gold" data-gold-seite>{t('Reference value, table and sale calculator')} <ArrowRight size={14} aria-hidden="true" /></a>{/if}
      {#key selbst.id}<Notiz id={selbst.id} name={selbst.name} />{/key}
    </section>

    <section class="card t-verlauf" data-kursverlauf aria-labelledby="t-vh">
      <h2 id="t-vh">{t('Price history')}</h2>
      <Seg label={t('Period')} value={wz.period.key} options={VERLAUF_ZEITRAEUME.filter((p) => p.zeigen || p.key === wz.period.key).map((p) => ({ key: p.key, name: zeitName(p) }))} onchange={(k) => (zeit = k)} />
      {#if wz.sprung}<p class="muted small" data-sprung>{t('The day the lines start at 100 lies further back, so the chart shows {p}.', { p: zeitName(wz.period) })}</p>{/if}

      {#if ergebnis.linien.length >= 1}
        <Linien {ergebnis} {namen} onweg={schalte} geschichte />
      {:else}
        <p class="muted small">{t('Not enough prices for a line yet.')}</p>
      {/if}

      <div class="t-schieber" data-schieber>
        <label for="t-sl">{t('All lines are 100 on {day}.', { day: tagKurz(basis) })}</label>
        {#if tage.length > 1}
          <input id="t-sl" type="range" min="0" max={tage.length - 1} step="1" value={schieberIndex} oninput={(e) => (schieber = tage[Number(e.currentTarget.value)])} aria-valuetext={tagKurz(basis)} />
        {/if}
        <p class="muted small">{t('Slide to look from another day. Only the view changes, nothing is saved unless you tap the button.')}</p>
        {#if schieber && schieber !== referenz}
          <div class="t-knoepfe">
            <button type="button" class="btn hi" onclick={saveBasis} data-als-referenz>{t('Save as reference day')}</button>
            <button type="button" class="btn" onclick={() => (schieber = null)} data-zurueck-referenz>{t('Back to the reference day')}</button>
          </div>
        {/if}
      </div>

      <div class="t-linien" role="group" aria-label={t('Lines in the chart')} data-linien-wahl>
        <span class="t-etikett">{t('Lines in the chart')}</span>
        <div class="t-chips">
          {#each sichtbar as k (k.id)}
            <button type="button" class="t-chip" aria-pressed={(wahl ?? []).includes(k.id)} disabled={k.answer === null} onclick={() => schalte(k.id)}>{k.name}</button>
          {/each}
          {#if kandidaten.length > sichtbar.length}
            <button type="button" class="t-chip t-mehr" onclick={() => (alleLinien = true)} data-linien-mehr>{t('More titles ({n})', { n: kandidaten.length - sichtbar.length })}</button>
          {/if}
        </div>
        {#if voll}<p class="muted small" role="status">{t('At most {n} titles can be compared at once.', { n: MAX_LINIEN })}</p>{/if}
      </div>
    </section>

    <Analysen titel={selbst} {reihen} />

    <Hintergrund titel={selbst} {smi} gold={goldChf} />

    {#if selbst.symbol && selbst.id !== 'gold'}
      <p class="muted small t-weiter"><a href="#/kurse/maerkte">{t('Change, move or delete this title under Markets')}</a></p>
    {/if}
  {/if}
</div>

<style>
  .titel {
    display: grid;
    gap: var(--sp-4);
  }
  .zurueck {
    margin: 0;
  }
  .zurueck a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
  }
  .t-kopf,
  .t-verlauf {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  .t-kopf h2,
  .t-verlauf h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .gross {
    margin: 0;
    font-size: var(--fs-num);
    font-weight: 700;
    line-height: 1.1;
  }
  .gross small {
    font-size: var(--fs-small);
    font-weight: 400;
    color: var(--ink-2);
  }
  .t-aend {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .t-aend div {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
  }
  .t-aend dt,
  .t-aend dd {
    margin: 0;
  }
  .t-schieber {
    display: grid;
    gap: var(--sp-2);
  }
  .t-schieber input[type='range'] {
    width: 100%;
    min-height: var(--tap);
    accent-color: var(--accent);
  }
  .t-knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .t-linien {
    display: grid;
    gap: var(--sp-1);
  }
  .t-etikett {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .t-chips {
    display: flex;
    gap: var(--sp-2);
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .t-chips::-webkit-scrollbar {
    display: none;
  }
  .t-chip {
    flex: 0 0 auto;
    min-height: var(--tap);
    padding: 4px 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--ink-2);
    font: 500 var(--fs-body)/1.2 var(--font-body);
    white-space: nowrap;
    cursor: pointer;
  }
  .t-chip:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .t-chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
    font-weight: 600;
  }
  .t-gold-weg {
    justify-self: start;
  }
  .t-weiter {
    margin: 0;
  }
  /* on a wide screen the chips wrap instead of swiping */
  @media (min-width: 700px) {
    .t-chips {
      flex-wrap: wrap;
      overflow-x: visible;
    }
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
