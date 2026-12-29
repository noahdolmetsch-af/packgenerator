<script>
  /**
   * «Wasser und Rast» of the tour page (Noah 27.12.2026 «A und c»): the places to fill the bottle, to shelter, to use a toilet or to sit down along the
   * tour, with the km, and the longest stretch without drinking water. Only what someone has entered in OpenStreetMap (rast.js). Asked when the card
   * is open, kept for a month on the device. Never says «there is none»: nobody entering a fountain is not a dry route.
   */
  import { untrack } from 'svelte';
  import { Droplet, House, Toilet, TreePine, MapPin, ExternalLink } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { osmUrl } from '../route/pois.js';
  import { loadRast, countRast, waterGap, RAST_KINDS } from './rast.js';

  /** tour: the open tour (id, km, line); children: what stands at the end of the card (the bike workshops and pumps, Noah 29.12.2026: the water is asked once, here) */
  let { tour, children } = $props();
  let items = $state.raw(null);
  let state = $state('loading');
  let partial = $state(0);
  let all = $state(false);
  let tick = $state(0);
  const SHOW = 6;

  const askKey = $derived(`${tour?.id}|${tour?.km}|${tour?.line?.length}`);
  $effect(() => {
    askKey;
    const cur = untrack(() => tour);
    const force = tick > 0;
    if (!cur?.line?.length) return;
    let gone = false;
    state = 'loading';
    items = null;
    all = false;
    loadRast(db, cur, { force })
      .then((r) => {
        if (gone) return;
        items = r.items;
        partial = r.partial;
        state = r.items ? 'ok' : r.error ? 'error' : 'none';
      })
      .catch(() => !gone && (state = 'error'));
    return () => (gone = true);
  });

  const ICON = { water: Droplet, shelter: House, toilet: Toilet, picnic: TreePine };
  const NAME = { water: 'Drinking water|rast', shelter: 'Shelter|rast', toilet: 'Toilet|rast', picnic: 'Picnic spot|rast' };
  const counts = $derived(countRast(items ?? []));
  const gap = $derived(counts.water > 0 ? waterGap(items ?? [], tour?.km ?? 0) : null);
  // Noah 29.12.2026 (Impeccable, Kleinigkeit): folded, the list starts with the drinking water (what a rider looks for first), then the rest, each by km;
  // all of them stand by km
  const shown = $derived(all ? (items ?? []) : [...(items ?? []).filter((p) => p.kind === 'water'), ...(items ?? []).filter((p) => p.kind !== 'water')].slice(0, SHOW));
  // a slow answer says so after 15 seconds instead of staying on «Asking …»
  let slow = $state(false);
  $effect(() => {
    slow = false;
    if (state !== 'loading') return;
    const id = setTimeout(() => (slow = true), 15000);
    return () => clearTimeout(id);
  });
</script>

<section class="ich-sec" aria-labelledby="vs-rast-h">
<div class="ich-h"><div><h2 id="vs-rast-h">{t('Water and rest stops')}</h2><p class="ich-hs">{t('Fountains, shelters, toilets, picnic spots and bike workshops, with the km')}</p></div></div>
<div class="card pad rs" data-vs-rast data-state={state}>
  {#if state === 'loading'}
    <p class="note" role="status">{t('Asking OpenStreetMap …')}</p>
    {#if slow}<p class="note" data-vs-rast-slow>{t('The map service answers slowly. The app keeps asking; you can read on meanwhile.')}</p>{/if}
  {:else if state === 'ok' && !items.length}
    <p class="note" data-vs-rast-empty>{t('Nothing is entered in OpenStreetMap along this tour: no fountain, shelter, toilet or picnic spot. That does not mean there is none. Take enough water with you.')}</p>
  {:else if state === 'ok'}
    <ul class="cnt" data-vs-rast-counts>
      {#each RAST_KINDS as k (k)}
        {@const Ic = ICON[k]}
        {#if counts[k] > 0}<li data-vs-rast-count={k}><Ic size={14} aria-hidden="true" />{t(NAME[k])}<span class="num">{counts[k]}</span></li>{/if}
      {/each}
    </ul>
    {#if gap}
      <p class="gap" data-vs-rast-gap>{t('Longest stretch without drinking water: {km} km, at km {a}–{b}.', { km: num(gap.km), a: num(gap.fromKm), b: num(gap.toKm) })}</p>
    {:else}
      <p class="gap" data-vs-rast-gap>{t('No drinking water is entered along this tour: take enough with you.')}</p>
    {/if}
    <ul class="list">
      {#each shown as p (p.id)}
        {@const Ic = ICON[p.kind]}
        <li data-vs-rast-item={p.kind}>
          <b class="num">{t('km {n}|rast', { n: num(p.km) })}</b>
          <span class="what"><Ic size={14} aria-hidden="true" />{p.name || t(NAME[p.kind])}</span>
          <a href={osmUrl(p.id)} target="_blank" rel="noopener noreferrer" aria-label={t('On the map')}><MapPin size={14} aria-hidden="true" /><ExternalLink size={14} aria-hidden="true" /></a>
        </li>
      {/each}
    </ul>
    {#if items.length > SHOW}
      <button type="button" class="btn" onclick={() => (all = !all)} data-vs-rast-all>{all ? t('Show fewer|rast') : tn(items.length, 'Show all {n} place|rast', 'Show all {n} places|rast')}</button>
    {/if}
    <p class="note">{t('Only what someone has entered in OpenStreetMap, up to 150 m beside the tour.')}</p>
    {#if partial}<p class="note" data-vs-rast-partial>{t('Part of the tour did not answer.')} <button type="button" class="btn" onclick={() => tick++} data-vs-rast-retry>{t('Ask again')}</button></p>{/if}
  {:else if state === 'error'}
    <p class="note" data-vs-rast-error>{t('OpenStreetMap did not answer.')}</p>
    <button type="button" class="btn" onclick={() => tick++} data-vs-rast-retry>{t('Ask again')}</button>
  {/if}
  {@render children?.()}
</div>
</section>

<style>
  .rs { display: grid; gap: 6px; }
  .cnt { display: flex; flex-wrap: wrap; gap: 4px 14px; list-style: none; margin: 0; padding: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .cnt li { display: flex; align-items: center; gap: 6px; }
  .cnt .num { color: var(--ink-3); }
  .gap, .note { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .gap { color: var(--ink); }
  .list { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; max-width: var(--w-text); }
  .list li { display: grid; grid-template-columns: 4.5em 1fr auto; align-items: center; gap: 8px; min-height: var(--row); font-size: var(--fs-small); }
  .what { display: flex; align-items: center; gap: 6px; min-width: 0; overflow-wrap: break-word; }
  .list a { display: inline-flex; align-items: center; gap: 2px; color: var(--ink-2); min-width: var(--tap-sq); min-height: var(--tap-sq); justify-content: center; }
  .rs .btn { justify-self: start; }
</style>
