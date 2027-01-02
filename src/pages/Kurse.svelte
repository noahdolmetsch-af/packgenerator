<script>
  /**
   * «Kursblick» (Noah 22.11.2026 «ja»; plan: docs/releases/kursblick.md): the small app for the daily prices of gold,
   * the SMI and more. Six views: Today (#/kurse, the list; #/kurse/titel/<id> a title with its price history), Gold (#/kurse/gold, with gold after inflation), Decision (#/kurse/entscheidung: trend, position and an own buying rule for gold, src/lib/kurse/Entscheidung.svelte), Markets (#/kurse/maerkte: the titles the person
   * follows, src/lib/kurse/Maerkte.svelte), My numbers (#/kurse/bestand: holdings with profit or loss and goals, private, src/lib/kurse/Meins.svelte)
   * and Sources (#/kurse/quellen).
   * The closing price of the day before comes from the server (api/lake.js ?action=kurse), the last answer stays on the
   * device (src/lib/kurse/laden.js). Gold is shown in francs per kilogram against the reference day (1 Nov 2026, a
   * Sunday: the last close before it) and with what a sale would bring (price minus the dealer's deduction, 2 % as a
   * suggestion). Every number says which day it is from and when it was fetched. No advice: only numbers.
   */
  import { onMount } from 'svelte';
  import { TrendingUp, RefreshCw } from '@lucide/svelte';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import Verlauf from '../lib/kurse/Verlauf.svelte';
  import Zeitraum from '../lib/kurse/Zeitraum.svelte';
  import Maerkte from '../lib/kurse/Maerkte.svelte';
  import Meins from '../lib/kurse/Meins.svelte';
  import GoldReal from '../lib/kurse/GoldReal.svelte';
  import Referenzwert from '../lib/kurse/Referenzwert.svelte';
  import Liste from '../lib/kurse/Liste.svelte';
  import Wochenblick from '../lib/kurse/Wochenblick.svelte';
  import Wochensatz from '../lib/kurse/Wochensatz.svelte';
  import Titel from '../lib/kurse/Titel.svelte';
  import GoldTabelle from '../lib/kurse/GoldTabelle.svelte';
  import Entscheidung from '../lib/kurse/Entscheidung.svelte';
  import Portfolio from '../lib/kurse/Portfolio.svelte';
  import Ideen from '../lib/kurse/Ideen.svelte';
  import { db } from '../lib/db.js';
  import { t } from '../lib/i18n.svelte.js';
  import { miniAppOf } from '../lib/miniapps.js';
  import { ladeReihe } from '../lib/kurse/laden.js';
  import { PERIODS, REFERENZ_STANDARD, ABSCHLAG_STANDARD, FORMEN, goldChfKg, verkaufswert, backBy, ab, zeile } from '../lib/kurse/rechnen.js';
  import { zahl, tagText, tagKurz, stundeText, vorzeichen, ton } from '../lib/kurse/format.js';
  import { vortag } from '../lib/kurse/liste.js';
  import { quellName } from '../lib/kurse/quellen.js';
  import Cols from '../lib/ui/Cols.svelte';
  import '../lib/ich/ich.css';

  let { sub = '', arg = '' } = $props();
  // Noah 06.12.2026 «3a»: four tabs (Start, Gold, My investments, Sources); since 13.12.2026 «1a» a fifth, Ideas (#/kurse/ideen). The old addresses stay valid and show the same content:
  // #/kurse/entscheidung is the end of the Gold page, #/kurse/portfolio, /wunschliste and /bestand are the three parts of «My investments».
  const VIEW_NAME = { heute: 'Today|kurs', titel: 'Today|kurs', gold: 'Gold', maerkte: 'Markets|kurs', anlagen: 'My investments|kurs', ideen: 'Ideas for firms|kurs', quellen: 'Sources|kurs' };
  const TEILE = { depot: 'Portfolio|kurs', wunschliste: 'Wish list|kurs', zahlen: 'My numbers|kurs' };
  const ALT = { portfolio: 'depot', wunschliste: 'wunschliste', bestand: 'zahlen' };
  const view = $derived(sub === 'titel' ? 'titel' : sub === 'gold' || sub === 'entscheidung' ? 'gold' : sub === 'quellen' ? 'quellen' : sub === 'ideen' ? 'ideen' : sub === 'maerkte' ? 'maerkte' : sub === 'anlagen' || Object.hasOwn(ALT, sub) ? 'anlagen' : 'heute');
  const teil = $derived(Object.hasOwn(ALT, sub) ? ALT[sub] : Object.hasOwn(TEILE, arg) ? arg : 'depot');
  // the tab that is lit: only the one you are on. A title, the markets and the sources lie behind Start but are not a tab of their own, so no tab is lit
  // there (Noah «a» 01.01.2027, Impeccable-Test Kursblick F10; before: Tageskurse stayed lit). The line «Fetched … · Sources» at the end of every view
  // leads to the sources, #/kurse/quellen stays valid, a tap on «Tageskurse» goes back to Start.
  const tab = $derived(view === 'titel' || view === 'maerkte' || view === 'quellen' ? '' : view);
  // the big title: the view's name, on a title's page the title itself («Gold», «Nestlé»); «Kursblick» stays in the path
  const titel = $derived(view === 'heute' ? t('Kursblick') : view === 'titel' && titelName ? titelName : t(VIEW_NAME[view]));
  // every view says what it is for in its own words (Impeccable-Test Kursblick 01.01.2027, F10); the start keeps the sentence of the app
  const SUB = {
    heute: 'Prices, gold and your investments. Only observations.',
    titel: 'The price history of one title. Only observations.',
    gold: 'Gold in francs per kilogram: today against earlier, and what a sale brings.',
    maerkte: 'The titles you follow, in groups.',
    anlagen: 'What you own and what you wrote down. Stays on your devices.',
    ideen: 'Branches and firms to look at. Only observations.',
    quellen: 'Where the prices come from and when they were fetched.',
  };
  const inMini = typeof location !== 'undefined' && !!miniAppOf(location.pathname);
  const NAMES = { gold: 'Gold', smi: 'SMI', usdchf: 'USD/CHF' };

  let reihen = $state({}); // id → answer
  let fehler = $state(false);
  let laedt = $state(true);
  // the line at the end of the start page begins with a year (Kursblick aufräumen, Noah «1a» 19.12.2026): a line over one day is two dots
  let zeitraum = $state(PERIODS.find((p) => p.key === 'year') ?? PERIODS[0]);
  let titelName = $state(''); // the name of the title whose page is open (#/kurse/titel/<id>), for the big title
  let chart = $state('gold');
  let goldZeile = $state(zeile(1, 'm')); // the row of the gold table whose line is drawn
  let referenz = $state(REFERENZ_STANDARD);
  let abschlag = $state(ABSCHLAG_STANDARD);
  let form = $state('bar');
  let menge = $state(1000); // grams
  let gebuehr = $state(0);

  async function lade(force = false) {
    laedt = true;
    fehler = false;
    const ids = ['gold', 'usdchf', 'smi'];
    const res = await Promise.allSettled(ids.map((id) => ladeReihe(id, { force })));
    const next = {};
    res.forEach((r, i) => {
      if (r.status === 'fulfilled') next[ids[i]] = r.value;
    });
    reihen = next;
    fehler = !next.gold || !next.usdchf;
    laedt = false;
  }
  onMount(() => {
    db.settings.get('kurse.referenz').then((r) => r?.value && (referenz = r.value)).catch(() => {});
    db.settings.get('kurse.abschlag').then((r) => r?.value != null && (abschlag = Number(r.value))).catch(() => {});
    lade();
  });

  const saveSetting = (key, value) => db.settings.put({ key, value }).catch(() => {});
  const goldChf = $derived(reihen.gold && reihen.usdchf ? goldChfKg(reihen.gold.points, reihen.usdchf.points) : []);
  const smi = $derived(reihen.smi?.points ?? []);
  const wert = $derived(goldChf.length ? goldChf[goldChf.length - 1] : null);
  const stand = $derived(reihen.gold ? stundeText(reihen.gold.fetchedAt) : '');
  const alt = $derived(Object.values(reihen).some((r) => r.alt));
  // the line shows the period that is chosen, not more (a week is a week)
  const von = (last) => backBy(last, zeitraum);
  const periodStart = $derived(wert ? von(wert[0]) : '');
  const chartPoints = $derived(chart === 'gold' ? ab(goldChf, periodStart) : ab(smi, smi.length ? von(smi[smi.length - 1][0]) : ''));
  const menge1 = $derived(Math.max(0, Number(menge) || 0));
  const boerse = $derived(wert ? (wert[1] * menge1) / 1000 : 0);
  const netto = $derived(wert ? verkaufswert(boerse, abschlag, gebuehr) : 0);
  const goldStart = $derived(wert ? backBy(wert[0], goldZeile) : '');
  const goldName = $derived(t(UNIT[goldZeile.unit][goldZeile.n === 1 ? 0 : 1], { n: goldZeile.n }));

  const UNIT = { d: ['{n} day', '{n} days'], w: ['{n} week', '{n} weeks'], m: ['{n} month', '{n} months'], y: ['{n} year', '{n} years'] };
  const go = (h) => (location.hash = h);
  // the old address of the decision lands on its place at the end of the Gold page
  $effect(() => {
    if (sub === 'entscheidung' && view === 'gold' && !laedt) setTimeout(() => document.getElementById('entscheidung')?.scrollIntoView?.({ block: 'start' }), 0);
  });
  function setForm(k) {
    form = k;
    const f = FORMEN.find((x) => x.key === k);
    if (f) setAbschlag(f.abschlag);
  }
  function setAbschlag(v) {
    abschlag = Math.min(50, Math.max(0, Number(v) || 0));
    saveSetting('kurse.abschlag', abschlag);
  }
  function setReferenz(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    referenz = v;
    saveSetting('kurse.referenz', v);
  }
