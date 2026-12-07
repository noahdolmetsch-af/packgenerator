<script>
  /**
   * «Hören»: one episode as a row. A tap on «Listen» opens it in your podcast app (Apple's page offers Spotify, Apple, Google and others).
   * The «…» holds «Save for later», «Heard» and «Do not show again»; each is a mark you can take back (the page offers Undo).
   * e: the episode (hoeren.js episodeFrom); mark: 'saved' | 'heard' | 'hidden' | undefined; today: 'YYYY-MM-DD'; onmark(e, mark | null).
   */
  import { Headphones, ExternalLink, Bookmark, BookmarkCheck, Check, EyeOff } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import MoreActions from '../ui/MoreActions.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { daysSince, lengthOf } from './hoeren.js';

  let { e, mark = undefined, today, onmark } = $props();
  const age = $derived.by(() => {
    const d = daysSince(e.date, today);
    if (d <= 0) return t('today|episode');
    if (d === 1) return t('yesterday|episode');
    if (d < 14) return tn(d, '{n} day ago|episode', '{n} days ago|episode');
    if (d < 70) return tn(Math.round(d / 7), '{n} week ago|episode', '{n} weeks ago|episode');
    return tn(Math.round(d / 30), '{n} month ago|episode', '{n} months ago|episode');
  });
</script>

<li class="srow ep" data-episode={e.id}>
  <span class="sib info" aria-hidden="true"><Headphones size={20} /></span>
  <span class="sm">
    <b>{e.title}</b>
    <small class="num">{e.show} · {lengthOf(e.min)} · {age}</small>
    {#if e.text}<small class="txt">{e.text}</small>{/if}
  </span>
  <span class="rowacts">
    <Btn kind="hi" icon={ExternalLink} label={t('Listen')} explain={t('Opens the episode in your podcast app')} href={e.link} target="_blank" rel="noopener noreferrer" />
    <MoreActions
      title={e.title}
      label={t('More for «{what}»', { what: e.title })}
      actions={[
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
