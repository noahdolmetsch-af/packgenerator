<script>
  /**
   * «Verlauf» of one answer (Noah 20.10.2026, like «Puls über die Zeit» on the ride page): each answer as a
   * dot, the mean of 7 days as a line. A 1–10 question keeps its scale from 0 to 10. Observation only.
   * «Diagramme überall verbessern» (Noah 23.11.2026 «ja»): the shared line chart: an axis with round steps, the numbers of a day
   * when pointing, a tap opens the day, «Als Tabelle», one neutral sentence above.
   */
  import AnaCard from '../../training/AnaCard.svelte';
  import LineChart from '../../charts/LineChart.svelte';
  import ChartSheet from '../../charts/ChartSheet.svelte';
  import { valueDaily, inRange } from '../auswertung.js';
  import { trend } from './saetze.js';
  import { dayName, monthName, weekdayLong } from './words.js';
  import { t, num } from '../../i18n.svelte.js';

  let { d } = $props();
  const rows = $derived(valueDaily(d.vals, d.from, d.to));
  const last = $derived(rows.findLast((r) => r.mean != null));
  const mid = $derived(Math.floor((rows.length - 1) / 2));
  // over a year or more the axis names month and year («Dez. 2024»), a day names its year too
  const long = $derived(rows.length > 300);
  const xText = (day) => (long ? monthName(day.slice(0, 7)) : dayName(day));
  const cols = $derived(rows.map((r, i) => ({ key: r.day, x: i === 0 || i === mid || i === rows.length - 1 ? xText(r.day) : '' })));
  const series = $derived([
    { key: 'mean', color: 'var(--ch-w)', v: rows.map((r) => r.mean) },
    { key: 'v', color: 'var(--pz2)', line: false, dots: true, v: rows.map((r) => r.v) },
  ]);
  const scale = $derived(d.scale ? { lo: 0, hi: 10, step: 2, ticks: [0, 2, 4, 6, 8, 10] } : null);
  const one = (v) => (v == null ? '–' : num(Math.round(v * 10) / 10));
  const dow = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
  const full = (day) => `${weekdayLong(dow(day))}, ${dayName(day)}${long ? ` ${day.slice(0, 4)}` : ''}`;
  const readout = (i) => ({ title: full(rows[i].day), items: [{ label: t('Answer of the day'), value: one(rows[i].v), color: 'var(--pz2)' }, { label: t('Ø of 7 days'), value: one(rows[i].mean), color: 'var(--ch-w)' }] });
  const table = $derived({ head: [t('Day'), t('Answer of the day'), t('Ø of 7 days')], rows: [...rows].reverse().map((r) => ({ key: r.day, cells: [full(r.day), one(r.v), one(r.mean)] })) });
  // one sentence only with enough answers: the last 7 days with answers against the first 7 (a single answer is no comparison)
  const sentences = $derived.by(() => {
    const tr = trend(rows);
    if (!tr) return [];
    const args = { v: one(tr.now), d: one(tr.d), to: dayName(tr.to), from: dayName(tr.from) };
    if (tr.dir === 'same') return [t('Lately Ø {v} (until {to}), about the same as in the first 7 days from {from}', args)];
    return [t(tr.dir === 'more' ? 'Lately Ø {v} (until {to}), {d} more than in the first 7 days from {from}' : 'Lately Ø {v} (until {to}), {d} less than in the first 7 days from {from}', args)];
  });
  const timeOf = (at) => /T(\d\d:\d\d)/.exec(at ?? '')?.[1] ?? null;
  const count = (day) => inRange(d.vals, day, day).length;
  // under 3 days with an answer there is no course to draw: one sentence says so
  const ansDays = $derived(rows.filter((r) => r.v != null));
  const few = $derived(ansDays.length > 0 && ansDays.length < 3);
  const fewText = $derived(
    ansDays.length === 1
      ? t('Answers on only one day so far ({day}: {v}). From 3 days on you see a course here.', { day: dayName(ansDays[0].day), v: one(ansDays[0].v) })
      : t('Answers on only two days so far, lately on {day}: {v}. From 3 days on you see a course here.', { day: dayName(ansDays.at(-1)?.day), v: one(ansDays.at(-1)?.v) }),
  );

  let open = $state(null);
  const day = $derived(open == null ? null : rows[open]);
  // the arrows step from answer to answer, never through empty days
  const prevI = $derived(open == null ? -1 : rows.findLastIndex((r, i) => i < open && r.v != null));
  const nextI = $derived(open == null ? -1 : rows.findIndex((r, i) => i > open && r.v != null));
  // each answer of the day with its time and note (when there is more than one answer or a time/note to show)
  const answersOf = $derived(day ? inRange(d.vals, day.day, day.day).filter((a, _i, all) => all.length > 1 || a.at || a.note) : []);
</script>

{#if few}
  <AnaCard key="anline" sub={t('Answers and 7-day mean')} q={d.title} wide>
    <p class="few" data-anline-few>{fewText}</p>
  </AnaCard>
{:else if ansDays.length}
  <AnaCard key="anline" sub={t('Answers and 7-day mean')} q={d.title} wide>
    <LineChart id="anline" {cols} {series} {scale} {readout} {table} {sentences} onopen={(i) => (open = i)} label={t('Answers from {a} to {b}, lately Ø {n} over 7 days', { a: dayName(d.from), b: dayName(d.to), n: num(last?.mean ?? 0) })} hint={t('Point at a day for its numbers, tap it for the answers of that day.')} />
    <ul class="lg"><li><i class="b"></i>{t('Answer of the day')}</li><li><i class="l"></i>{t('Ø of 7 days')}</li></ul>
  </AnaCard>
{/if}

{#if day}
  <ChartSheet day={day.day} kicker={d.title || t('Answers and 7-day mean')} title={full(day.day)} onclose={() => (open = null)} onprev={prevI >= 0 ? () => (open = prevI) : null} onnext={nextI >= 0 ? () => (open = nextI) : null} prevLabel={t('Answer before')} nextLabel={t('Next answer')}>
    <ul class="shl" data-anline-sheet>
      <li><span>{t('Answer of the day')}</span><b class="num">{one(day.v)}</b></li>
      <li><span>{t('Ø of 7 days')}</span><b class="num">{one(day.mean)}</b></li>
      <li><span>{t('Answers')}</span><b class="num">{num(count(day.day))}</b></li>
    </ul>
    {#if answersOf.length}
      <ul class="shl each" data-anline-each>
        {#each answersOf as a, i (i)}
          <li><span>{timeOf(a.at) ? t('at {time}', { time: timeOf(a.at) }) : t('Answer')}{a.note ? ` · ${a.note}` : ''}</span><b class="num">{one(a.v)}</b></li>
        {/each}
      </ul>
    {/if}
  </ChartSheet>
{/if}

<style>
  .shl {
    display: grid;
    gap: 6px;
    margin: 0 0 10px;
    padding: 0;
    list-style: none;
  }
  .shl li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .shl span {
    color: var(--ink-2);
  }
  .few {
    margin: 0;
    color: var(--ink-2);
  }
  .each {
    padding-top: 8px;
    border-top: 1px solid var(--line);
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
    width: 10px;
    height: 10px;
    border-radius: 5px;
  }
  .lg .b {
    background: var(--pz2);
  }
  .lg .l {
    width: 12px;
    height: 3px;
    border-radius: 0;
    background: var(--ch-w);
  }
</style>
