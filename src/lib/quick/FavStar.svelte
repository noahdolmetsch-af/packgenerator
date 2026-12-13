<script>
  /**
   * «Favoriten» (Noah 29.11.2026 «b»): the star that sits in the head of the packing page and of a tour, where the small star
   * of the page title has no free place (a long title, the pencil beside it). One tap makes the page a favourite, a second tap
   * takes it out; both with Undo. It is the same favourite as the star at a page title (a view with its address and title,
   * `addView` / `removeView`), so Heute, the window «All» and the search show it with their own cards.
   * href: the address of the page, title: the name it gets in the list.
   */
  import { Star } from '@lucide/svelte';
  import { watchQuick, saveQuick } from './store.js';
  import { isViewPinned, addView, removeView } from './quicklinks.js';
  import { localDay } from '../localday.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { t } from '../i18n.svelte.js';

  let { href, title } = $props();

  let s = $state(null);
  $effect(() => watchQuick((rec) => (s = rec)));
  const pinned = $derived(!!s && isViewPinned(s, href));
  const save = saveQuick;

  async function toggle() {
    if (!s) return;
    const before = $state.snapshot(s);
    if (pinned) {
      await save(removeView(before, href));
      offerDone(t('«{name}» is no favourite any more.', { name: title }), () => save(before));
    } else {
      await save(addView(before, href, title, '', localDay()));
      offerDone(t('«{name}» is a favourite now. You find it on Heute and in the search.', { name: title }), () => save(before), undefined, { label: t('View|fav'), run: () => (location.hash = '#/quick') });
    }
  }
</script>

{#if s}
  <button
    type="button"
    class="fav"
    class:on={pinned}
    aria-pressed={pinned}
    aria-label={pinned ? t('Favourite: «{name}». A tap takes it out.', { name: title }) : t('Make «{name}» a favourite', { name: title })}
    title={pinned ? t('Favourite. A tap takes it out.') : t('Make this a favourite')}
    data-fav-star
    data-fav-href={href}
    onclick={toggle}
  ><Star size={20} fill={pinned ? 'currentColor' : 'none'} aria-hidden="true" /></button>
{/if}

<style>
  .fav {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .fav:hover,
  .fav:focus-visible {
    color: var(--ink);
  }
  /* a favourite wears the colour of its area, as the star at a page title does */
  .fav.on {
    color: var(--hi);
  }
</style>
