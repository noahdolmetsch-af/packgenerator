<script>
  import { dauer } from '../../dauer.js';
  /**
   * «Eine Wochenansicht» (Noah 29.11.2026 «1-5a», 1a and 2a): the one bar on top of Training › Woche. The week arrows with the name and
   * the dates of the week, «Kind: Normal ▾» (one button for the kind of this week: lighter, harder, focus intervals, focus strength,
   * ski tour, rain; it replaces the old chip row and «Suggest the week»: with a weekly plan the week always stands suggested) and
   * «Adjust the plan» (the weekly plan: goal, units, standard week, winter and summer).
   *
   * part: 'all' (arrows and the row), 'nav' (only the arrows with the name of the week) or 'row' (only «Kind» and «Adjust the plan», with their window): on a phone Training › Woche puts the arrows into the head of the card and the row under Planned and Done (Noah «3a» 08.12.2026).
   *
   * title: «This week» / «Next week» / «Week 47»; range: «23.–29. Nov.»; current: it is this week; mode: { light: true, … };
   * hasPlan: a weekly plan is saved (the kinds need it); canChange: this week or later; onprev(), onnext(), ontoday(), onmode(key).
   */
  import { ChevronLeft, ChevronRight, ChevronDown, SlidersHorizontal, X, Minus, Plus } from '@lucide/svelte';
  import { backClose } from '../../ui/backclose.js';
  import { t } from '../../i18n.svelte.js';
  import { LIGHT_SHARE, HARD_SHARE, MIN_HOURS, MAX_HOURS } from '../wochenplan.js';
  import { MODES } from './modes.js';
  import '../../bikes/velo-dlg.css';

  let { title = '', range = '', current = true, mode = {}, hasPlan = false, canChange = true, goal = null, part = 'all', onprev, onnext, ontoday, onmode, onhours } = $props();

  const on = $derived(MODES.filter((m) => mode[m.key]));
  const label = $derived([...(mode.hours ? [t('{n} h|plan', { n: dauer(mode.hours * 60) })] : []), ...on.map((m) => t(m.name))].join(', ') || t('Normal'));
  // «Hours only this week»: the plan spreads the number; without one the stepper starts at the goal of the week
  // quick taps: the number a tap wrote counts until the stored week shows it (so no tap is lost)
  let pend = $state(null);
  $effect(() => {
    if (mode.hours === pend) pend = null;
  });
  const hoursNow = $derived(pend ?? mode.hours ?? goal ?? 8);
  const step = (d) => {
    pend = Math.min(MAX_HOURS, Math.max(MIN_HOURS, Math.round(hoursNow) + d));
    onhours?.(pend);
  };
  const reset = () => {
    pend = null;
    onhours?.(null);
  };

  let dialog = $state(null);
  let shown = $state(false);
  $effect(() => {
    if (shown && dialog && !dialog.open) dialog.showModal();
  });
</script>

