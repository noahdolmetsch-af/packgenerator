<script>
  /**
   * The big map of a tour (Noah 18.12.2026 «Karte soll anklickbar und vergrösserbar werden», `docs/decisions/etappen-karte-schlafen.md`):
   * a tap on the small map of the route card opens it here. Drag to move, pinch or the wheel to zoom (the map of the tour pages, spur/TourMap.svelte).
   * One colour per day when the tour has stages, the nights as dark dots N1, N2 … (Noah 20.12.2026 «ja»: a tap opens «Plan the stages» at that day; the same
   * nights as a row of buttons with their names below the map), the climbs as numbered dots (a tap opens the climb).
   * Props: trip, climbs [{ lat, lon, label, key }] (the numbered dots of the small map), onclimb(key), onplan(night?) (opens «Plan the stages», at the day of a night), onclose().
   */
  import { X, Tent, Moon } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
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
  const nights = $derived(
    staged
      ? stagePlan(trip)
          .filter((s) => s.night && s.end)
          .map((s) => ({ n: s.day + 1, lat: s.end.lat, lon: s.end.lon, name: s.to || '', km: s.toKm }))
      : [],
  );
  const points = $derived([
    ...climbs.filter((c) => c.kind === 'climb').map((c) => ({ id: `climb-${c.key}`, pos: [c.lat, c.lon], kind: 'note', n: c.label, text: t('Climb {n}', { n: c.label }), key: c.key })),
    ...nights.map((s) => ({ id: `night-${s.n}`, pos: [s.lat, s.lon], kind: 'night', n: `N${s.n}`, text: s.name || t('Night {n}', { n: s.n }), night: s.n })),
  ]);
  const height = Math.max(280, Math.min(680, Math.round((typeof window === 'undefined' ? 800 : window.innerHeight) - 250)));
  function pick(p) {
    if (p?.night) return planAt(p.night);
    if (!p?.key) return;
    dialog?.close();
    onclimb?.(p.key);
  }
  function plan() {
    dialog?.close();
    onplan?.();
  }
  // a night: the planning window opens at its day (without the window, as on a trip you cannot change, the dots only show)
  function planAt(n) {
    if (!onplan) return;
    dialog?.close();
    onplan(n);
  }
</script>

<dialog class="sheet vdlg kg" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="kg-h" data-karte-gross>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="kg-h">{t('Map of {name}', { name: route?.name || trip.title })}</h2>
      <p class="vd-sub">{staged ? t('Drag to move, pinch or wheel to zoom. Every day has its own colour; the dark dots N1, N2 are the nights.') : t('Drag to move, pinch or wheel to zoom.')}{climbs.some((c) => c.kind === 'climb') ? ' ' + t('A tap on a number opens the climb.') : ''}{nights.length && onplan ? ' ' + t('A tap on a night opens its day.') : ''}</p>
    </div>
    <button type="button" class="btn icon" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <div class="map" data-kg-map>
    {#await import('../spur/TourMap.svelte') then m}<m.default {lines} {points} {height} onpick={pick} label={t('Map of the route: drag to move, pinch or wheel to zoom')} />{:catch}{/await}
  </div>
  {#if nights.length}
    <ul class="ns" data-kg-nights>
      {#each nights as s (s.n)}
        <li>
          {#if onplan}
            <button type="button" class="btn sm" onclick={() => planAt(s.n)} data-kg-night={s.n}><Moon size={16} aria-hidden="true" />{t('N{n}', { n: s.n })}{s.name ? ` · ${s.name}` : ''}{' · '}{t('km {km}', { km: num(Math.round(s.km)) })}</button>
          {:else}
            <span class="soft"><Moon size={16} aria-hidden="true" />{t('N{n}', { n: s.n })}{s.name ? ` · ${s.name}` : ''}{' · '}{t('km {km}', { km: num(Math.round(s.km)) })}</span>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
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
  .ns {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .ns .soft {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .kg .vd-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
