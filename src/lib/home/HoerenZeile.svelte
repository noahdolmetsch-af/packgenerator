<script>
  /**
   * «Heute hören» on Heute (Noah 05.12.2026 «2a»): one calm line with an episode that fits today (low recovery value: something calm; a trip is near: a race or trip episode; in the evening: something
   * to wind down; else something for outdoors). A tap on the title opens the episode in your podcast app, «More» opens Hören, «Other» shows the next suggestion of the day (Noah «Heute auch»), «Not today» hides the line for the day.
   * It can be switched off in Hören › Topics and shows (setting hoeren, off). No tile; Tempo: it reads only the saved answer in db.meta (hoeren.cache); at rest it asks
   * Apple's directory when the saved answer is old (api.js is imported only then), and only after Hören was opened once. Nothing is shown without a saved answer. Low recovery value: a calm, short episode.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Headphones, Play, Pause } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { shownLevel } from '../tag/lage-lokal.js';
  import { HOEREN_KEY, HOEREN_CACHE, stateOf, cacheFresh, todayEpisode, lengthOf } from '../hoeren/hoeren.js';
  import { pl, play } from '../hoeren/player.svelte.js';

  const SKIP_KEY = 'hoeren.skip';
  const NEXT_KEY = 'hoeren.next'; // «Other»: how many suggestions of today were passed
  let { today = localDay(), trips = [] } = $props();
  const q = liveQuery(async () => ({ st: (await db.settings.get(HOEREN_KEY))?.value ?? null, cache: (await db.meta.get(HOEREN_CACHE))?.value ?? null, skip: (await db.meta.get(SKIP_KEY))?.value?.day ?? null, next: (await db.meta.get(NEXT_KEY))?.value ?? null }));
  const st = $derived(stateOf($q?.st, t));
  let level = $state(null); // the recovery value of today (Noah «5b»): low → something calm
  shownLevel(today).then((l) => (level = l)).catch(() => {});
  const pick = $derived($q && !st.off && $q.skip !== today && $q.cache?.byShelf ? todayEpisode(st, $q.cache, { today, hour: new Date().getHours(), trips, level, skip: $q.next?.day === today ? $q.next.n : 0 }) : null);

  onMount(() => {
    let live = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 2500));
    idle(async () => {
      try {
        const cache = (await db.meta.get(HOEREN_CACHE))?.value ?? null;
        const s = stateOf((await db.settings.get(HOEREN_KEY))?.value, t);
        // nothing goes out from Heute before the person has opened Hören once (no saved answer yet)
        if (!live || s.off || !cache?.byShelf || cacheFresh(cache)) return;
        await (await import('../hoeren/api.js')).episodesFor(s);
      } catch {
        /* offline: no line, nothing breaks */
      }
    });
    return () => (live = false);
  });
  const other = () => db.meta.put({ key: NEXT_KEY, value: { day: today, n: ($q?.next?.day === today ? $q.next.n : 0) + 1 } });
  const hide = () => db.meta.put({ key: SKIP_KEY, value: { day: today } });
  const why = (p) => (p.why === 'Your trip «{name}» is coming up' ? t(p.why, { name: p.name }) : t(p.why));
</script>

{#if pick}
  <div class="hz" data-section="hoeren-heute" data-hoeren-heute>
    <a class="row" href={pick.episode.link} target="_blank" rel="noopener noreferrer">
      <Headphones size={20} aria-hidden="true" />
      <span class="tx"><b>{pick.episode.title}</b><small>{why(pick)} · {pick.episode.show} · {lengthOf(pick.episode.min)}</small></span>
    </a>
    <span class="acts">
      {#if pick.episode.audio}
        {@const on = pl.e?.id === pick.episode.id && pl.playing}
        <button type="button" class="btn sm" onclick={() => play(pick.episode)} data-hoeren-play>{#if on}<Pause size={16} aria-hidden="true" /> {t('Pause')}{:else}<Play size={16} aria-hidden="true" /> {t('Play')}{/if}</button>
      {/if}
      <a class="btn sm" href="#/hoeren" data-hoeren-more>{t('More|listen')}</a>
      <button type="button" class="btn sm" onclick={other} data-hoeren-other-one>{t('Other|listen')}</button>
      <button type="button" class="btn sm no" onclick={hide} data-hoeren-hide>{t('Not today')}</button>
    </span>
  </div>
{/if}

<style>
  .hz { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--sp-2); margin: 0 0 14px; padding-right: 10px; border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--card); }
  .row { display: flex; flex: 1 1 14em; min-width: 0; align-items: center; gap: 12px; min-height: var(--row); padding: 8px 4px 8px 14px; color: var(--ink); text-decoration: none; }
  .row :global(svg) { flex: none; color: var(--accent-ink); }
  .tx { display: grid; flex: 1; min-width: 0; gap: 2px; overflow-wrap: break-word; }
  b { font-size: var(--fs-body); font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  small { font-size: var(--fs-small); color: var(--ink-2); }
  .acts { display: flex; flex: none; gap: 8px; margin: 0 0 8px 14px; }
  @media (min-width: 560px) { .acts { margin: 0; } }
</style>
