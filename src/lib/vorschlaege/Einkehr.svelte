<script>
  /**
   * «Einkehr unterwegs» of the tour page (Noah 06.12.2026 «mein neues lieblingsfeature»): the places for a bite along the tour, with the SAC huts of
   * Neuland, when you get there at your own pace, the long stretches without a stop, and a short variant that turns round at a stop.
   * Free: the huts are in the app, the rest comes from OpenStreetMap once per tour (einkehr.js) and stays on this device.
   */
  import { Utensils, Coffee, House, MapPin, Phone, ExternalLink, Download, Info, TriangleAlert, RotateCw } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { gpxString, saveGpx } from '../gpxout.js';
  import { osmUrl } from '../route/pois.js';
  import { loadFood, hutsNear, mergeStops, gapsOf, variantsOf, reachHours, winterMonth } from './einkehr.js';

  /** tour: the open tour; pace: paceOf; month: 1–12; hoursText(h): «3 h 40»; stops: bound, the places of the tour (for the map) */
  let { tour, pace = null, month, hoursText, stops = $bindable([]) } = $props();

  const SHOW = 6;
  let huts = $state.raw([]);
  let food = $state.raw(null); // { items, fetchedAt, stale?, error? } | null while it loads
  let all = $state(false);
  let tick = $state(0);

  $effect(() => {
    const cur = tour;
    const force = tick > 0;
    let gone = false;
    huts = [];
    food = null;
    import('../neuland/data/huts.js').then((m) => !gone && (huts = hutsNear(cur.line, m.default, cur.km))).catch(() => {});
    loadFood(db, cur, { force }).then((r) => !gone && (food = r)).catch(() => !gone && (food = { items: null, error: 'failed' }));
    return () => (gone = true);
  });

  const list = $derived(mergeStops(food?.items ?? [], huts));
  $effect(() => {
    stops = list;
  });
  const shown = $derived(all ? list : list.slice(0, SHOW));
  const gaps = $derived(gapsOf(list, tour.km));
  const longest = $derived(gaps[0] ?? null);
  const variants = $derived(variantsOf(tour, list, pace));
  const short = $derived(variants.find((v) => v.key === 'short') ?? null);
  const loading = $derived(food === null);
  const ICON = { hut: House, restaurant: Utensils, cafe: Coffee };
  const KIND = { hut: 'Mountain hut|poi', restaurant: 'Restaurant', cafe: 'Café|poi' };

  const stopsOf = (km) => list.filter((s) => s.km <= km).map((s) => ({ lat: s.lat, lon: s.lon, name: s.name, kind: 'food', note: s.open || '' }));
  const withEle = (line, ele) => line.map((p, i) => [p[0], p[1], ele?.length ? ele[Math.min(ele.length - 1, Math.round((i / Math.max(1, line.length - 1)) * (ele.length - 1)))] : undefined]);
  const saveFull = () => saveGpx(gpxString({ name: tour.title, line: withEle(tour.line, tour.ele), stops: stopsOf(tour.km) }), tour.title);
  const saveShort = () => saveGpx(gpxString({ name: `${tour.title} · ${short.stop.name}`, line: withEle(short.line, short.ele), stops: stopsOf(short.stop.km) }), `${tour.title} ${short.stop.name}`);
  const timeText = (h) => (h < 1 ? t('{min} min', { min: Math.max(5, Math.round((h * 60) / 5) * 5) }) : hoursText(h)); // under an hour: «35 min», not «0 h 35»
  const timeAt = (s) => timeText(reachHours(tour, s.km, pace));
  const meta = (s) => [t('km {a}', { a: num(s.km) }), s.off >= 50 ? t('{m} m beside the tour', { m: num(Math.round(s.off / 10) * 10) }) : t('right on the tour'), s.alt ? `${num(s.alt)} m` : ''].filter(Boolean).join(' · ');
  const errText = $derived(food?.error === 'busy' ? t('The free map servers are busy right now.') : food?.error === 'net' ? t('No internet: only the huts of the app are shown.') : t('The places could not be loaded.'));
</script>

