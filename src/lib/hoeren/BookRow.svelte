<script>
  /**
   * «Hörbücher» on Hören: one audiobook as a row. «Listen» plays it in the player of Hören, from the chapter (and the place) where you stopped;
   * «Chapters» opens the list of its chapters, each with its own Play. The star keeps the book under «My audiobooks». A book of yours has the one
   * menu of the app (Delete with Undo), given by the list (`verbs`). The chapters come from the Internet Archive on the first tap (buecher-api.js).
   * b: { id, title, author, min }; mine: is it starred; onstar(b, on); verbs: for ItemMenu or null; at: the chapter you are at (or 0); open: chapters shown.
   */
  import { BookOpen, Play, Pause, Star, ListOrdered, Loader } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { t } from '../i18n.svelte.js';
  import { phone } from '../media.svelte.js';
  import { pl, play } from './player.svelte.js';
  import { clock } from './player.js';
  import { chapterItems, hoursOf } from './buecher.js';
  import { chaptersOf } from './buecher-api.js';
  import NextButton from './NextButton.svelte';
  import { fromItem } from './queue.js';

  let { b, mine = false, onstar, verbs = null, at = 0, open = $bindable(false) } = $props();
  let items = $state.raw(null);
  let busy = $state(false);
  let failed = $state(false);
  const on = $derived(pl.e?.book === b.id);
  const playing = $derived(on && pl.playing);
  const show = $derived([b.title, b.author].filter(Boolean).join(' · '));

  async function load() {
    if (items) return items;
    busy = true;
    failed = false;
    try {
      const ch = await chaptersOf(b.id);
      items = chapterItems(b, ch, show);
      return items;
    } catch {
      failed = true;
      return null;
    } finally {
      busy = false;
    }
  }
  async function listen() {
    if (on) return play(pl.e);
    const list = await load();
    if (!list?.length) return (failed = true);
    play(list[Math.min(Math.max(1, at || 1), list.length) - 1]);
  }
  async function chapters() {
    open = !open;
    if (open) await load();
  }
  // brought back after a new start (pl.restored): it still names the chapter, like before the start
  // on the phone the row has room for a short word only (the chapter stands in the player and in «Chapters»): «Go on at chapter 12» was cut off
  const goOnAt = (n) => (phone.matches ? t('Go on') : t('Go on at chapter {n}', { n }));
  const label = $derived(playing ? t('Pause') : on && pl.restored && pl.e.chapter > 1 ? goOnAt(pl.e.chapter) : on ? t('Go on') : at > 1 ? goOnAt(at) : t('Listen'));
</script>

<li class="bk" data-book={b.id} data-on={on ? '' : undefined}>
  <div class="srow">
    <span class="sib info" aria-hidden="true"><BookOpen size={20} /></span>
    <span class="sm"><b>{b.title}</b><small>{[b.author, hoursOf(b.min)].filter(Boolean).join(' · ')}</small></span>
    <span class="rowacts">
      <Btn kind="hi" icon={busy ? Loader : playing ? Pause : Play} {label} explain={t('Plays the audiobook here, from where you stopped; it goes on in the background')} onclick={listen} disabled={busy} data-book-play />
      <Btn icon={ListOrdered} label={t('Chapters')} explain={t('Shows the chapters, each to play on its own')} onclick={chapters} aria-expanded={open} data-book-chapters />
      <button type="button" class="favstar" class:is={mine} onclick={() => onstar(b, !mine)} aria-pressed={mine} aria-label={mine ? t('«{what}» is one of your audiobooks. Tap to remove.', { what: b.title }) : t('Keep «{what}» under My audiobooks', { what: b.title })} data-explain={mine ? t('One of your audiobooks. Tap to remove.') : t('Keeps the book under «My audiobooks»')} data-book-star><Star size={20} fill={mine ? 'currentColor' : 'none'} aria-hidden="true" /></button>
      {#if verbs}<ItemMenu name={b.title} {verbs} />{/if}
    </span>
  </div>
  {#if failed}<p class="bad" role="alert" data-book-failed>{t('The chapters could not be loaded. Probably there is no connection.')}</p>{/if}
  {#if open && items}
    <ol class="chs" data-book-list>
      {#each items as c (c.id)}
        {@const cOn = pl.e?.id === c.id}
        <li class:on={cOn} data-chapter={c.chapter}>
          <button type="button" class="ch" onclick={() => play(c)} data-chapter-play aria-label={cOn && pl.playing ? t('Pause') : t('Play «{what}»', { what: c.title })}>
            {#if cOn && pl.playing}<Pause size={16} aria-hidden="true" />{:else}<Play size={16} aria-hidden="true" />{/if}
            <span class="ct">{c.title}</span>
            {#if c.sec}<span class="num len">{clock(c.sec)}</span>{/if}
          </button>
          <NextButton q={fromItem(c)} />
        </li>
      {/each}
    </ol>
  {/if}
</li>

<style>
  .bk[data-on] > .srow { background: var(--accent-soft, var(--bg-soft)); }
  .favstar { display: grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); cursor: pointer; }
  .favstar:hover { background: var(--line); }
  .favstar.is { color: var(--accent-ink, var(--brand)); }
  .bad { margin: 0 0 var(--sp-2); color: var(--ink-2); font-size: var(--fs-small); }
  .chs { display: grid; gap: 2px; margin: 0 0 var(--sp-3); padding: 0 0 0 calc(36px + var(--sp-3)); list-style: none; max-height: 360px; overflow: auto; }
  .ch { display: flex; align-items: center; gap: var(--sp-2); width: 100%; min-height: var(--tap); padding: 0 var(--sp-2); border: 0; border-radius: var(--r-3); background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
  .ch:hover { background: var(--line); }
  .chs li { display: flex; align-items: center; gap: 2px; }
  .chs li.on .ch { background: var(--accent-soft, var(--bg-soft)); font-weight: 600; }
  .ct { flex: 1; min-width: 0; overflow-wrap: break-word; }
  .len { flex: none; color: var(--ink-2); font-size: var(--fs-small); }
</style>
