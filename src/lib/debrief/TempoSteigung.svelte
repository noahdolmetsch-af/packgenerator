<script>
  /**
   * «Tempo nach Steigung» (Noah 07.12.2026 «1a», Lernprojekt) on «Dein Tempo»: how fast you really ride on each kind of
   * slope, learned from your recorded rides (src/lib/tempo-steigung.js). The old rule has two numbers; here the
   * flat, the descents and the climbs each get their own speed, and a fair test says whether that guesses your own
   * rides better than the two numbers (it leaves one ride out, learns from the others and guesses it).
   * Step 2 (Noah 07.12.2026 «damit jetzt fortfahren»): the curve's shape plus the level of the day (your bike on its surface, a long
   * day): the third guess of the test. Only shown as «better» when the test says so; the rule that guesses the riding time elsewhere does not change.
   * Rides saved before have no slope table: «Fahrten ergänzen» reads their files again (on this device, nothing is sent)
   * and puts the table on the rides that are already in «Dein Tempo». saved: the setting 'pace'; trips: the future trips.
   */
  import { t, tn, num } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import { PACE_KEY, uniqueRides } from '../pace.js';
  import { analyseRide } from '../gpx.js';
  import { learnCurve, learnModel, backtest, withGrades, routeClasses, routeHours, predictLevelHours, SLOPE_MIN, MIN_CLASS_KM, CELL_N } from '../tempo-steigung.js';
  import { usualSurface, surfaceName } from '../review/werte.js';
  import { stageCount } from '../ride.js';
  import { tourPace } from '../pack/tourpace.js';
  import { n1, rideTime } from '../review/fmt.js';
  import { FileUp } from '@lucide/svelte';
  import '../review/review.css';

  let { saved = null, werte = null, trips = [], today = '' } = $props();

  const rides = $derived(uniqueRides(saved?.rides ?? []));
  // the rides with their bike and surface (tempoRides) when they are read, else the rows of «Your pace»
  const teach = $derived(werte?.rides?.some((r) => r.grades) ? werte.rides : saved?.rides ?? []);
  const curve = $derived(learnCurve(teach));
  const model = $derived(curve?.ready ? learnModel(teach) : null);
  const test = $derived(curve?.ready ? backtest(teach) : null);
  const bikeName = (id) => werte?.bikes?.find((b) => b.id === id)?.name ?? '';
  const cells = $derived(Object.entries(model?.cells ?? {}).map(([k, v]) => ({ key: k, name: `${bikeName(k.split('|')[0])} · ${t(surfaceName(k.split('|')[1]) ?? '')}`, n: v.n, level: v.level })));
  const missing = $derived(Math.max(0, SLOPE_MIN - (curve?.n ?? 0)));
  // rides that count for the pace but have no table yet: the ones «Fahrten ergänzen» can fill
  const withoutTable = $derived(rides.filter((r) => r.use !== false && !r.grades).length);

  const NAMES = $derived({
    d2: t('Steep downhill · under −6 %'),
    d1: t('Downhill · −6 to −2 %'),
    f: t('Flat · −2 to 2 %'),
    u1: t('Slightly uphill · 2 to 5 %'),
    u2: t('Uphill · 5 to 8 %'),
    u3: t('Steep · 8 to 12 %'),
    u4: t('Very steep · over 12 %'),
  });
  const rows = $derived(curve ? curve.classes : []);
  const top = $derived(Math.max(1, ...rows.map((c) => c.kmh ?? 0)));

  // «Probier es»: the next trips with a route, guessed both ways (the curve, and the rule the app uses everywhere)
  const tries = $derived.by(() => {
    if (!curve?.ready) return [];
    return trips
      .filter((x) => !x.skipped && x.route?.km && (x.route.profileFine || x.route.profile?.length) && (x.endDate ?? x.startDate ?? '') >= today)
      .sort((a, b) => (a.startDate ?? '').localeCompare(b.startDate ?? ''))
      .slice(0, 3)
      .map((x) => {
        const slope = routeHours(curve, x.route.profileFine, x.route.profile, x.route.km);
        const rule = tourPace({ trip: x, paceValue: saved, werte }).minutes;
        const rc = routeClasses(x.route.profileFine, x.route.profile);
        const bike = werte?.bikes?.find((b) => b.id === x.bikeId) ?? null;
        const level = model && rc ? predictLevelHours(model, rc.byClass, { km: x.route.km / stageCount(x), bikeId: x.bikeId ?? null, surface: bike ? usualSurface(bike, werte?.rides ?? []) : null, totalKm: x.route.km }) : null;
        return slope && rule ? { id: x.id, title: x.title ?? '', km: x.route.km, slope: slope.hours, level, rule: rule / 60 } : null;
      })
      .filter(Boolean);
  });

  let busy = $state(false);
  let result = $state(null); // { filled, other, failed }
  async function addFiles(event) {
    const files = [...(event.currentTarget.files ?? [])];
    event.currentTarget.value = '';
    if (!files.length || busy) return;
    busy = true;
    result = null;
    let setting = $state.snapshot(saved);
    let filled = 0;
    let other = 0;
    let failed = 0;
    for (const f of files) {
      try {
        const ride = /\.fit$/i.test(f.name) ? (await import('../fit.js')).analyseFit(await f.arrayBuffer(), f.name) : analyseRide(await f.text(), f.name);
        const r = withGrades(setting, ride);
        if (r.found) (setting = r.setting), filled++;
        else other++;
      } catch {
        failed++;
      }
    }
    if (filled) await db.settings.put({ key: PACE_KEY, value: setting });
    result = { filled, other, failed };
    busy = false;
  }
