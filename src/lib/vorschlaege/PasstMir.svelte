<script>
  /**
   * «Passt die Tour zu mir?» of the tour page (Noah 06.12.2026): the tour next to your last rides, your pace and your form today.
   * Only reads (passtmir.js); a verdict in a word, every number stays visible. Without rides it says what is missing and where it comes from.
   */
  import { History, Check, TriangleAlert, Info } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
  import { passtMir } from './passtmir.js';

  /** tour, rides (the rides of the pace setting), pace (paceOf), today (ISO day) */
  let { tour, rides = [], pace = null, today } = $props();

  const r = $derived(passtMir(tour, { rides, pace, today }));
  const VERDICT = {
    less: 'This is clearly less than your longest ride lately.',
    fits: 'This is about as much as your longest ride lately.',
    more: 'This is a bit more than your longest ride lately.',
    big: 'This is a big step: much more than your longest ride lately.',
  };
  const warn = $derived(r.verdict === 'more' || r.verdict === 'big');
  const Icon = $derived(warn ? TriangleAlert : Check);
</script>

<!-- Noah «alle Befunde lösen» 29.12.2026 (F1): one card says if the tour fits: its verdict and the numbers of your rides stand at the top of
     the card «Does the tour fit me?» of the tour page (Vorschlaege.svelte), the lines «for and against» (why) under them; the page gives the heading and the card. -->
<div class="fit" data-vs-fit-body>
  {#if r.verdict !== 'none'}
    <p class="verdict" class:bad={warn} data-vs-fit-verdict={r.verdict}><Icon size={16} aria-hidden="true" /><span>{t(VERDICT[r.verdict])}</span></p>
    <p class="line" data-vs-fit-rides><History size={14} aria-hidden="true" /><span>{t('Your longest ride in the last 90 days: {km} km, +{up} m. A usual one: {tkm} km, +{tup} m. This tour: {tourkm} km, +{tourup} m.', { km: num(r.longest.km), up: num(r.longest.gainM), tkm: num(r.typical.km), tup: num(r.typical.gainM), tourkm: num(Math.round(tour.km)), tourup: num(tour.up ?? 0) })}</span></p>
  {:else}
    <p class="line" data-vs-fit-none><Info size={14} aria-hidden="true" /><span>{r.n === 0 ? t('The app does not know rides of the last 90 days yet. With your rides (Strava, GPX or recordings) it can say how this tour compares.') : t('Only {n} ride of the last 90 days is known. With a few more the app can say how this tour compares.', { n: r.n })}{' '}<a href="#/me/connections" data-vs-fit-connect>{t('Connect your rides')}</a></span></p>
  {/if}
</div>

<style>
  .fit { display: grid; gap: var(--sp-2); }
  .verdict, .line { display: flex; gap: 8px; align-items: flex-start; margin: 0; overflow-wrap: break-word; }
  .verdict { font-weight: 600; color: var(--ok); }
  .verdict.bad { color: var(--warn); }
  .line { font-size: var(--fs-small); color: var(--ink-2); }
  .line :global(svg), .verdict :global(svg) { flex: none; margin-top: 2px; }
</style>
