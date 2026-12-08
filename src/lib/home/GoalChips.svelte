<script>
  /**
   * UI-Ziele I2 / #17 (Noah 20.10.2026 «freigabe für alles»): «Was häsch vor?» as chips under the greeting.
   * One tap starts the flow: «Heute fahren» the quick start with the suggested bike, «Tour planen» a new trip,
   * «Velo schrauben» the bike care (what is due first), «Woche planen» the week. While Heute is customised
   * the chips are a list: switch each on or off, move it with the arrows or drag it (goals.js).
   */
  import { liveQuery } from 'dexie';
  import { Bike, Map as MapIcon, Wrench, CalendarDays, NotebookPen, Hourglass, CircleCheck, TreePine } from '@lucide/svelte';
  import { OUTDOOR_KEY, outdoorOf, standing } from '../outdoor.js';
  import { heute } from './heute/kontext.js';
  import { outdoorActs } from '../outdoorquelle.js';
  import { localDay } from '../localday.js';
  import { countdown } from './heute.js';
  import { openTrip } from '../nav.js';
  import { db } from '../db.js';
  import { GOALS_KEY, goalsOf, goalsRecord, moveGoal, toggleGoal } from './goals.js';
  import { sortable } from '../ui/sortable.js';
  import SortGrip from '../ui/SortGrip.svelte';
  import SortArrows from '../ui/SortArrows.svelte';
  import { t } from '../i18n.svelte.js';

  // next: the next trip (debrief.js nextTrip) for the countdown chip; now: the clock of Heute
  // hideTick: «Heute abhaken» stands right under the chips with every activity, so the chip «Abhaken» would only repeat it (Noah 27.11.2026 «2a»);
  // it is back as soon as the block is taken off Heute
  // hideTrip: «My tour» is on Today and already shows the countdown (Noah 17.11.2026 «1-5a»)
  let { editing = false, onride = () => {}, ontrip = () => {}, next = null, now = new Date(), hideTrip = false, hideTick = false } = $props();
  const ICON = { count: Hourglass, outdoor: TreePine, ride: Bike, tick: CircleCheck, trip: MapIcon, care: Wrench, week: CalendarDays, diary: NotebookPen };
  // the countdown chip: the trip's own name (never through t()) and «In 5 days», «Tomorrow · 22 h to go», «On the way · day 2 of 3»
  // a long trip name ends in «…» on a phone; the title keeps the full name for a tooltip and a screen reader
  const cd = $derived(next?.startDate ? countdown(next, now) : null);
  const q = liveQuery(() => db.settings.get(GOALS_KEY));
  const list = $derived(goalsOf($q?.value));
  // the chip of the challenge: only while it runs (minutes of today against the goal of today)
  const oq = liveQuery(async () => {
    const rec = outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value);
    if (!rec?.from || rec.stopped || rec.closed) return null;
    const today = localDay();
    if (today < rec.from || today > rec.until) return null;
    const st = standing(rec, await outdoorActs(db, today, today), today);
    return st ? { name: rec.name === 'Outdoors' ? '' : rec.name, total: st.today.total, goal: st.today.goal, done: st.today.done } : null;
  });
  const od = $derived($oq ?? null);
  // «Jede Sache nur einmal» (Noah 07.12.2026): the minutes of today stand in the line of the card «Für heute» (+30 min there too); the chip comes back when that line is not on Heute
  const hh = heute();
  const odLine = $derived(!!hh?.draussenInZeile);
  const shown = $derived(list.filter((g) => g.on && (!g.trip || (cd && !hideTrip)) && (!g.outdoor || (od && !odLine)) && !(g.key === 'tick' && hideTick)));
  const save = (l) => db.settings.put({ key: GOALS_KEY, value: goalsRecord(l) });
  const run = (g) => (g.key === 'ride' ? onride() : g.key === 'trip' ? ontrip() : null);
</script>

