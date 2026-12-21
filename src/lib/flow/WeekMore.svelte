<script>
  import { readLite } from '../actlite.js';
  /**
   * «Mehr Daten im Wochenrückblick» (Noah 01.11.2026 «3c»): tiles for the shown week from data the app already has:
   * body values (Fitbit), time in heart rate zones, km per bike, weather and appointments per day. Every value is
   * written out; a tile with no data for the week is simply not there. Rules: lib/weekmore.js. Observation only.
   */
  import { liveQuery } from 'dexie';
  import { ArrowUp, ArrowDown, Minus } from '@lucide/svelte';
  import { db } from '../db.js';
  import { PREFS_KEY } from '../strava/client.svelte.js';
  import { zones } from '../strava/zones.svelte.js';
  import { loadDayData } from '../daydata.js';
  import { shiftDay } from '../training.js';
  import { dauerSek, dauerZeilen } from '../dauer.js'; // «7 h» über «36» in der schmalen Spalte (Noah «2a» 07.12.2026)
  import { dayTable } from '../messwerte.js';
  import { normalOf, placeIn } from '../auswerten/normal.js';
  import { MIN_DAYS } from '../auswerten/woche.js';
  import { loadRecoveryState, recoveryWeek, pendingWorkouts, loadMissing, LOAD_DAYS, MAX_PER_RUN } from './erholung.js';
  import { partsLine, compactLine } from './pulszahlentext.js';
  import { bodyTiles, azmNormal, zonesWeek, bikesWeek, outdoorWeek, weightWeek, meditationWeek, tripsWeek, sleepPhasesWeek } from '../weekmore.js';
  import { WEIGHT_KEY, entriesOf } from '../weight.js';
  import { PAUSE_KEY, pausesOf } from '../weekrhythm.js';
  import { AZM_WEEK_KEY, azmWeekOf, call } from '../health.js';
  import { homeTrips } from '../home/heute.js';
  import { tourHref } from '../touren/tour.js';
  import { bikesHash } from '../bikes.js';
  import { rowsOfRange, overview as pulsOverview } from './medpuls.js'; // «Puls an mehr Stellen» (Noah 21.12.2026 «2a»): the pulse of the week's meditations, one line in its tile
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { monday, upto, today } = $props();

  const q = liveQuery(async () => {
    const [acts, health, prefs, day, wt, log, trips, paused, azmRef, recState, medPulse] = await Promise.all([readLite(db, (T) => T.toArray()), db.healthDays.toArray(), db.settings.get(PREFS_KEY), loadDayData(db), db.settings.get(WEIGHT_KEY), db.flowLog.toArray(), db.trips.toArray(), db.settings.get(PAUSE_KEY), db.settings.get(AZM_WEEK_KEY), loadRecoveryState(db), rowsOfRange(db, shiftDay(today, -400), today)]);
    return { medPulse, acts, health, gear: prefs?.value?.gear ?? [], weather: day.weather, events: day.events, weights: entriesOf(wt?.value), log, trips: homeTrips(trips), pauses: pausesOf(paused?.value), azmRef: azmWeekOf(azmRef?.value), drops: recState.drops, missing: pendingWorkouts(health, recState.feel, recState.rows, shiftDay(today, -LOAD_DAYS), today) };
  });
  const body = $derived($q ? bodyTiles($q.health, monday, upto) : []);
  /* Schritt K: the active zone minutes against your own usual week and a year ago; the guideline of the watch only as a line */
  const azn = $derived($q ? azmNormal($q.health, monday, upto, $q.pauses) : null);
  const zn = $derived($q ? zonesWeek($q.acts, monday, upto, zones.bounds) : null);
  const rec = $derived($q ? recoveryWeek($q.drops, monday, upto) : null);
  // «load the recovery of the last weeks» (Noah 09.12.2026 «A»; «Ja, automatisch im Hintergrund» 09.12.2026): the workouts of the watch whose pulse after the end
  // was never fetched are fetched one after the other when the page opens (once per visit; the tap stays for a second try after a failure)
  const missing = $derived($q?.missing ?? []);
  let loading = $state(null); // { n, of } while it runs
  let loaded = $state(null); // the answer of the last tap
  async function loadRecovery() {
    if (loading) return;
    loaded = null;
    loading = { n: 0, of: Math.min(missing.length, MAX_PER_RUN) };
    const r = await loadMissing(db, missing, { call, onStep: (n, of) => (loading = { n, of }) });
    loading = null;
    loaded = r;
  }
  let autoTried = false;
  $effect(() => {
    if (autoTried || !$q || loading || !missing.length) return;
    autoTried = true;
    loadRecovery();
  });
  const bikes = $derived($q ? bikesWeek($q.acts, monday, upto, $q.gear) : []);
  const out = $derived($q ? outdoorWeek($q.weather, $q.events, monday, upto) : { days: [], hasWeather: false, hasEvents: false });

  const weight = $derived($q ? weightWeek($q.weights, $q.health, monday, upto) : null);
  const med = $derived($q ? meditationWeek($q.log, monday, upto) : null);
  const medPuls = $derived($q ? pulsOverview(($q.medPulse ?? []).filter((r) => r.day >= monday && r.day <= upto)) : null);
  const tours = $derived($q ? tripsWeek($q.trips, monday, upto) : []);
  const phases = $derived($q ? sleepPhasesWeek($q.health, monday, upto) : null);
  /* The usual range for you (the middle half of the last 12 months, the same one as «Auswerten › Woche» for a month or a year) next to the mean of the week:
     ONE block, ONE calculation (Noah 05.12.2026 «1a»). Under three days with a value of the week the line stays away. */
  const USUAL = { restingHr: 'rhr', hrvMs: 'hrv', sleep: 'sleep' };
  const PLACE = { below: 'Lower than usual for you', usual: 'Usual for you', above: 'Higher than usual for you' };
  const usualTable = $derived($q ? dayTable({ health: $q.health }) : new Map());
  const usualOf = (b) => {
    if (!USUAL[b.key] || b.n < MIN_DAYS) return null;
    const end = upto < today ? upto : today;
    const normal = normalOf(usualTable, USUAL[b.key], shiftDay(end, 1));
    return normal ? { normal, place: placeIn(normal, b.value) } : null;
  };
  const signed = (x, unit) => (x === 0 ? '±0' : `${x > 0 ? '+' : '−'}${num(Math.abs(x))} ${unit}`);
  const range = (a, b) => (a === b ? fmtDay(a) : `${fmtDay(a)}–${fmtDay(b)}`);
  const fmtDay = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short' });
  const PH = [
    { k: 'deep', l: 'Deep sleep' },
    { k: 'rem', l: 'REM sleep' },
    { k: 'light', l: 'Light sleep' },
    { k: 'awake', l: 'Awake' },
  ];
  const NAME = { restingHr: 'Resting heart rate', hrvMs: 'HRV', sleep: 'Sleep', steps: 'Steps', azm: 'Active zone minutes' };
  const NOTE = { mean: 'Mean per day', sum: 'Sum of the week' };
  const val = (b, v) => (v == null ? '–' : b.unit === 'min' && b.key === 'sleep' ? `${dauerSek(v * 60)}` : b.unit === 'steps' ? num(Math.round(v)) : b.unit === 'bpm' ? `${num(Math.round(v))} bpm` : b.unit === 'ms' ? `${num(Math.round(v))} ms` : `${num(Math.round(v))} min`);
  const diffText = (b) => (b.diff == null ? t('no week before') : b.diff === 0 ? '±0' : `${b.diff > 0 ? '+' : '−'}${val({ ...b }, Math.abs(b.diff)).replace('–', '0')}`);
  const wd = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short' }).replace('.', '');
  const ZN = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'];
  // the percents come from the one place (flow/pulszahlen.js) and always add up to 100; Z2 «Grundlage» is the one that counts most
  const pct = (i) => zn?.z?.pct[i] ?? 0;
  const bike = (b) => b.name || t('Without a bike');
