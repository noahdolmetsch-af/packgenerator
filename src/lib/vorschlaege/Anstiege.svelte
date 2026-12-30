<script>
  /**
   * «Anstiege» of a suggested tour (Noah «1a und b» 17.12.2026, sketch «Beste Tourenplanung», building block B): the list of the climbs,
   * with length, metres up, average and steepest gradient, how hard, the ground on it and the time up at your pace. A tap lights the
   * climb on the map and zooms the profile (the page does that, `onpick`). The rule is the one of the plan view; see anstiege.js.
   */
  import { t, tn, locale } from '../i18n.svelte.js';
  import { LEVELS } from '../race/climbs-lib.js';
  import { colourOf } from '../route/routeclimbs.js';
  import { SHORT, sortClimbs, summaryOf } from './anstiege.js';

  /** list: from anstiegeOfTour; picked: the index in the list that is lit; onpick(i); minText(minutes) → «1 h 20» or «10 min» (the page's) */
  let { list = [], picked = null, onpick = () => {}, minText = (m) => `${m}`, mine = false, upTotal = 0 } = $props();

  let by = $state('order');
  let all = $state(false);
  const SORTS = [
    { key: 'order', name: 'Along the tour' },
    { key: 'gain', name: 'Most metres up' },
    { key: 'steep', name: 'Steepest' },
  ];
  const sorted = $derived(sortClimbs(list, by));
  const shown = $derived(all ? sorted : sorted.slice(0, SHORT));
  const sum = $derived(summaryOf(list));
  const num = (v, d = 0) => (Number.isFinite(v) ? v.toLocaleString(locale(), { maximumFractionDigits: d }) : '–');
  const levelName = (key) => t(LEVELS.find((l) => l.key === key)?.name ?? '');
  const GROUND = [
    ['s', 'Single trail|tour'],
    ['u', 'Gravel or path|tour'],
    ['p', 'Asphalt|tour'],
  ];
  const groundText = (g) => (g ? GROUND.filter(([k]) => g[k] >= 10).map(([k, name]) => `${g[k]} % ${t(name)}`).join(' · ') : '');
</script>

<div class="an" data-vs-climbs>
  <h3>{t('Climbs|race')}</h3>
  {#if list.length}
    <p class="ich-hs" data-vs-climbs-sum>
      {tn(sum.n, '{n} climb · {m} m up in it', '{n} climbs · {m} m up in them', { m: num(sum.gain) })}
      · {t('longest {km} km, steepest {pct} %', { km: num(sum.longestKm, 1), pct: num(sum.steepestMax, 1) })}
    </p>
    {#if list.every((c) => c.gentle)}<p class="ich-hs" data-vs-climbs-gentle>{t('Long, even rises: no stretch reaches 4 %, so the list starts at 3 %.')}</p>{/if}
    {#if list.length > 1}
      <div class="chips" role="group" aria-label={t('Order')}>
        {#each SORTS as s (s.key)}
          <button type="button" class="chip" aria-pressed={by === s.key} onclick={() => (by = s.key)} data-vs-climbs-sort={s.key}>{t(s.name)}</button>
        {/each}
      </div>
    {/if}
    <ul>
      {#each shown as c (c.key)}
        {@const i = list.indexOf(c)}
        <li>
          <button type="button" class="row" class:on={picked === i} aria-pressed={picked === i} onclick={() => onpick(i)} data-vs-climb={c.n}>
            <span class="tick" style:background={colourOf(c.avg)} aria-hidden="true"></span>
            <span class="main">
              <b class="num">{t('Climb {n}', { n: c.n })} · {t('km {a}–{b}', { a: num(c.fromKm, 1), b: num(c.toKm, 1) })}</b>
              <span class="num">{t('{m} m up · {l} km · {avg} % average, {max} % at most', { m: num(c.gain), l: num(c.lengthKm, 1), avg: num(c.avg, 1), max: num(c.max, 1) })}</span>
              <span class="num sub">{levelName(c.level)} · {mine ? t('about {time} up at your pace', { time: minText(Math.round(c.hours * 60)) }) : t('about {time} up at the standard pace', { time: minText(Math.round(c.hours * 60)) })}{#if groundText(c.ground)}{' · '}{groundText(c.ground)}{/if}</span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
    {#if list.length > SHORT}
      <button type="button" class="more" onclick={() => (all = !all)} data-vs-climbs-all>{all ? t('Show fewer') : t('Show all {n}', { n: list.length })}</button>
    {/if}
    <p class="ich-hs">{t('A climb: at least 50 m up, at least 4 % on average, and never more than 40 m down on the way.')}</p>
  {:else}
    <p class="ich-hs" data-vs-climbs-none>
      {upTotal >= 300
        ? t('No single climb of 50 m or more: the {m} m up come from many small waves.', { m: num(upTotal) })
        : t('No climb of 50 m or more on this tour.')}
    </p>
  {/if}
</div>

<style>
  .an { display: grid; gap: var(--sp-2); margin-top: var(--sp-3); }
  h3 { margin: 0; font-size: var(--fs-sub); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-2); }
  .chips { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
  .chip { min-height: var(--tap); padding: 0 var(--sp-3); border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); color: var(--ink); font: inherit; }
  .chip[aria-pressed='true'] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .row { display: flex; gap: var(--sp-3); width: 100%; min-height: var(--tap); padding: var(--sp-2) var(--sp-3); text-align: left; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); color: var(--ink); font: inherit; cursor: pointer; }
  .row.on { border-color: var(--accent); }
  /* Noah 29.12.2026 (Impeccable): a round dot of the steepness colour instead of a bar down the side of the row */
  .tick { flex: 0 0 10px; width: 10px; height: 10px; margin-top: 6px; align-self: flex-start; border-radius: 50%; }
  .main { display: grid; gap: 2px; min-width: 0; }
  .sub { color: var(--ink-2); font-size: var(--fs-small); }
  .more { justify-self: start; min-height: var(--tap); padding: 0 var(--sp-3); border: 0; background: none; color: var(--accent); font: inherit; cursor: pointer; }
</style>
