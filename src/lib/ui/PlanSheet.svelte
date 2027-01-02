<script>
  /**
   * «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5»): the one window in which a suggestion is put into the week.
   * The app proposes the DAY (2b); you choose the day and the time (3b) and see at once when the week is full (4a): how much it is over the weekly
   * plan and which open sessions could give way. Nothing is removed or moved for you; one tap on «Plan it» writes, the page offers Undo.
   * title: the name of the suggestion; days: the days that can be chosen [{ day, past? }]; day: the proposed day; time: '' (you choose it);
   * mins: its length (can be changed); fit(day, mins) → null or { over, yield: [{ title, day, mins }] } (lib/training/einplanen.js fitWeek);
   * why: a short reason line (optional); noMins: true hides the length (a to-do without one); saveLabel: the main button (default «Plan it»); onsave({ day, time, mins }); onclose.
   * «Trainingswoche jede Woche leicht anpassen» (Noah «1-5a» 13.12.2026): optional `swaps` [{ id, name }] + onswap(item) = «Replace with another sport»,
   * `leaveReasons` [[key, label]] + onleave(key) = «Leave out this week, because …». Both close the window after they ran.
   * «Der Wochenplan lernt mit» (Noah «1c 2c 3b 4a 5b» 30.12.2026): optional `never` { label } + onnever() = «Does not suit you? Never suggest …»; closes the window after it ran.
   */
  import { tick } from 'svelte';
  import { X } from '@lucide/svelte';
  import { backClose } from './backclose.js';
  import { dayName, hours } from '../woche/words.js';
  import { t } from '../i18n.svelte.js';
  import './daumen.css';

  let { title = '', days = [], day = '', time = '', mins = 0, why = '', noMins = false, saveLabel = '', fit = () => null, swaps = [], onswap, leaveReasons = [], onleave, never = null, onnever, onsave, onclose } = $props();

  /* svelte-ignore state_referenced_locally */
  let f = $state({ day, time, mins: mins || '' });
  let error = $state('');
  let dialog;

  $effect(() => {
    dialog.showModal();
    tick().then(() => dialog.querySelector('.chip.on')?.focus());
  });

  const space = $derived(fit(f.day, Math.round(Number(f.mins)) || 0));
  const hm = hours;

  async function swap(x) {
    await onswap?.(x);
    dialog.close();
  }
  async function leave(key) {
    await onleave?.(key);
    dialog.close();
  }

  async function forget() {
    await onnever?.();
    dialog.close();
  }

  async function save(e) {
    e?.preventDefault();
    if (!f.day) {
      error = t('Choose a day.');
      return;
    }
    await onsave?.({ day: f.day, time: f.time || '', mins: Math.round(Number(f.mins)) || 0 });
    dialog.close();
  }
</script>

<dialog class="sheet from-below plan" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="pl-h" data-plan-sheet>
  <form onsubmit={save} novalidate>
    <div class="head">
      <h2 id="pl-h">{t('Put «{name}» into the week', { name: title })}</h2>
      <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    {#if why}<p class="hint" data-plan-why>{why}</p>{/if}
    <div class="fld" role="group" aria-labelledby="pl-day">
      <span class="flbl" id="pl-day">{t('Day')}</span>
      <div class="chips">
        {#each days as d (d.day)}
          <button type="button" class="chip" class:on={f.day === d.day} class:prop={d.day === day} aria-pressed={f.day === d.day} disabled={d.past} data-plan-day={d.day} onclick={() => { f.day = d.day; error = ''; }}>{dayName(d.day)}</button>
        {/each}
      </div>
      {#if day}<small class="note">{t('Suggested: {day}. The time is yours.', { day: dayName(day) })}</small>{/if}
    </div>
    <div class="row">
      <div class="fld">
        <label class="flbl" for="pl-time">{t('Time')}</label>
        <input id="pl-time" class="inp" type="time" step="300" bind:value={f.time} />
      </div>
      {#if !noMins}
        <div class="fld">
          <label class="flbl" for="pl-mins">{t('Minutes')}</label>
          <input id="pl-mins" class="inp" type="number" inputmode="numeric" min="5" max="1440" step="5" bind:value={f.mins} />
        </div>
      {/if}
    </div>
    <p class="hint">{t('Without a time it stands at the end of the day.')}</p>
    {#if space}
      <div class="full" data-plan-full role="status">
        <b>{t('The week is full: {over} more than your weekly plan of {goal}.', { over: hm(space.over), goal: hm(space.goal) })}</b>
        {#if space.yield.length}
          <span>{t('This could give way:')} {space.yield.map((x) => `«${x.title}» (${dayName(x.day)}, ${hm(x.mins)})`).join(', ')}.</span>
        {:else}
          <span>{t('Nothing is open that could give way.')}</span>
        {/if}
        <small>{t('Nothing is removed for you. You decide.')}</small>
      </div>
    {/if}
    {#if error}<p class="err" role="alert">{error}</p>{/if}
    {#if swaps.length}
      <div class="fld" role="group" aria-labelledby="pl-swap" data-plan-swaps>
        <span class="flbl" id="pl-swap">{t('Replace with another sport')}</span>
        <div class="opts">
          {#each swaps as x (x.id)}<button type="button" class="chip" data-plan-swap={x.id} onclick={() => swap(x)}>{x.name}</button>{/each}
        </div>
      </div>
    {/if}
    {#if onleave}
      <div class="fld" role="group" aria-labelledby="pl-leave" data-plan-leave>
        <span class="flbl" id="pl-leave">{t('Leave out this week, because …')}</span>
        <div class="opts">
          {#each leaveReasons as [key, label] (key)}<button type="button" class="chip" data-plan-leave-reason={key} onclick={() => leave(key)}>{t(label)}</button>{/each}
        </div>
      </div>
    {/if}
    {#if never && onnever}
      <div class="fld" role="group" aria-labelledby="pl-never" data-plan-never>
        <span class="flbl" id="pl-never">{t('Does not suit you?')}</span>
        <div class="opts"><button type="button" class="chip" data-plan-never-btn onclick={forget}>{never.label}</button></div>
      </div>
    {/if}
    <div class="foot daumen-foot">
      <button type="submit" class="btn hi" data-plan-save>{saveLabel || t('Plan it')}</button>
    </div>
  </form>
</dialog>

<style>
  .plan {
    width: min(440px, calc(100vw - 24px));
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 10px;
  }
  h2 {
    margin: 2px 0 0;
    font-size: var(--fs-section);
    font-weight: 700;
    overflow-wrap: break-word;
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
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .fld {
    display: grid;
    gap: 4px;
    margin: 0 0 10px;
    min-width: 0;
  }
  .flbl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .chips {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
  }
  .chip {
    min-height: var(--tap);
    padding: 4px 2px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .opts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .opts .chip {
    padding: 4px 12px;
  }
  .chip.prop {
    border-style: dashed;
    border-color: var(--accent);
  }
  .chip.on {
    border-style: solid;
    border-color: var(--accent);
    background: var(--accent-soft, var(--paper-2));
    font-weight: 600;
  }
  .chip:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .note,
  .hint {
    color: var(--ink-2);
    font-size: var(--fs-small);
    margin: 0 0 8px;
  }
  .full {
    display: grid;
    gap: 3px;
    margin: 0 0 10px;
    padding: 10px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    font-size: var(--fs-small);
    color: var(--ink);
  }
  .full small {
    color: var(--ink-2);
  }
  .err {
    margin: 0 0 8px;
    color: var(--bad);
  }
</style>
