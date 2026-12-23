<script>
  /**
   * «Haken-Verlauf › Liste» (Noah 29.11.2026, Punkt 5 des Pakets «Haken-Verlauf», Idee «ein Logbuch aller abgehakten Aktivitäten, aufklappbar, mit
   * Datum, Uhrzeit, Gerät und was genau geloggt wurde»): the same period as the grid, but every tick as one line. Weeks fold open and shut (the
   * current one is open); a day holds its ticks, newest first. Only looking, except the ⋯ of each line: «Nicht gemacht» takes the tick back (Noah 23.12.2026).
   * acts, log: what the page already read; today: the local day; span: the period in days (flow/haken-zeitraum.svelte.js).
   */
  import { liveQuery } from 'dexie';
  import { addDays } from '../flow.js';
  import { ChevronDown } from '@lucide/svelte';
  import { db } from '../db.js';
  import { liteAll } from '../actlite.js';
  import HakenZeile from './HakenZeile.svelte';
  import { listOf, weeksOf, monthsOf, recordedOf, rangeOfSpan } from './hakenliste.js';
  import { stravaNotesOf } from './notiztext.js';
  import { mondayOf } from './hakenverlauf.js';
  import { hakenAlles, pickAlles } from './haken-zeitraum.svelte.js';
  import { dayShort, wd } from './words.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { acts = [], log = [], today, span } = $props();

  // the device that recorded a Strava activity (Noah 30.11.2026 «2a»); the summary of the activities is enough, no curves are read
  // «Notiz zu jedem Haken» (Noah 23.12.2026 «2d»): the note of a Strava activity stands on its tick (the summary rows hold it)
  const rq = liveQuery(async () => {
    const rows = await liteAll(db);
    return { recorded: recordedOf(rows), stravaNotes: stravaNotesOf(rows) };
  });
  const recorded = $derived($rq?.recorded);
  const stravaNotes = $derived($rq?.stravaNotes);

  const range = $derived(rangeOfSpan(today, span));
  // «All» (Noah 30.11.2026 «1a»): every tick since the beginning; what lies before the chosen period comes in months, not in weeks (a list of 240 weeks is too long)
  const olderDays = $derived(listOf({ log, acts, recorded, stravaNotes, to: addDays(range.from, -1) }));
  const older = $derived(olderDays.reduce((n, d) => n + d.items.length, 0));
  const alles = $derived(hakenAlles.v && older > 0);
  const days = $derived(listOf({ log, acts, recorded, stravaNotes, ...range }));
  const weeks = $derived(weeksOf(days));
  const months = $derived(alles ? monthsOf(olderDays) : []);
  const total = $derived(days.reduce((n, d) => n + d.items.length, 0));
  const first = $derived(olderDays.at(-1)?.day ?? '');
  const since = $derived(first ? new Date(`${first}T00:00:00Z`).toLocaleDateString(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '');
  let open = $state({}); // monday → true / false (the choice); the current week is open until it is closed
  const isOpen = (w) => open[w.monday] ?? w.monday === mondayOf(today);
  const toggle = (w) => (open = { ...open, [w.monday]: !isOpen(w) });
  let openM = $state({}); // month → true / false; the months are closed until opened
  const toggleM = (m) => (openM = { ...openM, [m.month]: !openM[m.month] });
  const MONTHS_FIRST = 12;
  let moreMonths = $state(false);
  const shownMonths = $derived(moreMonths ? months : months.slice(0, MONTHS_FIRST));
  const monthName = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const sentence = $derived(
    alles
      ? tn(total + older, '{n} tick since {date}.', '{n} ticks since {date}.', { date: since })
      : tn(total, '{n} tick in the last {d} days.', '{n} ticks in the last {d} days.', { d: num(span) }),
  );
</script>

<div class="hl" data-haken-liste>
  {#if weeks.length || older > 0}
    <p class="det" data-hl-sentence>{sentence}</p>
    {#if older > 0}
      <p class="det">
        <button type="button" class="btn btn-link" data-hl-alles={alles ? 'on' : 'off'} onclick={() => pickAlles(!alles)}>
          {alles ? t('Show only the chosen period') : tn(older + total, 'Show all {n} tick since {date}', 'Show all {n} ticks since {date}', { date: since })}
        </button>
      </p>
    {/if}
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
                {#each d.items as item (item.id)}<HakenZeile {item} menu />{/each}
              </ul>
            </div>
          {/each}
        {/if}
      </section>
    {/each}
    {#if alles}
      {#each shownMonths as m (m.month)}
        <section class="wk" data-hl-month={m.month}>
          <button type="button" class="wh" aria-expanded={!!openM[m.month]} data-hl-toggle={m.month} onclick={() => toggleM(m)}>
            <span class="wt">{monthName(m.month)}</span>
            <span class="wn">{tn(m.n, '{n} tick', '{n} ticks')}</span>
            <ChevronDown size={16} aria-hidden="true" class={openM[m.month] ? 'up' : ''} />
          </button>
          {#if openM[m.month]}
            {#each m.days as d (d.day)}
              <div class="dy" data-hl-day={d.day}>
                <h3 class="dh">{wd(d.day)} {dayShort(d.day)}</h3>
                <ul>
                  {#each d.items as item (item.id)}<HakenZeile {item} menu />{/each}
                </ul>
              </div>
            {/each}
          {/if}
        </section>
      {/each}
      {#if months.length > shownMonths.length}
        <p class="det"><button type="button" class="btn btn-link" data-hl-more-months onclick={() => (moreMonths = true)}>{tn(months.length - shownMonths.length, 'Show {n} more month', 'Show {n} more months')}</button></p>
      {/if}
    {/if}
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
  .det :global(.btn-link) {
    padding-inline: 0;
    min-height: var(--tap);
    text-align: left;
  }
  .wk {
    border-top: 1px solid var(--line);
  }
  .wh {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    width: 100%;
    min-height: var(--tap);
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
