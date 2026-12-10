<script>
  /**
   * TR7d «Belastung pro Woche»: 16 bars with the week's load (power, else Relative Effort), this week (until
   * today) lighter, KW under every third bar, and a quiet note on the weeks without any activity. weeks.js.
   * «Diagramme zum Antippen» (Noah 27.10.2026 «1-5 a»): an axis with round steps, the load and the number of
   * activities of a week when pointing, a tap opens the week with its activities, «Als Tabelle» the same as rows.
   * «Analysen reparieren» (Noah «a» 30.11.2026): workouts only the watch recorded count as activities (like the plan comparison
   * and the week card on Heute: uhreinheiten.js withWatch) but have no load value; the card says so, and also names the weeks
   * that have activities but no bar, instead of listing them as «without activity».
   */
  import AnaCard from '../AnaCard.svelte';
  import BarChart from '../../charts/BarChart.svelte';
  import ChartSheet from '../../charts/ChartSheet.svelte';
  import { t, num, locale } from '../../i18n.svelte.js';
  import { stravaName } from '../../stravanames.js';
  import { shiftDay, mondayOf } from '../../training.js';
  import { weekLoads, loadsOf, loadJumps, WEEKS } from './weeks.js';
  import { watchQ } from '../../flow/uhrquelle.js';
  import { withWatch } from '../../flow/uhreinheiten.js';
  import { hrefOfActId, watchTitle } from '../../flow/uhrkurve.js';
  import { actName } from '../../flow/ui.svelte.js';
  import { liveQuery } from 'dexie';
  import { db } from '../../db.js';
  import { localDay } from '../../localday.js';

  let { acts = [], today = '' } = $props();
  const myActsQ = liveQuery(() => db.flowActs.toArray());
  const watchStore = watchQ(shiftDay(mondayOf(localDay()), -7 * WEEKS));
  const watch = $derived($watchStore ?? null);
  // Strava activities and the watch's own workouts together; the load comes from the activities (the watch's have none)
  const all = $derived(withWatch(acts, watch?.rows, watch?.value));
  const loads = $derived(loadsOf(acts));
  const weeks = $derived(today ? weekLoads(all, today, WEEKS, loads) : []);
  const max = $derived(Math.max(0, ...weeks.map((x) => x.load)));
  // weeks clearly above the 4 weeks before: a small mark on the bar, a line under the chart and a row when pointing at the week
  const jumps = $derived(loadJumps(weeks));
  const jumpOf = $derived(new Map(jumps.map((j) => [j.monday, j])));
  const lastJump = $derived(jumps.length ? jumps[jumps.length - 1] : null);
  const empty = $derived(weeks.filter((x) => !x.current && x.n === 0).map((x) => x.kw));
  // weeks with activities but without any load value: no bar, and not «without activity»
  const noBar = $derived(weeks.filter((x) => !x.current && x.n > 0 && x.load === 0).map((x) => x.kw));
  const someNoLoad = $derived(weeks.some((x) => x.nl > 0));
  const dm = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const wkText = (x) => `${t('Wk {n}', { n: x.kw })} · ${dm(x.monday)}`;
  const now = 'color-mix(in srgb, var(--ch-w) 45%, transparent)';

  const cols = $derived(weeks.map((x, i) => ({ key: x.monday, x: i % 3 === 0 ? t('Wk {n}', { n: x.kw }) : '', top: x.load > 0 ? (jumpOf.has(x.monday) ? `${num(x.load)} ▲` : num(x.load)) : '', parts: [{ v: x.load, color: x.current ? now : 'var(--ch-w)' }] })));
  const readout = (i) => ({ title: wkText(weeks[i]), items: [{ label: t('Load'), value: num(weeks[i].load), color: 'var(--ch-w)' }, { label: t('Activities'), value: num(weeks[i].n) }, ...(jumpOf.has(weeks[i].monday) ? [{ label: t('Against the 4 weeks before|wl'), value: `+${num(jumpOf.get(weeks[i].monday).pct)} %` }] : []), ...(weeks[i].nl ? [{ label: t('Without load value'), value: num(weeks[i].nl) }] : [])] });
  const table = $derived({ head: [t('Week'), t('Load'), t('Activities')], rows: [...weeks].reverse().map((x) => ({ key: x.monday, cells: [wkText(x), num(x.load), num(x.n)] })) });
  const label = $derived(weeks.map((x) => `${t('Wk {n}', { n: x.kw })}: ${x.load}`).join(', '));

  let open = $state(null);
  const wk = $derived(open == null ? null : weeks[open]);
  const list = $derived(wk ? all.filter((a) => a.day >= wk.monday && a.day < shiftDay(wk.monday, 7) && a.day <= today).sort((a, b) => (a.day + (a.time ?? '')).localeCompare(b.day + (b.time ?? ''))) : []);
</script>

{#if max > 0}
  <AnaCard key="wload" wide sub={t('Bars')}>
    <BarChart id="wload" {cols} {readout} {table} onopen={(i) => (open = i)} {label} hint={t('Point at a week for its numbers, tap it for its activities.')} />
    <p class="cap">
      {t('Load per week (power, else Relative Effort). Light = this week until today.')}
      {#if empty.length}{t('Wk {list} without activity.', { list: empty.join(', ') })}{/if}
      {#if noBar.length}<span data-wload-nobar>{t('Wk {list}: activities, but no load value.', { list: noBar.join(', ') })}</span>{/if}
    </p>
    {#if lastJump}<p class="cap" data-wload-jump>▲ {t('Wk {kw} lay {n} % above the mean of the 4 weeks before ({a} against {b}). Only an observation.|wl', { kw: lastJump.kw, n: num(lastJump.pct), a: num(lastJump.load), b: num(lastJump.prev) })}</p>{/if}
    {#if someNoLoad}<p class="cap" data-wload-noload>{t('Activities without power and without Relative Effort (for example a workout only your watch recorded) count in the number of activities, but add no load. Plain walks of the watch are no training and do not count.')}</p>{/if}
  </AnaCard>
{/if}

{#if wk}
  <ChartSheet kicker={t('Load per week')} title={wkText(wk)} onclose={() => (open = null)} onprev={open > 0 ? () => open-- : null} onnext={open < weeks.length - 1 ? () => open++ : null} prevLabel={t('Week before')} nextLabel={t('Next week')}>
    <ul class="shl" data-wload-sheet>
      <li><span>{t('Load')}</span><b class="num">{num(wk.load)}</b></li>
      <li><span>{t('Activities')}</span><b class="num">{num(wk.n)}</b></li>
    </ul>
    {#if list.length}
      <ul class="shl acts">
        {#each list as a (a.id)}
          {#if a.fromWatch}
            <li data-from-watch><a href={hrefOfActId(a.id)}><span>{watchTitle({ name: a.name, type: a.exType, km: a.exKm }, $myActsQ ?? [], actName, t('Activity')).title} · {dm(a.day)} · {t('from the watch')}</span><b class="num">–</b></a></li>
          {:else}
            <li><a href="#/flow/training/a/{encodeURIComponent(a.id)}"><span>{stravaName(a.name) || t('Activity')} · {dm(a.day)}</span><b class="num">{num(Math.round(loads.get(a.id) ?? 0))}</b></a></li>
          {/if}
        {/each}
      </ul>
    {:else}
      <p class="cap">{t('No activity in this week.')}</p>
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
  .shl li,
  .shl a {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    color: inherit;
    text-decoration: none;
  }
  .shl span {
    color: var(--ink-2);
  }
</style>
