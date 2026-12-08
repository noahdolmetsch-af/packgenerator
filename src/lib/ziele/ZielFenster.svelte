<script>
  import { dauer } from '../dauer.js';
  /**
   * «Ziele im Blick», Stufe 2 (Noah 05.12.2026 «2c»): the window behind a tapped goal (ChartSheet, like every chart of the app). The line of the goal, the history
   * (the year month by month against the plan, the weeks against the goal of the week, or the days of a challenge), «going on like this» and, only when the pace
   * falls short, the offer «Is the goal realistic?». Everything is an offer: nothing here changes a goal, «Zum Ziel» leads to the place where it lives.
   */
  import LineChart from '../charts/LineChart.svelte';
  import ChartSheet from '../charts/ChartSheet.svelte';
  import '../training/charts.css';
  import { titleOf, lineOf, stateWord, amount, forecastText, reachText, realisticText, raiseText, dayWord } from './words.js';
  import { realistic } from './verlauf.js';
  import { t, num, locale } from '../i18n.svelte.js';

  let { item, acts = [], onclose } = $props();

  const H = $derived(item.history ?? null);
  const monthName = (i) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' });
  const monthLong = (i) => new Date(Date.UTC(2026, i, 15)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' });
  const hours = (v) => t('{n} h|ziele', { n: dauer(v * 60) });
  const fmt = (v) => (v == null ? '–' : amount(item.unit, v));

  // the year: twelve months, what you did, the straight line of the plan, and the pace carried on
  const yearCols = $derived(H?.kind === 'year' ? H.actual.map((_, i) => ({ key: `m${i}`, x: i % 3 === 0 || i === 11 ? monthName(i) : '' })) : []);
  const yearSeries = $derived(
    H?.kind === 'year'
      ? [
          { key: 'actual', color: 'var(--ch-w)', dots: true, v: H.actual },
          { key: 'plan', color: 'var(--ink-3)', dashed: true, v: H.plan },
          { key: 'pace', color: 'var(--ch-b)', dashed: true, v: H.projected },
        ]
      : [],
  );
  const yearReadout = (i) => ({
    title: monthLong(i),
    items: [
      { label: t('Done|ziele'), value: fmt(H.actual[i]), color: 'var(--ch-w)' },
      { label: t('Plan|ziele'), value: fmt(H.plan[i]), color: 'var(--ink-3)' },
      ...(H.projected[i] != null && i >= H.month ? [{ label: t('At this pace|ziele'), value: fmt(H.projected[i]), color: 'var(--ch-b)' }] : []),
    ],
  });
  const yearTable = $derived(H?.kind === 'year' ? { head: [t('Month'), t('Done|ziele'), t('Plan|ziele'), t('At this pace|ziele')], rows: H.actual.map((_, i) => ({ key: `m${i}`, cells: [monthLong(i), fmt(H.actual[i]), fmt(H.plan[i]), fmt(H.projected[i])] })) } : null);

  // the weeks: hours done against hours planned, and the goal of the week as a dashed line
  const weekCols = $derived(H?.kind === 'weeks' ? H.cols.map((c, i) => ({ key: c.key, x: i % 2 === 0 ? t('W{n}|ziele', { n: c.kw }) : '' })) : []);
  const weekSeries = $derived(
    H?.kind === 'weeks'
      ? [
          { key: 'done', color: 'var(--ch-w)', dots: true, v: H.done },
          { key: 'plan', color: 'var(--ink-3)', dashed: true, v: H.plan },
        ]
      : [],
  );
  const weekReadout = (i) => ({
    title: t('Week {n}|ziele', { n: H.cols[i].kw }),
    items: [
      { label: t('Done|ziele'), value: H.done[i] == null ? '–' : hours(H.done[i]), color: 'var(--ch-w)' },
      { label: t('Plan|ziele'), value: H.plan[i] == null ? '–' : hours(H.plan[i]), color: 'var(--ink-3)' },
    ],
  });
  const weekTable = $derived(H?.kind === 'weeks' ? { head: [t('Week|ziele'), t('Done|ziele'), t('Plan|ziele')], rows: H.cols.map((c, i) => ({ key: c.key, cells: [t('W{n}|ziele', { n: c.kw }), H.done[i] == null ? '–' : hours(H.done[i]), H.plan[i] == null ? '–' : hours(H.plan[i])] })) } : null);

  const f = $derived(item.forecast ?? null);
  // a challenge that is on course today gets no offer to look at its goal again
  const offer = $derived(item.state === 'ok' ? null : realistic(f));
  const reach = $derived(f && !(item.state === 'ok' && f.reach === 'far') ? reachText(f.reach) : '')
  const raise = $derived(!!item.extra?.raise);
  const trail = $derived(item.trail ?? null);
  const word = $derived(stateWord(item.state));
</script>

<ChartSheet kicker={t('Goal|ziele')} title={titleOf(item, acts)} {onclose}>
  <div class="zf" data-ziele-fenster={item.id}>
    <p class="ln">{#if word}<b class="w {item.state}">{word}</b>{' · '}{/if}{lineOf(item)}</p>

    {#if H?.kind === 'year'}
      <LineChart id="ziel-year" cols={yearCols} series={yearSeries} readout={yearReadout} table={yearTable} maxTop={0} height={160} label={t('The year month by month against the plan|ziele')} hint={t('Point at a month for its numbers.')} />
      <ul class="lg"><li><i class="s"></i>{t('Done|ziele')}</li><li><i class="d"></i>{t('Plan|ziele')}</li><li><i class="p"></i>{t('At this pace|ziele')}</li></ul>
    {:else if H?.kind === 'weeks' && weekCols.length > 1}
      <LineChart id="ziel-weeks" cols={weekCols} series={weekSeries} goal={H.goal ? { v: H.goal, text: t('Goal of the week|ziele') } : null} readout={weekReadout} table={weekTable} maxTop={0} height={150} label={t('The weeks against the plan|ziele')} hint={t('Point at a week for its numbers.')} />
      <ul class="lg"><li><i class="s"></i>{t('Done|ziele')}</li><li><i class="d"></i>{t('Plan|ziele')}</li></ul>
    {/if}

    {#if trail?.length}
      <ul class="tr" data-ziele-trail role="img" aria-label={t('{ok} of {n} days reached, today included|ziele', { ok: trail.filter((s) => s === 'ok').length, n: trail.length })}>
        {#each trail as s, i (i)}<li class={s} title={dayWord(s)} data-day-state={s} aria-hidden="true"></li>{/each}
      </ul>
      <ul class="lg"><li><i class="ok"></i>{dayWord('ok')}</li><li><i class="to"></i>{dayWord('today')}</li><li><i class="mi"></i>{dayWord('miss')}</li></ul>
    {/if}

    {#if f}
      <p class="fc" data-ziele-prognose>
        <b>{forecastText(f, item.unit)}</b>
        {#if reach}<span>{reach}</span>{/if}
      </p>
    {/if}

    {#if offer}
      <div class="offer" data-ziele-realistisch>
        <p>{realisticText(f.kind === 'days' ? t('{n} of {total} days|ziele', { n: num(Math.round(offer.projected)), total: num(offer.target) }) : amount(item.unit, offer.projected))}</p>
        <a class="btn" href={item.href}>{t('Look at the goal|ziele')}</a>
      </div>
    {:else if raise}
      <div class="offer" data-ziele-hoeher>
        <p>{raiseText()}</p>
        <a class="btn" href={item.href}>{t('Set a new goal|ziele')}</a>
      </div>
    {/if}

    {#if !f && !H && !trail?.length}<p class="ln">{t('No history for this goal yet.|ziele')}</p>{/if}

    <p class="go"><a href={item.href} data-ziele-zum-ziel>{t('To the goal|ziele')}</a></p>
  </div>
</ChartSheet>

<style>
  .zf {
    display: grid;
    gap: var(--sp-4);
    min-width: 0;
  }
  .ln,
  .fc,
  .offer p {
    margin: 0;
  }
  .ln {
    color: var(--ink-2);
  }
  .w {
    color: var(--ok);
  }
  .w.behind {
    color: var(--warn);
  }
  .fc {
    display: grid;
    gap: var(--sp-1);
  }
  .fc span {
    color: var(--ink-2);
  }
  .offer {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper-2);
    justify-items: start;
  }
  .go {
    margin: 0;
  }
  .lg {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .lg li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .lg i {
    width: 12px;
    height: 10px;
    border-radius: 2px;
  }
  .lg .s {
    height: 3px;
    background: var(--ch-w);
  }
  .lg .d {
    height: 0;
    border-top: 2px dashed var(--ink-3);
  }
  .lg .p {
    height: 0;
    border-top: 2px dashed var(--ch-b);
  }
  .lg .ok {
    background: var(--ch-w);
  }
  .lg .to {
    background: var(--accent);
  }
  .lg .mi {
    border: 1px solid var(--line-strong);
  }
  .tr {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tr li {
    width: 14px;
    height: 14px;
    border-radius: var(--r-1);
    border: 1px solid var(--line-strong);
  }
  .tr li.ok {
    background: var(--ch-w);
    border-color: var(--ch-w);
  }
  .tr li.today {
    background: var(--accent);
    border-color: var(--accent);
  }
  .tr li.todo {
    border-style: dashed;
    opacity: 0.6;
  }
</style>
