<script>
  /**
   * «Tourenvorschläge»: the real timetable to the start of a tour and back from its end (Noah 29.11.2026 «5a»). You choose your home station once;
   * only names of stops are sent, only when a tour is opened, the answer is kept for a day. Without the station it is one line with a field.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { TrainFront, Check } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { HEIM_KEY, stopsOf, loadFahrplan, stationsUrl, parseStations, nearUrl, parseNear } from './fahrplan.js';

  /** tour: the open tour; date: the day to ask for (YYYY-MM-DD); rideH: riding hours; result: bound { home, out, back } minutes of the first connections */
  let { tour, date, rideH = 0, result = $bindable(null) } = $props();

  const homeQ = liveQuery(async () => (await db.settings.get(HEIM_KEY))?.value ?? null);
  const home = $derived($homeQ?.name ?? null);
  // your home place (Ich › Wohnort): only used when you tap «Find the nearest station»
  const placeQ = liveQuery(async () => (await db.settings.get('homePlace'))?.value ?? null);
  const place = $derived($placeQ && Number.isFinite(Number($placeQ.lat)) && Number.isFinite(Number($placeQ.lon)) ? $placeQ : null);
  const stops = $derived(stopsOf(tour));
  let state = $state('idle');
  let rec = $state(null);
  let tick = $state(0);

  const askKey = $derived(`${tour?.id}|${tour?.km}|${tour?.line?.length}`); // the tour itself, not the object (an own route gets its ground later)
  $effect(() => {
    const h = home;
    askKey;
    const cur = untrack(() => tour);
    const d = date;
    const force = tick > 0;
    result = null;
    if (!h || !stops.from || !d) {
      state = 'idle';
      return;
    }
    let gone = false;
    state = 'loading';
    loadFahrplan(db, { home: h, tour: cur, date: d, rideH }, { force })
      .then((r) => {
        if (gone) return;
        rec = r;
        state = r.error ? 'error' : 'ok';
        if (!r.error && r.out[0] && (r.back[0] || r.same)) result = { home: h, out: r.out[0].min, back: r.back[0]?.min ?? r.out[0].min };
      })
      .catch(() => !gone && (state = 'error'));
    return () => (gone = true);
  });

  // ---- choose the home station (typed name → suggestions from the timetable: only the typed text is sent)
  let editing = $state(false);
  let q = $state('');
  let found = $state([]);
  let searching = $state(false);
  let timer;
  function typed() {
    clearTimeout(timer);
    found = [];
    if (q.trim().length < 2) return;
    timer = setTimeout(async () => {
      searching = true;
      try {
        const res = await fetch(stationsUrl(q.trim()));
        found = res.ok ? parseStations(await res.json()) : [];
      } catch {
        found = [];
      }
      searching = false;
    }, 350);
  }
  // ---- the nearest stations to your home place (one question with the place, rounded; only on a tap)
  let near = $state([]);
  let nearState = $state('idle');
  async function findNear() {
    if (!place) return;
    nearState = 'loading';
    try {
      const res = await fetch(nearUrl(place.lat, place.lon));
      near = res.ok ? parseNear(await res.json()) : [];
      nearState = near.length ? 'ok' : 'none';
    } catch {
      near = [];
      nearState = 'error';
    }
  }
  async function choose(name) {
    await db.settings.put({ key: HEIM_KEY, value: { name } });
    editing = false;
    q = '';
    found = [];
    near = [];
    nearState = 'idle';
  }
  const askHome = $derived(!home || editing);
  const dayText = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
  const minText = (m) => (m >= 60 ? t('{h} h {min}', { h: Math.floor(m / 60), min: m % 60 }) : t('{min} min', { min: m }));
  const changes = (c) => (c === 0 ? t('direct') : c === 1 ? t('1 change') : t('{n} changes', { n: c }));
</script>

