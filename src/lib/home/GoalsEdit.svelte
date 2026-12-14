<script>
  // «Heute anpassen» (Noah 14.12.2026 «1-5a»): the chips under the greeting as a list in the window: switch each on or off, move it with the arrows
  // or by dragging (goals.js). It was the editor of the old customise mode; the chips themselves stay in GoalChips.svelte.
  import { Bike, Map as MapIcon, Wrench, CalendarDays, NotebookPen, Hourglass, CircleCheck, TreePine } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { GOALS_KEY, goalsOf, goalsRecord, moveGoal, toggleGoal } from './goals.js';
  import { sortable } from '../ui/sortable.js';
  import SortGrip from '../ui/SortGrip.svelte';
  import SortArrows from '../ui/SortArrows.svelte';
  import { t } from '../i18n.svelte.js';

  const ICON = { count: Hourglass, outdoor: TreePine, ride: Bike, tick: CircleCheck, trip: MapIcon, care: Wrench, week: CalendarDays, diary: NotebookPen };
  const q = liveQuery(() => db.settings.get(GOALS_KEY));
  const list = $derived(goalsOf($q?.value));
  const save = (l) => db.settings.put({ key: GOALS_KEY, value: goalsRecord(l) });
</script>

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

<style>
  .ge {
    margin: 0;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--radius);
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
