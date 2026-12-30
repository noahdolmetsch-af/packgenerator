<script>
  import AreaTile from '../lib/ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  import { readLite } from '../lib/actlite.js';
  /**
   * «Auswerten neu» Teil 2 (Noah 24.11.2026 «1b 2a 3b 4a 5a», Entwurf B «Wochenbericht»): the tab «Woche» of Auswerten (#/auswerten/woche).
   * Content first: one sentence about the period (hours, units, days, against the period before), the numbers, the hours by
   * sport as bars (day by day in a week, week by week in a month, month by month in a year), how you recovered in the period
   * against YOUR OWN usual range, and the longest units. The period is the switch of Auswerten (Woche, Monat, Jahr, Alles, own).
   * 27.11.2026 (Noah «3a»): the card «Haken-Verlauf» (flow/HakenVerlauf.svelte, which activity on which day) stands at the top of «More on it» (since 29.12.2026, Fund F1; the period switch (flow/HakenZeitraum.svelte, 2a) sits inside the card) with «Tagestotal» and «Wochenpensum» (Paket A), and «Was auffällt» (flow/HakenHinweise.svelte, 4a) under them.
   * 29.11.2026 (Noah «3a»): the Wochenrückblick (lib/flow/WochenRueckblick.svelte) closes the page, with its own week switch.
   * The hours are the same as in the Sports year (flow/einheiten.js, flow/sportjahr.js). Only looking, nothing is judged or saved.
   */
  import { onDestroy } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Dumbbell, ChevronRight } from '@lucide/svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import PeriodBar from '../lib/flow/PeriodBar.svelte';
  import TagWocheKarte from '../lib/flow/TagWocheKarte.svelte';
  import HakenVerlauf from '../lib/flow/HakenVerlauf.svelte';
  import HakenHinweise from '../lib/flow/HakenHinweise.svelte';
  import HakenZeitraum from '../lib/flow/HakenZeitraum.svelte';
  import UhrGezaehlt from '../lib/flow/UhrGezaehlt.svelte'; // one quiet line: what the watch counted by itself this week (Noah 06.12.2026, 4.1)
  import TagesTotal from '../lib/flow/TagesTotal.svelte';
  import WochenPensum from '../lib/flow/WochenPensum.svelte';
  import CardFold, { openCardsForVisit } from '../lib/ui/CardFold.svelte'; // every card after the first is one line until it is opened (Fund F-14, 01.12.2026)
  import QuickLinks from '../lib/ui/QuickLinks.svelte'; // the jump bar under the title (Noah 30.11.2026 «5b»)
  import WocheLeer from '../lib/flow/WocheLeer.svelte'; // «Ein leerer Zustand statt fünf» (Noah «1b 2a 3b» 12.12.2026): one calm card while nothing at all is recorded
  import UhrLang from '../lib/flow/UhrLang.svelte'; // a recording of the watch that is too long to be real (Noah 30.11.2026 «1a»)
  import '../lib/training/charts.css'; // the chart colours (--ch-w …) must be there when this page is the first one opened (the bars were black otherwise)
  import BarChart from '../lib/charts/BarChart.svelte';
  import NormalBand from '../lib/auswerten/NormalBand.svelte';
  import WocheWiewars from '../lib/antworten/WocheWiewars.svelte'; // «Wie war's?» im Zeitraum: the words of all sports, and where word and pulse do not go together (Noah «2a 3b 4a» 23.12.2026)
  import WocheGefuehl from '../lib/antworten/WocheGefuehl.svelte'; // «Wie du dich gefühlt hast»: your answers next to the training (Noah «1a 2a» 08.12.2026)
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import PageTiles from '../lib/sk/PageTiles.svelte';
  import { period, enterPage, setPeriod } from '../lib/flow/zeitraum.svelte.js';
  import { rangeOf, labelOf, mondayOf } from '../lib/flow/zeitraum.js';
  import { addDays } from '../lib/health.js';
  import { db } from '../lib/db.js';
  import { loadTable } from '../lib/messwerte-data.js';
  import { einheiten, looseLabel } from '../lib/flow/einheiten.js';
  import { watchUnits } from '../lib/flow/uhreinheiten.js';
  import { watchInput } from '../lib/flow/uhrquelle.js';
  import { USUAL_KEY, usualMap } from '../lib/flow/usualmin.js';
  import { TICKS_KEY, prefsOf } from '../lib/stravaticks.js';
  import { training, windowOf, totals, bySport, colourOf, grainOf, buckets } from '../lib/flow/sportjahr.js';
  import { prevRange, periodRecovery, longest } from '../lib/auswerten/woche.js';
  import { shown } from '../lib/messwerte.js';
  import { PART_NAMES } from '../lib/flow/form/words.js';
  import { actName } from '../lib/flow/ui.svelte.js';
  import { localDay } from '../lib/localday.js';
  import { atLeast, raiseForVisit, levelNow, setDetail } from '../lib/flow/wochendetail.svelte.js';
  import Seg from '../lib/ui/Seg.svelte'; // «Detailgrad» Ruhig · Mehr · Alles of the Wochenblick (Noah «1a 2a» 13.12.2026)
  import {  } from '../lib/training.js';
  import { dauerSek } from '../lib/dauer.js';
  import { zusIds } from '../lib/flow/doppelt-ticks.js';
  import { trenneTicks } from '../lib/flow/trennen.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { moveLog } from '../lib/weekcalc.js'; // the same rule as the week card and the Wochenrückblick
  import { t, tn, num, locale } from '../lib/i18n.svelte.js';
  import { hoursMin } from '../lib/charts/exact.js';
  import { sportColour, OTHER } from '../lib/charts/sportcolors.js';
  import { noDataText, firstDayOf } from '../lib/charts/nodata.js';
  import { sentencesOf } from '../lib/charts/sentence.js';
  import '../lib/ich/ich.css';

  enterPage('woche');
  /* ONE switch for the page (Noah 05.12.2026 «3a»): the period under the title. The week of «This week» on top follows it (in the mode Week; in the other
     modes it is the running week). An address that names a week (?w=<day>, «Back to the week in review») sets the period to that week. */
  const readParams = () => new URLSearchParams((location.hash.split('?')[1] ?? '').replace(/#.*$/, ''));
  let rparams = $state(readParams());
  $effect(() => {
    const on = () => (rparams = readParams());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  });
  const today = localDay();
  $effect(() => {
    const w = rparams.get('w');
    if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(w)) return;
    const mon = mondayOf(w);
    let back = 0;
    for (let m = mondayOf(today); m > mon && back < 400; m = addDays(m, -7)) back += 1;
    setPeriod({ mode: 'week', back });
  });
  /* «Haken-Verlauf nach dem Abhaken» (Noah 09.12.2026 «b»): an address with ?teil=verlauf (the link in the message after a tick) opens
     the card «Haken-Verlauf» (and «Mehr dazu» around it), waits until it is drawn and jumps there, like the chip «Haken-Verlauf». */
  let restoreVerlauf = null;
  let restoreLevel = null;
  onDestroy(() => { restoreVerlauf?.(); restoreLevel?.(); });
  $effect(() => {
    if (rparams.get('teil') !== 'verlauf') return;
    let stop = false;
    (async () => {
      // only for this visit (Fund F-16, 10.12.2026): the cards fold again when the person leaves the page, nothing is remembered
      restoreLevel ??= raiseForVisit('mehr'); // «Ruhig» does not hold the tick history: this visit shows «More»
      if (!restoreVerlauf) {
        const back = await openCardsForVisit(['wo:mehr', 'wo:verlauf']);
        restoreVerlauf = back;
        if (stop) return;
      }
      const sel = '[data-haken-verlauf]';
      for (let i = 0; i < 300 && !stop && !document.querySelector(sel); i++) await new Promise((r) => requestAnimationFrame(r));
      // Fund F2 (29.12.2026): the cards above are still growing while the card appears; a jump started now lands too early. Wait until the page height has stood
      // still for 300 ms (at most 8 s), jump, and look once more where the card is.
      let last = -1;
      let since = performance.now();
      const t0 = since;
      while (!stop && performance.now() - t0 < 8000) {
        const h = document.documentElement.scrollHeight;
        const now = performance.now();
        if (h !== last) {
          last = h;
          since = now;
        } else if (now - since > 300) break;
        await new Promise((r) => requestAnimationFrame(r));
      }
      const el = stop ? null : document.querySelector(sel);
      if (!el) return;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // a long way is no scrolling to watch: it jumps at once; a short one glides
      const far = Math.abs(el.getBoundingClientRect().top) > innerHeight * 1.5;
      el.scrollIntoView({ block: 'start', behavior: calm || far ? 'auto' : 'smooth' });
      await new Promise((r) => setTimeout(r, 600));
      if (!stop && document.querySelector(sel) === el && Math.abs(el.getBoundingClientRect().top) > 260) el.scrollIntoView({ block: 'start', behavior: 'auto' });
      const h = el.querySelector('h2, h3');
      if (h) {
        h.setAttribute('tabindex', '-1');
        h.focus({ preventScroll: true });
      }
    })();
    return () => (stop = true);
  });
  const rvMonday = $derived(period.mode === 'week' ? rangeOf(period, today).from : mondayOf(today));
  const q = liveQuery(async () => {
    const [log, activities, acts, usual, ticks, table, { health, declined, value: feel }] = await Promise.all([db.flowLog.toArray(), readLite(db, (T) => T.toArray()), db.flowActs.toArray(), db.settings.get(USUAL_KEY), db.settings.get(TICKS_KEY), loadTable(db), watchInput()]);
    // health: the watch's own workouts, for «Garmin gegen Fitbit» and for the units (Noah «Auswerten ebenfalls» 30.11.2026)
    return { log, activities, acts, usual: usualMap(usual?.value), map: prefsOf(ticks?.value).map, table, health, feel, watch: watchUnits({ rows: health, activities, acts, log, declined, value: feel }) };
  });
  const d = $derived($q);
  const units = $derived(d ? training(einheiten({ log: moveLog(d.log, d.acts), activities: d.activities, acts: d.acts, usual: d.usual, map: d.map, watch: d.watch })) : []);

  /* nothing ticked and nothing recorded at all: ONE calm card instead of the same hint under five cards (your day, what stands out, day total, week volume, report) */
  const leerGanz = $derived(!!d && units.length === 0 && !d.activities.length);
  const mode = $derived(period.mode);
  // «Steuerzeilen einklappen» (Noah 14.12.2026): the closed line says what the page shows now («Diese Woche · Ruhig»)
  const LEVEL_NAMES = $derived([{ key: 'ruhig', name: t('Calm|detail') }, { key: 'mehr', name: t('More|detail') }, { key: 'alles', name: t('Everything|detail') }]);
  const spanName = $derived(period.mode === 'week' && !period.back ? t('This week') : period.mode === 'all' ? t('Everything|period') : labelOf(period, today, locale()) ?? '');
  const steuerLabel = $derived(`${spanName} · ${LEVEL_NAMES.find((x) => x.key === levelNow())?.name ?? ''}`);
  /* the report with day total and week volume repeats the five numbers while the period is one week: it shows from «Everything» on; every other period keeps it (it is the main content there) */
  const zeitShown = $derived(mode !== 'week' || atLeast('alles'));
  const mehrShown = $derived(mode !== 'week' || atLeast('mehr')); // in the other periods nothing of «after» is hidden: it is the content there
  const win = $derived(windowOf(rangeOf(period, today), units, today));
  const inWin = $derived(units.filter((u) => u.day >= win.from && u.day <= win.to));
  const before = $derived(prevRange(period, today));
  const inBefore = $derived(before ? units.filter((u) => u.day >= before.from && u.day <= before.to) : null);
  const tot = $derived(totals(inWin));
  const totBefore = $derived(inBefore ? totals(inBefore) : null);
  const rows = $derived(bySport(inWin));
  const colours = $derived(colourOf(rows));
  const bars = $derived(buckets(units, mode, win));
  const grain = $derived(grainOf(mode, win));
  const loc = $derived(locale());
  const title = $derived(mode === 'all' ? t('All time') : labelOf(period, today, loc));

  const hrs = (m) => {
    const h = m / 60;
    return h < 10 ? num(Math.round(h * 10) / 10) : num(Math.round(h));
  };
  const hm = (m) => dauerSek(m * 60); // hours and minutes in one notation (2:36), as in the Wochenrückblick (Noah 05.12.2026, Paket 4)
  const dayTxt = (day, o) => new Date(`${day}T12:00:00Z`).toLocaleDateString(loc, { ...o, timeZone: 'UTC' });
  const nameOf = (r) => {
    const act = r.actId ? d?.acts.find((a) => a.id === r.actId) : null;
    return act ? actName(act) : t(looseLabel(r.stravaType ?? String(r.sport).replace(/^strava:/, '')));
  };
  const names = $derived(new Map(rows.map((r) => [r.sport, nameOf(r)])));
  const colour = (sport) => (colours.get(sport) === 'other' ? OTHER : sportColour(sport));
  const legend = $derived([...rows.filter((r) => colours.get(r.sport) !== 'other').map((r) => ({ key: r.sport, name: names.get(r.sport), color: colour(r.sport) })), ...(rows.some((r) => colours.get(r.sport) === 'other') ? [{ key: 'other', name: t('Others'), color: OTHER }] : [])]);

  /* the sentence over the numbers, and the period before in one line */
  const beforeLine = $derived(
    !totBefore || !(totBefore.mins > 0)
      ? ''
      : before?.part
        ? t('The period before, up to the same day: {h} h in {n} units.', { h: hm(totBefore.mins), n: num(totBefore.n) }) // a running period meets the same days (Noah «D1» 10.12.2026)
        : t('The period before: {h} h in {n} units.', { h: hm(totBefore.mins), n: num(totBefore.n) }),
  );

  const bucketTitle = (b) => (grain === 'day' ? dayTxt(b.from, { weekday: 'short', day: 'numeric', month: 'short' }) : grain === 'month' ? dayTxt(b.from, { month: 'long', year: 'numeric' }) : b.key);
  const bucketX = (b, i) => {
    if (grain === 'day') return bars.length <= 7 ? dayTxt(b.from, { weekday: 'short' }) : i % 5 === 0 ? String(Number(b.from.slice(8))) : '';
    if (grain === 'month') return dayTxt(b.from, { month: 'narrow' });
    return b.key;
  };
  const firstDay = $derived(firstDayOf(units));
  const noneOf = (b) => noDataText(b.from, b.to, today, firstDay);
  const cols = $derived(
    bars.map((b, i) => ({
      key: b.key,
      none: noneOf(b),
      x: bucketX(b, i),
      top: b.mins >= 30 ? hrs(b.mins) : '',
      parts: rows.filter((r) => b.parts[r.sport] > 0).map((r) => ({ v: b.parts[r.sport] / 60, color: colour(r.sport) })),
    })),
  );
  const readout = (i) => ({
    title: bucketTitle(bars[i]),
    extra: '',
    items: [{ label: t('Hours'), value: hoursMin(bars[i].mins) }, ...rows.filter((r) => bars[i].parts[r.sport] > 0).slice(0, 4).map((r) => ({ label: names.get(r.sport), value: hoursMin(bars[i].parts[r.sport]), color: colour(r.sport) }))],
  });
  const table = $derived({
    head: [t('Period|sj'), t('Hours'), t('Units')],
    rows: [...bars].reverse().map((b) => ({ key: b.key, cells: [bucketTitle(b), noneOf(b) ? '–' : hoursMin(b.mins), noneOf(b) ? '–' : num(b.n)] })),
  });
  const aria = $derived(bars.map((b) => `${bucketTitle(b)}: ${hrs(b.mins)} h`).join(', '));

  /* recovery of the period against the own usual range */
  const recovery = $derived(d ? periodRecovery(d.table, win, today) : []);
  const UNIT = { hrv: 'ms', rhr: 'bpm', sleep: '' };
  const val = (key, v) => `${shown(key, v, num)}${UNIT[key] ? ` ${UNIT[key]}` : ''}`;
  const PLACE = { below: 'Lower than usual for you', usual: 'Usual for you', above: 'Higher than usual for you' };

  const top = $derived(longest(inWin, 3));
  /** «Trennen»: the ticks that were merged count as separate sessions again; Undo marks them as merged once more. */
  async function trenne(u) {
    const undo = await trenneTicks(db, zusIds(u));
    offerDone(t('Counted as separate sessions again.'), undo);
  }
</script>

<div class="wo" data-page="auswerten-woche">
  <header class="ph">
    <h1 class="title" data-page-title><AreaTile place="analysis" />{t('Week in review')}</h1>
    <p class="sub">{t('What you did and how you recovered. Only to look at, nothing is graded.')}</p>
  </header>

  <!-- «Steuerzeilen einklappen» (Noah «4 steuerteilen einklappen» 14.12.2026): the jump chips, the period and the level of detail
       start as ONE line («Diese Woche · Ruhig»), on every screen; a tap opens all three. The page starts with the week itself. -->
  <CardFold id="wo:steuer" always label={steuerLabel} hint={t('Period and level of detail')}>
    <!-- «Sprungleiste» (Noah 30.11.2026 «5b»): everything stays on the page, one row of chips jumps to the cards -->
    <QuickLinks sticky label={t('On this page')} links={[
      { key: 'week', jump: '[data-wochenrueckblick]', label: t('This week') },
      ...(leerGanz || !mehrShown ? [] : [{ key: 'day', jump: '[data-tagwoche]', card: 'wo:mehr', label: t('Your day and your week') }]),
      ...(mehrShown ? [{ key: 'ticks', jump: '[data-haken-verlauf]', card: ['wo:mehr', 'wo:verlauf'], label: t('Tick history') }] : []),
      ...(leerGanz || !mehrShown ? [] : [{ key: 'stands', jump: '[data-haken-hinweise]', card: ['wo:mehr', 'wo:hinweise'], label: t('What stands out') }]),
      ...(leerGanz || !zeitShown ? [] : [
        { key: 'daytotal', jump: '[data-tagestotal]', card: ['wo:mehr', 'wo:zeitraum'], label: t('Day total') },
        { key: 'weekvolume', jump: '[data-wochenpensum]', card: ['wo:mehr', 'wo:zeitraum'], label: t('Week volume') },
        { key: 'report', jump: '[data-woche-report]', card: ['wo:mehr', 'wo:zeitraum'], label: t('Report|jump') },
      ]),
    ]} />

    <!-- ONE period switch under the title (Noah 05.12.2026 «3a»); «This week» with the five numbers stands first, everything else sits behind «More on it» -->
    <section class="card blk" aria-label={t('Period')} data-woche-period>
      <PeriodBar {today} hint={false} />
    </section>
    <div class="dg" data-wr-detail><Seg options={LEVEL_NAMES} value={levelNow()} onchange={setDetail} label={t('Level of detail')} small /></div>
  </CardFold>

  {#await import('../lib/flow/WochenRueckblick.svelte') then m}
    <m.default week={rvMonday} detail={false}>
      <!-- a recording of the watch that is too long to be real asks for an answer: it stays under «This week», above «More on it»; the quiet line of what the watch counted by itself stands there too -->
      {#snippet between()}{#if d}<UhrLang rows={d.health} value={d.feel} /><UhrGezaehlt acts={d.acts} log={d.log} from={rvMonday} to={addDays(rvMonday, 6)} />{/if}{/snippet}
      <!-- «Haken-Verlauf» first in «More on it», right under the five numbers (Noah «alle Funde» 29.12.2026, Fund F1; before it stood after twenty cards) -->
      {#snippet first()}
        {#if d && mehrShown}
          <CardFold id="wo:verlauf" label={t('Tick history')} hint={t('When you ticked what')} always keep>
            <HakenVerlauf acts={d.acts} log={d.log} {today} />
          </CardFold>
        {/if}
      {/snippet}
      {#snippet after()}
          {#if d}
            {#if leerGanz}<WocheLeer />{:else if mehrShown}<TagWocheKarte {units} acts={d.acts} log={d.log} activities={d.activities} health={d.health} {today} />{/if}
            {#if !leerGanz && mehrShown}
              <CardFold id="wo:hinweise" label={t('What stands out')} hint={t('Gaps, series, recovery')} keep>
                <HakenHinweise acts={d.acts} log={d.log} {today} />
              </CardFold>
            {/if}
            {#if mehrShown}
            <CardFold id="wo:gefuehl" label={t('How you felt')} hint={t('Battery, mood, satisfaction and «How was it?»')} keep>
              <WocheGefuehl {win} before={before} {today} />
              <WocheWiewars {win} {today} />
            </CardFold>
            <p class="mv" data-woche-uhren><a href="#/auswerten/verlauf">{t('Activity against resting pulse, Garmin against Fitbit and after hard days: under Verlauf')} <ChevronRight size={16} aria-hidden="true" /></a></p>
            {/if}
          {/if}

          {#if !leerGanz && zeitShown}
          <CardFold id="wo:zeitraum" label={t('Period and report')} hint={t('Day total, week volume, report')} keep>
            {#if d}
              <HakenZeitraum copy />
              <TagesTotal {units} {today} />
              <WochenPensum {units} {today} />
            {/if}

          {#if !d}
            <p class="hint" aria-live="polite">{t('Loading…')}</p>
          {:else if !inWin.length}
            <Empty icon={Dumbbell} title={t('Nothing in this period')} text={t('No unit of movement in this period. Tick a sport on Active or connect Strava, and your report fills itself.')} action={{ label: t('To Active'), href: '#/flow' }} />
          {:else}
            <section class="card blk" aria-labelledby="wo-h" data-woche-report>
              <h2 id="wo-h" class="lead">{title ? `${title}: ` : ''}{t('{h} h in {n} units on {d} days', { h: hm(tot.mins), n: num(tot.n), d: num(tot.days) })}</h2>
              {#if beforeLine}<p class="det" data-woche-before>{beforeLine}</p>{/if}
              <ul class="kpis">
                <li><b class="num" data-woche-hours>{hm(tot.mins)}</b><small>{t('Time in motion')}</small></li>
                <li><b class="num">{num(tot.n)}</b><small>{t('Units')}</small></li>
                <li><b class="num">{num(tot.days)}</b><small>{t('Days with training')}</small></li>
                <li><b class="num">{num(tot.sports)}</b><small>{t('Sports')}</small></li>
              </ul>
              {#if tot.nCa > 0}<p class="det">{tn(tot.nCa, 'For {n} unit the time is estimated (about {h}, «ca.») with the usual duration of the sport.', 'For {n} units the time is estimated (about {h}, «ca.») with the usual duration of the sport.', { h: hm(tot.ca) })}</p>{/if}
            </section>

            <section class="card blk" aria-labelledby="wo-chart-h" data-woche-chart>
              <h2 id="wo-chart-h" class="h2">{grain === 'month' ? t('Hours per month') : grain === 'year' ? t('Hours per year') : t('Hours per day')}</h2>
              <p class="det">{t('by sport')}</p>
              <BarChart sentences={sentencesOf(bars.map((b) => ({ label: bucketTitle(b), v: b.mins, none: noneOf(b) })), hoursMin)} id="woche" {cols} {readout} {table} unit="h" label={t('Hours by sport: {list}', { list: aria })} hint={t('Point at a bar for its numbers.')} />
              <ul class="lg" data-woche-legend>
                {#each legend as l (l.key)}<li><i style:background={l.color}></i>{l.name}</li>{/each}
              </ul>
            </section>

            {#if recovery.length && mode !== 'week'}
              <!-- in the mode Week the same values stand once, in «Body this week» (one block, one calculation; Noah 05.12.2026 «1a») -->
              <section class="card blk" aria-labelledby="wo-rec-h" data-woche-recovery>
                <h2 id="wo-rec-h" class="h2">{t('How you recovered')}</h2>
                <p class="det">{t('The mean per day of the period against your own last 12 months. Observation, not a cause.')}</p>
                <ul class="vals">
                  {#each recovery as r (r.key)}
                    <li data-value={r.key}>
                      <div class="tp"><b>{t(PART_NAMES[r.key])}</b><span class="v num">{val(r.key, r.mean)}</span></div>
                      {#if r.normal}
                        <NormalBand normal={r.normal} value={r.mean} label="{t(PART_NAMES[r.key])}: {r.place ? t(PLACE[r.place]) : ''}" />
                        <p class="det"><b data-place={r.place}>{r.place ? t(PLACE[r.place]) : ''}</b> · {t('Usual range: {lo} to {hi}', { lo: shown(r.key, r.normal.q1, num), hi: shown(r.key, r.normal.q3, num) })} · {tn(r.n, '{n} day with a value', '{n} days with a value')}</p>
                      {/if}
                    </li>
                  {/each}
                </ul>
              </section>
            {/if}

            {#if top.length}
              <section class="card blk" aria-labelledby="wo-top-h" data-woche-longest>
                <h2 id="wo-top-h" class="h2">{t('The longest units')}</h2>
                <ul class="top">
                  {#each top as u, i (`${u.day}-${i}`)}
                    <li><span>{dayTxt(u.day, { weekday: 'short', day: 'numeric', month: 'short' })}</span><b>{names.get(u.sport) ?? u.sport}</b><span class="num">{u.minQuelle === 'ca.' ? 'ca. ' : ''}{hoursMin(Number(u.min))}</span>
                      {#if u.zus?.length}<span class="zus" data-zus>{t('merged: {n} ticks within a few minutes', { n: u.zus.length + 1 })} <button type="button" class="btn btn-link" data-trennen onclick={() => trenne(u)}>{t('Separate')}</button></span>{/if}</li>
                  {/each}
                </ul>
              </section>
            {/if}
          {/if}
          </CardFold>
          {/if}
      {/snippet}
    </m.default>
  {:catch}<p class="hint" role="alert">{t('This page could not load. Please check the connection and try again.')}</p>{/await}

  <p class="old"><a href="#/auswerten/sportjahr" data-sportjahr-link>{t('Sports year')} <ChevronRight size={14} aria-hidden="true" /></a><a href="#/trips/rides">{t('Rides')} <ChevronRight size={14} aria-hidden="true" /></a><a href="#/flow">{t('Tick off today')} <ChevronRight size={14} aria-hidden="true" /></a></p>

  <TipLine page="aktiv" name={t('Analysis|place')} />
  <PageMore page="aktiv" name={t('Analysis|place')} />
  <PageTiles page="flow" />
</div>

<style>
  /* the level of detail in the one control line (Noah 14.12.2026), like it stood in the head of the week */
  .dg {
    max-width: 22rem;
  }
  .wo {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 100%; /* the place is as wide as the others (Noah 04.12.2026 «1a»: 1120 px from main.wide) */
    min-width: 0;
  }
  .ph .sub {
    margin: var(--sp-1) 0 0;
    color: var(--ink-3);
    font: 400 var(--fs-body) / 1.45 var(--font-body);
  }
  .blk {
    padding: var(--sp-4);
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }
  .lead {
    margin: 0;
    font: 600 var(--fs-h3, 1.15rem) / 1.3 var(--font-body);
    color: var(--ink);
  }
  .h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.1rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .det {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .det b {
    color: var(--ink-2);
    font-weight: 600;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin: var(--sp-1) 0 0;
    padding: 0;
    list-style: none;
  }
  @media (min-width: 700px) {
    .kpis {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .kpis li {
    display: grid;
    gap: 2px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--paper-2);
  }
  .kpis b {
    font-size: var(--fs-section);
    line-height: 1.1;
  }
  .kpis small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .lg {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .lg li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .lg i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: none;
  }
  .vals {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    margin: var(--sp-2) 0 0;
    padding: 0;
    list-style: none;
  }
  .tp {
    display: flex;
    align-items: baseline;
    gap: var(--sp-2);
    margin-bottom: var(--sp-1);
  }
  .tp .v {
    margin-left: auto;
    font: 600 var(--fs-body) / 1 var(--font-body);
  }
  .top {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .top li {
    display: grid;
    grid-template-columns: 6.5em minmax(0, 1fr) auto;
    gap: var(--sp-2);
    padding: 8px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  .zus {
    grid-column: 2 / -1;
    color: var(--ink-3);
  }
  .top li:first-child {
    border-top: 0;
  }
  .mv {
    margin: 0;
    font-size: var(--fs-small);
  }
  .mv a {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    color: var(--accent-ink, var(--accent));
    font-weight: 600;
    text-decoration: none;
  }
  .old {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--sp-4);
    margin: 0;
    font-size: var(--fs-small);
  }
  .old a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
</style>