</script>

<div class="ich-page kurse" class:breit={view === 'heute' || view === 'gold' || (view === 'anlagen' && teil !== 'zahlen')} data-kurse>
  <!-- Test «App aus einem Guss» F2: the big title names the view («Gold», «Märkte»), Kursblick stands in the path and in the browser tab -->
  <VeloHead crumbs={inMini || view === 'heute' ? [] : [{ label: t('Kursblick'), href: '#/kurse' }]} title={titel} here={titel} tabName={view === 'heute' ? undefined : `${titel} · ${t('Kursblick')}`} sub={t(SUB[view] ?? SUB.heute)} />

  {#if !inMini}
    <div class="kseg">
      <Seg label={t('View')} value={tab} options={[{ key: 'heute', name: t('Today|kurs') }, { key: 'gold', name: t('Gold') }, { key: 'anlagen', name: t('My investments|kurs') }, { key: 'ideen', name: t('Ideas|kurs') }]} onchange={(k) => go(k === 'heute' ? '#/kurse' : `#/kurse/${k}`)} />
    </div>
  {/if}

  {#if view === 'ideen'}
    <Ideen {reihen} />
  {:else if view === 'maerkte'}
    <Maerkte {zeitraum} onzeitraum={(p) => (zeitraum = p)} />
  {:else if view === 'anlagen'}
    <div class="kseg">
      <Seg label={t('Part|kurs')} value={teil} options={Object.entries(TEILE).map(([key, name]) => ({ key, name: t(name) }))} onchange={(k) => go(`#/kurse/anlagen/${k}`)} />
    </div>
    {#if teil === 'depot'}
      <Portfolio {reihen} {goldChf} />
    {:else if teil === 'wunschliste'}
      <Portfolio {reihen} {goldChf} modus="wunsch" />
    {:else}
      <Meins {reihen} />
    {/if}
  {:else if laedt && !wert}
    <p class="muted" role="status">{t('Fetching prices …')}</p>
  {:else if fehler && !wert}
    <Empty icon={TrendingUp} title={t('No prices right now')} text={t('The price service does not answer and nothing is saved on this device yet. Try again in a moment.')} action={{ label: t('Try again'), onclick: () => lade(true) }} />
  {:else if view === 'heute'}
    <!-- On a computer two columns (Kursblick aufräumen, Noah «1a» 19.12.2026): the sentence and the list on the left, the week in numbers,
         the goals and the line on the right; on a phone one column in the same order. The reference value stands on the Gold tab only. -->
    <Cols min={420} gap="var(--sp-4)" rowGap="var(--sp-4)" data-spalten>
      <div class="k-spalte">
        <Wochensatz {reihen} {goldChf} {referenz} />
        <Liste {reihen} {goldChf} {referenz} />
      </div>
      <div class="k-spalte">
        <Wochenblick {reihen} {goldChf} />
        <Meins modus="heute" {reihen} />
        <section class="k-zeit">
          <h2 class="h2">{t('Period of the chart')}</h2>
          <Zeitraum value={zeitraum} onchange={(p) => (zeitraum = p)} />
          <div class="kseg">
            <Seg label={t('Chart')} value={chart} options={[{ key: 'gold', name: t('Gold') }, { key: 'smi', name: t('SMI') }]} onchange={(k) => (chart = k)} />
          </div>
          <Verlauf points={chartPoints} label={chart === 'gold' ? t('Gold in CHF per kg') : t('SMI')} dec={0} geschichte />
        </section>
      </div>
    </Cols>
  {:else if view === 'titel'}
    <Titel {reihen} {goldChf} {referenz} onreferenz={setReferenz} {arg} onname={(n) => (titelName = n)} />
  {:else if view === 'gold'}
    <!-- The page starts with the price (Impeccable-Test Kursblick 01.01.2027, F4): the reference value is a form, the price is what the person came for -->
    {#if wert}
      {@const vt = vortag(goldChf)}
      <section class="k-heute" data-gold-heute>
        <p class="big num" data-gold-preis>{zahl(wert[1], 0)} <small class="muted">{t('CHF per kg')}</small></p>
        <p class="muted small">{t('Close of {day}', { day: tagText(wert[0]) })}{#if vt}{' · '}{t('Previous day')} <span class={ton(vt.pct, 1)}>{vorzeichen(vt.pct, 1)} %</span>{/if}</p>
      </section>
    {/if}
    <!-- On a computer two columns: the value, the table and its line on the left, the sale, inflation and the decision on the right -->
    <Cols min={420} gap="var(--sp-4)" rowGap="var(--sp-4)" data-spalten>
      <div class="k-spalte">
        <Referenzwert {goldChf} {referenz} onreferenz={setReferenz} />

        <GoldTabelle {goldChf} value={goldZeile} onchange={(p) => (goldZeile = p)} />

        <section class="k-zeit" data-gold-verlauf>
          <h2 class="h2">{t('Line over {p}', { p: goldName })}</h2>
          <Verlauf points={ab(goldChf, goldStart)} label={t('Gold in CHF per kg')} geschichte />
        </section>
      </div>
      <div class="k-spalte">
        <section class="card k-card" data-rechner>
          <h2>{t('What a sale brings')}</h2>
          <p class="big num" data-netto>CHF {zahl(netto, 0)}</p>
          <p class="muted">{t('Gold at the close of {day}: CHF {p} per kg', { day: tagText(wert[0]), p: zahl(wert[1], 0) })}</p>
          <div class="kseg">
            <Seg label={t('Form')} value={form} options={[{ key: 'bar', name: t('Bar') }, { key: 'coin', name: t('Coins') }, { key: 'scrap', name: t('Scrap gold') }]} onchange={setForm} />
          </div>
          <p class="muted small">{t('The deduction is a suggestion for the form; change it to what your dealer says.')}</p>
          <div class="felder">
            <label>{t('Amount in grams')} <input class="inp num" type="number" inputmode="decimal" min="0" bind:value={menge} /></label>
            <label>{t('Dealer deduction in %')} <input class="inp num" type="number" inputmode="decimal" min="0" max="50" step="0.5" value={abschlag} onchange={(e) => setAbschlag(e.currentTarget.value)} data-abschlag /></label>
            <label>{t('Fee in CHF')} <input class="inp num" type="number" inputmode="decimal" min="0" bind:value={gebuehr} /></label>
          </div>
          <dl class="rech">
            <div><dt>{t('Value at the exchange')}</dt><dd class="num">CHF {zahl(boerse, 0)}</dd></div>
            <div><dt>{t('Dealer deduction')}</dt><dd class="num">− CHF {zahl(boerse * (abschlag / 100), 0)}</dd></div>
            {#if Number(gebuehr) > 0}<div><dt>{t('Fee')}</dt><dd class="num">− CHF {zahl(Number(gebuehr), 0)}</dd></div>{/if}
            <div class="sum"><dt>{t('A sale brings')}</dt><dd class="num">CHF {zahl(netto, 0)}</dd></div>
          </dl>
        </section>

        <GoldReal {goldChf} />

        <div id="entscheidung" data-entscheidung>
          <h2 class="h2 k-teil">{t('Decision|kurs')}</h2>
          <Entscheidung {goldChf} />
        </div>
      </div>
    </Cols>
  {:else}
    <section class="card k-card" data-quellen>
      <h2>{t('Where the prices come from')}</h2>
      <p>{t('Stooq and Yahoo Finance, free and unofficial. They are meant for private use and can change or stop without notice; that is why every price has two sources and says which day it is from.')}</p>
      <p>{t('For the dollar rate the European Central Bank is a third source, for Bitcoin and Ether CoinGecko is a second one.')}</p>
      <p>{t('The prices are fetched by the small server of the app (not by your phone), once a day is enough: you see the close of the day before.')}</p>
      <p>{t('The consumer price index for «Gold after inflation» comes from the Federal Statistical Office, one value a month; if it does not answer, the World Bank with one value a year takes over.')}</p>
      <ul class="stand">
        {#each Object.keys(NAMES) as id (id)}
          {@const r = reihen[id]}
          <li data-stand={id}>
            <b>{NAMES[id]}</b>
            {#if r}<span>{t('Close of {day}', { day: tagText(r.last.day) })} · {t('fetched {at}', { at: stundeText(r.fetchedAt) })} · {quellName(r.source)} · {t('Data since {day}', { day: tagKurz(r.since) })}{r.alt ? ` · ${t('older, the server did not answer')}` : ''}</span>
            {:else}<span class="muted">{t('not loaded')}</span>{/if}
          </li>
        {/each}
      </ul>
      <button type="button" class="btn hi" onclick={() => lade(true)} disabled={laedt}><RefreshCw size={16} aria-hidden="true" /> {t('Fetch prices again')}</button>
      <p class="muted small">{t('Only numbers, no advice. Gold is turned from dollars per ounce into francs per kilogram with the dollar rate of the same day.')}</p>
    </section>
  {/if}

  {#if stand && view !== 'quellen'}
    <p class="muted small stand-line" data-stand-zeit>{t('Fetched {at}', { at: stand })}{alt ? ` · ${t('older, the server did not answer')}` : ''} · <a href="#/kurse/quellen">{t('Sources|kurs')}</a></p>
  {/if}
</div>

<style>
  .kurse {
    display: grid;
    gap: var(--sp-4);
    max-width: var(--w-text);
  }
  /* Start and Gold fill a wide window with two columns (Cols); the other views stay as wide as a text */
  .kurse.breit {
    max-width: none;
  }
  .k-spalte {
    display: grid;
    gap: var(--sp-4);
    align-content: start;
    min-width: 0;
  }
  .kseg {
    margin: var(--sp-2) 0;
  }
  .k-card {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .k-card p {
    margin: 0;
  }
  .k-heute {
    display: grid;
    gap: 2px;
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
  .k-card h2,
  .h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .big {
    margin: 0;
    font-size: var(--fs-num);
    font-weight: 700;
    line-height: 1.1;
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .felder {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--sp-3);
  }
  .felder label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  .rech {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .rech div {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
  }
  .rech dt,
  .rech dd {
    margin: 0;
  }
  .rech .sum {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
    font-weight: 700;
  }
  .tab {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-small);
  }
  .tab th,
  .tab td {
    padding: var(--sp-2) var(--sp-1);
    border-bottom: 1px solid var(--line);
    text-align: left;
    font-weight: 400;
  }
  .tab thead th {
    font-weight: 600;
  }
  .tab .r {
    text-align: right;
  }
  .k-zeit {
    display: grid;
    gap: var(--sp-2);
  }
  .stand {
    display: grid;
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .stand li {
    display: grid;
    gap: 2px;
    font-size: var(--fs-small);
  }
  .stand-line {
    margin: 0;
  }
</style>
