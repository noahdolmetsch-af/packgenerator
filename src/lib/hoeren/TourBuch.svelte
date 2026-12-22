<script>
  /**
   * «Hörbuch für die Tour» in the card «Ready for today?» (Noah 21.12.2026, idea 1, answer 1b): one audiobook for this tour, about as long as
   * the ride (long ones with «Enough for n rides», 2c), with «Listen» and «Save for the tour» (4a, TourLaden). Only while no book is going on:
   * then «For the ride» above already lists its next chapters (5b: you just listen on), so nothing stands twice. The book comes from the
   * shelves of the page Hörbücher (a day on this device; asked from the Internet Archive at rest when there are none).
   * trip: the tour; rideMin: its riding time; day: its day as words.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { BookOpen, Play, Pause } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import Btn from '../ui/Btn.svelte';
  import ActionRow from '../ui/ActionRow.svelte';
  import { BOOKPOS_KEY, goingOn, hoursOf } from './buecher.js';
  import { START_LANG } from './katalog.js';
  import { artForTrip, rankForRide } from './tourbuch.js';
  import { placeWords, tourWords, placeOrder } from './fuerdich.js';
  import { rideNoteText } from './tourbuch-text.js';
  import { pl, play, toggle } from './player.svelte.js';
  import Cover from './BuchCover.svelte';
  import TourLaden from './TourLaden.svelte';

  let { trip, rideMin, day = '' } = $props();
  const posQ = liveQuery(async () => (await db.meta.get(BOOKPOS_KEY))?.value ?? {});
  const going = $derived(goingOn($posQ ?? {}, 1)[0] ?? null);
  let books = $state.raw([]);
  let placed = $state.raw([]);
  onMount(() => {
    let live = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500));
    idle(async () => {
      try {
        const { catalogShelves } = await import('./katalog-api.js');
        const r = await catalogShelves(START_LANG);
        if (live) books = r.byShelf?.[artForTrip(trip)] ?? [];
        // idea 4 «Ort zuerst, dann Art»: a book about the place of the tour comes first
        const words = tourWords(trip, START_LANG);
        if (words.length) {
          const { placeBooks } = await import('./fuerdich-api.js');
          const near = await placeBooks(words, START_LANG);
          if (live) placed = placeOrder(rankForRide(near, rideMin), placeWords(trip));
        }
      } catch {
        /* offline without shelves: nothing to show */
      }
    });
    return () => (live = false);
  });
  const b = $derived(placed.find((x) => x.min > 0) ?? rankForRide(books, rideMin).find((x) => x.min > 0) ?? null);
  const on = $derived(!!b && pl.e?.book === b.id);
  async function listen() {
    if (on) return toggle();
    const { bookItems } = await import('./buecher-api.js');
    const items = await bookItems(b).catch(() => []);
    if (items[0]) play(items[0]);
  }
</script>

{#if b && $posQ && !going}
  <div class="tb" data-tour-buch={b.id}>
    <h3 class="uw-h3"><BookOpen size={20} aria-hidden="true" /> {t('Audiobook for the ride')}</h3>
    <div class="row">
      <Cover id={b.id} size={56} />
      <span class="tx"><b>{b.title}</b><small>{[b.author, hoursOf(b.min), rideNoteText(b.min, rideMin)].filter(Boolean).join(' · ')}</small></span>
    </div>
    <ActionRow>
      <Btn kind="hi" icon={on && pl.playing ? Pause : Play} label={on && pl.playing ? t('Pause') : on ? t('Go on') : t('Listen')} explain={t('Plays the book chapter by chapter in the player of Hören')} onclick={listen} data-tour-buch-play />
      <Btn kind="quiet" label={t('Other audiobooks')} explain={t('Opens the audiobooks; the tour shelf stands on top')} href="#/hoeren?tab=buecher" data-tour-buch-more />
    </ActionRow>
    <TourLaden {b} at={0} {rideMin} {day} />
  </div>
{/if}

<style>
  .tb {
    margin-top: var(--sp-3);
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-2);
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
  }
  .tx {
    display: grid;
    min-width: 0;
  }
  .tx b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .tx small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
