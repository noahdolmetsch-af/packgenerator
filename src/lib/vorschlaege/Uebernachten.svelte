<script>
  /**
   * «Übernachten» of the tour page (Noah 06.12.2026): where you can sleep at the start, at the end and where the stages end on a tour of several days.
   * Hotels, guest houses, hostels, holiday flats, camp sites and huts from OpenStreetMap, with the SAC huts of the app; free (unterkunft.js).
   * A tour of several days asks at once; a day tour waits for a tap, because most day tours do not need a bed.
   */
  import { Bed, Tent, House, Hotel, Phone, MapPin, ExternalLink, Info, TriangleAlert, RotateCw, Search } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { osmUrl } from '../route/pois.js';
  import { anchorsOf, loadStays, hutStays, mergeStays, staysAt, bookUrl } from './unterkunft.js';

  /** tour: the open tour (days > 1: asks at once) */
  let { tour } = $props();

  let huts = $state.raw([]);
  let rec = $state.raw(null); // { items, fetchedAt, stale?, error? } | null
  let want = $state(false); // a day tour: after the tap
  let tick = $state(0);
  let all = $state({});
  const auto = $derived((Number(tour.days) || 1) > 1);
  const on = $derived(auto || want);
  const anchors = $derived(anchorsOf(tour));

  $effect(() => {
    const cur = tour;
    const go = on;
    const force = tick > 0;
    let gone = false;
    rec = null;
    huts = [];
    if (!go) return;
    import('../neuland/data/huts.js').then((m) => !gone && (huts = hutStays(m.default))).catch(() => {});
    loadStays(db, cur, { force }).then((r) => !gone && (rec = r)).catch(() => !gone && (rec = { items: null, error: 'failed' }));
    return () => (gone = true);
  });

  const stays = $derived(mergeStays(rec?.items ?? [], huts));
  const places = $derived(rec ? staysAt(anchors, stays).map((p) => ({ ...p, stays: all[p.key] ? staysAt([p], stays, { all: true })[0].stays : p.stays })) : []);
  const ICON = { hotel: Hotel, guest_house: Bed, hostel: Bed, holiday: House, hut: House, camp: Tent };
  const KIND = { hotel: 'Hotel|poi', guest_house: 'Guest house', hostel: 'Hostel', holiday: 'Holiday flat', hut: 'Mountain hut|poi', camp: 'Campsite' };
  const label = (a) => (a.key === 'start' ? t('At the start') : a.key === 'end' ? t('At the end') : t('End of stage {n} (km {km})', { n: Number(a.key.split('-')[1]), km: num(Math.round(a.km)) }));
  const errText = $derived(rec?.error === 'busy' ? t('The free map servers are busy right now.') : rec?.error === 'net' ? t('No internet: only the huts of the app are shown.') : t('The places could not be loaded.'));
</script>

{#if anchors.length}
  <section class="ich-sec" aria-labelledby="vs-ue" data-vs-stay>
    <div class="ich-h"><div><h2 id="vs-ue">{t('Where to sleep')}</h2><p class="ich-hs">{auto ? t('At the start, at the end and where the stages end. Free: the places come from OpenStreetMap and the SAC huts of the app; prices and free beds are not known, ask or book there.') : t('At the start and at the end, if the day gets long. Free: the places come from OpenStreetMap and the SAC huts of the app.')}</p></div></div>
    <div class="card pad ue">
      {#if !on}
        <button type="button" class="btn sm" onclick={() => (want = true)} data-vs-stay-go><Search size={16} aria-hidden="true" />{t('Search a place to sleep')}</button>
      {:else if rec === null}
        <p class="note" data-vs-stay-loading><Info size={14} aria-hidden="true" />{t('Looking for places to sleep …')}</p>
      {:else}
        {#each places as p (p.key)}
          <div class="pl" data-vs-stay-place={p.key}>
            <h3>{label(p)}</h3>
            {#if p.stays.length}
              <ul class="stays">
                {#each p.stays as s (s.id)}
                  {@const Icon = ICON[s.kind]}
                  <li data-vs-stay-item={s.id}>
                    <Icon size={16} aria-hidden="true" />
                    <div class="body">
                      <p class="nm"><b>{s.name}</b>{#if s.sac}<span class="tag">{t('SAC hut')}</span>{:else}<span class="tag soft">{t(KIND[s.kind])}</span>{/if}{#if s.stars}<span class="tag soft">{'★'.repeat(s.stars)}</span>{/if}</p>
                      <p class="mt num">{s.away < 0.1 ? t('right there') : t('{km} km away', { km: num(s.away) })}{s.alt ? ` · ${num(s.alt)} m` : ''}</p>
                      <p class="lk">
                        {#if s.phone}<a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}><Phone size={14} aria-hidden="true" />{s.phone}</a>{/if}
                        <a href={bookUrl(s)} target="_blank" rel="noopener noreferrer" data-vs-stay-book>{s.kind === 'hut' ? t('Reserve at the SAC') : t('Look for a room')}<ExternalLink size={14} aria-hidden="true" /></a>
                        {#if s.src === 'osm'}<a href={osmUrl(s.id)} target="_blank" rel="noopener noreferrer"><MapPin size={14} aria-hidden="true" />{t('On the map')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
                        {#if s.web && /^https?:\/\//i.test(s.web)}<a href={s.web} target="_blank" rel="noopener noreferrer">{t('Website')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
                      </p>
                    </div>
                  </li>
                {/each}
              </ul>
              {#if p.total > p.stays.length}<button type="button" class="btn sm more" onclick={() => (all = { ...all, [p.key]: true })} data-vs-stay-more>{t('Show all {n}', { n: p.total })}</button>{/if}
            {:else}
              <p class="mt" data-vs-stay-none><TriangleAlert size={14} aria-hidden="true" />{rec.error ? errText : t('No place to sleep known within 3 km.')}</p>
            {/if}
          </div>
        {/each}
        {#if rec.error && places.some((p) => p.stays.length)}<p class="note warn" data-vs-stay-err><TriangleAlert size={14} aria-hidden="true" />{errText} {rec.stale ? t('Shown: what the app kept last time.') : ''}</p>{/if}
        {#if rec.error}<button type="button" class="btn sm" onclick={() => (tick += 1)} data-vs-stay-retry><RotateCw size={16} aria-hidden="true" />{t('Search again')}</button>{/if}
      {/if}
    </div>
  </section>
{/if}

<style>
  .ue { display: grid; gap: var(--sp-3); }
  .pl { display: grid; gap: var(--sp-2); }
  .pl h3 { margin: 0; font-size: var(--fs-sub); }
  .stays { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-3); }
  .stays li { display: flex; gap: 10px; align-items: flex-start; }
  .stays li > :global(svg) { flex: none; margin-top: 3px; }
  .body { min-width: 0; display: grid; gap: 2px; }
  .nm { margin: 0; display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline; overflow-wrap: break-word; }
  .tag { font-size: var(--fs-small); color: var(--hi); border: 1px solid var(--hi); border-radius: 999px; padding: 0 8px; }
  .tag.soft { color: var(--ink-2); border-color: var(--line); }
  .mt, .note { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .mt { display: flex; gap: 6px; align-items: flex-start; }
  .note { display: flex; gap: 6px; align-items: flex-start; }
  .note.warn { color: var(--warn); }
  .lk { display: flex; flex-wrap: wrap; gap: 0 14px; margin: 0; font-size: var(--fs-small); }
  .lk a { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); color: var(--ink); text-decoration: underline; }
  .more, .ue > .btn { justify-self: start; }
</style>
