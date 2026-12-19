<script>
  /**
   * The big map of a tour (Noah 18.12.2026 «Karte soll anklickbar und vergrösserbar werden», `docs/decisions/etappen-karte-schlafen.md`):
   * a tap on the small map of the route card opens it here. Drag to move, pinch or the wheel to zoom (the map of the tour pages, spur/TourMap.svelte).
   * One colour per day when the tour has stages, the nights as diamonds with their names, the climbs as numbered dots (a tap opens the climb).
   * Props: trip, climbs [{ lat, lon, label, key }] (the numbered dots of the small map), onclimb(key), onplan() (opens «Plan the stages»), onclose().
   */
  import { X, Tent } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { hasStages, stageCuts, stagePlan } from '../stages.js';
  import { dayLines } from './etappen.js';
  import '../bikes/velo-dlg.css';

  let { trip, climbs = [], onclimb = null, onplan = null, onclose = null } = $props();

  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const route = $derived(trip.route ?? null);
  const staged = $derived(hasStages(trip) && route?.km > 0);
  const lines = $derived(staged ? dayLines(route, stageCuts(trip).slice(0, -1)) : [{ id: 'route', pts: route?.line ?? [], n: 1 }]);
  const spots = $derived(
    staged
      ? stagePlan(trip)
          .filter((s) => s.night && s.end)
          .map((s) => ({ id: `night-${s.day + 1}`, kind: 'pass', lat: s.end.lat, lon: s.end.lon, name: s.to || t('Night {n}', { n: s.day + 1 }), alt: null, fresh: false }))
      : [],
  );
  const points = $derived(climbs.filter((c) => c.kind === 'climb').map((c) => ({ id: `climb-${c.key}`, pos: [c.lat, c.lon], kind: 'note', n: c.label, text: t('Climb {n}', { n: c.label }), key: c.key })));
  const height = Math.max(280, Math.min(680, Math.round((typeof window === 'undefined' ? 800 : window.innerHeight) - 250)));
  function pick(p) {
    if (!p?.key) return;
    dialog?.close();
    onclimb?.(p.key);
  }
  function plan() {
    dialog?.close();
    onplan?.();
  }
</script>

<dialog class="sheet vdlg kg" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="kg-h" data-karte-gross>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="kg-h">{t('Map of {name}', { name: route?.name || trip.title })}</h2>
      <p class="vd-sub">{staged ? t('Drag to move, pinch or wheel to zoom. Every day has its own colour; the diamonds are the nights.') : t('Drag to move, pinch or wheel to zoom.')}{points.length ? ' ' + t('A tap on a number opens the climb.') : ''}</p>
    </div>
    <button type="button" class="btn icon" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <div class="map" data-kg-map>
    {#await import('../spur/TourMap.svelte') then m}<m.default {lines} {spots} {points} {height} onpick={pick} label={t('Map of the route: drag to move, pinch or wheel to zoom')} />{:catch}{/await}
  </div>
  <div class="vd-foot">
    {#if onplan}<button type="button" class="btn" onclick={plan} data-kg-plan><Tent size={16} aria-hidden="true" />{t('Plan the stages')}</button>{/if}
    <button type="button" class="btn hi" onclick={() => dialog?.close()} data-kg-close>{t('Done')}</button>
  </div>
</dialog>

<style>
  .kg {
    width: min(960px, calc(100vw - 24px));
  }
  .map {
    border-radius: var(--radius-card);
    overflow: hidden;
  }
  .kg .vd-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