</script>

{#if body.length}
  <section class="card wm" data-wr="body" aria-labelledby="wr-body">
    <h2 id="wr-body">{t('Body this week')}</h2>
    <ul class="tiles">
      {#each body as b (b.key)}
        {@const Arrow = b.diff > 0 ? ArrowUp : b.diff < 0 ? ArrowDown : Minus}
        {@const max = Math.max(1, ...b.days.map((d) => d.v ?? 0))}
        {@const us = usualOf(b)}
        <li data-body={b.key}>
          <span class="l">{t(NAME[b.key])}</span>
          <b class="v num">{val(b, b.value)}</b>
          <span class="d num"><Arrow size={14} aria-hidden="true" />{diffText(b)}</span>
          <ol class="mini" aria-label={t('Per day')}>
            {#each b.days as d (d.day)}
              <li>{#if b.key === 'sleep' && d.v != null}<span class="n num two" data-sleep-day>{#each dauerZeilen(d.v) as z, zi (zi)}<span>{z}</span>{/each}</span>{:else}<span class="n num">{d.v == null ? '·' : b.key === 'steps' ? `${num(d.v >= 10000 ? Math.round(d.v / 1000) : Math.round(d.v / 100) / 10)}k` : num(Math.round(d.v))}</span>{/if}<i style:height="{d.v ? Math.max(4, (d.v / max) * 28) : 2}px" class:none={d.v == null}></i><span class="w">{wd(d.day)}</span></li>
            {/each}
          </ol>
          <span class="s">{t(NOTE[b.how])} · {t('{n} days with a value', { n: b.n })}</span>
          {#if us}<span class="s" data-usual><b data-place={us.place}>{t(PLACE[us.place])}</b> · {t('Usual range: {lo} to {hi}', { lo: val(b, us.normal.q1), hi: val(b, us.normal.q3) })}</span>{/if}
          {#if b.key === 'azm' && azn}
            {#if azn.normal != null}<span class="s" data-azm-normal>{tn(azn.weeks, 'Your usual: {m} min a week (median of {n} week).', 'Your usual: {m} min a week (median of {n} weeks).', { m: num(azn.normal) })}</span>{/if}
            {#if azn.year != null}<span class="s" data-azm-year>{t('The same week a year ago: {n} min.', { n: num(azn.year) })}</span>{/if}
          {/if}
          {#if b.key === 'azm' && $q}<span class="s" data-azm-ref>{t('For orientation only: the guideline of the watch is {n} min a week.', { n: num($q.azmRef) })}</span>{/if}
          <a class="tp-link more" href="#/flow/review/tile?k={b.key}&w={monday}" data-tile-detail={b.key}>{t('Course and all numbers')}</a>
        </li>
      {/each}
    </ul>
    <p class="cap">{t('Fitbit, from the same days of the week before. Only what was, nothing is rated.')} <a class="tp-link" href="#/auswerten/analyse">{t('All values in Analyse')}</a></p>
  </section>
{/if}

{#if weight || med || tours.length}
  <section class="card wm" data-wr="mine" aria-labelledby="wr-mine">
    <h2 id="wr-mine">{t('Weight, meditation and tours')}</h2>
    <ul class="tiles">
      {#if weight}
        <li data-mine="weight">
          <span class="l">{t('Weight')}</span>
          <b class="v num">{num(weight.kg)} kg</b>
          <span class="d num">{weight.diff == null ? t('no week before') : signed(weight.diff, 'kg')}</span>
          <span class="s">{t('Last value of the week, {day}', { day: fmtDay(weight.day) })}</span>
          <a class="tp-link more" href="#/flow/review/tile?k=weight&w={monday}" data-tile-detail="weight">{t('Course and all numbers')}</a>
        </li>
      {/if}
      {#if med}
        <li data-mine="meditation">
          <span class="l">{t('Meditation')}</span>
          <b class="v num">{num(med.min)} min</b>
          <span class="d num">{med.diff == null ? t('no week before') : signed(med.diff, 'min')}</span>
          <span class="s">{tn(med.n, '{n} session', '{n} sessions', { n: med.n })}</span>
          {#if medPuls}<span class="s" data-mine-puls>{t('Lowest pulse Ø {n}', { n: medPuls.low })}{#if medPuls.drop != null}{' · '}{t('{n} beats below the start', { n: num(medPuls.drop) })}{/if}</span>{/if}
          <a class="tp-link more" href="#/flow/review/tile?k=meditation&w={monday}" data-tile-detail="meditation">{t('Course and all numbers')}</a>
        </li>
      {/if}
      {#if tours.length}
        <li data-mine="tours">
          <span class="l">{t('Tours')}</span>
          <b class="v num">{tn(tours.length, '{n} tour', '{n} tours', { n: tours.length })}</b>
          <ul class="tl">
            {#each tours as x (x.id)}
              <li><a href={tourHref(`t:${x.id}`)}>{x.title || t('Tour')}</a> <span class="s num">{range(x.start, x.end)}</span></li>
            {/each}
          </ul>
        </li>
      {/if}
    </ul>
    <p class="cap">{t('Weight: your own entry, else the watch. Meditation: the minutes you ticked in Aktiv. Tours: your plans that touch the week. Only what was, nothing is rated.')}</p>
  </section>
{/if}

{#if phases}
  <section class="card wm" data-wr="phases" aria-labelledby="wr-phases">
    <h2 id="wr-phases">{t('Sleep phases')}</h2>
    <ul class="zl">
      {#each PH as p (p.k)}
        {#if phases[p.k] != null}
          <li data-phase={p.k}><span class="l bn">{t(p.l)}</span><b class="num">{dauerSek(phases[p.k] * 60)}</b></li>
        {/if}
      {/each}
    </ul>
    <p class="cap">{t('Mean per night, over {n} nights with phases (Fitbit). Only what was, nothing is rated.', { n: phases.n })}</p>
    <p class="links">
      <a class="tp-link more" href="#/flow/review/tile?k=deep&w={monday}" data-tile-detail="deep">{t('Course of the deep sleep')}</a><a class="tp-link more" href="#/flow/review/tile?k=rem&w={monday}" data-tile-detail="rem">{t('Course of the REM sleep')}</a>
    </p>
  </section>
{/if}

{#if zn || bikes.length}
  <div class="pair">
    {#if zn}
      <section class="card wm" data-wr="zones" aria-labelledby="wr-zones">
        <h2 id="wr-zones">{t('Time in heart rate zones')}</h2>
        <ul class="zl">
          {#each zn.secs as s, i (i)}
            <li data-zone={i + 1} class:key={i === 1}><span class="l">{ZN[i]}</span><span class="bt"><i style:width="{pct(i)}%"></i></span><b class="num">{dauerSek(s)} · {pct(i)} %</b></li>
          {/each}
        </ul>
        <p class="cap parts" data-zone-parts>{partsLine(zn.z, t)}<br />{compactLine(zn.z, t)}</p>
        <p class="cap">{t('From the activities of the week that have a heart rate. Your zones: Aktiv › Training.')}</p>
        <a class="tp-link more" href="#/flow/review/tile?k=zones&w={monday}" data-tile-detail="zones">{t('Course and all numbers')}</a>
      </section>
    {/if}
    {#if bikes.length}
      <section class="card wm" data-wr="bikes" aria-labelledby="wr-bikes">
        <h2 id="wr-bikes">{t('Km per bike')}</h2>
        <ul class="zl">
          {#each bikes as b (b.id)}
            <li data-bike={b.id}><span class="l bn">{bike(b)}</span><b class="num">{num(b.km)} km · {tn(b.n, '{n} ride', '{n} rides')}</b>{#if !b.id}<a class="tp-link" href={bikesHash({ tab: 'care' })} data-bike-choose>{t('Choose a bike')}</a>{/if}</li>
          {/each}
        </ul>
        <p class="cap">{t('The bike Strava noted on each ride.')}</p>
        <a class="tp-link more" href="#/flow/review/tile?k=bikes&w={monday}" data-tile-detail="bikes">{t('Course and all numbers')}</a>
      </section>
    {/if}
  </div>
{/if}

{#if rec || missing.length}
  <section class="card wm" data-wr="recovery" aria-labelledby="wr-recovery">
    <h2 id="wr-recovery">{t('Recovery after one minute')}</h2>
    {#if rec}
      <ul class="zl">
        {#if rec.week}<li data-rec="week"><span class="l rl">{t('This week')}</span><b class="num">{t('{n} beats', { n: num(rec.week.mean) })} · {tn(rec.week.n, '{n} workout', '{n} workouts')}</b></li>{/if}
        {#if rec.before}<li data-rec="before"><span class="l rl">{t('The 4 weeks before')}</span><b class="num">{t('{n} beats', { n: num(rec.before.mean) })} · {tn(rec.before.n, '{n} workout', '{n} workouts')}</b></li>{/if}
      </ul>
      <p class="cap">{t('How far the pulse fell in the first minute after the end. Only workouts of your watch whose pulse after the end was kept. Nothing is rated.')}</p>
    {:else}
      <p class="cap">{t('How far the pulse falls in the first minute after the end of a workout. Nothing is rated.')}</p>
    {/if}
    {#if missing.length}
      <p class="cap" data-rec-missing>{tn(missing.length, '{n} workout of the last 5 weeks has no pulse after the end yet.', '{n} workouts of the last 5 weeks have no pulse after the end yet.')}</p>
      <button type="button" class="tp-link more rec-load" data-rec-load disabled={!!loading} onclick={loadRecovery}>{loading ? t('Loading … {a} of {b}', { a: loading.n, b: loading.of }) : t('Load the recovery of the last weeks')}</button>
    {/if}
    {#if loaded}
      <p class="cap" role="status" data-rec-result>{loaded.failed ? t('Your watch data could not be reached. Try again later.') : t('{a} of {b} workouts loaded.', { a: loaded.got, b: loaded.asked })}{#if !loaded.failed && loaded.left}{' '}{t('{n} more: tap again.', { n: loaded.left })}{/if}</p>
    {/if}
  </section>
{/if}

{#if out.hasWeather || out.hasEvents}
  <section class="card wm" data-wr="outdoor" aria-labelledby="wr-out">
    <h2 id="wr-out">{t('Weather and appointments')}</h2>
    <ol class="days">
      {#each out.days as d (d.day)}
        <li data-out-day={d.day} class:fut={d.day > today}>
          <span class="w">{wd(d.day)}</span>
          {#if d.tmax == null && d.rainMm == null && d.sunH == null && d.events == null}
            <span class="s novalue" data-out-none>{t('no value yet')}</span>
          {:else}
            <b class="num">{d.tmax != null ? `${num(Math.round(d.tmax))}°` : '·'}</b>
            <span class="num s">{d.rainMm != null ? `${num(d.rainMm)} mm` : '·'}</span>
            <span class="num s">{d.sunH != null ? `${num(d.sunH)} h` : '·'}</span>
            <span class="num s">{d.events != null ? tn(d.events, '{n} appointment', '{n} appointments', { n: d.events }) : '·'}</span>
          {/if}
        </li>
      {/each}
    </ol>
    <p class="cap">{t('Per day, top to bottom: high, rain, hours of sun, appointments. Weather of your home place, kept on this device; today and days still to come have none yet.')}</p>
    <p class="links">
      {#if out.hasWeather}<a class="tp-link more" href="#/flow/review/tile?k=tmax&w={monday}" data-tile-detail="tmax">{t('Course of the daily high')}</a><a class="tp-link more" href="#/flow/review/tile?k=rain&w={monday}" data-tile-detail="rain">{t('Course of the rain')}</a>{/if}
    </p>
  </section>
{/if}

<style>
  .wm {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
    margin: 0;
    padding: var(--sp-4);
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .cap {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tiles > li {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    padding: var(--sp-3);
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .l,
  .s {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .v {
    font: 700 var(--fs-section) / 1.2 var(--font-body);
  }
  .d {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .mini {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    align-items: end;
    gap: 3px;
    margin: 6px 0 2px;
    padding: 0;
    list-style: none;
  }
  .mini li {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 2px;
    min-width: 0;
  }
  .mini .n {
    max-width: 100%;
    overflow: hidden; /* seven columns in a tile: a number never runs into its neighbour (Noah 05.12.2026, Paket 4) */
    font-size: var(--fs-small);
    letter-spacing: -0.02em;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .mini .n.two {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    letter-spacing: 0;
  }
  .mini .w {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .mini i {
    display: block;
    width: 100%;
    border-radius: 3px;
    background: var(--hi);
  }
  .mini i.none {
    background: var(--line);
  }
  .tl {
    display: grid;
    gap: 2px;
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: var(--sp-4);
  }
  .zl {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .zl li {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    font-size: var(--fs-small);
  }
  .zl li:has(.rl) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .zl li:has(.bn) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .zl li.key .l {
    font-weight: 700;
  }
  .parts {
    color: var(--ink);
  }
  .bt {
    display: block;
    height: 10px;
    border-radius: 99px;
    background: var(--paper-2);
  }
  .bt i {
    display: block;
    height: 100%;
    border-radius: 99px;
    background: var(--hi);
  }
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .days li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
    padding: 6px 2px;
    border-radius: var(--radius);
    background: var(--paper-2);
    text-align: center;
  }
  @media (max-width: 699px) {
    .days {
      grid-template-columns: minmax(0, 1fr);
    }
    .days li {
      flex-direction: row;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      text-align: left;
    }
    .days li > * {
      flex: 1;
    }
  }
  .days li.fut {
    opacity: 0.6;
  }
  .days .s {
    font-size: var(--fs-small);
  }
  .tp-link {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: var(--tap);
    font-size: var(--fs-small);
  }
  .rec-load {
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    cursor: pointer;
  }
  .rec-load:disabled {
    color: var(--ink-2);
    cursor: default;
    text-decoration: none;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 16px;
    margin: 0;
  }
</style>
