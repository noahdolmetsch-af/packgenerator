<script>
  /**
   * «Eine Wochenansicht» (Noah 29.11.2026 «1-5a», 4a): the one «⋯» menu of a unit of the weekly plan in Training › Woche. It replaces
   * the three buttons «Why here?», «Let go» and «Move» of the old weekly plan page and holds, in one window: why the unit stands here
   * (always in sight), «Done», «Move» (day and time), «Let go» (and «Count it again») and «Back to the suggestion» / «Back to the
   * standard week» for a unit that was moved. Nothing is lost: every action of the old page is here, with Undo in the toast.
   *
   * u: the unit { id, type, d, t, mins, pinned, carried, fixed }; title: «Tennis · Tue 10:00» (translated); why: the sentence of «Why here?»;
   * live: this week (only then the unit can be ticked or let go); canMove: this week or next week; ticked, released: states of the unit;
   * days: [{ d, name }]; times: the start times; ontick(on), onletgo(on), onmove(d|null, time|null), onunmove(); onclose().
   */
  import { X, Check, Undo2, Move, HeartOff } from '@lucide/svelte';
  import { backClose } from '../../ui/backclose.js';
  import { t } from '../../i18n.svelte.js';
  import '../../bikes/velo-dlg.css';

  let { u, title = '', why = '', live = false, canMove = false, ticked = false, released = false, days = [], times = [], ontick, onletgo, onmove, onunmove, onclose } = $props();

  let dialog;
  let open = $state(false); // «Move» opened
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const close = () => dialog.close();
</script>

<dialog class="sheet vdlg from-below usheet" bind:this={dialog} use:backClose {onclose} aria-labelledby="us-h" data-unit-menu={u.id}>
  <div class="vd-head">
    <div class="vd-t"><h2 id="us-h">{title}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
  </div>

  <p class="why" data-wp-why={u.id}>{why}</p>

  <div class="acts">
    {#if live && !released}
      <button type="button" class="btn" onclick={() => ontick(!ticked)} data-wp-tick-btn={u.id}><Check size={16} aria-hidden="true" />{ticked ? t('Take the tick back') : t('Tick off')}</button>
    {/if}
    {#if canMove}
      <button type="button" class="btn" aria-expanded={open} onclick={() => (open = !open)} data-wp-move-btn={u.id}><Move size={16} aria-hidden="true" />{t('Move')}</button>
      {#if open}
        <div class="mv" data-wp-move={u.id}>
          <label class="pick">{t('Day')}
            <select class="inp" value={u.d} onchange={(e) => onmove(Number(e.currentTarget.value), null)} data-wp-move-day={u.id}>
              {#each days as g (g.d)}<option value={g.d}>{g.name}</option>{/each}
            </select>
          </label>
          <label class="pick">{t('Time')}
            <select class="inp" value={u.t} onchange={(e) => onmove(null, e.currentTarget.value)} data-wp-move-time={u.id}>
              {#each times as c (c)}<option value={c}>{c}</option>{/each}
            </select>
          </label>
          <small class="muted">{t('The rest of the week plans itself anew.')}</small>
        </div>
      {/if}
    {/if}
    {#if live}
      <button type="button" class="btn" onclick={() => onletgo(!released)} data-wp-letgo={u.id}><HeartOff size={16} aria-hidden="true" />{released ? t('Count it again') : t('Let go|plan')}</button>
    {/if}
    {#if u.pinned}
      <button type="button" class="btn" onclick={() => (onunmove(), close())} data-wp-unmove={u.id}><Undo2 size={16} aria-hidden="true" />{u.carried ? t('Back to the standard week') : t('Back to the suggestion|plan')}</button>
    {/if}
  </div>

  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={close}>{t('Done|sheet')}</button>
  </div>
</dialog>

<style>
  .why {
    margin: 0 0 var(--sp-3);
    color: var(--ink-2);
  }
  .acts {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-height: 0;
    overflow-y: auto;
  }
  .acts .btn {
    width: 100%;
    justify-content: flex-start;
    gap: var(--sp-2);
  }
  .mv {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
  }
  .pick {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
  }
  .muted {
    flex: 1 1 100%;
    color: var(--ink-2);
  }
</style>
