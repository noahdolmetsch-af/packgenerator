<script>
  /**
   * «Steilheit der Route» (Noah 18.12.2026 «1a», brochure «Achtung Lawinen 2026»): the metres of the route per steepness class (under 30°, 30–35°,
   * 35–40°, 40–45°, over 45°) from the swisstopo height model (terrain.js, free). A fact from a model, never a rating: the app does not say
   * whether a slope is safe. Without a connection one quiet line says so and the page stays as it is.
   * Props: line ([[lat, lon], …] of the route).
   */
  import { onMount } from 'svelte';
  import { loadTerrain, slopeClasses, steepest, alongCells, CLASSES } from './terrain.js';
  import { t, num } from '../i18n.svelte.js';

  let { line = [] } = $props();
  let terr = $state.raw(null);
  let failed = $state(false);

  onMount(() => {
    let live = true;
    loadTerrain(line).then((r) => {
      if (!live) return;
      if (r) terr = r;
      else failed = true;
    });
    return () => (live = false);
  });

  const NAMES = { c0: 'under 30°', c30: '30–35°', c35: '35–40°', c40: '40–45°', c45: 'over 45°' };
  const cls = $derived(terr ? slopeClasses(terr) : null);
  const parts = $derived(cls ? CLASSES.map((c) => ({ key: c.key, m: cls[c.key] })) : []);
  const cells = $derived(terr ? alongCells(terr) : []);
  const over = $derived(cls ? cls.c30 + cls.c35 + cls.c40 + cls.c45 : 0);
  const dist = (m) => (m >= 1000 ? `${num(Math.round(m / 100) / 10)} km` : `${Math.round(m / 10) * 10} m`);
</script>

{#if cls && cls.total > 0}
  <div class="st" data-sv-steil>
    <p class="sum"><b>{dist(over)}</b> {t('of {total} are steeper than 30°', { total: dist(cls.total) })} · {t('steepest single spot {deg}°', { deg: Math.round(steepest(terr)) })}</p>
    <!-- Klicktest B11: the bar runs along the route (start to peak), so it shows where the steep stretches are -->
    <div class="bar" role="img" aria-label={t('Steepness along the route')} data-sv-steil-bar>
      {#each cells as c, i (i)}<i class={c}></i>{/each}
    </div>
    <p class="ends"><span>{t('Start')}</span><span>{t('Peak|nl')}</span></p>
    <ul class="leg">
      {#each parts as p (p.key)}<li class={p.key}><i class={p.key}></i><span>{t(NAMES[p.key])}</span><b class="num">{dist(p.m)}</b></li>{/each}
    </ul>
    <p class="fine">{t('Avalanches can release on slopes from about 30°. A model of swisstopo with a 20 m grid, not a measurement: the slope on the spot can differ.')}</p>
  </div>
{:else if failed}
  <p class="fine" data-sv-steil-fail>{t('The steepness could not be loaded. Try again with the internet.')}</p>
{/if}

<style>
  .st { display: grid; gap: var(--sp-2); }
  .sum { margin: 0; }
  .bar { display: flex; height: 14px; border-radius: var(--r-1); overflow: hidden; background: var(--paper-2); }
  .bar i { flex: 1 1 0; min-width: 2px; }
  .ends { display: flex; justify-content: space-between; margin: -4px 0 0; color: var(--ink-3); font-size: var(--fs-small); }
  i.c0 { background: var(--paper-2); }
  i.c30 { background: color-mix(in srgb, var(--hi) 28%, var(--paper-2)); }
  i.c35 { background: color-mix(in srgb, var(--hi) 52%, var(--paper-2)); }
  i.c40 { background: color-mix(in srgb, var(--hi) 76%, var(--paper-2)); }
  i.c45 { background: var(--hi); }
  .leg { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(11em, 1fr)); gap: 2px var(--sp-3); font-size: var(--fs-small); }
  .leg li { display: flex; align-items: center; gap: 8px; }
  .leg li i { flex: none; width: 12px; height: 12px; border-radius: var(--r-1); border: 1px solid var(--line); }
  .leg li b { margin-left: auto; font-weight: 600; }
  .fine { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
