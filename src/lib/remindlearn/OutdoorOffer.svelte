<script>
  /**
   * Lern-Paket Stufe 3 (Noah «3a» 05.12.2026): «You usually go out around 17:30. Move the reminder to 17:15?» with «Move it» and «No, thanks»;
   * after «Move it» one tap on «Undo» puts the old time back. In the card «Outdoors» under the phone reminder, only when
   * remindlearn/zeit.js has an offer (at least 8 days with a start in the last 3 weeks). Never moves anything by itself.
   * Props: live (the running challenge), acts (outdoorActs), today, save (the card's save: it also tells the phone the new time).
   */
  import { liveQuery } from 'dexie';
  import { Clock } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { LEARN_KEY, learnOf, declineOut } from './learn.js';
  import { outdoorOffer, hmOf } from './zeit.js';

  let { live, acts, today, save } = $props();
  const q = liveQuery(async () => (await db.settings.get(LEARN_KEY))?.value ?? null);
  const learn = $derived($q);
  const offer = $derived($q !== undefined && live ? outdoorOffer(acts, today, live.remindAt, learnOf(learn).no.out ?? null) : null);
  let moved = $state(null); // { from, to } after «Move it», for Undo

  async function take() {
    const from = live.remindAt;
    const to = hmOf(offer.at);
    await save({ ...live, remindAt: to });
    moved = { from, to };
  }
  async function undo() {
    await save({ ...live, remindAt: moved.from });
    moved = null;
  }
  async function no() {
    await db.settings.put({ key: LEARN_KEY, value: declineOut(learn, offer.at) });
  }
</script>

{#if moved}
  <span class="ol" role="status" data-outdoor-learn="done">
    <small><Clock size={14} aria-hidden="true" /> {t('The reminder now comes at {time}.', { time: moved.to })}</small>
    <button type="button" class="btn btn-link sm" onclick={undo} data-outdoor-learn-undo>{t('Undo')}</button>
  </span>
{:else if offer}
  <span class="ol" data-outdoor-learn="offer">
    <small><Clock size={14} aria-hidden="true" /> {t('You usually go out around {usual}. Move the reminder to {time}?', { usual: hmOf(offer.usual), time: hmOf(offer.at) })}</small>
    <button type="button" class="btn sm" onclick={take} data-outdoor-learn-yes>{t('Move it')}</button>
    <button type="button" class="btn btn-link sm" onclick={no} data-outdoor-learn-no>{t('No, thanks')}</button>
  </span>
{/if}

<style>
  .ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
  }
  small {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink-2);
  }
</style>
