<script>
  /**
   * «Tempo nach Steilheit» (Noah 18.12.2026, idea 6): one row in «Ascent and light» of a route: your time with the steepness of THIS route, from your
   * own ski tours (steiltempo.js). The row stays away until the app knows enough tours of different steepness; no connection, no row, the page is
   * as before. Renders an <li> inside the list of the page. Props: r (route: hm, line), trips (your ski tours), hText (minutes → text).
   */
  import { onMount } from 'svelte';
  import { loadTerrain } from './terrain.js';
  import { learn, fitOf, shareOver, minWith } from './steiltempo.js';
  import { t, num } from '../i18n.svelte.js';

  let { r, trips = [], hText } = $props();
  let rows = $state.raw([]);
  let share = $state(null);

  onMount(() => {
    let live = true;
    learn(trips)
      .then((x) => {
        if (live) rows = x;
      })
      .catch(() => {});
    loadTerrain(r.line).then((terr) => {
      if (live) share = shareOver(terr);
    });
    return () => (live = false);
  });

  const fit = $derived(fitOf(rows));
  const mine = $derived(fit && share != null ? minWith(r.hm, share, fit) : null);
</script>

{#if mine}
  <li data-sv-pace-steep>
    <span>
      {t('At your pace, with the steepness of this route')}
      <small class="sub">{t('Per 100 m of climb about {here} min on this route, {a} min on flat ground. From your last {n} ski tours.', { here: num(Math.round(fit.a + fit.b * share)), a: num(Math.round(fit.a)), n: fit.n })}</small>
    </span>
    <b>{t('about {t}', { t: hText(mine) })}</b>
  </li>
{/if}

<style>
  .sub { display: block; color: var(--ink-3); font-size: var(--fs-small); }
</style>
