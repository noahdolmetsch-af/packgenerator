<script>
  /**
   * «Wie war es?» (Noah «2d» 21.12.2026, Thread «Vergangene geplante Touren nachfragen»): the two answers of «Did you ride?» that need one more
   * detail: «Moved» (a new start day; the trip is planned again) and «Only a part» (the days ridden; the trip ends on the last of them).
   * «Yes» and «Not ridden» need no window and are on the card itself. onsave({ answer: 'moved' | 'part', arg }); onclose.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t, tn } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import '../ui/daumen.css';

  let { trip, bike = true, onsave, onclose } = $props();
  const days = $derived(Math.max(1, Number(trip?.days) || 1));
  const plus = (n) => {
    const d = new Date(`${localDay()}T12:00:00`);
    d.setDate(d.getDate() + n);
    return localDay(d);
  };
  /* svelte-ignore state_referenced_locally */
  let day = $state(plus(7));
  /* svelte-ignore state_referenced_locally */
  let part = $state(Math.max(1, Math.min(days - 1, Math.ceil(days / 2))));
  let error = $state('');
  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  async function move(e) {
    e?.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < localDay()) return (error = t('Choose a day from today on.'));
    await onsave?.({ answer: 'moved', arg: day });
    dialog.close();
  }
  async function some(e) {
    e?.preventDefault();
    await onsave?.({ answer: 'part', arg: part });
    dialog.close();
  }
</script>

<dialog class="sheet from-below fsheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="fs-h" data-frage-sheet>
  <div class="head">
    <h2 id="fs-h">{t('How did it go?')}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <p class="trp">{trip.title}</p>
  <form class="opt" onsubmit={move} novalidate data-frage-moved>
    <h3>{t('Moved to a later day')}</h3>
    <p>{t('The trip is planned again on the new day. The packing list stays.')}</p>
    <div class="line">
      <label class="flbl" for="fs-day">{t('New start day')}</label>
      <input id="fs-day" class="inp" type="date" min={localDay()} bind:value={day} oninput={() => (error = '')} />
      <button type="submit" class="btn hi" data-frage-moved-go>{t('Move|button')}</button>
    </div>
    {#if error}<p class="err" role="alert">{error}</p>{/if}
  </form>
  {#if days > 1}
    <form class="opt" onsubmit={some} novalidate data-frage-part>
      <h3>{t('Only a part')}</h3>
      <p>{t('You rode the first days. The trip ends on the last of them and counts as ridden.')}</p>
      <div class="line">
        <label class="flbl" for="fs-part">{t('Days ridden')}</label>
        <select id="fs-part" class="inp" bind:value={part}>
          {#each Array.from({ length: days - 1 }, (_, i) => i + 1) as n (n)}<option value={n}>{tn(n, '{n} of {m} day', '{n} of {m} days', { m: days })}</option>{/each}
        </select>
        <button type="submit" class="btn hi" data-frage-part-go>{t('Save')}</button>
      </div>
    </form>
  {/if}
  <div class="foot daumen-foot">
    <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
  </div>
</dialog>

<style>
  .fsheet {
    width: min(480px, calc(100vw - 24px));
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 4px;
  }
  h2 {
    margin: 2px 0 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  h3 {
    margin: 0 0 2px;
    font: 700 var(--fs-body) / 1.3 var(--font-body);
  }
  .ib {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -6px -6px 0 0;
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .trp {
    margin: 0 0 12px;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .opt {
    margin: 0 0 14px;
    padding: 12px 0 0;
    border-top: 1px solid var(--line);
  }
  .opt p {
    margin: 0 0 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .flbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .err {
    margin: 6px 0 0;
    color: var(--bad);
  }
</style>
