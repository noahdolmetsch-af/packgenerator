<script>
  /**
   * «Übernachten» of the tour page (Noah 06.12.2026): where you can sleep at the start, at the end and where the stages end on a tour of several days.
   * Hotels, guest houses, hostels, holiday flats, camp sites and huts from OpenStreetMap, with the SAC huts of the app; free (unterkunft.js).
   * A tour of several days asks at once; a day tour waits for a tap, because most day tours do not need a bed.
   * Noah 06.12.2026 «1, 2 und 5»: «More» shows further places, «Search up to 10 km» asks wider, chips choose the kind (hotels and rooms, huts, camping,
   * bivouacs), «Only open on my date» hides what OpenStreetMap says is closed, and every place says how far it lies from the route itself.
   */
  import { Bed, Tent, House, Hotel, Phone, MapPin, ExternalLink, Info, TriangleAlert, RotateCw, Search, Mountain, Plus } from '@lucide/svelte';
  import { untrack } from 'svelte';
  import { db } from '../db.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { osmUrl } from '../route/pois.js';
  import { anchorsOf, loadStays, hutStays, mergeStays, staysAt, bookUrl, routeOf, nightMs, groupOf, GROUPS, AROUND_M, WIDE_M, PER_PLACE, STEP } from './unterkunft.js';
  import { openAt, localParts } from './oeffnung.js';
  import StarButton from '../orte/StarButton.svelte';
  import { starsQuery } from '../orte/starstore.js';

  /** tour: the open tour (days > 1: asks at once); startAt: the moment of the start the page works with (for «open on my date»), or null */
  let { tour, startAt = null, kind = $bindable(null) } = $props();

  // «Stern am Ort» (Noah «Stern 1-5» 13.12.2026): a place to sleep gets the shared star like a place to eat (orte/sterne.js; beds are the kind «sleep»)
  const starsQ = starsQuery();
  const SUB = { camp: 'camp_site', hut: 'alpine_hut' };
  const starPlace = (s) => ({ id: String(s.id), name: s.name || '', kind: 'sleep', sub: SUB[s.kind] ?? '', lat: s.lat, lon: s.lon, phone: s.phone || '' });
  let huts = $state.raw([]);
  let rec = $state.raw(null); // { items, fetchedAt, stale?, error? } | null
  let want = $state(false); // a day tour: after the tap
  let tick = $state(0);
  let shown = $state({}); // per place: how many are shown
  let group = $state(null); // the chip: a kind, or null for all
  $effect(() => {
    kind = group; // the page offers the night of this kind when the tour is planned
  });
  let onlyOpen = $state(false);
  let wide = $state(false); // asked up to WIDE_M instead of AROUND_M
  const around = $derived(wide ? WIDE_M : AROUND_M);
  const auto = $derived((Number(tour.days) || 1) > 1);
  const on = $derived(auto || want);
  const anchors = $derived(anchorsOf(tour));

  const askKey = $derived(`${tour?.id}|${tour?.km}|${tour?.line?.length}`); // the tour itself, not the object (an own route gets its ground later)
  $effect(() => {
    askKey;
    const cur = untrack(() => tour);
    const go = on;
    const force = tick > 0;
    const rad = around;
    let gone = false;
    rec = null;
    huts = [];
    if (!go) return;
    import('../neuland/data/huts.js').then((m) => !gone && (huts = hutStays(m.default))).catch(() => {});
    loadStays(db, cur, { force, around: rad }).then((r) => !gone && (rec = r)).catch(() => !gone && (rec = { items: null, error: 'failed' }));
    return () => (gone = true);
  });

  const stays = $derived(mergeStays(rec?.items ?? [], huts));
  const night = (key) => nightMs(startAt ?? Date.now(), key, tour);
  /** the state of a place on its night: 'open' | 'closed' | 'unknown' (only what OpenStreetMap says; no entry stays unknown) */
  const stateOf = (s, key) => (s.open ? openAt(s.open, night(key)).state : 'unknown');
  const kinds = $derived(GROUPS.filter((g) => stays.some((s) => groupOf(s.kind) === g && anchors.some((a) => staysAt([a], [s], { around })[0].total))));
  const places = $derived(
    rec
      ? anchors.map((a) => {
          const list = staysAt([a], stays, { all: true, around, group })[0].stays.filter((s) => !onlyOpen || stateOf(s, a.key) !== 'closed');
          const n = shown[a.key] ?? PER_PLACE;
          return { ...a, total: list.length, stays: list.slice(0, n).map((s) => ({ ...s, route: routeOf(tour, s), state: stateOf(s, a.key) })) };
        })
      : [],
  );
  const dateText = (key) => new Date(night(key)).toLocaleDateString(locale(), { timeZone: 'Europe/Zurich', weekday: 'short', day: 'numeric', month: 'numeric' });
  const routeText = (r) => (r.off === null ? '' : r.detour ? (r.detour.up ? t('{km} km detour, {up} m up', { km: num(r.detour.km), up: num(r.detour.up) }) : t('{km} km detour', { km: num(r.detour.km) })) : r.off < 50 ? t('on the route|ue') : t('{m} m beside the route|ue', { m: num(Math.round(r.off / 10) * 10) }));
  const ICON = { hotel: Hotel, guest_house: Bed, hostel: Bed, holiday: House, hut: House, camp: Tent, bivouac: Mountain };
  const KIND = { hotel: 'Hotel|poi', guest_house: 'Guest house', hostel: 'Hostel', holiday: 'Holiday flat', hut: 'Mountain hut|poi', camp: 'Campsite', bivouac: 'Bivouac' };
  const CHIP = { room: 'Hotels and rooms', hut: 'Huts', camp: 'Camping', bivouac: 'Bivouacs' };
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
        {#if kinds.length > 1 || startAt}
          <div class="chips" role="group" aria-label={t('Kind of place')} data-vs-stay-chips>
            {#if kinds.length > 1}
              <button type="button" class="chip" class:on={group === null} aria-pressed={group === null} onclick={() => (group = null)} data-vs-stay-kind="all">{t('All')}</button>
              {#each kinds as g (g)}<button type="button" class="chip" class:on={group === g} aria-pressed={group === g} onclick={() => (group = g)} data-vs-stay-kind={g}>{t(CHIP[g])}</button>{/each}
            {/if}
            {#if startAt}<button type="button" class="chip" class:on={onlyOpen} aria-pressed={onlyOpen} onclick={() => (onlyOpen = !onlyOpen)} data-vs-stay-open>{t('Only open on my date')}</button>{/if}
          </div>
          {#if onlyOpen}<p class="note" data-vs-stay-open-note><Info size={14} aria-hidden="true" />{t('Hides only places that OpenStreetMap lists as closed on that night; a place without hours stays.')}</p>{/if}
        {/if}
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
                      <p class="mt num">{routeText(s.route)}{s.alt ? ` · ${num(s.alt)} m` : ''}{#if s.state !== 'unknown'}{' · '}{s.state === 'open' ? t('open on {day}', { day: dateText(p.key) }) : t('closed on {day}', { day: dateText(p.key) })}{/if}</p>
                      <p class="lk">
                        {#if s.phone}<a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}><Phone size={14} aria-hidden="true" />{s.phone}</a>{/if}
                        {#if s.kind !== 'camp' && s.kind !== 'bivouac'}<a href={bookUrl(s)} target="_blank" rel="noopener noreferrer" data-vs-stay-book>{s.kind === 'hut' ? t('Reserve at the SAC') : t('Look for a room')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
                        {#if s.src === 'osm'}<a href={osmUrl(s.id)} target="_blank" rel="noopener noreferrer"><MapPin size={14} aria-hidden="true" />{t('On the map')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
                        {#if s.web && /^https?:\/\//i.test(s.web)}<a href={s.web} target="_blank" rel="noopener noreferrer">{t('Website')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
                      </p>
                    </div>
                    <StarButton place={starPlace(s)} value={$starsQ} />
                  </li>
                {/each}
              </ul>
              {#if p.total > p.stays.length}<button type="button" class="btn sm more" onclick={() => (shown = { ...shown, [p.key]: (shown[p.key] ?? PER_PLACE) + STEP })} data-vs-stay-more><Plus size={16} aria-hidden="true" />{t('More ({n} further)', { n: p.total - p.stays.length })}</button>{/if}
            {:else}
              <p class="mt" data-vs-stay-none><TriangleAlert size={14} aria-hidden="true" />{rec.error ? errText : group || onlyOpen ? t('Nothing of this kind here. Choose another kind or search wider.') : wide ? t('No place to sleep known within 10 km.') : t('No place to sleep known within 3 km.')}</p>
            {/if}
          </div>
        {/each}
        {#if rec.error && places.some((p) => p.stays.length)}<p class="note warn" data-vs-stay-err><TriangleAlert size={14} aria-hidden="true" />{errText} {rec.stale ? t('Shown: what the app kept last time.') : ''}</p>{/if}
        {#if !wide && !rec.error}<button type="button" class="btn sm" onclick={() => (wide = true)} data-vs-stay-wide><Search size={16} aria-hidden="true" />{t('Search up to 10 km')}</button>{/if}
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
  .body { min-width: 0; flex: 1; display: grid; gap: 2px; }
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
  .chips { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
  .chip { min-height: var(--tap); padding: 0 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--paper); font: inherit; font-size: var(--fs-small); cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
</style>
