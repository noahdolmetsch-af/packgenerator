<script>
  /**
   * «Tourenvorschläge»: the technical level along a tour, from OpenStreetMap (Noah 23.11.2026 «4a», 29.11.2026 «3a»): a strip of its own under the
   * ground strip. One question when the tour is opened, kept for a month. It says «only where someone entered it» and never guesses where nothing is.
   */
  import { untrack } from 'svelte';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { loadTechnik, carryStretches } from './technik.js';
  import { trafficRuns, TRAFFIC_KEY } from './verkehr.js';

  /** tour: the open tour (id, km, line) */
  /** onrec: called with the answer when it is there (the page of an own route reads the ground from it) */
  let { tour, onrec = null } = $props();
  let rec = $state(null);
  let state = $state('loading');
  let tick = $state(0);
  // a slow answer says so after 15 seconds instead of staying on «Asking …» (Noah 29.12.2026, Impeccable)
  let slow = $state(false);
  $effect(() => {
    slow = false;
    if (state !== 'loading') return;
    const id = setTimeout(() => (slow = true), 15000);
    return () => clearTimeout(id);
  });

  // the question depends on the tour itself (id, length, line), not on the object: a page that rebuilds the tour object must not ask again
  const askKey = $derived(`${tour?.id}|${tour?.km}|${tour?.line?.length}`);
  $effect(() => {
    askKey;
    const cur = untrack(() => tour);
    const force = tick > 0;
    if (!cur?.line?.length) return;
    let gone = false;
    state = 'loading';
    rec = null;
    loadTechnik(db, cur, { force })
      .then((r) => {
        if (gone) return;
        rec = r.rec;
        if (r.rec) onrec?.(r.rec);
        state = r.rec ? 'ok' : r.error ? 'error' : 'none';
      })
      .catch(() => !gone && (state = 'error'));
    return () => (gone = true);
  });

  const runs = $derived.by(() => {
    const out = [];
    const s = rec?.str ?? '';
    for (let i = 0; i < s.length; i++) {
      const last = out[out.length - 1];
      if (last && last.c === s[i]) last.to = i + 1;
      else out.push({ c: s[i], from: i, to: i + 1 });
    }
    return out;
  });
  const stretches = $derived(carryStretches(rec?.str));
  // «Verkehr und Radweg» (Noah 27.12.2026 «A und c»): a second strip by the kind of way; an older kept answer has none
  const trafficOn = $derived(state === 'ok' && !!rec?.traffic && rec.trafficEntered > 0);
  const tRuns = $derived(trafficRuns(rec?.traffic));
  // «Belag» (Noah 22.12.2026 «a»): the surface the ways name, biggest share first; only where entered, an older kept answer has none
  const SURF = { a: 'Asphalt or concrete|belag', g: 'Gravel|belag', e: 'Earth, grass or sand|belag', r: 'Rock|belag', c: 'Cobbles|belag' };
  const surfList = $derived(rec?.surfShares && rec.surfEntered > 0 ? Object.entries(rec.surfShares).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${t(SURF[k])} ${v} %`) : []);
  const KEY = [
    ['0', 'S0 or S1 (easy)'],
    ['2', 'S2'],
    ['3', 'S3 or harder'],
    ['c', 'Carry or push'],
    ['-', 'Nothing entered'],
  ];
</script>

<div class="tk" data-vs-technik data-state={state}>
  <h3>{t('Technique along the tour')}</h3>
  {#if state === 'loading'}
    <p class="note" role="status">{t('Asking OpenStreetMap …')}</p>
    {#if slow}<p class="note" data-vs-technik-slow>{t('The map service answers slowly. The app keeps asking; you can read on meanwhile.')}</p>{/if}
    <div class="bar load" aria-hidden="true"></div>
  {:else if state === 'ok' && rec.entered === 0 && rec.carry === 0}
    <p class="note" data-vs-technik-empty>{t('Nobody has entered the technical level on this route in OpenStreetMap. That does not mean it is easy.')}</p>
  {:else if state === 'ok'}
    <svg class="bar" viewBox="0 0 {Math.max(1, rec.str.length)} 1" preserveAspectRatio="none" role="img" aria-label={t('Technical level along the tour, from OpenStreetMap, where entered')}>
      {#each runs as r (r.from)}<rect x={r.from} y="0" width={r.to - r.from} height="1" class={`k-${r.c === '-' ? 'n' : r.c}`} />{/each}
    </svg>
    <ul class="key">
      {#each KEY as [k, label] (k)}
        {#if rec.shares[k] > 0 || (k === 'c' && rec.carry > 0)}<li><i class={`k-${k === '-' ? 'n' : k}`}></i>{t(label)}{#if rec.shares[k] > 0}<span class="num">{rec.shares[k]} %</span>{/if}</li>{/if}
      {/each}
    </ul>
    <p class="note" data-vs-technik-share>{t('Entered for {pct} % of the route, only where someone has entered it.', { pct: rec.entered })}</p>
    {#if rec.scaleMax != null}<p class="note">{t('Hardest level entered: S{n}.', { n: rec.scaleMax })}{#if rec.upMax != null}{' '}{t('Climbs: up to S{n}.', { n: rec.upMax })}{/if}</p>{/if}
    {#if surfList.length}<p class="note" data-vs-technik-surface>{t('Surface in OpenStreetMap, entered for {pct} % of the route: {list}.', { pct: rec.surfEntered, list: surfList.join(', ') })}</p>{/if}
    {#if stretches.length}
      <p class="carry" data-vs-technik-carry>
        <b>{t('Carry or push')}</b>
        {t('{n} places, about {m} m in all: {list}', { n: rec.carry, m: num(rec.carryM), list: stretches.map((s) => t('km {a}–{b}', { a: num(s.fromKm), b: num(s.toKm) })).join(', ') })}
      </p>
    {/if}
  {:else if state === 'error'}
    <p class="note" data-vs-technik-error>{t('OpenStreetMap did not answer.')}</p>
    <button type="button" class="btn" onclick={() => tick++} data-vs-technik-retry>{t('Ask again')}</button>
  {/if}
  {#if trafficOn}
    <div class="vk" data-vs-verkehr>
      <h3>{t('Traffic and bike paths')}</h3>
      <svg class="bar" viewBox="0 0 {Math.max(1, rec.traffic.length)} 1" preserveAspectRatio="none" role="img" aria-label={t('Kind of way along the tour, from OpenStreetMap')}>
        {#each tRuns as r (r.from)}<rect x={r.from} y="0" width={r.to - r.from} height="1" class={`v-${r.c === '-' ? 'n' : r.c}`} />{/each}
      </svg>
      <ul class="key">
        {#each TRAFFIC_KEY as [k, label] (k)}
          {#if rec.trafficShares[k] > 0}<li><i class={`v-${k}`}></i>{t(label)}<span class="num">{rec.trafficShares[k]} %</span></li>{/if}
        {/each}
      </ul>
      <p class="note">{t('By the kind of way in OpenStreetMap, known for {pct} % of the route. How many cars drive there is not entered.', { pct: rec.trafficEntered })}</p>
      {#if rec.busyMax}<p class="note" data-vs-verkehr-busy>{t('Longest stretch on a road for cars: {km} km, at km {a}–{b}.', { km: num(Math.round((rec.busyMax.toKm - rec.busyMax.fromKm) * 10) / 10), a: num(rec.busyMax.fromKm), b: num(rec.busyMax.toKm) })}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .tk { display: grid; gap: 6px; margin-top: var(--sp-3); padding-top: var(--sp-3); border-top: 1px solid var(--line); }
  .tk h3 { margin: 0; font-size: var(--fs-sub); }
  .bar { display: block; width: 100%; height: 12px; border-radius: 4px; overflow: hidden; }
  .bar.load { background: var(--line); }
  .k-0 { fill: var(--ok); background: var(--ok); }
  .k-2 { fill: var(--warn); background: var(--warn); }
  .k-3 { fill: var(--bad); background: var(--bad); }
  .k-c { fill: var(--ink); background: var(--ink); stroke: var(--ink); stroke-width: 3px; vector-effect: non-scaling-stroke; } /* a place to carry stays visible even when it is 100 m of 50 km */
  .k-n { fill: var(--line); background: var(--line); }
  .vk { display: grid; gap: 6px; margin-top: var(--sp-2); }
  .v-r { fill: var(--ok); background: var(--ok); }
  .v-w { fill: var(--l1); background: var(--l1); }
  .v-l { fill: var(--l3); background: var(--l3); }
  .v-q { fill: var(--line-strong); background: var(--line-strong); }
  .v-v { fill: var(--bad); background: var(--bad); }
  .v-n { fill: var(--line); background: var(--line); }
  .key { display: flex; flex-wrap: wrap; gap: 4px 14px; list-style: none; margin: 0; padding: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .key li { display: flex; align-items: center; gap: 6px; }
  .key i { width: 14px; height: 10px; border-radius: var(--r-1); display: inline-block; }
  .key .num { color: var(--ink-3); }
  .note, .carry { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .carry b { color: var(--ink); }
  .tk .btn { justify-self: start; }
</style>
