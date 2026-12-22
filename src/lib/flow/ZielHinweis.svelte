<script>
  /**
   * «Ziel anpassen?» (Noah 21.12.2026 «3c», Klicktest Auswerten live): one calm sentence under an activity whose goal and reality are far apart (rule: zielabstand.js),
   * with a link to the editor of the activity. Nothing is changed by itself. Shown on «Rest and rituals» (window of at least 8 weeks) and on the page of a sport.
   */
  import { goalGap } from './zielabstand.js';
  import { t, num } from '../i18n.svelte.js';

  /** actId: the activity; goal and perWeek: times per week; weeks: the length of the window; n: the units in it */
  let { actId, goal = null, perWeek = null, weeks = 0, n = 0 } = $props();
  const gap = $derived(goalGap({ goal, perWeek, weeks, n }));
</script>

{#if gap}
  <p class="zh" data-ziel-hinweis={gap.kind}>
    {gap.kind === 'low'
      ? t('The goal is {g} a week, the mean was {a}. Does the goal still fit?', { g: num(gap.goal), a: num(Math.round(gap.perWeek * 10) / 10) })
      : t('The goal is {g} a week, the mean was {a}: more than planned. Does the goal still fit?', { g: num(gap.goal), a: num(Math.round(gap.perWeek * 10) / 10) })}
    <a href="#/flow/edit/{encodeURIComponent(actId)}?from=sport" data-ziel-anpassen>{t('Adjust goal')}</a>
  </p>
{/if}

<style>
  .zh {
    grid-column: 1 / -1;
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .zh a {
    color: var(--l2);
    text-decoration: underline;
    white-space: nowrap;
  }
</style>