<div class="wb" data-week-bar>
  {#if part !== 'row'}
  <div class="nav">
    <button type="button" class="btn dots" aria-label={t('Week before')} onclick={onprev}><ChevronLeft size={20} aria-hidden="true" /></button>
    {#if part === 'nav'}
      <h2 id="ws-h" class="rg hh"><b>{title}</b> <span class="num" data-week-range>{range}</span></h2>
    {:else}
      <span class="rg"><b>{title}</b> <span class="num" data-week-range>{range}</span></span>
    {/if}
    <button type="button" class="btn dots" aria-label={t('Week after')} onclick={onnext}><ChevronRight size={20} aria-hidden="true" /></button>
    {#if !current}<button type="button" class="btn btn-link sm" onclick={ontoday}>{t('This week|plan')}</button>{/if}
  </div>
  {/if}
  {#if part !== 'nav'}
  <div class="row" data-week-modes>
    {#if hasPlan}
      {#if canChange}
        <button type="button" class="btn sm kind" aria-haspopup="dialog" onclick={() => (shown = true)} data-wm-open>{#if mode.hours != null && !on.length}{t('Hours: {name}', { name: label })}{:else}{t('Kind: {name}', { name: label })}{/if}<ChevronDown size={16} aria-hidden="true" /></button>
      {/if}
      <a class="btn hi sm adj" href="#/flow/wochenplan" data-wm-adjust><SlidersHorizontal size={16} aria-hidden="true" />{t('Adjust the plan')}</a>
    {:else}
      <!-- Impeccable Training 01.01.2027 N5 (Noah «alle Funde N1-N7 lösen»): without a weekly plan ONE button, not «Set up» and «Adjust» side by side for the same page -->
      <a class="btn hi sm adj" href="#/flow/wochenplan" data-wm-plan data-wm-adjust><SlidersHorizontal size={16} aria-hidden="true" />{t('Set up a weekly plan')}</a>
    {/if}
  </div>
  {/if}
</div>

{#if shown}
  <dialog class="sheet vdlg from-below kindsheet" bind:this={dialog} use:backClose onclose={() => (shown = false)} aria-labelledby="ks-h" data-kind-sheet data-toast-top>
    <div class="vd-head">
      <div class="vd-t"><h2 id="ks-h">{t('Kind of week')}</h2></div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <div class="hrs" role="group" aria-label={t('Hours only this week')} data-wm-hours>
      <span class="hl">{t('Hours only this week')}</span>
      <span class="st">
        <button type="button" class="btn sm" onclick={() => step(-1)} disabled={mode.hours != null && mode.hours <= MIN_HOURS} aria-label={t('One hour less')} data-wm-hdec><Minus size={16} aria-hidden="true" /></button>
        <output class="big num" data-wm-hvalue>{mode.hours != null ? t('{n} h|plan', { n: dauer(mode.hours * 60) }) : '–'}</output>
        <button type="button" class="btn sm" onclick={() => step(1)} disabled={mode.hours != null && mode.hours >= MAX_HOURS} aria-label={t('One hour more')} data-wm-hinc><Plus size={16} aria-hidden="true" /></button>
      </span>
      {#if mode.hours != null}
        <button type="button" class="btn btn-link sm" onclick={reset} data-wm-hreset>{t('Back to the goal')}</button>
      {/if}
      <p class="hint" data-wm-hhint>{mode.hours != null ? t('The plan spreads {n} hours over this week. What TrainingPeaks and dates add stands on the card above under «Planned». Your goal of every other week stays.', { n: dauer(mode.hours * 60) }) : goal ? t('Your goal is {n} h. Write the hours you have this week and the plan spreads them ({a} to {b} h).', { n: dauer(goal * 60), a: dauer(MIN_HOURS * 60), b: dauer(MAX_HOURS * 60) }) : t('Write the hours you have this week and the plan spreads them ({a} to {b} h).', { a: dauer(MIN_HOURS * 60), b: dauer(MAX_HOURS * 60) })}</p>
    </div>
    <p class="hint">{t('Switch the week to lighter, harder, a focus on intervals or strength, a ski tour or rain. It changes this week only, your goals stay.')}</p>
    <div class="modes" role="group" aria-label={t('Kind of week')}>
      {#each MODES as m (m.key)}
        <button type="button" class="chip" aria-pressed={!!mode[m.key]} disabled={mode.hours != null && (m.key === 'light' || m.key === 'hard')} onclick={() => onmode?.(m.key)} data-wm-mode={m.key}>{t(m.name)}</button>
      {/each}
    </div>
    {#each on as m (m.key)}<p class="hint" data-wm-hint={m.key}>{t(m.hint, { share: Math.round((m.key === 'hard' ? HARD_SHARE : LIGHT_SHARE) * 100) })}</p>{/each}
    {#if mode.ski && (mode.hit || mode.kraft)}<p class="hint" data-wp-focus-ski>{t('In a ski tour week the focus does not apply.')}</p>{/if}
    <div class="vd-foot">
      <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done|sheet')}</button>
    </div>
  </dialog>
{/if}

<style>
  .wb {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }
  .nav {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .rg {
    flex: 0 1 auto;
    min-width: 0;
  }
  .hh {
    margin: 0;
    font-size: var(--fs-sub);
  }
  /* Impeccable Training 01.01.2027: the dates of the week never break in the middle («28. Dez.–3.» / «Jan.»): they move to the next line as one piece */
  .rg .num {
    white-space: nowrap;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  /* on a phone the two buttons share one row in the card (Noah «3a» 08.12.2026) */
  @media (max-width: 899px) {
    .row {
      flex-wrap: nowrap;
      gap: 6px;
    }
    .row .kind,
    .row .adj {
      flex: 0 1 auto;
      min-width: 0;
      padding-inline: 12px;
      white-space: nowrap;
    }
  }
  .kind,
  .adj {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    border-radius: 999px;
    text-decoration: none;
  }
  .modes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin-bottom: var(--sp-3);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi-soft);
    font-weight: 600;
  }
  .hrs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    margin-bottom: var(--sp-3);
    padding: var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
  }
  .hl {
    font-weight: 600;
  }
  .st {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .big {
    min-width: 4.5em;
    text-align: center;
    font-size: var(--fs-sub);
    font-weight: 700;
  }
  .hrs .hint {
    flex: 1 1 100%;
    margin: 0;
  }
  .chip:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .hint {
    margin: 0 0 var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