<section class="ich-sec" aria-labelledby="vs-ek" data-vs-einkehr>
  <div class="ich-h"><div><h2 id="vs-ek">{t('A stop on the way')}</h2><p class="ich-hs">{t('Huts and restaurants along the tour, with the SAC huts of the app. Free: the places come from OpenStreetMap, the hours are only what is entered there.')}</p></div></div>
  <div class="card pad ek">
    {#if list.length}
      <p class="sum" data-vs-ek-sum><Utensils size={16} aria-hidden="true" /><b>{tn(list.length, '{n} place for a stop', '{n} places for a stop')}</b>{#if longest}<span>{t('Longest stretch without a stop: {km} km (km {a}–{b}).', { km: num(longest.km), a: num(longest.fromKm), b: num(longest.toKm) })}</span>{/if}</p>
      <ul class="stops" data-vs-ek-list>
        {#each shown as s (s.id)}
          {@const Icon = ICON[s.kind]}
          <li data-vs-ek-stop={s.id}>
            <Icon size={16} aria-hidden="true" />
            <div class="body">
              <p class="nm"><b>{s.name}</b>{#if s.sac}<span class="tag">{t('SAC hut')}</span>{:else}<span class="tag soft">{t(KIND[s.kind])}</span>{/if}</p>
              <p class="mt num">{meta(s)} · {t('there after about {time}', { time: timeAt(s) })}</p>
              <p class="mt">{s.open ? t('Hours (OpenStreetMap): {h}', { h: s.open }) : t('Hours not known: ask before you go.')}</p>
              <p class="lk">
                {#if s.phone}<a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}><Phone size={14} aria-hidden="true" />{s.phone}</a>{/if}
                {#if s.src === 'osm'}<a href={osmUrl(s.id)} target="_blank" rel="noopener noreferrer"><MapPin size={14} aria-hidden="true" />{t('On the map')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
                {#if s.web && /^https?:\/\//i.test(s.web)}<a href={s.web} target="_blank" rel="noopener noreferrer">{t('Website')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
              </p>
            </div>
          </li>
        {/each}
      </ul>
      {#if list.length > SHOW}<button type="button" class="btn sm more" onclick={() => (all = !all)} data-vs-ek-more>{all ? t('Show fewer') : t('Show all {n}', { n: list.length })}</button>{/if}
    {:else if !loading}
      <p class="sum" data-vs-ek-none><TriangleAlert size={16} aria-hidden="true" /><b>{food?.error ? errText : t('No place for a stop is known on this tour.')}</b><span>{t('Take food and water with you.')}</span></p>
    {:else}
      <p class="note" data-vs-ek-loading><Info size={14} aria-hidden="true" />{t('Looking for places along the tour …')}</p>
    {/if}
    {#if food?.error && list.length}<p class="note warn" data-vs-ek-err><TriangleAlert size={14} aria-hidden="true" />{errText} {food.stale ? t('Shown: what the app kept last time.') : ''}</p>{/if}
    {#if food?.error}<button type="button" class="btn sm" onclick={() => (tick += 1)} data-vs-ek-retry><RotateCw size={16} aria-hidden="true" />{t('Search again')}</button>{/if}
    {#if winterMonth(month) && list.length}<p class="note" data-vs-ek-winter><Info size={14} aria-hidden="true" />{t('From November to April many huts and mountain restaurants are closed. Call before you go.')}</p>{/if}

    {#if variants.length > 1}
      <h3 class="vh">{t('Two ways to ride it')}</h3>
      <div class="vars" data-vs-ek-variants>
        {#each variants as v (v.key)}
          <div class="var" data-vs-ek-variant={v.key}>
            <b>{v.key === 'short' ? t('Short, with a stop') : t('Long, the whole tour')}</b>
            <p class="num">{num(v.km)} km · +{num(v.up)} m · {hoursText(v.hours)}</p>
            <p class="mt">{v.key === 'short' ? t('To «{name}» and back the same way: you are at the start again, no train needed.', { name: v.stop.name }) : tour.kind === 'loop' ? t('The round trip as it is.') : t('The whole way, then home by train or car.')}</p>
            {#if v.stops}<p class="mt">{tn(v.stops, '{n} place for a stop on the way', '{n} places for a stop on the way')}</p>{/if}
            <button type="button" class="btn sm" onclick={v.key === 'short' ? saveShort : saveFull} data-vs-ek-gpx={v.key}><Download size={16} aria-hidden="true" />{t('Save GPX with the stops')}</button>
          </div>
        {/each}
      </div>
    {:else if list.length}
      <button type="button" class="btn sm" onclick={saveFull} data-vs-ek-gpx="long"><Download size={16} aria-hidden="true" />{t('Save GPX with the stops')}</button>
    {/if}
  </div>
</section>

<style>
  .ek { display: grid; gap: var(--sp-3); }
  .sum { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin: 0; }
  .sum :global(svg) { align-self: center; flex: none; }
  .sum span { color: var(--ink-2); font-size: var(--fs-small); }
  .stops { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-3); }
  .stops li { display: flex; gap: 10px; align-items: flex-start; }
  .stops li > :global(svg) { flex: none; margin-top: 3px; }
  .body { min-width: 0; display: grid; gap: 2px; }
  .nm { margin: 0; display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline; overflow-wrap: break-word; }
  .tag { font-size: var(--fs-small); color: var(--hi); border: 1px solid var(--hi); border-radius: 999px; padding: 0 8px; }
  .tag.soft { color: var(--ink-2); border-color: var(--line); }
  .mt, .note { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .note { display: flex; gap: 6px; align-items: flex-start; }
  .note.warn { color: var(--warn); }
  .note :global(svg) { flex: none; margin-top: 2px; }
  .lk { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 0; font-size: var(--fs-small); }
  .lk a { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); color: var(--ink); text-decoration: underline; }
  .more, .ek > .btn { justify-self: start; }
  .vh { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); }
  .vars { display: grid; gap: var(--sp-3); grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
  .var { display: grid; gap: 4px; align-content: start; padding: 10px; background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); }
  .var p { margin: 0; }
  .var .btn { justify-self: start; }
</style>