{#if editing}
  <section class="ge" aria-labelledby="ge-h" data-goals-edit>
    <h2 id="ge-h">{t('Chips under the greeting')}</h2>
    <p class="hint">{t('Switch a chip off or move it with the arrows or by dragging.')}</p>
    <ul use:sortable={{ onmove: (from, to) => save(moveGoal(list, from, to)) }}>
      {#each list as g, i (g.key)}
        {@const I = ICON[g.key]}
        <li data-sort-id={g.key} data-goal-row={g.key}>
          <SortGrip name={t(g.label)} onstep={(dir) => save(moveGoal(list, i, i + dir))} />
          <label><input type="checkbox" role="switch" checked={g.on} onchange={() => save(toggleGoal(list, g.key))} /><I size={16} aria-hidden="true" />{t(g.label)}</label>
          <SortArrows name={t(g.label)} {i} n={list.length} onstep={(dir) => save(moveGoal(list, i, i + dir))} />
        </li>
      {/each}
    </ul>
  </section>
{:else if shown.length}
  <nav class="gc" aria-label={t('What are you up to?')} data-goals>
    {#each shown as g (g.key)}
      {@const I = ICON[g.key]}
      {#if g.trip}<a class="chip cd" class:near={cd.near} href="#/pack" title={`${next.title || t('Trip')} · ${cd.text}`} onclick={() => openTrip(next.id)} data-goal={g.key} data-goal-countdown><I size={16} aria-hidden="true" /><span class="tn">{next.title || t('Trip')}</span><span class="cw num">{cd.text}</span></a>
      {:else if g.outdoor}<a class="chip od" class:ok={od.done} href={g.href} data-goal={g.key} data-goal-outdoor title={t('Outdoors challenge|goal')}><I size={16} aria-hidden="true" /><span class="tn">{od.name || t('Outdoors')}</span><span class="cw num">{#if od.done}<CircleCheck size={14} aria-hidden="true" /> {od.total}{:else}{od.total}/{od.goal}{/if}</span></a>
      {:else if g.href}<a class="chip" href={g.href} data-goal={g.key}><I size={16} aria-hidden="true" />{t(g.label)}</a>
      {:else}<button type="button" class="chip" onclick={() => run(g)} data-goal={g.key}><I size={16} aria-hidden="true" />{t(g.label)}</button>{/if}
    {/each}
  </nav>
{/if}

<style>
  .gc {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 4px 0 0;
  }
  /* «Handy: Seitenanfang» (Noah «1-5a» 05.12.2026, impeccable Heute, Frage 2a): the chips are one swipe row, not three rows, so «Heute abhaken» comes up into the first screen */
  @media (max-width: 719px) {
    .gc {
      flex-wrap: nowrap;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      padding-right: 28px;
      -webkit-mask-image: linear-gradient(to right, var(--ink) calc(100% - 28px), transparent);
      mask-image: linear-gradient(to right, var(--ink) calc(100% - 28px), transparent);
    }
    .gc::-webkit-scrollbar {
      display: none;
    }
    .gc .chip {
      flex: none;
      white-space: nowrap;
    }
    .gc .chip.cd,
    .gc .chip.od {
      max-width: 80%;
    }
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-small) / 1.2 var(--font-body);
    text-decoration: none;
    cursor: pointer;
  }
  .chip :global(svg) {
    flex: none;
    color: var(--hi);
  }
  .chip.cd {
    max-width: 100%;
    min-width: 0;
  }
  .chip.cd.near {
    border-color: var(--hi);
    background: color-mix(in srgb, var(--hi) 8%, var(--paper));
  }
  .tn {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .cw {
    flex: none;
    color: var(--ink-2);
    font-weight: 500;
  }
  .chip.od {
    max-width: 100%;
    min-width: 0;
  }
  .chip.od.ok {
    border-color: var(--hi);
    background: color-mix(in srgb, var(--hi) 8%, var(--paper));
  }
  .chip .cw :global(svg) {
    vertical-align: -2px;
  }
  .chip:hover {
    border-color: var(--hi);
  }
  .ge {
    margin: 8px 0 0;
    padding: 12px 14px;
    border: 1px dashed var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .ge h2 {
    margin: 0;
    font: 700 var(--fs-card) / 1.3 var(--font-body);
  }
  .hint {
    margin: 2px 0 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ge ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ge li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap-m);
    border-top: 1px solid var(--line);
  }
  .ge label {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    cursor: pointer;
  }
</style>
