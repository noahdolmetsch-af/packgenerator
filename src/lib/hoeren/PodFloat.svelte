<script>
  /**
   * The small player pill (Noah 19.12.2026 «Podcasts im Hintergrund abspielen»): while an episode is on and you are not on the page Hören,
   * a pill shows what plays with Pause and Go on. A tap on the title opens Hören (the full player). It sits bottom left on a phone, top right on
   * a computer (below the timer pill when that runs), so it never covers a button at the bottom.
   */
  import { Headphones, Pause, Play } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { timer } from '../timer/run.svelte.js';
  import { onMount } from 'svelte';
  import { pl, toggle, restoreLast } from './player.svelte.js';
  import { clock, LAST_FLOAT_HOURS } from './player.js';

  // «Weiterhören, wo ich war» (Noah 20.12.2026): after an update or a new start the item of the last hours comes back, paused at its place
  onMount(() => void restoreLast({ maxHours: LAST_FLOAT_HOURS }));
</script>

{#if pl.e}
  <div class="pod" class:up={!!timer.run || timer.done} role="group" aria-label={t('Podcast')} data-podcast-float>
    <a class="open" href="#/hoeren" aria-label={t('Open the player')}>
      <Headphones size={20} aria-hidden="true" />
      <span class="mt"><small>{pl.e.show}</small><b>{pl.e.title}</b></span>
      <span class="num t">{pl.e.live ? t('Live|radio') : clock(pl.t)}</span>
    </a>
    <button type="button" class="pp" onclick={() => toggle()} aria-label={pl.playing ? t('Pause') : t('Play')} data-podcast-float-toggle>{#if pl.playing}<Pause size={20} aria-hidden="true" />{:else}<Play size={20} aria-hidden="true" />{/if}</button>
  </div>
{/if}

<style>
  .pod { position: fixed; left: max(16px, env(safe-area-inset-left)); bottom: calc(86px + env(safe-area-inset-bottom)); z-index: 7; display: flex; align-items: center; gap: 4px; padding: 4px; max-width: calc(100vw - 32px); border-radius: 999px; background: var(--brand); color: var(--brand-ink); box-shadow: var(--shadow-2); }
  .pod.up { transform: translateY(-56px); }
  @media (min-width: 720px) {
    .pod { left: auto; right: max(16px, env(safe-area-inset-right)); top: 12px; bottom: auto; max-width: 360px; }
    .pod.up { transform: translateY(56px); }
  }
  .pod :focus-visible { outline-color: var(--focus-on-dark); }
  .open { display: flex; flex: 1; min-width: 0; align-items: center; gap: 10px; min-height: var(--tap-m); padding: 0 8px 0 14px; color: var(--brand-ink); text-decoration: none; }
  .open :global(svg) { flex: none; }
  .mt { display: flex; flex-direction: column; min-width: 0; line-height: 1.15; }
  .mt small { color: var(--brand-ink-2); font-size: var(--fs-small); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
  .mt b { font-size: var(--fs-small); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
  .t { flex: none; font-size: var(--fs-small); color: var(--brand-ink-2); }
  .pp { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border: 0; border-radius: 50%; background: var(--brand-ink-2); color: var(--brand); cursor: pointer; }
</style>