{#if stops.from}
  <section class="ich-sec" aria-labelledby="vs-fp" data-vs-fahrplan>
    <div class="ich-h"><div><h2 id="vs-fp">{t('Journey by train')}</h2><p class="ich-hs">{t('Real connections from the timetable, for the day of the best weather. Only the names of the stops are sent.')}</p></div></div>
    <div class="card pad fp">
      {#if askHome}
        <p class="note">{t('Choose your home station and the app shows the real connections to {name}.', { name: stops.from.name })}</p>
        {#if place}
          <button type="button" class="btn hi" onclick={findNear} disabled={nearState === 'loading'} data-vs-home-near>{t('Find the nearest station to my home place')}</button>
          <p class="note">{t('Tapping sends your home place, rounded to about 100 m, to the public timetable. Nothing else leaves the app.')}</p>
          {#if nearState === 'loading'}<p class="note" role="status">{t('Searching …')}</p>{/if}
          {#if nearState === 'none'}<p class="note" data-vs-near-none>{t('No station found near your home place. Type a name below.')}</p>{/if}
          {#if nearState === 'error'}<p class="note" data-vs-near-error>{t('The timetable did not answer.')}</p>{/if}
          {#if near.length}
            <ul class="found" data-vs-near-found>
              {#each near as n, i (`${i}|${n.name}`)}<li><button type="button" class="btn" onclick={() => choose(n.name)} data-vs-near-pick>{n.name}{n.m !== null ? ` · ${t('{m} m away', { m: num(n.m) })}` : ''}</button></li>{/each}
            </ul>
          {/if}
        {/if}
        <label class="lab" for="fp-home">{t('Your home station')}</label>
        <input id="fp-home" class="inp" type="text" autocomplete="off" placeholder={t('e.g. Winterthur')} bind:value={q} oninput={typed} data-vs-home-input />
        {#if searching}<p class="note" role="status">{t('Searching …')}</p>{/if}
        {#if found.length}
          <ul class="found" data-vs-home-found>
            {#each found as n, i (`${i}|${n}`)}<li><button type="button" class="btn" onclick={() => choose(n)} data-vs-home-pick>{n}</button></li>{/each}
          </ul>
        {/if}
        {#if editing}<button type="button" class="btn" onclick={() => (editing = false)}>{t('Cancel')}</button>{/if}
      {:else}
        <p class="note"><TrainFront size={14} aria-hidden="true" /> {t('From {home} to {stop} ({m} m from the start), {day}', { home, stop: stops.from.name, m: num(stops.from.m), day: dayText(date) })}</p>
        {#if state === 'loading'}
          <p class="note" role="status">{t('Asking the timetable …')}</p>
        {:else if state === 'error'}
          <p class="note" data-vs-fp-error>{t('The timetable did not answer.')}</p>
          <button type="button" class="btn" onclick={() => tick++} data-vs-fp-retry>{t('Ask again')}</button>
        {:else if state === 'ok'}
          {#if rec.same}
            <p class="note"><Check size={14} aria-hidden="true" /> {t('Your home station is the start: no train needed.')}</p>
          {:else if !rec.out.length}
            <p class="note" data-vs-fp-none>{t('No connection found for this day.')}</p>
          {:else}
            <h3>{t('There, from {time}', { time: '07:00' })}</h3>
            <ul class="conn" data-vs-fp-out>
              {#each rec.out as c, i (`${i}|${c.dep}`)}<li><b class="num">{c.dep} → {c.arr}</b> <span class="num">{c.min !== null ? minText(c.min) : ''}{c.changes !== null ? ` · ${changes(c.changes)}` : ''}</span></li>{/each}
            </ul>
          {/if}
          {#if stops.to && !rec.same}
            {#if stops.to.name !== stops.from.name}<p class="note">{t('Back from {stop} ({m} m from the end)', { stop: stops.to.name, m: num(stops.to.m) })}</p>{/if}
            {#if rec.back.length}
              <h3>{t('Back, from {time}', { time: rec.time })}</h3>
              <ul class="conn" data-vs-fp-back>
                {#each rec.back as c, i (`${i}|${c.dep}`)}<li><b class="num">{c.dep} → {c.arr}</b> <span class="num">{c.min !== null ? minText(c.min) : ''}{c.changes !== null ? ` · ${changes(c.changes)}` : ''}</span></li>{/each}
              </ul>
            {/if}
          {/if}
          <p class="note">{t('The timetable does not say whether bikes may come along: check it in the SBB timetable.')}</p>
        {/if}
        <button type="button" class="btn" onclick={() => (editing = true)} data-vs-home-change>{t('Change home station')}</button>
      {/if}
    </div>
  </section>
{/if}

<style>
  .fp { display: grid; gap: var(--sp-2); }
  .fp h3 { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); }
  .note { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .lab { font-size: var(--fs-label); font-weight: 600; }
  .conn, .found { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-1); }
  .conn li { display: flex; flex-wrap: wrap; gap: 4px var(--sp-3); align-items: baseline; }
  .conn span { color: var(--ink-2); font-size: var(--fs-small); }
  .fp .btn { justify-self: start; }
  .found .btn { min-height: var(--tap); }
</style>
