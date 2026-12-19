<script>
  /**
   * «Hör-Tipp» meets «Hören» (Noah 17.12.2026): inside the card «Ready for today?», under your own links, one real episode from the library Hören
   * that fits this kind of tour (bikepacking → «Bikepacking and races», ski touring → «Ski touring», …; tour.js). A tap opens it in your podcast
   * app. «Other» shows the next one, «More in Listen ›» opens the topic in Hören, the «…» keeps the show as your own tip for this kind of tour
   * or marks the episode (saved, heard, hide; the same marks as in Hören, with Undo). It reads only the saved answer of Hören (db.meta); it asks
   * Apple's directory at rest when that answer is old, and only after Hören was opened once. Without a saved answer one quiet line leads to Hören.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Headphones, ExternalLink, RefreshCw, ChevronRight, Podcast, Bookmark, Check, EyeOff, Play, Pause } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import MoreActions from '../ui/MoreActions.svelte';
  import { HOEREN_KEY, HOEREN_CACHE, stateOf, lengthOf, keep } from '../hoeren/hoeren.js';
  import { tourEpisode, showLink, withMark } from '../hoeren/tour.js';
  import { pl, play } from '../hoeren/player.svelte.js';
  import { LISTEN_KEY, tipsOf, tipsFor, addTip } from './bereit.js';

  let { domain, kind = '' } = $props();
  const today = localDay();
  const q = liveQuery(async () => ({
    st: (await db.settings.get(HOEREN_KEY))?.value ?? null,
    cache: (await db.meta.get(HOEREN_CACHE))?.value ?? null,
    tips: (await db.settings.get(LISTEN_KEY))?.value ?? null,
  }));
  const st = $derived(stateOf($q?.st, t));
  let skip = $state(0);
  const pick = $derived($q && !st.off && $q.cache?.byShelf ? tourEpisode(st, $q.cache, { domain, today, skip }) : null);
  const shelf = $derived(pick?.shelf ?? null);
  const e = $derived(pick?.episode ?? null);
  const own = $derived(e ? tipsFor(tipsOf($q?.tips), domain).some((x) => x.url === showLink(e.showId)) : false);
  const go = $derived(shelf ? `#/hoeren?topic=${encodeURIComponent(shelf.id)}` : '#/hoeren');

  onMount(() => {
    let live = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 2500));
    idle(async () => {
      try {
        const s = stateOf((await db.settings.get(HOEREN_KEY))?.value, t);
        if (live) await (await import('../hoeren/api.js')).refreshSaved(s);
      } catch {
        /* offline: the saved answer stays, nothing breaks */
      }
    });
    return () => (live = false);
  });

  const snap = (x) => JSON.parse(JSON.stringify(x));
  const TEXT = { saved: 'Saved for later.', heard: 'Marked as heard.', hidden: 'This episode will not show again.' };
  async function mark(m) {
    const prev = snap(st);
    await db.settings.put({ key: HOEREN_KEY, value: snap(withMark(st, e, m, today, keep)) });
    skip = 0;
    offerDone(t(TEXT[m]), () => db.settings.put({ key: HOEREN_KEY, value: prev }));
  }
  /** Keep the show of this episode as your own tip for this kind of tour (a standing link, not one episode). */
  async function keepShow() {
    const all = tipsOf((await db.settings.get(LISTEN_KEY))?.value);
    const before = all;
    const next = addTip(all, { domain, name: e.show, url: showLink(e.showId) });
    if (!next) return;
    await db.settings.put({ key: LISTEN_KEY, value: next });
    offerDone(t('"{name}" is now your listening tip.', { name: e.show }), () => db.settings.put({ key: LISTEN_KEY, value: before }));
  }
</script>

{#if e}
  <div class="folge" data-hoeren-tour>
    <p class="why tp-small tp-muted">{t('An episode from Listen for «{topic}»', { topic: shelf.name })}</p>
    <div class="eprow">
      <a class="btn uw-ep" href={e.link} target="_blank" rel="noopener noreferrer">
        <Headphones size={20} aria-hidden="true" />
        <span class="tx"><b>{e.title}</b><small>{e.show} · {lengthOf(e.min)}</small></span>
        <ExternalLink size={14} aria-hidden="true" /><span class="sr">{t('(opens elsewhere)')}</span>
      </a>
      <MoreActions
        small
        title={e.title}
        label={t('More for «{what}»', { what: e.title })}
        actions={[
          own
            ? { name: t('Your tip|show'), explain: t('This show is already your listening tip for this kind of tour'), icon: Podcast, run: () => {}, current: true }
            : { name: t('Keep the show'), explain: t('Makes «{show}» your listening tip for this kind of tour', { show: e.show }), icon: Podcast, run: keepShow },
          { name: t('Save for later'), explain: t('Keeps it on your saved list in Listen'), icon: Bookmark, run: () => mark('saved') },
          { name: t('Heard'), explain: t('Does not show again, and the app learns what you like'), icon: Check, run: () => mark('heard') },
          { name: t('Do not show again'), explain: t('This episode will not show here or in Listen again'), icon: EyeOff, run: () => mark('hidden') },
        ]}
      />
    </div>
    <div class="uw-row links">
      {#if e.audio}
        <button type="button" class="tp-link" onclick={() => play(e)} data-hoeren-tour-play>{#if pl.e?.id === e.id && pl.playing}<Pause size={14} aria-hidden="true" /> {t('Pause')}{:else}<Play size={14} aria-hidden="true" /> {t('Play here')}{/if}</button>
      {/if}
      <button type="button" class="tp-link" onclick={() => (skip += 1)} data-hoeren-tour-other><RefreshCw size={14} aria-hidden="true" /> {t('Other|listen')}</button>
      <a class="tp-link" href={go} data-hoeren-tour-more>{t('More in Listen')} <ChevronRight size={14} aria-hidden="true" /></a>
    </div>
  </div>
{:else}
  <p class="tp-small more" data-hoeren-tour-link><a class="tp-link" href={go}><Headphones size={14} aria-hidden="true" /> {t('Episodes for {kind} are in Listen', { kind: kind || t('this tour') })} <ChevronRight size={14} aria-hidden="true" /></a></p>
{/if}

<style>
  .folge {
    display: grid;
    gap: 6px;
  }
  .why {
    margin: 0;
  }
  .eprow {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .more {
    margin: 0;
  }
  .uw-ep {
    flex: 1;
    min-width: 0;
    justify-content: flex-start;
    gap: 8px;
    height: auto;
    text-align: left;
  }
  .uw-ep :global(svg) {
    flex: none;
  }
  .tx {
    display: grid;
    min-width: 0;
    flex: 1;
    gap: 2px;
  }
  .tx b {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-weight: 600;
  }
  .tx small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink-2);
    font-weight: 400;
  }
  .links {
    gap: 16px;
    flex-wrap: wrap;
  }
</style>
