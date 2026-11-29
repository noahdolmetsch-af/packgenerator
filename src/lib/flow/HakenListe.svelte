<script>
  /**
   * «Haken-Verlauf › Liste» (Noah 29.11.2026, Punkt 5 des Pakets «Haken-Verlauf», Idee «ein Logbuch aller abgehakten Aktivitäten, aufklappbar, mit
   * Datum, Uhrzeit, Gerät und was genau geloggt wurde»): the same period as the grid, but every tick as one line. Weeks fold open and shut (the
   * current one is open); a day holds its ticks, newest first. Only looking: a tick is taken back on Heute or in the tick window.
   * acts, log: what the page already read; today: the local day; span: the period in days (flow/haken-zeitraum.svelte.js).
   */
  import { ChevronDown } from '@lucide/svelte';
  import HakenZeile from './HakenZeile.svelte';
  import { listOf, weeksOf, rangeOfSpan } from './hakenliste.js';
  import { mondayOf } from './hakenverlauf.js';
  import { dayShort, wd } from './words.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { acts = [], log = [], today, span } = $props();

  const days = $derived(listOf({ log, acts, ...rangeOfSpan(today, span) }));
  const weeks = $derived(weeksOf(days));
  const total = $derived(days.reduce((n, d) => n + d.items.length, 0));
  let open = $state({}); // monday → true / false (the choice); the current week is open until it is closed
  const isOpen = (w) => open[w.monday] ?? w.monday === mondayOf(today);
  const toggle = (w) => (open = { ...open, [w.monday]: !isOpen(w) });
  const sentence = $derived(tn(total, '{n} tick in the last {d} days.', '{n} ticks in the last {d} days.', { d: num(span) }));
</script>

<div class="hl" data-haken-liste>
  {#if weeks.length}
    <p class="det" data-hl-sentence>{sentence}</p>
    {#each weeks as w (w.monday)}
      <section class="wk" data-hl-week={w.monday}>
        <button type="button" class="wh" aria-expanded={isOpen(w)} data-hl-toggle={w.monday} onclick={() => toggle(w)}>
          <span class="wt">{t('Week of {day}', { day: dayShort(w.monday) })}</span>
          <span class="wn">{tn(w.n, '{n} tick', '{n} ticks')}</span>
          <ChevronDown size={16} aria-hidden="true" class={isOpen(w) ? 'up' : ''} />
        </button>
        {#if isOpen(w)}
          {#each w.days as d (d.day)}
            <div class="dy" data-hl-day={d.day}>
              <h3 class="dh">{wd(d.day)} {dayShort(d.day)}</h3>
              <ul>
                {#each d.items as item (item.id)}<HakenZeile {item} />{/each}
              </ul>
            </div>
          {/each}
        {/if}
      </section>
    {/each}
  {:else}
    <p class="det" data-hl-none>{t('No tick in this period yet. Tick something on Heute, and this list fills itself.')} <a href="#/flow">{t('To Active')}</a></p>
  {/if}
</div>

<style>
  .hl {
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
    min-width: 0;
  }
  .det {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .wk {
    border-top: 1px solid var(--line);
  }
  .wh {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    width: 100%;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    font-size: var(--fs-small);
    text-align: left;
    cursor: pointer;
  }
  .wn {
    margin-left: auto;
    color: var(--ink-3);
    font-weight: 400;
  }
  .wh :global(svg) {
    flex: none;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .wh :global(svg.up) {
    transform: rotate(180deg);
  }
  .dy {
    padding-bottom: var(--sp-2);
  }
  .dh {
    margin: var(--sp-2) 0 0;
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
    letter-spacing: 0.04em;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .wh :global(svg) {
      transition: none;
    }
  }
</style>
