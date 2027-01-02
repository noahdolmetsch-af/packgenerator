<script>
  /**
   * «Auswerten neu» Teil 3 (Noah 24.11.2026 «1b 2a 3b 4a 5a», «über die Jahre verteilt», Entwurf C «Cockpit»): the tab «Verlauf» of Auswerten
   * (#/auswerten/verlauf). HRV, resting pulse and sleep over 4 weeks, 12 weeks, 6 months or 2 years with YOUR OWN usual range of the
   * last 12 months as a soft band behind the line; «Dein Normal über die Jahre» (one band per year on a shared scale); and what the data of
   * your watch shows about bedtime and about a long ride (two patterns found by plain rules, each group needs at least 15 nights).
   * Observation only: never a cause, never a comparison with other people.
   */
  import AreaTile from '../lib/ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  import { liveQuery } from 'dexie';
  import LineChart from '../lib/charts/LineChart.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  import { Activity } from '@lucide/svelte';
  import Jahreslauf from '../lib/auswerten/Jahreslauf.svelte';
  import YearBands from '../lib/auswerten/YearBands.svelte';
  import UhrenErholung from '../lib/flow/UhrenErholung.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import { db } from '../lib/db.js';
  import { loadTable } from '../lib/messwerte-data.js';
  import { shown } from '../lib/messwerte.js';
  import { addDays } from '../lib/health.js';
  import { PART_NAMES } from '../lib/flow/form/words.js';
  import { normalOf, normalYears, yearAgo, seasonOf, NORMAL_KEYS } from '../lib/auswerten/normal.js';
  import { bedtimeGroups, rideGroups, MIN_NIGHTS } from '../lib/auswerten/muster.js';
  import ErkenntnisBeleg from '../lib/erkenntnisse/ErkenntnisBeleg.svelte';
  import { patternOf } from '../lib/erkenntnisse/beleg.js';
  import { highLimit, topDays, doubtfulDays, highCount, commonOfHigh, feltOfHigh, learnLimit, recoveryAfterRides, HFV_IMPLAUSIBLE } from '../lib/auswerten/hfv.js';
  import { HFV_KEY, cleanHfv } from '../lib/home/hfv.js';
  import { checkOf } from '../lib/flowcheck.js';
  import { SPANS, SPAN_DEFAULT, seriesOf, axisValue, axisOf } from '../lib/auswerten/verlauf.js';
  import { fromOld } from '../lib/auswerten/spanne.js';
  import SpanneSchalter from '../lib/auswerten/SpanneSchalter.svelte';
  import NichtGefahren from '../lib/auswerten/NichtGefahren.svelte';
  import { localDay } from '../lib/localday.js';
  import { t, num, locale } from '../lib/i18n.svelte.js';
  import '../lib/ich/ich.css';
  import '../lib/training/charts.css';

  const today = localDay();
  const q = liveQuery(async () => ({
    table: await loadTable(db),
    hfv: (await db.settings.get(HFV_KEY))?.value,
    felt: new Map((db.flowChecks ? await db.flowChecks.toArray() : []).filter((x) => x?.day).map((x) => [x.day, { energy: checkOf(x, x.day).energy }])),
  }));
  const table = $derived($q?.table ?? null);
  const has = $derived(!!table && NORMAL_KEYS.some((k) => normalYears(table, k).all));

  /* «HFV in den Vordergrund» (Noah 29.11.2026 «5a»): the limit of the hint as a line, your highest days, what they have in common */
  const hl = $derived(table ? highLimit(table, today, $q?.hfv) : { on: false, limit: null });
  const topList = $derived(table && hl.limit != null ? topDays(table, today, hl.limit) : []);
  const doubtful = $derived(table && hl.limit != null ? doubtfulDays(table, today) : []);
  const highN = $derived(table && hl.limit != null ? highCount(table, today, hl.limit) : 0);
  const common = $derived(table && hl.limit != null ? commonOfHigh(table, today, hl.limit) : null);
  const feltHigh = $derived(table && hl.limit != null ? feltOfHigh(table, $q?.felt, today, hl.limit) : null);
  // idea 1: your own limit from how you feel (offered after 20 days with both values); idea 2: the days after a long ride
  const learned = $derived(table && hl.on ? learnLimit(table, $q?.felt, today, hl.limit) : null);
  const recovery = $derived(table && hl.on ? recoveryAfterRides(table, today) : null);
  const rhrBack = $derived(table && hl.on ? recoveryAfterRides(table, today, 'rhr') : null);
  let adopted = $state(null);
  async function adopt(limit) {
    await db.settings.put({ key: HFV_KEY, value: cleanHfv({ ...cleanHfv($q?.hfv), min: limit, top: false, own: true }) });
    adopted = limit;
  }
  const hm = (min) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}`;
  const durText = (min) => (Math.abs(min) >= 60 ? `${Math.floor(Math.abs(min) / 60)} h ${String(Math.abs(min) % 60).padStart(2, '0')}` : `${Math.abs(min)} min`);
  function before(d) {
    const out = [];
    if (d.sleepMin != null) out.push(t('{h} of sleep', { h: hm(d.sleepMin) }));
    if (d.prevMove != null) out.push(d.rest ? t('a rest day before') : t('{n} min of moving the day before', { n: d.prevMove }));
    return out.length ? t('Before: {list}.', { list: out.join(', ') }) : '';
  }

  let spanKey = $state(SPAN_DEFAULT);
  try {
    // an old choice (12 Wo., 6 Mon.) becomes the nearest span of the fixed switch (Noah «5a» 13.12.2026)
    const saved = localStorage.getItem('auswerten.verlauf.span');
    if (saved) spanKey = fromOld(saved, SPANS.map((s) => s.key), SPAN_DEFAULT);
  } catch {
    /* no storage: the default */
  }
  const span = $derived(SPANS.find((s) => s.key === spanKey) ?? SPANS[1]);
  function pickSpan(k) {
    spanKey = k;
    try {
      localStorage.setItem('auswerten.verlauf.span', k);
    } catch {
      /* ignore */
    }
  }

  const UNIT = { hrv: 'ms', rhr: 'bpm', sleep: '' };
  const val = (key, v) => (v == null ? '–' : `${shown(key, v, num)}${UNIT[key] ? ` ${UNIT[key]}` : ''}`);
  const loc = $derived(locale());
  const dayTxt = (day, o) => new Date(`${day}T12:00:00Z`).toLocaleDateString(loc, { ...o, timeZone: 'UTC' });

  /* one chart per value */
  const charts = $derived(
    !table
      ? []
      : NORMAL_KEYS.map((key) => {
          const s = seriesOf(table, key, today, span.days, span.grain);
          const normal = normalOf(table, key, today);
          const color = key === 'hrv' ? 'var(--ch-w)' : key === 'rhr' ? 'var(--ch-hr)' : 'var(--ch-b)';
          const step = Math.max(1, Math.round(s.cols.length / 5));
          const cols = s.cols.map((c, i) => ({ key: c.key, x: i % step === step >> 1 ? (span.days > 200 ? dayTxt(c.from, { month: 'short', year: 'numeric' }) : dayTxt(c.from, { day: 'numeric', month: 'short' })) : '' }));
          // a reading over 150 ms is a measuring error (listed under the chart): it stays out of the line and out of the axis (F2a)
          const values = s.v.map((v) => axisValue(key, key === 'hrv' && v > HFV_IMPLAUSIBLE ? null : v));
          const band = normal ? { from: axisValue(key, normal.q1), to: axisValue(key, normal.q3), text: '' } : null;
          const readout = (i) => ({
            title: span.grain === 'week' ? `${dayTxt(s.cols[i].from, { day: 'numeric', month: 'short', year: 'numeric' })} – ${dayTxt(s.cols[i].to, { day: 'numeric', month: 'short' })}` : dayTxt(s.cols[i].from, { weekday: 'short', day: 'numeric', month: 'short' }),
            items: [{ label: t(PART_NAMES[key]), value: val(key, s.v[i]), color }],
          });
          const tab = { head: [t('Day|verlauf'), t(PART_NAMES[key])], rows: [...s.cols.keys()].reverse().map((i) => ({ key: s.cols[i].key, cells: [dayTxt(s.cols[i].from, { day: 'numeric', month: 'short', year: '2-digit' }), val(key, s.v[i])] })) };
          const goal = key === 'hrv' && hl.limit != null ? { v: hl.limit, text: t('Hint from {n} ms', { n: hl.limit }) } : null;
          const ax = axisOf(key, values, [band?.from, band?.to, goal?.v]);
          return { key, cols, series: [{ key, color, v: values }], band, goal, scale: ax.scale, tick: ax.tick, readout, table: tab, has: values.some((v) => v != null), normal, unit: key === 'sleep' ? '' : UNIT[key] };
        }),
  );

  /* your normal by year */
  const years = $derived(table ? Object.fromEntries(NORMAL_KEYS.map((k) => [k, normalYears(table, k)])) : {});
  const fmtYear = (key) => (v) => val(key, v);
  /* «Vor einem Jahr» and «Dein Jahr in Monaten» (Noah «alle Ideen 1-9» 29.12.2026, Idee 1): the shared calculations of auswerten/normal.js */
  const ago = $derived(table ? Object.fromEntries(NORMAL_KEYS.map((k) => [k, yearAgo(table, k, today)])) : {});
  const season = $derived(table ? Object.fromEntries(NORMAL_KEYS.map((k) => [k, seasonOf(table, k)])) : {});

  /* the two patterns */
  const bed = $derived(table ? bedtimeGroups(table) : []);
  const ride = $derived(table ? rideGroups(table, addDays) : []);
  const BED = ['Before 22:30', '22:30 to midnight', 'Midnight to 01:30', 'After 01:30'];
  const RIDE = { none: 'No ride that day', short: 'Under 1 h', mid: '1 to 3 h', long: 'Over 3 h' };
  const rowsOf = (list, nameOf, keyOf) => {
    const hs = list.filter((g) => g.hrv != null).map((g) => g.hrv);
    // the bars start at 0, like every bar of the app: a small difference looks small (Impeccable Auswerten 01.01.2027, F9)
    const hi = Math.max(...hs) || 1;
    return list.map((g) => ({ ...g, name: nameOf(g), k: keyOf(g), ok: g.n >= MIN_NIGHTS && g.hrv != null, pct: g.hrv != null ? Math.round((g.hrv / hi) * 100) : 0 }));
  };
  const bedRows = $derived(rowsOf(bed, (g) => t(BED[g.group]), (g) => String(g.group)));
  const rideRows = $derived(rowsOf(ride, (g) => t(RIDE[g.key]), (g) => g.key));
</script>

<div class="vl" data-page="auswerten-verlauf">
  <header class="ph">
    <h1 class="title" data-page-title><AreaTile place="analysis" />{t('Course|tab')}</h1>
    <p class="sub">{t('How your values moved, against your own usual. Only to look at, nothing is graded.')}</p>
  </header>

  {#if !table}
    <p class="hint" aria-live="polite">{t('Loading…')}</p>
  {:else if !has}
    <Empty icon={Activity} title={t('No values from your watch yet')} text={t('HRV, resting pulse and sleep come with Fitbit. After 30 days with a value, your usual range appears here.')} action={{ label: t('Connect your data'), href: '#/auswerten/quellen' }} />
  {:else}
    <section class="card blk" aria-label={t('Period')}>
      <SpanneSchalter full value={spanKey} onchange={pickSpan} />
    </section>

    {#each charts as c (c.key)}
      {#if c.has}
        <section class="card blk" aria-labelledby="vl-{c.key}" data-verlauf-chart={c.key}>
          <h2 id="vl-{c.key}" class="h2">{t(PART_NAMES[c.key])}</h2>
          <p class="det">{c.normal ? t('The soft band is your usual range of the last 12 months: {lo} to {hi}.', { lo: val(c.key, c.normal.q1), hi: val(c.key, c.normal.q3) }) : t('Your usual range comes after 30 days with this value.')}</p>
          <LineChart id="vl-{c.key}" cols={c.cols} series={c.series} band={c.band} goal={c.goal} scale={c.scale} tick={c.tick} readout={c.readout} table={c.table} unit={c.unit} label={t('{name} over {n} days', { name: t(PART_NAMES[c.key]), n: span.days })} hint={t('Point at a day for its value.')} />
        </section>
      {/if}
    {/each}

    <!-- F5a (Noah «alle lösen» 02.01.2027): the charts stay open, everything that is a pattern of the data waits behind one closed line -->
    <details class="mehr" data-verlauf-mehr>
      <KlappZeile data-verlauf-mehr-zeile>{t('More patterns')}</KlappZeile>
      <div class="mehr-in">
    {#if topList.length || learned || recovery || rhrBack}
      <section class="card blk" aria-labelledby="vl-hfv" data-verlauf-hfv>
        <h2 id="vl-hfv" class="h2">{t('Your highest HRV days')}</h2>
        {#if topList.length}
          <p class="det">{t('Your hint calls a day high from {n} ms: that was {c} days in the last 12 months. Here are the highest of them, with what came before. An observation, not a cause: many things change together.', { n: hl.limit, c: num(highN) })}</p>
          <ul class="hi" data-hfv-top>
            {#each topList as d (d.day)}
              <li>
                <b class="num">{num(Math.round(d.hrv))}</b>
                <span><small>{dayTxt(d.day, { weekday: 'short', day: 'numeric', month: 'short' })}</small>{before(d)}</span>
              </li>
            {/each}
          </ul>
          {#if doubtful.length}
            <p class="det" data-hfv-doubtful>{t('Not counted, above 150 ms (a measuring error?): {list}.', { list: doubtful.map((d) => `${num(Math.round(d.hrv))} ms, ${dayTxt(d.day, { day: 'numeric', month: 'short' })}`).join('; ') })}</p>
          {/if}
        {/if}
        {#if common}
          <h3 class="h3">{t('What these days have in common')}</h3>
          {#if common.sleepDiff != null}<p class="det" data-hfv-common="sleep">{common.sleepDiff > 0 ? t('On your {n} high days you slept {d} longer than on the other days.', { n: common.n, d: durText(common.sleepDiff) }) : t('On your {n} high days you slept {d} less than on the other days.', { n: common.n, d: durText(common.sleepDiff) })}</p>{/if}
          {#if common.moveDiff != null}<p class="det" data-hfv-common="move">{common.moveDiff < 0 ? t('The day before a high day you moved {d} less than usual.', { d: durText(common.moveDiff) }) : t('The day before a high day you moved {d} more than usual.', { d: durText(common.moveDiff) })}</p>{/if}
        {/if}
        {#if feltHigh}
          <h3 class="h3">{t('Does it match how you feel?')}</h3>
          <p class="det" data-hfv-felt>{t('On the {n} high days with an answer your morning energy was {a} (1 to 10), on the other days {b}.', { n: feltHigh.n, a: num(feltHigh.high), b: num(feltHigh.other) })}</p>
        {/if}
        {#if learned || adopted != null}
          <h3 class="h3">{t('A limit from your own feeling')}</h3>
          <!-- once the limit is taken over, learnLimit answers nothing any more (the new limit is the offer): the line of thanks must stay, so it does not hang on `learned` -->
          {#if adopted != null}
            <p class="det" data-hfv-adopted>{t('The hint now speaks from {n} ms (your own limit; the rule of the highest 10 % is off).', { n: adopted })}</p>
          {:else}
            <p class="det" data-hfv-learn>{t('On {n} days with a morning energy of 8 or more your HRV was {a} on average, on the other days {b}.', { n: learned.n, a: num(learned.great), b: num(learned.rest) })}</p>
            <button type="button" class="btn sm" onclick={() => adopt(learned.limit)} data-hfv-adopt>{t('Use {n} ms as my limit', { n: learned.limit })}</button>
          {/if}
        {/if}
        {#if recovery || rhrBack}
          <h3 class="h3">{t('After a long ride')}</h3>
        {/if}
        {#if recovery}
          <p class="det" data-hfv-recovery>{recovery.days > 4 ? t('After a ride of 3 hours or more your HRV needed more than 4 days to be back at your usual ({u}); {n} rides looked at.', { u: recovery.usual, n: recovery.n }) : recovery.days === 1 ? t('After a ride of 3 hours or more your HRV was back at your usual ({u}) the next morning (the middle of {n} rides).', { u: recovery.usual, n: recovery.n }) : t('After a ride of 3 hours or more your HRV needed {d} days to be back at your usual ({u}) (the middle of {n} rides).', { d: recovery.days, u: recovery.usual, n: recovery.n })}</p>
        {/if}
        {#if rhrBack}
          <p class="det" data-rhr-recovery>{rhrBack.days > 4 ? t('After a ride of 3 hours or more your resting pulse needed more than 4 days to be back at your usual ({u}); {n} rides looked at.|rhr', { u: rhrBack.usual, n: rhrBack.n }) : rhrBack.days === 1 ? t('After a ride of 3 hours or more your resting pulse was back at your usual ({u}) the next morning (the middle of {n} rides).|rhr', { u: rhrBack.usual, n: rhrBack.n }) : t('After a ride of 3 hours or more your resting pulse needed {d} days to be back at your usual ({u}) (the middle of {n} rides).|rhr', { d: rhrBack.days, u: rhrBack.usual, n: rhrBack.n })}</p>
        {/if}
        <p class="det"><a href="#/flow/form">{t('Change the hint ›')}</a></p>
      </section>
    {/if}

    <section class="card blk" aria-labelledby="vl-years" data-verlauf-years>
      <h2 id="vl-years" class="h2">{t('Your normal over the years')}</h2>
      <p class="det">{t('Per year: the light band holds nearly all your days, the dark band the middle half, the tick the middle. A different year is only a different year.')}</p>
      {#each NORMAL_KEYS as key (key)}
        {#if years[key]?.years?.length}
          <h3 class="h3">{t(PART_NAMES[key])}</h3>
          <YearBands rows={years[key].years} all={years[key].all} fmt={fmtYear(key)} label={t(PART_NAMES[key])} />
          {#if ago[key]}
            <p class="det" data-year-ago={key}>{t('The same 4 weeks a year ago: {then}. The last 4 weeks: {now}.', { then: val(key, ago[key].then), now: val(key, ago[key].now) })}</p>
          {/if}
          <Jahreslauf season={season[key]} fmt={fmtYear(key)} label={t(PART_NAMES[key])} />
        {/if}
      {/each}
    </section>

    <!-- Noah «4 a» 29.11.2026: «Garmin gegen Fitbit» and «Nach harten Tagen» moved here from the end of Auswerten › Woche -->
    <UhrenErholung span={span.days} spanName={t(span.name)} />

    {#if bedRows.length || rideRows.length}
      <section class="card blk" aria-labelledby="vl-good" data-verlauf-good>
        <h2 id="vl-good" class="h2">{t('What your data shows')}</h2>
        <p class="det">{t('Two patterns in all your nights. An observation, not a cause: many things change together.')}</p>
        {#if bedRows.length}
          <h3 class="h3">{t('HRV by the hour you went to bed')}</h3>
          {#if patternOf(bedRows)}{@const f = patternOf(bedRows)}
            <p class="find" data-pattern-find="bed">{t('Highest HRV: {hi} ({a}), lowest: {lo} ({b}).|beleg', { hi: f.hi.name, a: val('hrv', f.hi.hrv), lo: f.lo.name, b: val('hrv', f.lo.hrv) })}</p>
            <ErkenntnisBeleg b={{ level: f.level, key: '{a} against {b} nights, all nights you have|beleg', vars: { a: f.hi.n, b: f.lo.n } }} />
          {/if}
          <ul class="pat" data-pattern="bed">
            {#each bedRows as g (g.k)}
              <li class:dim={!g.ok}>
                <span class="nm">{g.name}</span>
                <span class="trk" aria-hidden="true"><b style:width="{g.ok ? Math.max(4, g.pct) : 0}%"></b></span>
                <span class="v num">{g.ok ? val('hrv', g.hrv) : '–'}</span>
                <small class="n num">{g.ok ? t('{n} nights', { n: num(g.n) }) : t('too few nights')}</small>
              </li>
            {/each}
          </ul>
        {/if}
        {#if rideRows.length}
          <h3 class="h3">{t('HRV in the night after a ride')}</h3>
          {#if patternOf(rideRows)}{@const f = patternOf(rideRows)}
            <p class="find" data-pattern-find="ride">{t('Highest HRV: {hi} ({a}), lowest: {lo} ({b}).|beleg', { hi: f.hi.name, a: val('hrv', f.hi.hrv), lo: f.lo.name, b: val('hrv', f.lo.hrv) })}</p>
            <ErkenntnisBeleg b={{ level: f.level, key: '{a} against {b} nights, all nights you have|beleg', vars: { a: f.hi.n, b: f.lo.n } }} />
          {/if}
          <ul class="pat" data-pattern="ride">
            {#each rideRows as g (g.k)}
              <li class:dim={!g.ok}>
                <span class="nm">{g.name}</span>
                <span class="trk" aria-hidden="true"><b style:width="{g.ok ? Math.max(4, g.pct) : 0}%"></b></span>
                <span class="v num">{g.ok ? val('hrv', g.hrv) : '–'}</span>
                <small class="n num">{g.ok ? t('{n} nights', { n: num(g.n) }) : t('too few nights')}</small>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/if}
      </div>
    </details>
  {/if}

  <!-- «Nicht gefahren» (Noah «1a 2a 3a 4a» 29.12.2026): one closed line at the end, also without watch values; nothing while no tour was cancelled -->
  <NichtGefahren days={span.days} spanName={t(span.name)} />

  <TipLine page="aktiv" name={t('Analysis|place')} />
  <PageMore page="aktiv" name={t('Analysis|place')} />
</div>

<style>
  .find {
    margin: 0;
  }
  .mehr-in {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    padding-top: var(--sp-2);
  }
  .vl {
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
  .h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.1rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .hi {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  .hi li {
    display: grid;
    grid-template-columns: 3rem minmax(0, 1fr);
    gap: var(--sp-3);
    align-items: baseline;
  }
  .hi b {
    font-size: var(--fs-sub);
    white-space: nowrap; /* a value never breaks into «225.» and «3» */
  }
  .hi small {
    display: block;
    color: var(--ink-3);
  }
  .h3 {
    margin: var(--sp-3) 0 var(--sp-1);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    color: var(--ink-2);
  }
  .det {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .pat {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pat li {
    display: grid;
    grid-template-columns: minmax(7.5em, 10em) minmax(0, 1fr) 4.5em;
    grid-template-areas: 'nm trk v' '. n n';
    align-items: center;
    gap: 2px 8px;
    font-size: var(--fs-small);
  }
  .nm {
    grid-area: nm;
  }
  .trk {
    grid-area: trk;
    height: 10px;
    border-radius: var(--r-1);
    background: var(--paper-2);
    overflow: hidden;
  }
  .trk b {
    display: block;
    height: 100%;
    border-radius: var(--r-1);
    background: color-mix(in srgb, var(--accent) 55%, var(--accent-soft));
  }
  .v {
    grid-area: v;
    text-align: right;
    font-weight: 600;
  }
  .n {
    grid-area: n;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    text-align: right;
  }
  .dim {
    opacity: 0.6;
  }
</style>
