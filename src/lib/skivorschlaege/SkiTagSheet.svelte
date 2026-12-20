<script>
  /**
   * Skitour-Weg Frage 2a (Noah 19.12.2026 «1-5a»): before «Als Skitour planen» makes the tour, it asks for the day.
   * The next likely days as chips (tomorrow, the weekend), «Another day …» opens a date field; nothing is made before «Plan the ski tour».
   * name: the peak; today; onsave(day) makes the tour; onclose.
   */
  import { tick } from 'svelte';
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { dayChoices, firstChoice } from './tagwahl.js';
  import { t, locale } from '../i18n.svelte.js';
  import '../ui/daumen.css';

  let { name = '', today, onsave, onclose } = $props();

  /* svelte-ignore state_referenced_locally */
  const days = dayChoices(today);
  const OTHER = 'other';
  let choice = $state(firstChoice(days));
  let custom = $state('');
  const day = $derived(choice === OTHER ? custom : choice);
  let busy = $state(false);
  let error = $state('');
  let dialog;

  $effect(() => {
    dialog.showModal();
    tick().then(() => dialog?.querySelector('[role="radio"][aria-checked="true"]')?.focus());
  });
  const label = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const opts = [...days.map((d) => ({ value: d, label: label(d) })), { value: OTHER, label: t('Another day …') }];
  async function save(e) {
    e?.preventDefault();
    if (!day) return (error = t('Choose a day.'));
    if (day < today) return (error = t('Choose today or a later day.'));
    if (busy) return;
    busy = true;
    try {
      await onsave?.(day);
      dialog?.close();
    } finally {
      busy = false;
    }
  }
</script>

<dialog class="sheet from-below tagwahl" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="tw-h" data-ski-day-sheet>
  <form onsubmit={save} novalidate>
    <div class="head">
      <h2 id="tw-h">{t('When do you go up {name}?', { name })}</h2>
      <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <p class="sub">{t('The next likely days. You can change it later in «Plan the tour».')}</p>
    <ChipChoice options={opts} bind:value={choice} onchange={() => (error = '')} aria-label={t('Day of the tour')} data-day-chips />
    {#if choice === OTHER}
      <div class="fld">
        <label class="flbl" for="tw-day">{t('Day of the tour')}</label>
        <input id="tw-day" class="inp" type="date" min={today} bind:value={custom} oninput={() => (error = '')} data-day-input />
      </div>
    {/if}
    {#if error}<p class="err" role="alert">{error}</p>{/if}
    <div class="foot daumen-foot">
      <button type="submit" class="btn hi" disabled={busy} data-day-go>{t('Plan the ski tour')}</button>
    </div>
  </form>
</dialog>

<style>
  .tagwahl {
    width: min(440px, calc(100vw - 24px));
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
  .sub {
    margin: 0 0 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fld {
    display: grid;
    gap: 4px;
    margin: 0 0 10px;
  }
  .flbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .err {
    margin: 0 0 8px;
    color: var(--bad);
  }
</style>