</script>

<section class="rv-sec ts" aria-labelledby="ts-h" data-tempo-steigung>
  <div class="rv-h">
    <div>
      <h2 id="ts-h">{t('Pace by slope')}</h2>
      <p class="rv-sub">{curve ? tn(curve.n, 'Your speed on every kind of slope, from {n} ride', 'Your speed on every kind of slope, from {n} rides') : t('Your speed on the flat, downhill and uphill, each on its own')}</p>
    </div>
  </div>
  <div class="rv-box pad">
    {#if curve?.ready}
      <ul class="curve">
        {#each rows as c (c.key)}
          <li>
            <span class="cn">{NAMES[c.key]}</span>
            <span class="bar" aria-hidden="true"><i style="width:{Math.round(((c.kmh ?? 0) / top) * 100)}%" class:lent={!c.own}></i></span>
            <span class="cv num"><b>{n1(c.kmh)}</b> km/h</span>
            <span class="ck num">{c.own ? t('{km} km', { km: num(Math.round(c.km)) }) : t('{km} km · lent', { km: num(Math.round(c.km)) })}</span>
          </li>
        {/each}
      </ul>
      {#if rows.some((c) => !c.own)}<p class="hint">{t('«lent»: on this slope you rode less than {min} km so far, so its speed comes from the next slope.', { min: MIN_CLASS_KM })}</p>{/if}
      {#if test}
        <p class="test num" data-test={test.levelBetter ? 'level' : test.better ? 'better' : 'same'}>
          {#if test.level != null}
            {t('The test on your {n} rides (one is left out, the app learns from the others and guesses it): your rule missed by {a} % on average, the slope curve alone by {b} %, the curve with the level of the day by {c} %.', { n: test.n, a: n1(test.simple), b: n1(test.slope), c: n1(test.level) })}
          {:else}
            {t('The test on your {n} rides (one is left out, the app learns from the others and guesses it): the two numbers of your rule missed by {a} % on average, by slope {b} %.', { n: test.n, a: n1(test.simple), b: n1(test.slope) })}
          {/if}
          {test.levelBetter ? t('So the curve with the level of the day fits your rides best.') : test.better ? t('So the slope guess fits your rides better.') : t('So here the slope guess is no better. The riding time stays with your rule.')}
        </p>
        {#if model && (cells.length || model.fatigue)}
          <ul class="lv">
            {#each cells as c (c.key)}<li class="num">{t('{name}: {kmh} km/h on the flat, from {n} rides', { name: c.name, kmh: n1(c.level), n: c.n })}</li>{/each}
            {#if model.fatigue}<li class="num">{t('A day of 80 km or more takes {pct} % longer (from {n} long rides)', { pct: Math.round((model.fatigue.factor - 1) * 100), n: model.fatigue.nLong })}</li>{/if}
          </ul>
        {:else if model}
          <p class="hint">{t('Your level, as on the flat: {kmh} km/h. For a bike on a surface it needs {n} rides of its own.', { kmh: n1(model.level), n: CELL_N })}</p>
        {/if}
      {:else}
        <p class="test">{t('The test comes with 3 more rides: it needs rides to leave out and rides to learn from.')}</p>
      {/if}
      {#if tries.length}
        <h3 class="th">{t('Your next trips, side by side')}</h3>
        <ul class="tries">
          {#each tries as x (x.id)}
            <li><span class="cn">{x.title}</span><span class="num">{x.level != null ? t('with your day {c} · by slope {a} · your rule {b}', { a: rideTime(x.slope), b: rideTime(x.rule), c: rideTime(x.level) }) : t('by slope {a} · your rule {b}', { a: rideTime(x.slope), b: rideTime(x.rule) })}</span></li>
          {/each}
        </ul>
      {/if}
    {:else}
      <p class="none">
        {#if curve}
          {tn(missing, 'The curve needs {n} more ride with its slopes: {have} of {min} so far.', 'The curve needs {n} more rides with their slopes: {have} of {min} so far.', { have: curve.n, min: SLOPE_MIN })}
        {:else}
          {t('The curve needs {min} rides with their slopes. {n} rides in «Your pace» can get them.', { min: SLOPE_MIN, n: withoutTable })}
        {/if}
      </p>
    {/if}
    {#if withoutTable > 0 || !curve}
      <label class="btn add" class:busy>
        <FileUp size={16} aria-hidden="true" /><span class="kl">{t('Add the slopes to your rides')}</span>
        <input type="file" accept=".gpx,.tcx,.fit" multiple onchange={addFiles} hidden />
      </label>
      <p class="hint">{t('Choose the GPX or FIT files of rides you saved before. The app reads them on this device and keeps only the km and time per slope, not the track.')}</p>
    {/if}
    {#if result}
      <p class="done" role="status">{tn(result.filled, '{n} ride got its slopes.', '{n} rides got their slopes.')}{result.other ? ' ' + tn(result.other, '{n} file matches no ride in «Your pace» (upload it with «Upload ride»).', '{n} files match no ride in «Your pace» (upload them with «Upload ride»).') : ''}{result.failed ? ' ' + tn(result.failed, '{n} file could not be read.', '{n} files could not be read.') : ''}</p>
    {/if}
  </div>
</section>

<style>
  .curve,
  .tries {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .curve li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 8.5em;
    grid-template-areas: 'n v' 'b k';
    align-items: center;
    gap: 3px 12px;
    padding-bottom: 6px;
  }
  .cn {
    grid-area: n;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .bar {
    grid-area: b;
    height: 8px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--accent);
    border-radius: 4px;
  }
  .bar i.lent {
    background: var(--line-strong);
  }
  .cv {
    grid-area: v;
    white-space: nowrap;
    text-align: right;
  }
  .ck {
    grid-area: k;
    text-align: right;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .test,
  .hint,
  .done,
  .none {
    margin: 12px 0 0;
    color: var(--ink-2);
  }
  .hint {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lv {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .th {
    margin: 16px 0 6px;
    font: 600 var(--fs-body) / 1.3 var(--font-body);
  }
  .tries li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 12px;
  }
  .add {
    margin-top: 12px;
    min-height: var(--tap);
    cursor: pointer;
  }
</style>
