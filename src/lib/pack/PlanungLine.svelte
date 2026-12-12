<script>
  /**
   * «Aus der Rennplanung» on the packing list of a race (Noah 10.12.2026 «3 … packliste»): the bottles, mounts and
   * hygiene things you listed in the tab «Planning» of the race, with their ticks. It reads and writes the same
   * record (stored.planung.lists of the race), so nothing is kept twice; a trip that is no race, or has no such list,
   * shows nothing. Points you hid in the planning stay off the line.
   */
  import { Flag, ChevronDown } from '@lucide/svelte';
  import { racesQuery, saveRace } from '../race/store.js';
  import { POINTS, hiddenOf, listOf, changeInList } from '../race/planung-lib.js';
  import { raceHref } from '../race/parts.js';
  import { t, num } from '../i18n.svelte.js';

  let { trip } = $props();
  const racesQ = racesQuery();
  const stored = $derived(trip?.id ? ($racesQ?.[trip.id] ?? null) : null);
  const groups = $derived.by(() => {
    if (!stored) return [];
    const hidden = hiddenOf(stored);
    return POINTS.filter((p) => p.list && !hidden[p.key])
      .map((p) => ({ key: p.key, title: p.title, items: listOf(stored, p.key) }))
      .filter((g) => g.items.length);
  });
  const all = $derived(groups.flatMap((g) => g.items));
  const done = $derived(all.filter((r) => r.done).length);
  let open = $state(false);
  // the tick goes through the one save of the race (a function patch, so a second change at the same moment is not lost)
  const tick = (g, r) => saveRace(trip.id, (cur) => ({ ...cur, ...changeInList(cur, g.key, r.id, { done: !r.done }) }));
</script>

{#if all.length}
  <div class="pl" data-planung-line>
    <button type="button" class="pl-h" aria-expanded={open} onclick={() => (open = !open)} data-planung-line-toggle>
      <Flag size={16} aria-hidden="true" />
      <span><b>{t('From the race planning')}</b>: {groups.map((g) => t(g.title)).join(', ')} · {t('{a} of {b} ready', { a: done, b: all.length })}</span>
      <ChevronDown size={16} aria-hidden="true" class={open ? 'up' : ''} />
    </button>
    {#if open}
      {#each groups as g (g.key)}
        <p class="pl-g">{t(g.title)}</p>
        <ul class="pl-l">
          {#each g.items as r (r.id)}
            <li>
              <label class="pl-r">
                <input type="checkbox" checked={r.done} onchange={() => tick(g, r)} data-planung-line-tick={r.id} />
                <span>{r.text}{#if r.l}{' '}<small>· {t('{l} l', { l: num(r.l) })}</small>{/if}</span>
              </label>
            </li>
          {/each}
        </ul>
      {/each}
      <a class="pl-a" href={raceHref(trip.id, 'planung')}>{t('Open the race planning ›')}</a>
    {/if}
  </div>
{/if}

<style>
  .pl {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .pl-h {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: 100%;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .pl-h span {
    flex: 1;
    min-width: 0;
  }
  .pl-h :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .pl-h :global(svg.up) {
    transform: rotate(180deg);
  }
  .pl-g {
    margin: 4px 0 0 24px;
    font-weight: 600;
  }
  .pl-l {
    margin: 0 0 4px 24px;
    padding: 0;
    list-style: none;
  }
  .pl-r {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap);
  }
  .pl-r input {
    flex: none;
    width: 20px;
    height: 20px;
  }
  .pl-r span {
    min-width: 0;
  }
  .pl-a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    margin-left: 24px;
    color: inherit;
  }
</style>
