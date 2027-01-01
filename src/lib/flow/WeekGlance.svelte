<script>
  /**
   * «Aktiv neu» (Noah 22.10.2026, spec «Startseite Aktiv», part 2 «Diese Woche»): Monday to Sunday with what
   * you ticked (a tick per sport, the first by name) and the fixed or planned dates still to come, plus
   * the one number «k of n units» (V3). The whole card opens the week page (#/flow/week: plan, fixed dates, Wochenrückblick).
   * acts, states, log: from flowQuery / flowStates; the plan comes from lib/flowweek.js (no suggestions here).
   */
  import { Check, Clock, ChevronRight } from '@lucide/svelte';
  import { weekPlan } from '../flowweek.js';
  import { weekSets } from './weekunits.js';
  import { shareLine } from '../woche/words.js';
  import { actName } from './ui.svelte.js';
  import { tileName } from './hobby/words.js';
  import { t, tn, locale } from '../i18n.svelte.js';

  let { acts = [], states = [], log = [], today, share = null } = $props(); // share: «x of y planned sessions» of the week (weekShare, one place); null while it is read
  const sets = $derived($weekSets ?? { fixed: [], plans: [] });
  const week = $derived(weekPlan({ acts, states, log, today, fixed: sets.fixed, plans: sets.plans, no: [], forecast: null }).days);
  const byId = $derived(new Map(acts.map((a) => [a.id, a])));
  const wd = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
  const name = (id) => {
    const a = byId.get(id);
    return a ? tileName(a) || actName(a) : '';
  };
  // «Ein Kopf für Aktiv» (Noah 17.11.2026 «a»): a tap on a day opens the week page at that day; elsewhere on the card it opens the week
  function openDay(e) {
    const li = e.target instanceof Element ? e.target.closest('[data-week-day]') : null;
    if (!li) return;
    e.preventDefault();
    location.hash = `#/flow/week?day=${li.getAttribute('data-week-day')}`;
  }
  const done = (d) => d.items.filter((x) => x.kind === 'done');
  const ahead = (d) => d.items.filter((x) => x.kind === 'fix' || x.kind === 'plan');
  const empty = (d) => !d.past && !done(d).length && !ahead(d).length;
  // Impeccable Aktiv (Noah «alles umsetzen» 01.01.2027, Idee «Leere Tage»): on a phone, two or more empty days in a row (today or later) are ONE row
  // «Fr to Su: nothing planned yet» instead of a framed row each. The first day of the run keeps its tap target (`data-week-day`, `data-week-run` = the last day);
  // the others are hidden on a phone only (the seven columns of a computer show every day).
  const runs = $derived.by(() => {
    const first = new Map();
    const skip = new Set();
    for (let i = 0; i < week.length; i++) {
      if (!empty(week[i])) continue;
      let j = i;
      while (j + 1 < week.length && empty(week[j + 1])) j++;
      if (j > i) {
        first.set(week[i].day, week[j].day);
        for (let k = i + 1; k <= j; k++) skip.add(week[k].day);
      }
      i = j;
    }
    return { first, skip };
  });
  const dayLabel = (d) =>
    [
      new Date(`${d.day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', timeZone: 'UTC' }),
      runs.first.has(d.day) ? t('to {day}: nothing planned yet', { day: new Date(`${runs.first.get(d.day)}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', timeZone: 'UTC' }) }) : '',
      done(d).length ? tn(done(d).length, '{n} ticked', '{n} ticked') : '',
      ...ahead(d).map((x) => (x.time ? `${name(x.actId)} ${x.time}` : name(x.actId))),
    ]
      .filter(Boolean)
      .join(', ');
</script>

<a class="card wg" href="#/flow/week" data-week-glance onclick={openDay}>
  <span class="top">
    <span class="wgl">{share == null ? '' : share.of || share.extra ? t('{share} (Mon to Sun)', { share: shareLine(share) }) : t('No units ticked or planned this week')}</span>
    <span class="go">{t('Plan the week')}<ChevronRight size={16} aria-hidden="true" /></span>
  </span>
  <ol class="days">
    {#each week as d (d.day)}
      {@const dn = done(d)}
      {@const ah = ahead(d)}
      {@const run = runs.first.get(d.day)}
      <li class:now={d.today} class:past={d.past} class:run={!!run} class:skip={runs.skip.has(d.day)} aria-label={dayLabel(d)} data-week-day={d.day} data-week-run={run}>
        <b>{wd(d.day)}</b>
        {#if dn.length}
          <span class="ticks" aria-hidden="true"><Check size={14} strokeWidth={2.5} /></span>
          <!-- Impeccable Aktiv (Noah «1-5a» 29.12.2026, F2): not «✓ 2 Freunde» (that read as two times Freunde); «Freunde + 1» read as one more friend, so «Freunde and 1 more» (Noah «2a» 01.01.2027) -->
          <small class="nm">{dn.length > 1 ? t('{name} and {n} more', { name: name(dn[0].actId), n: dn.length - 1 }) : name(dn[0].actId)}</small>
        {:else if ah.length}
          <span class="fix" aria-hidden="true"><Clock size={14} /></span>
          <small class="nm">{ah[0].time ?? name(ah[0].actId)}</small>
        {:else}
          <span class="none" aria-hidden="true"></span>
        {/if}
        {#if run}<small class="runtxt">{t('{from} to {to}: nothing planned yet', { from: wd(d.day), to: wd(run) })}</small>{/if}
      </li>
    {/each}
  </ol>
</a>

<style>
  .wg {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3) var(--sp-4) var(--sp-4);
    color: var(--ink);
    text-decoration: none;
    container-type: inline-size;
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px var(--sp-3);
    min-height: 32px;
  }
  .wgl {
    font-weight: 600;
  }
  .go {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--accent);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 4px;
    min-width: 0;
    min-height: 72px;
    padding: 8px 2px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    text-align: center;
  }
  li.now {
    border: 2px solid var(--hi);
  }
  b {
    font-size: var(--fs-small);
  }
  .ticks {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--hi);
  }
  .ticks small {
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .fix {
    color: var(--ink-3);
  }
  .none {
    width: 8px;
    height: 8px;
    margin-top: 4px;
    border-radius: 50%;
    background: var(--paper-2);
  }
  /* UI-Test Flow, Fund 8 (Noah «c»): a name wraps over up to two lines instead of «Medi…» */
  .nm {
    display: -webkit-box;
    max-width: 100%;
    overflow: hidden;
    color: var(--ink-3);
    font-size: var(--fs-label);
    line-height: 1.2;
    overflow-wrap: break-word;
    hyphens: auto;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
  .runtxt {
    display: none;
  }
  /* on a narrow card (phone) seven columns are too thin for a name: one row per day, day · tick · name */
  @container (max-width: 520px) {
    li.skip {
      display: none;
    }
    li.run {
      grid-template-columns: minmax(0, 1fr);
    }
    li.run > b,
    li.run > .none {
      display: none;
    }
    .runtxt {
      display: block;
      color: var(--ink-2);
      font-size: var(--fs-small);
    }
    .days {
      grid-template-columns: minmax(0, 1fr);
      gap: 4px;
    }
    li {
      grid-template-columns: 2.5rem 2.5rem minmax(0, 1fr);
      justify-items: start;
      align-items: center;
      align-content: center;
      gap: 8px;
      min-height: var(--tap);
      padding: 4px 12px;
      text-align: left;
    }
    .none {
      margin: 0 0 0 4px;
    }
    .nm {
      color: var(--ink-2);
      font-size: var(--fs-small);
    }
  }
</style>
