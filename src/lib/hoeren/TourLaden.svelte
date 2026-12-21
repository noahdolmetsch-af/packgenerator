<script>
  /**
   * «Für die Tour aufs Handy laden» (Noah 21.12.2026, idea 1, answer 4a): one line with the chapters a ride lasts, from the chapter you are
   * at, and the button that keeps them on this phone (tourbuch-api.js keepForRide, offline.js). Stands in the book's window (BuchInfo) and in
   * the card «Ready for today?» (TourBuch). When all of them are on the phone, the line says so and the button goes.
   * b: the book; at: the chapter you are at (or 0); rideMin: the riding time in minutes; day: the tour's day as words.
   */
  import { liveQuery } from 'dexie';
  import { Download, Check, CircleAlert } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import Btn from '../ui/Btn.svelte';
  import { lengthOf } from './hoeren.js';
  import { OFFLINE_KEY, indexOf, canKeep } from './offline.js';
  import { rideChapters, keepForRide } from './tourbuch-api.js';

  let { b, at = 0, rideMin, day = '' } = $props();
  const offQ = liveQuery(async () => (await db.meta.get(OFFLINE_KEY))?.value ?? null);
  const off = $derived(indexOf($offQ));
  let plan = $state.raw(null);
  $effect(() => {
    const id = b.id;
    let live = true;
    rideChapters(b, at, rideMin)
      .then((p) => live && id === b.id && (plan = p))
      .catch(() => live && (plan = { items: [], min: 0 }));
    return () => (live = false);
  });
  const allOn = $derived(!!plan?.items.length && plan.items.every((x) => off.items[x.audio]));
  let busy = $state(false);
  let step = $state(0);
  let blocked = $state(0);
  async function keep() {
    busy = true;
    step = 0;
    try {
      const r = await keepForRide(b, at, rideMin, { onStep: (k) => (step = k) });
      blocked = r.blocked;
    } catch {
      blocked = plan?.items.length || 1;
    }
    busy = false;
  }
</script>

{#if plan?.items.length}
  <div class="tl" data-book-ride>
    <p class="tp-small" data-book-ride-line>
      {#if allOn}<Check size={14} aria-hidden="true" /> {tn(plan.items.length, 'For your tour {day}: the chapter is on this phone.', 'For your tour {day}: {n} chapters are on this phone.', { day })}
      {:else}{tn(plan.items.length, 'For your tour {day} ({ride} riding): one chapter, {len}.', 'For your tour {day} ({ride} riding): {n} chapters, {len}.', { day, ride: lengthOf(rideMin), len: lengthOf(plan.min) })}{/if}
    </p>
    {#if !allOn && canKeep()}
      <Btn icon={Download} label={busy ? t('Saving {a} of {b} …', { a: step, b: plan.items.length }) : t('Save for the tour')} explain={t('Keeps as many chapters on this phone as the ride lasts, for the ride without the internet')} onclick={keep} disabled={busy} data-book-ride-keep />
    {/if}
    {#if blocked && !busy}<p class="tp-small" role="alert" data-book-ride-blocked><CircleAlert size={14} aria-hidden="true" /> {tn(blocked, 'One chapter could not be saved. It plays with the internet.', '{n} chapters could not be saved. They play with the internet.')}</p>{/if}
  </div>
{/if}

<style>
  .tl {
    display: grid;
    justify-items: start;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--r-3);
    background: var(--paper-2);
  }
  .tl p {
    margin: 0;
  }
</style>
