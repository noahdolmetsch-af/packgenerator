<script>
  /**
   * «Eine Wochenansicht» (Noah 29.11.2026 «1-5a», 3a): ONE card says how the week stands: planned of the goal (the goal stands once),
   * done, how many units are ticked, the week star, the race (once) and what TrainingPeaks or the team dates add. Everything else
   * (your training goal with its form, a goal that ended, the way to the weekly plan, the past weeks) is behind «Details», closed.
   *
   * head: when given, it takes the place of the title in the top row (the week arrows with the name of the week); actions: a row under Planned and Done (kind of week, adjust the plan).
   * «Eine Hauptzeile» (Impeccable Training 29.12.2026, Noah «alle befunde lösen», F1): where the week has a goal and something is done, the first row says
   * «Done 58 min of 6 h goal» with the bar of the done hours against the goal; the plan stands under it («Planned 12 h 40, plan, TrainingPeaks …»), so the
   * three hours of one week never read as one number. Before the week (nothing done yet) the old row «Planned … Goal …» stays.
   * donePct: 0–100 of the goal that is done.
   * title: «This week»; planned: «18 h»; plannedNote: what the planned hours hold; goal: «15 h» or ''; goalNote: «Your week goal: 7 h» when the goal of the plan above differs from the hours goal of the week (A3 Klicktest 21.12.2026: two goals under one week) or ''; pct: 0–100; done: «0:28 h» or ''; doneNote: what the done hours count («8 units with a tick, watch or Strava»); handNote: «of which 1:20 h only ticked off» or '' (Noah 05.12.2026 «3a»); ticked: { a, b, quietA, quietB } or null;
   * ticked: { a, b } units of the plan ticked (gates the lines below and the week star); share: «x of y planned sessions + n more» of the week (training/wochenzahlen.js weekShareOf, Noah «a» 14.12.2026), the one line that says how the week stands;
   * star: every unit ticked; streak: weeks in a row with a star; lines: more sentences (strings); race: { href, text } or null;
   * kurs: the quiet «On course?» line of the hours goal (always visible); children: the content of «Details»; open (bindable): whether «Details» is open.
   */
  import { ChevronRight, Star } from '@lucide/svelte';
  import { t, tn } from '../../i18n.svelte.js';
  import { shareLine } from '../../woche/words.js';

  let { title = '', planned = '', plannedNote = '', goal = '', goalNote = '', pct = 0, donePct = 0, done = '', doneNote = '', handNote = '', ticked = null, share = null, star = false, quiet = null, streak = 0, lines = [], race = null, kurs, head, actions, open = $bindable(false), children } = $props();
</script>

<section class="card ws" aria-label={title} data-section="week-status">
  <div class="top">
    {#if head}{@render head()}{:else}<h2 id="ws-h" class="wh">{title}</h2>{/if}
    {#if !head}<button type="button" class="btn btn-link sm dt" aria-expanded={open} onclick={() => (open = !open)} data-ws-details>{t('Details|body')} {open ? '▴' : '▾'}</button>{/if}
  </div>
  <div class="nums">
    {#if done && goal}
    <div><span class="k">{t('Done|week')}</span><span class="v num" data-ws-done><b>{done}</b><span class="gl" data-ws-of-goal>{t('of {n} goal', { n: goal })}</span>{#if goalNote}<span class="gl" data-ws-goal-note>{goalNote}</span>{/if}{#if doneNote}<span class="gl" data-ws-done-note>{doneNote}</span>{/if}{#if handNote}<span class="gl" data-ws-hand>{handNote}</span>{/if}</span></div>
    <span class="bar" role="img" aria-label={t('{n} percent of the goal', { n: donePct })}><i style="width:{donePct}%"></i></span>
    <div><span class="k">{t('Planned')}</span><span class="v num" data-ws-planned><b>{planned}</b>{#if plannedNote}<span class="gl" data-ws-planned-note>{plannedNote}</span>{/if}</span></div>
    {:else}
    <div><span class="k">{t('Planned')}</span><span class="v num" data-ws-planned><b>{planned}</b>{#if goal}<span class="gl">{t('Goal {n}', { n: goal })}</span>{/if}{#if goalNote}<span class="gl" data-ws-goal-note>{goalNote}</span>{/if}{#if plannedNote}<span class="gl" data-ws-planned-note>{plannedNote}</span>{/if}</span></div>
    {#if goal}<span class="bar" role="img" aria-label={t('{n} percent of the goal', { n: pct })}><i style="width:{pct}%"></i></span>{/if}
    {#if done}<div><span class="k">{t('Done|week')}</span><span class="v num" data-ws-done><b>{done}</b>{#if doneNote}<span class="gl" data-ws-done-note>{doneNote}</span>{/if}{#if handNote}<span class="gl" data-ws-hand>{handNote}</span>{/if}</span></div>{/if}
    {/if}
  </div>
  {@render actions?.()}
  {#if ticked}
    {#if share && (share.of || share.extra)}<p class="tk num" data-ws-ticked>{shareLine(share)}</p>{/if}
    {#if quiet}<p class="hint" data-wp-quiet>{t('Meditation and stretching: {a} of {b}.', { a: quiet.a, b: quiet.b })}</p>{/if}
    {#if star}<p class="st" data-wp-star><Star size={16} aria-hidden="true" /> <b>{t('Week star reached.')}</b> <a class="link" href="#/flow/milestones" data-wp-to-milestones>{t('Open the milestones')}</a></p>{/if}
    {#if streak >= 2}<p class="hint" data-wp-row>{t('{n} weeks in a row with a star.', { n: streak })}</p>{/if}
  {/if}
  {#each lines as line (line)}<p class="hint" data-ws-line>{line}</p>{/each}
  {#if race}<a class="race" href={race.href} data-next-race>{race.text}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
  {@render kurs?.()}
  {#if head}<button type="button" class="btn btn-link sm dt end" aria-expanded={open} onclick={() => (open = !open)} data-ws-details>{t('Details|body')} {open ? '▴' : '▾'}</button>{/if}
  {#if open}<div class="more" data-ws-more>{@render children?.()}</div>{/if}
</section>

<style>
  .ws {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
  }
  .top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .wh {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .dt {
    min-height: var(--tap);
    text-decoration: underline;
  }
  .dt.end {
    align-self: flex-start;
  }
  .nums {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-1);
    margin: 0;
  }
  .nums > div {
    display: flex;
    align-items: baseline;
    gap: var(--sp-3);
  }
  .k {
    min-width: 5.5em;
    color: var(--ink-2);
    font-weight: 600;
  }
  .v {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 var(--sp-2);
  }
  .v b {
    white-space: nowrap;
    font-size: var(--fs-sub);
  }
  .gl {
    color: var(--ink-2);
  }
  .bar {
    display: block;
    height: 8px;
    border-radius: 4px;
    background: var(--line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--ok);
  }
  .tk,
  .st,
  .hint {
    margin: 0;
  }
  .hint {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .st {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .race {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
    min-height: var(--tap);
    padding-top: var(--sp-2);
    border-top: 1px solid var(--line);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }
  .more {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    padding-top: var(--sp-2);
    border-top: 1px solid var(--line);
  }
</style>
