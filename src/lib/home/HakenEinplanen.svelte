<script>
  /**
   * «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5»), place Heute: the hint under «Heute abhaken» («Yoga: 12 days since the last tick»)
   * gets the button «Plan this week». It opens the same window as the page Woche (ui/PlanSheet.svelte): the app proposes the DAY, you choose day, time and minutes,
   * a full week is said and names what could give way. The suggestion is the one the page Woche shows (buildWeek with dueActs): same day, same rule, same Undo.
   * Nothing is shown when the activity is not due this week by your own rhythm, or already ticked or planned there.
   */
  import { CalendarPlus } from '@lucide/svelte';
  import { weekQuery, putWeek } from '../woche/load.js';
  import { titleOf, subOf, dayName } from '../woche/words.js';
  import { buildWeek, takeSuggestion } from '../woche.js';
  import { dueActs, fitWeek } from '../training/einplanen.js';
  import { loadWeekData, geplantWeek } from '../training/wochenzahlen.js';
  import { tripDayQuery } from '../flow/tripdaylist.js';
  import { actNameOr } from '../flow/ui.svelte.js';
  import { PLAN_KEY as TRAIN_KEY, mondayOf, shiftDay, prunePlan } from '../training.js';
  import { db } from '../db.js';
  import { liveQuery } from 'dexie';
  import { offerDone } from '../ui/rename.svelte.js';
  import { t } from '../i18n.svelte.js';

  let { today, actId } = $props();
  /* svelte-ignore state_referenced_locally */
  const q = weekQuery(today);
  const src = $derived($q ?? null);
  /* svelte-ignore state_referenced_locally */
  const wdq = liveQuery(() => loadWeekData(db, today));
  const wdata = $derived($wdq ?? null);
  /* svelte-ignore state_referenced_locally */
  const tq = tripDayQuery(today);
  const monday = $derived(mondayOf(today));
  const nameOfAct = (id) => actNameOr((src?.flowActs ?? []).find((a) => a.id === id));
  const dueList = $derived(src ? dueActs({ acts: src.flowActs, log: src.flowLog, tripDayList: $tq ?? [], sessions: src.sessions, usual: src.usual, monday, today, nameOf: nameOfAct }) : []);
  const week = $derived(src ? buildWeek({ ...src, forecast: null, monday, today, due: dueList, goalHours: src.goalHours ?? null, actName: nameOfAct }) : null);
  const sugg = $derived(week?.suggestions.find((s) => s.ref === `haken:${actId}`) ?? null);
  const wkPlan = $derived(geplantWeek(wdata, monday, today));
  const days = $derived(Array.from({ length: 7 }, (_, i) => shiftDay(monday, i)).map((d) => ({ day: d, past: d < today })));
  const openSessions = $derived((week?.days ?? []).flatMap((d) => (d.past ? [] : d.entries.filter((e) => e.sid && !e.done).map((e) => ({ id: e.sid, title: titleOf(e), day: d.day, mins: e.mins ?? 0 })))));
  const fit = (day, mins) => {
    if (!mins || !week) return null;
    const r = fitWeek({ plannedMins: wkPlan?.mins ?? week.sums.mins, goalMins: week.sums.goalMins, addMins: mins, open: openSessions });
    return r.full ? r : null;
  };

  let open = $state(false);
  async function take(day, { time, mins }) {
    const before = src.sessions;
    const ch = takeSuggestion(sugg, { items: src.rawItems ?? [], sessions: before }, day, titleOf(sugg), { time, mins });
    if (ch.sessions) await putWeek(TRAIN_KEY, { sessions: prunePlan(ch.sessions, today) });
    offerDone(t('«{name}» planned for {day}.', { name: titleOf(sugg), day: time ? `${dayName(day)} ${time}` : dayName(day) }), async () => {
      if (ch.sessions) await putWeek(TRAIN_KEY, { sessions: before });
    });
  }
</script>

{#if sugg}
  <button type="button" class="chip" data-haken-plan onclick={() => (open = true)}>
    <CalendarPlus size={16} aria-hidden="true" />{t('Plan this week')}
  </button>
  {#if open}
    {#await import('../ui/PlanSheet.svelte') then { default: PlanSheet }}<PlanSheet
      title={titleOf(sugg)}
      {days}
      day={sugg.day ?? ''}
      mins={sugg.mins ?? 0}
      why={subOf(sugg)}
      {fit}
      onsave={({ day, time, mins }) => take(day, { time, mins })}
      onclose={() => (open = false)}
    />{/await}
  {/if}
{/if}

<style>
  .chip {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    padding: 0 var(--sp-2);
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .chip :global(svg) {
    color: var(--accent);
  }
</style>
