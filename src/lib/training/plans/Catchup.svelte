<script>
  /**
   * «Aufholplan» (Noah 29.11.2026 «unbedingt», «4b»): opens under the line «Etwas im Rückstand» of the hours goal. It says what would bring the
   * week back: missed sessions that move to a day that still fits, and a few new light sessions for the rest. Only an offer: nothing is
   * written before «Put it in the week plan», one Undo takes it all back. The plan comes from `aufholPlan` (lib/training/aufhol.js).
   * «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «3b»): every line has «Change»: it opens the window (ui/PlanSheet.svelte) to change day, time and minutes
   * before anything is written; onedit({ key, title, day, time, mins }) is answered by the page.
   */
  import { t, tn } from '../../i18n.svelte.js';

  // plan: { moves: [{ s, pick }], adds: [session], covered, gapLeft }; the labels come from the page so that days read like everywhere else
  let { plan = { moves: [], adds: [], covered: 0, gapLeft: 0 }, name = (s) => s.name, hours = (m) => `${m} min`, dayLabel = (d) => d, whenLabel = (p) => p.day, onapply, onedit, onclose } = $props();
  const n = $derived(plan.moves.length + plan.adds.length);
</script>

<div class="cu" data-catchup>
  <h3 class="ch">{t('Back on course?')}</h3>
  {#if n}
    <p class="cp">{t('This would bring the week back. Nothing is written until you tap.')}</p>
    <ul class="cl">
      {#each plan.moves as m (m.s.id)}
        <li data-catchup-move={m.s.id}>
          <span class="cx"><b>{name(m.s)}</b> · {hours(m.pick.mins || m.s.mins)}
          <span class="cw">{t('moves from {from} to {to}', { from: dayLabel(m.s.day), to: whenLabel(m.pick) })}</span></span>
          {#if onedit}<button type="button" class="btn btn-link sm ce" data-catchup-edit onclick={() => onedit({ key: `m:${m.s.id}`, title: name(m.s), day: m.pick.day, time: m.pick.time || '', mins: m.pick.mins || m.s.mins || 0 })}>{t('Change|catchup')}</button>{/if}
        </li>
      {/each}
      {#each plan.adds as a, i (a.id)}
        <li data-catchup-add={a.id}>
          <span class="cx"><b>{t('Light session')}</b> · {hours(a.mins)}
          <span class="cw">{t('new, {when}', { when: whenLabel(a) })}</span></span>
          {#if onedit}<button type="button" class="btn btn-link sm ce" data-catchup-edit onclick={() => onedit({ key: `a:${i}`, title: t('Light session'), day: a.day, time: a.time || '', mins: a.mins })}>{t('Change|catchup')}</button>{/if}
        </li>
      {/each}
    </ul>
    {#if plan.gapLeft > 0}<p class="cp">{t('{n} h more would not fit into this week. That is fine.', { n: hours(plan.gapLeft) })}</p>{/if}
    <div class="cb">
      <button type="button" class="btn hi sm" onclick={() => onapply(plan)} data-catchup-apply>{tn(n, 'Put {n} change in the week plan', 'Put {n} changes in the week plan')}</button>
      <button type="button" class="btn btn-link sm" onclick={onclose} data-catchup-close>{t('Not now')}</button>
    </div>
    <p class="cp">{t('Undo works for 8 seconds.')}</p>
  {:else}
    <p class="cp">{t('Nothing more fits into this week. Next week is a new start.')}</p>
    <div class="cb"><button type="button" class="btn btn-link sm" onclick={onclose} data-catchup-close>{t('Close')}</button></div>
  {/if}
</div>

<style>
  .cu { flex: 1 1 100%; margin: 4px 0 0; padding: 12px; border-radius: var(--radius-card); background: var(--paper-2); }
  .ch { margin: 0 0 4px; font-size: var(--fs-sub); }
  .cp { margin: 0 0 8px; color: var(--ink-2); font-size: var(--fs-small); }
  .cl { list-style: none; margin: 0 0 10px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  .cl li { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .cx { min-width: 0; }
  .ce { flex: none; padding: 0 4px; min-height: var(--tap); }
  .cw { display: block; color: var(--ink-2); font-size: var(--fs-small); }
  .cb { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 6px; }
</style>
