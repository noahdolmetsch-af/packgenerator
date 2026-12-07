<script>
  /**
   * «Gewichtsziel» (Noah 06.12.2026 «1.1»): the target weight of this tour inside the weight card. Without a target one
   * quiet button («Set a target»); with one: how far over or under the tour is, and when it is over the three heaviest
   * things with a lighter piece from your own gear («Swap» does it, Undo stands at the top of the list). Read-only
   * when `ongoal` is null (a finished trip, the packing day).
   */
  import { Target } from '@lucide/svelte';
  import { t, locale, nameOf } from '../i18n.svelte.js';
  import { goalOf, goalState, heaviestIdeas, parseGoal } from './gewichtsziel.js';

  let { trip, stats, itemsById, ongoal = null, onlighter = null } = $props();
  const kg = (g) => (g / 1000).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const gram = (g) => `${Math.round(g).toLocaleString(locale())} g`;
  const goal = $derived(goalOf(trip));
  const state = $derived(goalState(goal, stats?.packG ?? 0));
  const ideas = $derived(state?.over ? heaviestIdeas(trip, itemsById) : []);
  const saved = $derived(ideas.reduce((s, r) => s + (r.alt?.saveEntryG ?? 0), 0));
  const guess = $derived(stats?.packMissing ? '~' : '');
  let editing = $state(false);
  let text = $state('');
  let bad = $state(false);

  function open() {
    text = goal ? String(goal / 1000).replace('.', ',') : '';
    bad = false;
    editing = true;
  }
  function save() {
    const g = parseGoal(text);
    if (g == null) {
      bad = true;
      return;
    }
    editing = false;
    ongoal?.(g);
  }
  function clear() {
    editing = false;
    ongoal?.(null);
  }
</script>

{#if goal || ongoal}
  <section class="gz" data-weight-goal aria-labelledby="gz-h">
    <header>
      <h3 id="gz-h">{t('Weight target')}</h3>
      {#if ongoal && !editing}<button type="button" class="btn sm" data-goal-edit onclick={open}><Target size={16} aria-hidden="true" />{goal ? t('Change') : t('Set a target')}</button>{/if}
    </header>
    {#if editing}
      <form class="ed" onsubmit={(e) => { e.preventDefault(); save(); }}>
        <label>
          <span>{t('Target for this tour in kg')}</span>
          <input class="inp" type="text" inputmode="decimal" autocomplete="off" placeholder="12,5" bind:value={text} aria-invalid={bad} data-goal-input />
        </label>
        {#if bad}<p class="bad" role="alert" data-goal-bad>{t('Please write a number like 12 or 12,5 (kilograms).')}</p>{/if}
        <div class="row">
          <button type="submit" class="btn hi sm" data-goal-save>{t('Save')}</button>
          <button type="button" class="btn sm" onclick={() => (editing = false)}>{t('Cancel')}</button>
          {#if goal}<button type="button" class="btn sm" data-goal-clear onclick={clear}>{t('Remove target')}</button>{/if}
        </div>
      </form>
    {:else if state}
      <p class="st" class:over={state.over} data-goal-state={state.over ? 'over' : 'ok'}>
        {#if state.over}<b>{guess}{t('{kg} kg over your target of {goal} kg', { kg: kg(state.diff), goal: kg(goal) })}</b>
        {:else}<b>{t('{kg} kg below your target of {goal} kg', { kg: kg(state.diff), goal: kg(goal) })}</b>{/if}
      </p>
      {#if guess}<p class="q">{t('A «~» means: something has no weight yet, so the number is a little low.')}</p>{/if}
      {#if state.over && ideas.length}
        <h4>{t('The heaviest things')}</h4>
        <ul class="ideas">
          {#each ideas as r (r.itemId)}
            <li data-goal-idea={r.itemId}>
              <span class="nm"><span>{nameOf(itemsById[r.itemId])}{#if r.qty > 1}{` × ${r.qty}`}{/if}</span>
                {#if r.alt}<small data-goal-alt={r.alt.id}>{t('Lighter: {name}, {g} less', { name: nameOf(itemsById[r.alt.id]), g: gram(r.alt.saveEntryG) })}</small>{:else}<small>{t('Nothing lighter of this kind in your gear.')}</small>{/if}</span>
              <span class="g num">{gram(r.g)}</span>
              {#if r.alt && onlighter}<button type="button" class="btn sm" data-goal-swap={r.itemId} onclick={() => onlighter(r.itemId, r.alt.id)}>{t('Swap')}</button>{/if}
            </li>
          {/each}
        </ul>
        {#if saved > 0}<p class="q" data-goal-saved>{t('Swapping all of them saves {g}.', { g: gram(saved) })}</p>{/if}
      {/if}
    {:else}
      <p class="q">{t('Write down how heavy this tour may be; the app then says how far over you are and what to swap.')}</p>
    {/if}
  </section>
{/if}

<style>
  .gz {
    display: grid;
    gap: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  h3 {
    margin: 0;
    font: 600 var(--fs-card) / 1.3 var(--font-body);
  }
  h4 {
    margin: 4px 0 0;
    color: var(--ink-2);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .st {
    margin: 0;
    font-size: var(--fs-small);
  }
  .st.over b {
    color: var(--warn, var(--ink));
  }
  .q {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .bad {
    margin: 0;
    color: var(--warn, var(--ink));
    font-size: var(--fs-small);
  }
  .ed {
    display: grid;
    gap: 6px;
  }
  .ed label {
    display: grid;
    gap: 2px;
    font-size: var(--fs-small);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ideas {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ideas li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--fs-small);
  }
  .nm {
    display: grid;
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .nm small {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .g {
    flex: none;
    color: var(--ink-2);
  }
</style>
