<script>
  /**
   * «Verlauf je Sportart» (Noah 09.12.2026 «alle 1-12»): on «Rückblick pro Sportart» the calm rides month by month (watt per heartbeat, zone 2 and below)
   * and, for long rides, how often the pulse rose towards the end. Only where the rides hold the numbers; nothing is rated, nothing is saved.
   * The rules are in flow/sportverlauf.js; the rows are the summary rows of Strava (no raw curves).
   */
  import LineChart from '../charts/LineChart.svelte';
  import '../training/charts.css'; // the chart colours (--ch-w …) must be there when this page is the first one opened
  import { efficiencyMonths, efficiencyChange, driftSummary } from './sportverlauf.js';
  import { t, num, locale } from '../i18n.svelte.js';

  let { rows = [], z2top = null, today } = $props();

  const months = $derived(efficiencyMonths(rows, z2top));
  const change = $derived(efficiencyChange(rows, z2top, today));
  const drift = $derived(driftSummary(rows, today));
  const loc = $derived(locale());
  const monthTxt = (m, o) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(loc, { ...o, timeZone: 'UTC' });
  const dec = (v) => num(Math.round(v * 100) / 100);
  const cols = $derived(months.map((m, i) => ({ key: m.month, x: i % 2 === months.length % 2 ? monthTxt(m.month, { month: 'short' }).replace('.', '') : '' })));
  const series = $derived([{ key: 'wpb', color: 'var(--ch-w)', dots: true, v: months.map((m) => m.v) }]);
  const readout = (i) => ({ title: monthTxt(months[i].month, { month: 'long', year: 'numeric' }), items: [{ label: t('Watt per heartbeat'), value: dec(months[i].v), color: 'var(--ch-w)' }, { label: t('Calm rides'), value: num(months[i].n) }] });
  const table = $derived({ head: [t('Month|sv'), t('Watt per heartbeat'), t('Calm rides')], rows: [...months].reverse().map((m) => ({ key: m.month, cells: [monthTxt(m.month, { month: 'long', year: 'numeric' }), dec(m.v), num(m.n)] })) });
  const aria = $derived(months.map((m) => `${monthTxt(m.month, { month: 'long' })}: ${dec(m.v)}`).join(', '));
  const sentence = $derived(
    !change
      ? ''
      : change.pct === 0
        ? t('Watt per heartbeat on calm rides is about the same as in the 90 days before: {a} against {b}.', { a: dec(change.now), b: dec(change.before) })
        : change.pct > 0
          ? t('Watt per heartbeat on calm rides is {n} % higher than in the 90 days before: {a} against {b}.', { n: num(change.pct), a: dec(change.now), b: dec(change.before) })
          : t('Watt per heartbeat on calm rides is {n} % lower than in the 90 days before: {a} against {b}.', { n: num(Math.abs(change.pct)), a: dec(change.now), b: dec(change.before) }),
  );
</script>

{#if months.length >= 2 || drift}
  <section class="card sv" aria-labelledby="sv-h" data-sport-verlauf>
    <h2 id="sv-h">{t('How your body answers')}</h2>
    {#if months.length >= 2}
      <p class="cap">{t('Watt per heartbeat on calm rides (average pulse up to the end of zone 2, at least 30 minutes): the higher, the more power for the same pulse.')}</p>
      <LineChart id="sport-verlauf" {cols} {series} {readout} {table} maxTop={0} height={150} label={t('Watt per heartbeat per month: {list}', { list: aria })} hint={t('Point at a month for its numbers.')} />
      {#if sentence}<p class="lead" data-sv-sentence><b>{sentence}</b></p>{/if}
    {/if}
    {#if drift}
      <p class="cap" data-sv-drift>
        {t('Long rides of the last half year: on {a} of {b} the pulse rose by 3 % or more towards the end; the middle rise was {n} %.', { a: num(drift.rose), b: num(drift.n), n: num(drift.mean) })}
      </p>
    {/if}
  </section>
{/if}

<style>
  .sv {
    display: grid;
    gap: 10px;
    min-width: 0;
    padding: 16px 18px;
  }
  .sv h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .cap,
  .lead {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lead {
    color: var(--ink);
    font-size: var(--fs-body);
  }
</style>
