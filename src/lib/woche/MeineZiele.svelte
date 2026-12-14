<script>
  /**
   * «Meine Ziele diese Woche» (Noah 13.12.2026 «1-5a», Frage 4a): in «Woche planen» the units you want this week, each with «−» and «+».
   * A change counts for this one week (your standard goals stay); with «Immer so» it becomes your standard. The card is one closed line until opened.
   * `rows`: training/ziele-woche.js goalRows; `onstep(type, dir, always)`: write the change.
   */
  import { Minus, Plus } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { UNIT_NAME } from '../training/wochenplan-text.js';
  import KlappZeile from '../ui/KlappZeile.svelte';

  let { rows, onstep } = $props();
  let always = $state(false);
  const total = $derived(rows.reduce((a, r) => a + r.now, 0));
  const changed = $derived(rows.filter((r) => r.delta !== 0));
</script>

<section class="card goals" aria-label={t('My goals this week')} data-plan-goals>
  <h2>{t('My goals this week')}</h2>
  <details data-goals-open>
    <KlappZeile>{tn(total, '{n} unit this week', '{n} units this week')}{#if changed.length}{' · '}{t('{n} different from your standard', { n: changed.length })}{/if}</KlappZeile>
    <div class="seg" role="group" aria-label={t('What a change applies to')} data-goals-scope={always ? 'always' : 'week'}>
      <button type="button" class:on={!always} aria-pressed={!always} data-goals-scope-btn="week" onclick={() => (always = false)}>{t('Only this week')}</button>
      <button type="button" class:on={always} aria-pressed={always} data-goals-scope-btn="always" onclick={() => (always = true)}>{t('Always like this')}</button>
    </div>
    <p class="why">{always ? t('A change here becomes your standard goal for every week.') : t('A change here counts for this week only. Your standard goals stay as they are.')}</p>
    <ul class="rows">
      {#each rows as r (r.type)}
        <li data-goal={r.type} data-goal-now={r.now}>
          <span class="nm"><b>{t(UNIT_NAME[r.type])}</b>{#if r.delta !== 0}<small data-goal-std>{t('Standard: {n}', { n: r.base })}</small>{/if}</span>
          <button type="button" class="ib" aria-label={t('Less of {name}', { name: t(UNIT_NAME[r.type]) })} disabled={r.now <= 0} onclick={() => onstep(r.type, -1, always)}><Minus size={20} aria-hidden="true" /></button>
          <b class="n" data-goal-n>{r.now}</b>
          <button type="button" class="ib" aria-label={t('More of {name}', { name: t(UNIT_NAME[r.type]) })} onclick={() => onstep(r.type, 1, always)}><Plus size={20} aria-hidden="true" /></button>
        </li>
      {/each}
    </ul>
  </details>
</section>

<style>
  .goals {
    padding: 18px 20px;
    margin: 0 0 12px;
  }
  h2 {
    margin: 0 0 4px;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .seg {
    display: flex;
    gap: 6px;
    margin: 8px 0;
  }
  .seg button {
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .seg button.on {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .why {
    margin: 0 0 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
    border-top: 1px solid var(--line);
  }
  .nm {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .nm small {
    color: var(--ink-2);
  }
  .n {
    min-width: 1.6em;
    text-align: center;
  }
  .ib {
    display: inline-grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 1px solid var(--line);
    border-radius: var(--r-2);
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .ib:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
