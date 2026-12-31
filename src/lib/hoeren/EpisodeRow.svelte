<script>
  /**
   * «Hören»: one episode as a row. «Play» plays it right here (player.svelte.js; it goes on in the background and on other pages); an episode without a
   * sound address of its own has «Listen» instead, which opens it in your podcast app (Apple's page offers Spotify, Apple, Google and others).
   * The star makes the show a favourite (Noah 19.12.2026 «Podcast Vorschläge als Favoriten markieren»). The «…» holds «Open in podcast app», «Save for later»,
   * «Heard» and «Do not show again»; each mark can be taken back (the page offers Undo).
   * «Save to phone» in the «…» (Noah 20.12.2026 «Offline hören»): keeps the episode on this phone for a ride without the internet (offline.js); a kept one
   * says so in its line and the «…» takes it off again (with Undo).
   * e: the episode (hoeren.js episodeFrom); mark: 'saved' | 'heard' | 'hidden' | undefined; today: 'YYYY-MM-DD'; onmark(e, mark | null); fav: is its show a favourite; onfav(e, on);
   * kept: is it on this phone; onshow(e): «All episodes of the show» in the «…» opens the show's window (Noah 21.12.2026, SendungSheet).
   */
  import { List, Headphones, ExternalLink, Bookmark, BookmarkCheck, Check, EyeOff, Play, Pause, Star, Download, Smartphone, ListPlus, ListCheck } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import MoreActions from '../ui/MoreActions.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { daysSince, lengthOf } from './hoeren.js';

  import { pl, play } from './player.svelte.js';
  import { qs, loadQueue, toggleNext } from './queue.svelte.js';
  import { fromItem } from './queue.js';
  import { keepOffline, dropOffline, restoreOffline, canKeep } from './offline.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import './rows.css';

  let { e, mark = undefined, today, onmark, fav = false, onfav = undefined, kept = false, onshow = undefined } = $props();
  let saving = $state(-1); // -1: not saving; else the share 0…1
  let note = $state('');
  async function keep() {
    saving = 0;
    note = '';
    const r = await keepOffline({ url: e.audio, id: e.id, title: e.title, show: e.show, min: e.min, kind: 'ep' }, { onProgress: (p) => (saving = p) });
    saving = -1;
    note = r === 'blocked' ? t('Its server does not allow saving it. It plays with the internet.') : r === 'failed' ? t('Could not be saved. Probably the phone is full or there is no connection.') : '';
  }
  async function unkeep() {
    const back = await dropOffline([e.audio]);
    offerDone(t('«{what}» is no longer on this phone.', { what: e.title }), () => restoreOffline(back));
  }
  const on = $derived(pl.e?.id === e.id);
  const playing = $derived(on && pl.playing);
  const label = $derived(playing ? t('Pause') : on ? t('Go on') : t('Play'));
  const age = $derived.by(() => {
    const d = daysSince(e.date, today);
    if (d <= 0) return t('today|episode');
    if (d === 1) return t('yesterday|episode');
    if (d < 14) return tn(d, '{n} day ago|episode', '{n} days ago|episode');
    if (d < 70) return tn(Math.round(d / 7), '{n} week ago|episode', '{n} weeks ago|episode');
    if (d < 730) return tn(Math.round(d / 30), '{n} month ago|episode', '{n} months ago|episode');
    return tn(Math.floor(d / 365), '{n} year ago|episode', '{n} years ago|episode'); // old episodes from a feed: «vor 6 Jahren», not «vor 79 Monaten»
  });
  loadQueue();
  const nextQ = $derived(e.audio ? fromItem(e) : null);
  const inNext = $derived(!!nextQ && qs.list.some((x) => x.qid === nextQ.qid));
</script>

<li class="srow ep hrow" class:on data-episode={e.id} data-on={on ? '' : undefined}>
  <span class="sib info" aria-hidden="true"><Headphones size={20} /></span>
  <span class="sm">
    <b>{e.title}</b>
    <small class="num">{e.show} · {lengthOf(e.min)} · {age}{#if kept}{' · '}<span class="kept" data-episode-kept><Smartphone size={14} aria-hidden="true" /> {t('on this phone')}</span>{:else if saving >= 0}{' · '}<span data-episode-saving>{t('saving {p} %', { p: Math.round(saving * 100) })}</span>{/if}</small>
    {#if note}<small class="txt" role="alert" data-episode-note>{note}</small>{/if}
    {#if e.text}<small class="txt">{e.text}</small>{/if}
  </span>
  <span class="rowacts">
    {#if e.audio}
      <Btn kind="hi" class="rnd" icon={playing ? Pause : Play} {label} explain={t('Plays the episode here; it goes on in the background')} onclick={() => play(e)} data-episode-play />
    {:else}
      <Btn kind="hi" class="rnd" icon={ExternalLink} label={t('Listen')} explain={t('Opens the episode in your podcast app')} href={e.link} target="_blank" rel="noopener noreferrer" />
    {/if}
    {#if onfav}
      <button type="button" class="favstar" class:is={fav} onclick={() => onfav(e, !fav)} aria-pressed={fav} aria-label={fav ? t('Favourite show: «{what}». Tap to remove.', { what: e.show }) : t('Make «{what}» a favourite', { what: e.show })} data-explain={fav ? t('Favourite show. Tap to remove.') : t('Favourite: keeps this show and its new episodes')} data-episode-fav><Star size={20} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" /></button>
    {/if}
    <MoreActions
      title={e.title}
      label={t('More for «{what}»', { what: e.title })}
      actions={[
        // «Als Nächstes» (Noah 20.12.2026 «4a»)
        ...(nextQ ? [inNext ? { name: t('In «Next up»'), explain: t('Takes it out of «Next up»'), icon: ListCheck, run: () => toggleNext(nextQ), current: true } : { name: t('Next up|add'), explain: t('Puts it at the end of «Next up»'), icon: ListPlus, run: () => toggleNext(nextQ) }] : []),
        ...(onshow && e.showId ? [{ name: t('All episodes of the show'), explain: t('Opens «{what}» with all its episodes', { what: e.show }), icon: List, run: () => onshow(e) }] : []),
        ...(e.audio ? [{ name: t('Podcast app'), explain: t('Opens the episode in your podcast app'), icon: ExternalLink, run: () => globalThis.open(e.link, '_blank', 'noopener,noreferrer') }] : []),
        ...(e.audio && kept ? [{ name: t('On this phone'), explain: t('Takes it off this phone again'), icon: Smartphone, run: unkeep, current: true }] : []),
        ...(e.audio && !kept && saving < 0 && canKeep() ? [{ name: t('Save to phone'), explain: t('Keeps it on this phone, to listen without the internet'), icon: Download, run: keep }] : []),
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
  .kept { display: inline-flex; align-items: center; gap: 2px; color: var(--accent-ink, var(--brand)); }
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
