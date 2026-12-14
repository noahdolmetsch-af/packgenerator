<script>
  /**
   * «Make the route book» (Noah 14.12.2026): one button makes the book of this race from its route (height, climbs, time plan) and loads the
   * places from OpenStreetMap section by section. It goes on with the sections that are missing and shows how far it is.
   * `stored` is the book kept on this device (or null), `ctx` the race.
   */
  import { Hammer, Square, RefreshCw } from '@lucide/svelte';
  import { runs, runBuild, stopBuild } from '../../routenbuch/autorun.svelte.js';
  import { routeChanged } from '../../routenbuch/autofetch.js';
  import { t, num, dateOf } from '../../i18n.svelte.js';

  let { ctx, stored = null, only = '' } = $props();
  const id = $derived(ctx.trip.id);
  const run = $derived(runs[id]);
  const auto = $derived(stored?.data?.meta?.auto ?? null);
  const done = $derived(run?.running ? run.done : (auto?.done.length ?? 0));
  const total = $derived(run?.running && run.total ? run.total : (auto?.total ?? 0));
  const complete = $derived(!!auto && auto.done.length >= auto.total);
  const changed = $derived(routeChanged(stored?.data, ctx.route, ctx.pts));
  const go = (refresh = false) => runBuild(id, { route: ctx.route, pts: ctx.pts, title: ctx.trip.title, refresh });
  const ERR = $derived({
    offline: t('You are offline. Try again with internet.'),
    busy: t('The free service is busy. Try again in a minute.'),
    route: t('The route has no length. Load it again under «Prepare».|buch'),
    failed: t('Could not load. Try again later.'),
  });
</script>

{#if only !== 'changed' || (changed && !run?.running)}
<div class="bb" data-bk-build>
  {#if only === 'changed'}
    <p class="bb-line" data-bk-changed>{t('The route has changed since the book was made. Make the book again?|buch')}</p>
    <button type="button" class="btn hi" onclick={() => go(true)} data-bk-redo><Hammer size={20} aria-hidden="true" /> {t('Make the book again|buch')}</button>
  {:else if run?.running}
    <p class="bb-line" role="status" data-bk-progress>{t('Loading places: part {n} of {m}|buch', { n: num(Math.min(done + 1, total || 1)), m: num(total) })}</p>
    <progress class="bb-bar" max={total || 1} value={done} aria-label={t('Loading places|buch')}></progress>
    <button type="button" class="btn" onclick={() => stopBuild(id)} disabled={run.stopping}><Square size={16} aria-hidden="true" /> {run.stopping ? t('Stopping…|buch') : t('Stop|buch')}</button>
  {:else if !stored}
    <button type="button" class="btn hi" onclick={() => go()} data-bk-make><Hammer size={20} aria-hidden="true" /> {t('Make the route book|buch')}</button>
  {:else if auto && !complete}
    <p class="bb-line" data-bk-partial>{t('Places loaded: {n} of {m} parts.|buch', { n: num(auto.done.length), m: num(auto.total) })}</p>
    <button type="button" class="btn hi" onclick={() => go()} data-bk-more><Hammer size={20} aria-hidden="true" /> {t('Load the rest|buch')}</button>
  {:else if auto}
    <p class="bb-line" data-bk-complete>{t('Places loaded on {at}.|buch', { at: dateOf(auto.at) })}</p>
    <button type="button" class="btn" onclick={() => go(true)} data-bk-again><RefreshCw size={16} aria-hidden="true" /> {t('Load places again|buch')}</button>
  {/if}
  {#if only !== 'changed' && changed && !run?.running}
    <p class="bb-line" data-bk-changed-info>{t('The route has changed since the book was made. Make the book again?|buch')}</p>
    <button type="button" class="btn hi" onclick={() => go(true)}><Hammer size={20} aria-hidden="true" /> {t('Make the book again|buch')}</button>
  {/if}
  {#if run?.error && !run.running}<p class="rc-warn" role="status" data-bk-err>{ERR[run.error]}</p>{/if}
</div>
{/if}

<style>
  .bb { display: grid; gap: var(--sp-2); justify-items: start; margin: var(--sp-2) 0; }
  .bb-line { margin: 0; }
  .bb-bar { width: min(100%, var(--w-text)); height: 10px; accent-color: var(--accent); }
</style>
