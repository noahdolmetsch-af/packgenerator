<script>
  /**
   * «Wie du dich gefühlt hast» (Noah «1a 2a» 08.12.2026, Paket «Antworten überall nutzen»): on Auswerten › Woche, the mean of your answers about the
   * battery, the mood and the satisfaction in the period next to the period before, and one sentence about hard and easy weeks (the hours come
   * from the one week calculation, training/wochenzahlen.js). The sentence needs 4 weeks on each side. Observation only, never a cause.
   * win: { from, to } of the page; before: the period before or null; today: «YYYY-MM-DD».
   */
  import { onMount } from 'svelte';
  import { db } from '../db.js';
  import { historyQuery } from '../abdb.js';
  import { loadWeekData, formHours } from '../training/wochenzahlen.js';
  import { mondayOf, shiftDay } from '../training.js';
  import { addDays } from '../flow.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { periodMean, weekEffect } from './gefuehl.js';
  import { dailyValues } from '../abauswertung.js';
  import AusAntworten from './AusAntworten.svelte';

  let { win, before = null, today } = $props();
  const hist = historyQuery();
  const rows = $derived($hist?.rows ?? []);
  const QS = [
    { qid: 'erholung.akku', name: 'Battery|woche' },
    { qid: 'spass.stimmung', name: 'Mood|woche' },
    { qid: 'erreicht.zufrieden', name: 'Satisfaction|woche' },
  ];
  const end = $derived(win.to < today ? win.to : today);
  const tiles = $derived(QS.map((q) => ({ ...q, now: periodMean(rows, q.qid, win.from, end), prev: before ? periodMean(rows, q.qid, before.from, before.to) : null })));
  const daysOf = $derived(new Set(QS.flatMap((q) => Object.keys(dailyValues(rows, q.qid)).filter((d) => d >= win.from && d <= end))).size);
  const span = $derived(Math.max(1, Math.round((Date.parse(`${end}T12:00:00Z`) - Date.parse(`${win.from}T12:00:00Z`)) / 864e5) + 1));

  let hours = $state(null);
  onMount(() => {
    loadWeekData(db, today).then((data) => (hours = formHours(data, today, 12))).catch(() => (hours = null));
  });
  const monday = mondayOf(today);
  const weeks = $derived(
    (hours ?? []).map((h, i) => {
      const m = shiftDay(monday, -7 * (12 - i));
      const p = periodMean(rows, 'erholung.akku', m, addDays(m, 6));
      return { monday: m, hours: h, mean: p.mean, days: p.days };
    }),
  );
  const eff = $derived(weekEffect(weeks));
  const hm = (h) => num(Math.round(h * 10) / 10);
  const show = $derived(tiles.some((x) => x.now.days > 0));
</script>

{#if show}
  <section class="card gf" aria-label={t('How you felt')} data-woche-gefuehl>
    <ul class="vals">
      {#each tiles as x (x.qid)}
        <li data-gefuehl={x.qid}>
          <small>{t(x.name)}</small>
          {#if x.now.days >= 3}<b class="num">Ø {num(x.now.mean)}</b>{:else}<b class="few">{t('too few answers')}</b>{/if}
          {#if x.now.days >= 3 && x.prev?.days >= 3}<small>{t('before: {n}', { n: num(x.prev.mean) })}</small>{/if}
        </li>
      {/each}
    </ul>
    {#if eff.state === 'ready'}
      <p class="say" data-gefuehl-woche>{t('In weeks with more than {h} h of training your battery was {a} on average, otherwise {b}.', { h: hm(eff.cut), a: num(eff.hard.mean), b: num(eff.easy.mean) })}</p>
    {:else if eff.state === 'close'}
      <p class="say" data-gefuehl-woche>{t('Your battery was about the same in weeks with more and with less training: {a} and {b}.', { a: num(eff.hard.mean), b: num(eff.easy.mean) })}</p>
    {/if}
    <AusAntworten {rows} qids={QS.map((q) => q.qid)} n={daysOf} of={span} title={t('Your answers of the period')} how={t('The mean of your answers about battery, mood and satisfaction on the days of the period (several answers of a day count as one value), next to the period before. Hard weeks are the weeks above your own middle of weekly hours in the last 12 weeks.')} />
    <p class="cap">{t('Scale 1–10. Only what goes together, never a cause.')}</p>
  </section>
{/if}

<style>
  .gf {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3);
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .vals li {
    display: grid;
    gap: 2px;
    align-content: start;
  }
  .vals b {
    font-size: var(--fs-section);
  }
  .vals .few {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-3);
  }
  small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .say {
    margin: 0;
    font-size: var(--fs-body);
  }
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
