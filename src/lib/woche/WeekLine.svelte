<script>
  /**
   * «Woche planen einfacher» (Noah «1-6a» 07.12.2026): the ONE line of the planner: what the week holds, against a usual week of yours and your weekly goal.
   * A number with a bar, no percentage. planned / usual / goal are minutes (planned from the shared week numbers, usual from `training/wiemeistens.js`, goal from the weekly plan).
   * The words: «more than usual» only clearly above a usual week (weekState), nothing is graded.
   * `extra` (Noah «alle lösen» 02.01.2027, `docs/decisions/woche-planen-funde.md`): the minutes of the proposals that are shown but not taken yet. The line keeps the plan and the
   * proposals apart («17 h 30 eingeplant · dazu 7 h 08 Vorschläge, zusammen 24 h 38»), and the word and the bar speak about the total you would get. The goal is called «Wochenplan»
   * (`docs/namen.md` Nr. 22); the two strokes in the bar have a key in front of their words.
   */
  import { hours } from './words.js';
  import { weekState } from '../training/wiemeistens.js';
  import { t } from '../i18n.svelte.js';

  let { planned = 0, extra = 0, usual = null, goal = null } = $props();
  const more = $derived(Math.max(0, Math.round(Number(extra) || 0)));
  const st = $derived(weekState({ plannedMins: planned + more, usualMins: usual, goalMins: goal }));
  const base = $derived(Math.round(Number(planned) || 0));
  const top = $derived(Math.max(st.planned, st.usual ?? 0, st.goal ?? 0, 60) * 1.08);
  const pct = (m) => `${Math.min(100, Math.round((m / top) * 100))}%`;
  const word = $derived(st.word === 'more' ? t('more than usual') : st.word === 'less' ? t('less than usual') : st.word === 'usual' ? t('about as usual') : '');
</script>

<section class="wl" data-week-line aria-label={t('The week in numbers')}>
  <p class="big"><b data-week-line-planned>{hours(base)}</b> <span>{t('planned|line')}</span>{#if word && !more}<em data-week-line-word={st.word}>{word}</em>{/if}</p>
  {#if more}
    <p class="sum" data-week-line-extra>{t('Plus {extra} of proposals, together {total}', { extra: hours(more), total: hours(st.planned) })}{#if word}<em data-week-line-word={st.word}>{word}</em>{/if}</p>
  {/if}
  <div class="bar" role="img" aria-label={t('Planned {planned}, last four weeks {usual}', { planned: hours(st.planned), usual: st.usual ? hours(st.usual) : '–' })}>
    <i style:width={pct(base)}></i>
    {#if more}<i class="x" style:left={pct(base)} style:width={pct(st.planned - base)}></i>{/if}
    {#if st.usual}<span class="mark" style:left={pct(st.usual)} title={t('Last four weeks')}></span>{/if}
    {#if st.goal}<span class="mark goal" style:left={pct(st.goal)} title={t('Weekly plan')}></span>{/if}
  </div>
  <p class="legend">
    {#if st.usual}<span data-week-line-usual><i class="key" aria-hidden="true"></i>{t('Your last four weeks: {h} (the middle of them)', { h: hours(st.usual) })}</span>{:else}<span>{t('No usual week yet: it needs a few weeks of ticks in Aktiv.')}</span>{/if}
    {#if st.goal}<span data-week-line-goal><i class="key goal" aria-hidden="true"></i>{t('Weekly plan: {h}', { h: hours(st.goal) })}</span>{/if}
  </p>
</section>

<style>
  .wl {
    margin: 0 0 var(--sp-3);
  }
  .big {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px;
    margin: 0 0 6px;
  }
  .big b {
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .big span {
    color: var(--ink-2);
  }
  .big em {
    margin-left: 6px;
    font-style: normal;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .bar {
    position: relative;
    height: 10px;
    border-radius: var(--r-pill);
    background: var(--paper-2);
  }
  .bar i {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: var(--r-pill);
    background: var(--hi);
  }
  .bar i.x {
    inset: 0 auto 0 auto;
    border-radius: 0 var(--r-pill) var(--r-pill) 0;
    background: var(--hi);
    opacity: 0.35;
  }
  .sum {
    margin: 0 0 6px;
    color: var(--ink-2);
  }
  .sum em {
    margin-left: 6px;
    font-style: normal;
    font-size: var(--fs-small);
  }
  .key {
    display: inline-block;
    width: 2px;
    height: 12px;
    margin-inline-end: 6px;
    vertical-align: -2px;
    background: var(--ink);
  }
  .key.goal {
    background: var(--ink-2);
    opacity: 0.6;
  }
  .mark {
    position: absolute;
    top: -3px;
    bottom: -3px;
    width: 2px;
    background: var(--ink);
  }
  .mark.goal {
    background: var(--ink-2);
    opacity: 0.6;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 6px 0 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
</style>
