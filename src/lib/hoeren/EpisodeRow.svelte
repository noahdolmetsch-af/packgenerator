<script>
  /**
   * «Hören»: one episode as a row. «Play» plays it right here (player.svelte.js; it goes on in the background and on other pages); an episode without a
   * sound address of its own has «Listen» instead, which opens it in your podcast app (Apple's page offers Spotify, Apple, Google and others).
   * The star makes the show a favourite (Noah 19.12.2026 «Podcast Vorschläge als Favoriten markieren»). The «…» holds «Open in podcast app», «Save for later»,
   * «Heard» and «Do not show again»; each mark can be taken back (the page offers Undo).
   * e: the episode (hoeren.js episodeFrom); mark: 'saved' | 'heard' | 'hidden' | undefined; today: 'YYYY-MM-DD'; onmark(e, mark | null); fav: is its show a favourite; onfav(e, on).
   */
  import { Headphones, ExternalLink, Bookmark, BookmarkCheck, Check, EyeOff, Play, Pause, Star } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import MoreActions from '../ui/MoreActions.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { daysSince, lengthOf } from './hoeren.js';

  import { pl, play } from './player.svelte.js';

  let { e, mark = undefined, today, onmark, fav = false, onfav = undefined } = $props();
  const on = $derived(pl.e?.id === e.id);
  const playing = $derived(on && pl.playing);
  const label = $derived(playing ? t('Pause') : on ? t('Go on') : t('Play'));
  const age = $derived.by(() => {
    const d = daysSince(e.date, today);
    if (d <= 0) return t('today|episode');
    if (d === 1) return t('yesterday|episode');
    if (d < 14) return tn(d, '{n} day ago|episode', '{n} days ago|episode');
    if (d < 70) return tn(Math.round(d / 7), '{n} week ago|episode', '{n} weeks ago|episode');
    return tn(Math.round(d / 30), '{n} month ago|episode', '{n} months ago|episode');
  });
</script>

<li class="srow ep" class:on data-episode={e.id} data-on={on ? '' : undefined}>
  <span class="sib info" aria-hidden="true"><Headphones size={20} /></span>
  <span class="sm">
    <b>{e.title}</b>
    <small class="num">{e.show} · {lengthOf(e.min)} · {age}</small>
    {#if e.text}<small class="txt">{e.text}</small>{/if}
  </span>
  <span class="rowacts">
    {#if e.audio}
      <Btn kind="hi" icon={playing ? Pause : Play} {label} explain={t('Plays the episode here; it goes on in the background')} onclick={() => play(e)} data-episode-play />
    {:else}
      <Btn kind="hi" icon={ExternalLink} label={t('Listen')} explain={t('Opens the episode in your podcast app')} href={e.link} target="_blank" rel="noopener noreferrer" />
    {/if}
    {#if onfav}
      <button type="button" class="favstar" class:is={fav} onclick={() => onfav(e, !fav)} aria-pressed={fav} aria-label={fav ? t('Favourite show: «{what}». Tap to remove.', { what: e.show }) : t('Make «{what}» a favourite', { what: e.show })} data-explain={fav ? t('Favourite show. Tap to remove.') : t('Favourite: keeps this show and its new episodes')} data-episode-fav><Star size={20} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" /></button>
    {/if}
    <MoreActions
      title={e.title}
      label={t('More for «{what}»', { what: e.title })}
      actions={[
        ...(e.audio ? [{ name: t('Podcast app'), explain: t('Opens the episode in your podcast app'), icon: ExternalLink, run: () => globalThis.open(e.link, '_blank', 'noopener,noreferrer') }] : []),
        mark === 'saved'
          ? { name: t('Saved|episode'), explain: t('Take it off your saved list'), icon: BookmarkCheck, run: () => onmark(e, null), current: true }
          : { name: t('Save for later'), explain: t('Keeps it at the top of this page'), icon: Bookmark, run: () => onmark(e, 'saved') },
        { name: t('Heard'), explain: t('Does not show again, and the app learns what you like'), icon: Check, run: () => onmark(e, 'heard') },
        { name: t('Do not show again'), explain: t('This episode disappears from the page'), icon: EyeOff, run: () => onmark(e, 'hidden') },
      ]}
    />
  </span>
</li>

<style>
  .ep.on { background: var(--accent-soft, var(--bg-soft)); }
  .favstar { display: grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); cursor: pointer; }
  .favstar:hover { background: var(--line); }
  .favstar.is { color: var(--accent-ink, var(--brand)); }
  .sm small.txt {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    color: var(--ink-2);
    margin-top: 2px;
  }
</style>
