<script>
  /**
   * «Kommende Rennen» (Noah 29.11.2026 «1b 2a 3a 4a 5a»): the tab «Kommende» of Touren › Rennen shows the races of the app AND the
   * races of your race list that you are registered for or have as favourite (before, only races made into a trip stood here).
   * From the top: the next race with its countdown, the band of the bike countdown and what is ready (4a); «Due next» with the dates
   * that wait (5a); «Race year»: all races by day on one line, registered ones strong, favourites quieter (1b, 2a). A race of the list
   * becomes a trip with a packing list only when you tap «Prepare» (3a). Rules: coming-lib.js, coming-make.js.
   */
  import { Flag, Star, Lock, Wrench, LockOpen, DoorOpen, Bell, TriangleAlert, Check, ChevronRight } from '@lucide/svelte';
  import { heroOf, daysToStart, clashGroups, eventsOf, bandOf, nextOf, filterItems, countsOf, FILTERS } from './coming-lib.js';
  import { saveRace, racesQuery } from './store.js';
  import { sumOf } from './planung-lib.js';
  import SumKeeper from './SumKeeper.svelte';
  import { prepareRace } from './coming-make.js';
  import { byMonth } from './atlas.js';
  import { statusText, tileOf, shortDay, longDay, daysLabel } from './atlas-text.js';
  import { raceHref } from './parts.js';
  import { openTrip } from '../nav.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import Seg from '../ui/Seg.svelte';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  // items: comingItems() of coming-lib.js (made by the page, which also counts them for the tab)
  // afterHero: a snippet of the page that stands right under the race on top («Your body today», P-5)
  let { items = [], bikes = [], today = '', afterHero = null } = $props();

  const groups = $derived(clashGroups(items));
  const hero = $derived(heroOf(items, today));
  // «Sichtbarkeit» (Noah «3» 10.12.2026): the state of the race planning, as the planning tab kept it
  const racesQ = racesQuery();
  const planSum = $derived(hero?.kind === 'app' ? sumOf($racesQ?.[hero.key]) : null);
  // Impeccable-Test Rennen F1 (Noah «alle befunde» 29.12.2026): the count is counted fresh in the background (SumKeeper), so it is the one of the tab «Bereit?»
  const events = $derived(eventsOf(items, today));
  const counts = $derived(countsOf(items, groups));
  let how = $state('all');
  let allDates = $state(false);
  let busy = $state(false);
  const shown = $derived(filterItems(items, how));
  const shownDates = $derived(allDates ? events : events.slice(0, 4));
  // the timeline: by month; the groups that clash get a frame (only while all races are shown)
  const groupOf = (it) => (how === 'all' ? groups.find((g) => g.includes(it)) : null);
  // a group stands under the month of its first race; the others of the group do not start a row of their own
  const months = $derived(byMonth(shown.filter((it) => { const g = groupOf(it); return !g || g[0] === it; })));

  const monthName = (key) => (key ? new Date(`${key}-15T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' }) : t('No day yet'));
  const when = (n) => (n === 0 ? t('Today') : n === 1 ? t('Tomorrow') : tn(n, 'In {n} day|race', 'In {n} days|race'));
  const meta = (it) =>
    [it.land, it.km ? `${num(it.km)} km` : '', it.hm ? `${num(it.hm)} ${t('m up|race')}` : '', it.row ? daysLabel(it.row) : tn(it.days, '{n} day', '{n} days')].filter(Boolean);
  const EVENT_ICON = { stop: Lock, shop: Wrench, step: Flag, opens: LockOpen, closes: DoorOpen };
  const eventTitle = (e) => (e.kind === 'stop' ? t('Stop|race') : e.kind === 'shop' ? t('Bike service|race') : e.kind === 'opens' ? t('Registration opens') : e.kind === 'closes' ? t('Closes|race') : e.text);
  const dayShort = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const cardStatus = (it) => (it.registered ? { text: t('Registered|race'), tone: 'ok' } : it.st ? statusText(it.st) : null);

  async function prepare(it) {
    if (busy) return;
    busy = true;
    try {
      const made = await prepareRace(it.row, { bikes, trip: it.trip });
      offerDone(t('Race «{name}» created.', { name: it.name }), made.undo);
      location.hash = raceHref(made.id, 'prepare');
    } finally {
      busy = false;
    }
  }
  function openPack(it) {
    openTrip(it.key);
    location.hash = '#/pack';
  }

  // the limit of the supply check is yours (Noah 02.12.2026 «4c»): 80 km until you set another one
  let limitOpen = $state(false);
  async function setLimit(e) {
    const v = Math.round(Number(e.currentTarget.value));
    await saveRace(hero.key, { supplyKm: v >= 10 ? v : null });
  }
  const supplyText = (s) =>
    !s ? t('after «Prepare»')
    : s.state === 'noroute' ? t('needs a route')
    : s.state === 'nostops' ? t('no stops loaded yet')
    : s.state === 'ok' ? t('no stretch over {km} km without a shop or water', { km: num(s.limit) })
    : t('{km} km without a shop or water (km {a}–{b})', { km: num(s.km), a: num(s.fromKm), b: num(s.toKm) });

  // the journey (Anreise-Check): what is still missing, the first thing first
  const TRAVEL = {
    out: 'the way there is missing',
    back: 'the way home is missing',
    late: 'you arrive after the start',
    early: 'you travel home too early',
    'bike-out': 'no bike place on the way there',
    'bike-back': 'no bike place on the way home',
    'book-out': 'the way there is not booked',
    'book-back': 'the way home is not booked',
  };
  const travelText = (v) => (!v ? t('after «Prepare»') : v.state === 'none' ? t('not planned yet') : v.state === 'ok' ? t('there and back planned') : t(TRAVEL[v.issues[0].id]));

  // the six ticks of the next race (4a): registration, route, packing list, bike countdown, supply, journey
  const ticks = $derived.by(() => {
    if (!hero) return [];
    const p = hero.prep;
    const b = bandOf(hero, today);
    return [
      { id: 'reg', name: t('Registration|race'), ok: hero.registered, text: hero.registered ? t('registered|race') : t('not registered yet') },
      { id: 'route', name: t('Route|race'), ok: !!p?.route, text: p?.route ? t('{km} km loaded', { km: num(p.route) }) : t('no route yet') },
      { id: 'pack', name: t('Packing list'), ok: !!p && p.total > 0 && p.packed >= p.total, text: p ? (p.total ? t('{a} of {b} packed', { a: p.packed, b: p.total }) : t('no list yet')) : t('no list yet') },
      { id: 'cd', name: t('Bike countdown'), ok: !!p && p.sum.of > 0 && p.sum.done >= p.sum.of, text: p ? (b && !b.started ? t('starts {day}', { day: dayShort(b.from) }) : t('{a} of {b} steps', { a: p.sum.done, b: p.sum.of })) : t('after «Prepare»') },
      { id: 'supply', name: t('Supply'), ok: p?.supply.state === 'ok', warn: p?.supply.state === 'gap', text: supplyText(p?.supply) },
      { id: 'travel', name: t('Journey'), ok: p?.travel.state === 'ok', warn: p?.travel.state === 'open', text: travelText(p?.travel) },
    ];
  });
  const band = $derived(hero ? bandOf(hero, today) : null);
  const step = $derived(hero ? nextOf(hero) : null);
  const heroDays = $derived(hero ? daysToStart(hero, today) : null);
</script>

{#snippet card(it)}
  {@const st = cardStatus(it)}
  {@const tile = tileOf(it.date)}
  {@const n = daysToStart(it, today)}
  <div class="cm-item" class:mine={it.kind === 'app' || it.registered} data-coming-item={it.key}>
    <span class="cm-tile" aria-hidden="true"><i>{tile.m}</i><b>{tile.d}</b></span>
    <div class="cm-body">
      <div class="cm-line">
        {#if it.kind === 'app'}<a class="cm-name" href={raceHref(it.key)} data-race-row={it.key}>{it.name}</a>{:else}<span class="cm-name">{it.name}</span>{/if}
        {#if n != null && n >= 0 && (it.kind === 'app' || it.registered)}<span class="cm-in">{when(n)}</span>{:else if !(it.kind === 'app' || it.registered)}<Star size={20} class="cm-star" fill="currentColor" aria-label={t('Favourite')} />{/if}
      </div>
      <div class="cm-meta">{#each meta(it) as m (m)}<span>{m}</span>{/each}</div>
      <div class="cm-foot">
        {#if st}<span class="cm-pill {st.tone}">{#if it.registered}<Check size={14} aria-hidden="true" />{/if}{st.text}</span>{/if}
        {#if it.kind === 'app' && it.key !== hero?.key}
          <small class="cm-prog">{t('Packing list')} {it.prep.packed}/{it.prep.total} · {t('Bike countdown')} {it.prep.sum.done}/{it.prep.sum.of}</small>
        {:else if it.kind !== 'app'}
          <button type="button" class="cm-link" disabled={busy} onclick={() => prepare(it)} data-coming-prepare-item>{t('Prepare|race')} <ChevronRight size={14} aria-hidden="true" /></button>
        {/if}
      </div>
      {#if it.kind === 'app' && it.key !== hero?.key && it.prep.total}
        <span class="cm-bar" aria-hidden="true"><i style:width="{Math.round((it.prep.packed / it.prep.total) * 100)}%"></i></span>
      {/if}
    </div>
  </div>
{/snippet}

<div class="cm" data-race-coming>
  {#if hero?.kind === 'app'}<SumKeeper id={hero.key} />{/if}
  {#if hero}
    <section class="cm-hero" aria-labelledby="cm-hero-h" data-coming-hero>
      <div class="cm-hero-top">
        <div class="cm-hero-name">
          <span class="cm-eye">{t('Next race|race')}</span>
          <h2 id="cm-hero-h">{hero.name}</h2>
          <p>{[longDay(hero.date), ...meta(hero)].join(' · ')}</p>
          {#if planSum}<a class="cm-plan" href={raceHref(hero.key, 'planung')} data-coming-planung>{t('Planning: {a} of {b} points', { a: planSum.done, b: planSum.of })} <ChevronRight size={14} aria-hidden="true" /></a>{/if}
        </div>
        <div class="cm-count" data-coming-count>
          {#if heroDays > 0}<b class="num">{heroDays}</b><small>{tn(heroDays, 'day to the start', 'days to the start')}</small>
          {:else}<b class="cm-now">{heroDays === 0 ? t('Today') : t('The race is on')}</b>{/if}
        </div>
      </div>

      {#if band?.started}
        <div class="cm-band" role="img" aria-label={t('Bike countdown')} data-coming-band>
          <span class="cm-ax"></span>
          <span class="cm-fill" style:width="{band.todayPos}%"></span>
          {#each band.steps as s (s.id)}
            <span class="cm-pt" class:done={s.done} class:next={band.next && band.next.id === s.id} style:left="{s.pos}%" title={s.text}>{#if s.done}<Check size={14} aria-hidden="true" />{/if}</span>
          {/each}
          <span class="cm-flag"><Flag size={14} aria-hidden="true" /></span>
          <small class="cm-lb now" style:left="{band.todayPos}%">{t('Today')}</small>
          <small class="cm-lb end">{t('Start|race')} · {dayShort(hero.date)}</small>
        </div>
        <!-- Impeccable-Test Rennen F4 (Noah «alle befunde» 29.12.2026): the next step stands once, in «Due next» below -->
      {/if}

      <ul class="cm-ticks" data-coming-ticks>
        {#each ticks as k (k.id)}
          <li data-coming-tick={k.id}>
            <span class="cm-tick" class:ok={k.ok} class:warn={k.warn}>{#if k.ok}<Check size={14} aria-hidden="true" />{:else if k.warn}<TriangleAlert size={14} aria-hidden="true" />{/if}</span>
            <span class="cm-tx">
              <b>{k.name}</b><small>{k.text}</small>
              {#if k.id === 'supply' && hero.prep}
                {#if hero.prep.supply.state === 'nostops'}<a class="cm-link" href={raceHref(hero.key, 'prepare')} data-coming-supply-stops>{t('Load stops')} <ChevronRight size={14} aria-hidden="true" /></a>
                {:else if hero.prep.supply.state === 'gap'}<a class="cm-link" href={raceHref(hero.key, 'route')} data-coming-supply-route>{t('Show on the route')} <ChevronRight size={14} aria-hidden="true" /></a>{/if}
                {#if hero.prep.supply.state !== 'noroute'}
                  {#if limitOpen}
                    <label class="cm-limit"><span>{t('Warn above (km)')}</span><input class="inp" type="number" inputmode="numeric" min="10" step="10" value={hero.prep.supply.limit} onchange={setLimit} data-coming-supply-limit /></label>
                  {:else}
                    <button type="button" class="cm-link" onclick={() => (limitOpen = true)} data-coming-supply-edit>{t('Limit: {km} km', { km: num(hero.prep.supply.limit) })}</button>
                  {/if}
                {/if}
              {/if}
              {#if k.id === 'travel' && hero.kind === 'app' && !k.ok}<a class="cm-link" href={`${raceHref(hero.key, 'prepare')}?box=prep-travel`} data-coming-travel-link>{t('Plan the journey')} <ChevronRight size={14} aria-hidden="true" /></a>{/if}
            </span>
          </li>
        {/each}
      </ul>

      <div class="cm-acts">
        {#if step === 'prepare'}
          <button type="button" class="btn hi" disabled={busy} onclick={() => prepare(hero)} data-coming-prepare>{t('Prepare|race')}</button>
        {:else if step === 'route'}
          <a class="btn hi" href={raceHref(hero.key, 'prepare')} data-coming-main>{t('Load the route')}</a>
          <a class="btn" href={raceHref(hero.key)}>{t('Open the race')}</a>
        {:else if step === 'pack'}
          <button type="button" class="btn hi" onclick={() => openPack(hero)} data-coming-main>{t('Open the packing list')}</button>
          <a class="btn" href={raceHref(hero.key)}>{t('Open the race')}</a>
        {:else}
          <a class="btn hi" href={raceHref(hero.key)} data-coming-main>{t('Open the race')}</a>
        {/if}
      </div>
    </section>
  {/if}
  {@render afterHero?.()}

  {#if events.length}
    <section class="cm-sec" aria-labelledby="cm-due-h" data-coming-due>
      <div class="cm-sech"><h2 id="cm-due-h">{t('Due next')}</h2>{#if events.length > 4}<button type="button" class="cm-link" aria-expanded={allDates} onclick={() => (allDates = !allDates)} data-coming-dates>{allDates ? t('Fewer dates') : t('All {n} dates', { n: events.length })}</button>{/if}</div>
      <ul class="cm-card cm-list">
        {#each shownDates as e (e.kind + e.item.key + e.d)}
          {@const Ic = EVENT_ICON[e.kind]}
          <li class="cm-ev" data-coming-event={e.kind}>
            <span class="cm-evic" class:warn={e.kind === 'stop' || e.late} class:good={e.kind === 'opens'} aria-hidden="true"><Ic size={20} /></span>
            <span class="cm-evtx"><b>{eventTitle(e)}</b><small>{dayShort(e.d)} · {e.item.name}{#if e.wecker}{' · '}<span class="cm-wk"><Bell size={14} aria-hidden="true" />{t('Alarm on')}</span>{/if}</small></span>
            <span class="cm-days" class:warn={e.n <= 14}>{e.late ? t('overdue') : when(e.n)}</span>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <section class="cm-sec" aria-labelledby="cm-year-h" data-coming-year>
    <div class="cm-sech">
      <h2 id="cm-year-h">{t('Race year|race')}</h2>
      <span class="cm-sub" data-coming-counts>{counts.reg} {t('Registered|race')} · {counts.fav} {t('Favourites|race')}{#if counts.clash}{' · '}<span class="cm-warn">{tn(counts.clash, '{n} overlap', '{n} overlaps')}</span>{/if}</span>
    </div>
    <Seg chips label={t('Show|race')} value={how} options={FILTERS.map((k) => ({ key: k, name: k === 'all' ? t('All|race') : k === 'reg' ? t('Registered|race') : t('Favourites|race') }))} onchange={(k) => (how = k)} />
    <ol class="cm-tl">
      {#each months as mo (mo.key)}
        <li class="cm-mo"><span class="cm-eye">{monthName(mo.key)}</span></li>
        {#each mo.rows as it (it.key)}
          {@const g = groupOf(it)}
          <li class="cm-row" class:frame={!!g}>
            {#if g}
              <p class="cm-frame-h" data-coming-clash><TriangleAlert size={16} aria-hidden="true" />{t('These races overlap: {a} and {b}', { a: shortDay(g[0].date), b: shortDay(g[g.length - 1].date) })}</p>
            {/if}
            {#each g ?? [it] as x (x.key)}
              {@render card(x)}
            {/each}
          </li>
        {/each}
      {/each}
    </ol>
  </section>
</div>



<style>
  .cm {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    min-width: 0;
  }
  .cm h2 {
    margin: 0;
    font: 700 var(--fs-section) / 1.2 var(--font-body);
  }
  .cm p {
    margin: 0;
  }
  .cm-eye {
    font-size: var(--fs-tiny);
    font-weight: 700;
    color: var(--ink-3);
  }
  .cm-sub,
  .cm small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .cm-warn {
    color: var(--warn);
    font-weight: 600;
  }
  .cm-link {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: 32px;
    color: var(--accent);
    font-weight: 600;
    font-size: var(--fs-small);
    cursor: pointer;
    white-space: nowrap;
  }
  .cm-link:focus-visible,
  .cm-name:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .cm-link:disabled {
    opacity: 0.5;
    cursor: default;
  }

  /* the next race */
  .cm-hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    padding: 18px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    min-width: 0;
  }
  .cm-hero-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: flex-start;
  }
  .cm-hero-name {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 5px;
    min-width: 0;
  }
  .cm-hero-name h2 {
    font: 700 var(--fs-title) / var(--lh-title) var(--font-title);
    overflow-wrap: break-word;
  }
  .cm-hero-name p {
    color: var(--ink-2);
  }
  .cm-count {
    flex: none;
    display: grid;
    justify-items: end;
    line-height: 1.05;
    text-align: right;
  }
  .cm-count b {
    font-size: var(--fs-num);
    color: var(--hi);
    font-variant-numeric: tabular-nums;
  }
  .cm-count b.cm-now {
    font-size: var(--fs-sub);
  }
  .cm-count small {
    max-width: 8em;
  }
  .cm-band {
    position: relative;
    height: 50px;
    margin: 4px 10px 0;
  }
  .cm-ax,
  .cm-fill {
    position: absolute;
    left: 0;
    top: 22px;
    height: 6px;
    border-radius: var(--r-1);
  }
  .cm-ax {
    right: 0;
    background: var(--paper-2);
  }
  .cm-fill {
    background: var(--accent);
  }
  .cm-pt {
    position: absolute;
    top: 15px;
    width: 20px;
    height: 20px;
    margin-left: -10px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 2px solid var(--line-strong);
    background: var(--paper);
    color: var(--paper);
  }
  .cm-pt.done {
    background: var(--accent);
    border-color: var(--accent);
  }
  .cm-pt.next {
    border-color: var(--warn);
  }
  .cm-flag {
    position: absolute;
    right: -14px;
    top: 11px;
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--hi);
    color: var(--hi-ink);
  }
  .cm-lb {
    position: absolute;
    font-weight: 700;
    white-space: nowrap;
  }
  .cm-lb.now {
    top: 0;
    transform: translateX(-50%);
    color: var(--accent);
  }
  .cm-lb.end {
    right: -10px;
    top: 36px;
    color: var(--ink-2);
  }
  .cm-plan {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--accent);
    font-size: var(--fs-label);
    font-weight: 600;
    text-decoration: none;
  }
  .cm-ticks {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
    grid-template-columns: minmax(0, 1fr);
  }
  .cm-ticks li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: var(--r-3);
    background: var(--paper-2);
    min-width: 0;
  }
  .cm-tick {
    flex: none;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 2px solid var(--line-strong);
    color: var(--paper);
  }
  .cm-tick.ok {
    background: var(--accent);
    border-color: var(--accent);
  }
  .cm-tick.warn {
    background: var(--warn);
    border-color: var(--warn);
  }
  .cm-limit {
    display: grid;
    gap: 4px;
    font-size: var(--fs-label);
  }
  .cm-limit .inp {
    width: 96px;
    min-height: var(--tap);
  }
  .cm-tx {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
    line-height: 1.3;
  }
  .cm-tx .cm-link {
    justify-self: start;
  }
  .cm-tx b {
    font-size: var(--fs-label);
  }
  .cm-acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  @media (min-width: 761px) {
    .cm-ticks {
      /* Impeccable-Test Rennen F4: six ticks stand three by three, the sixth never alone in a second row */
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  /* due next */
  .cm-sec {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    min-width: 0;
  }
  .cm-sech {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
  }
  .cm-card {
    min-width: 0;
    margin: 0;
    padding: 4px 16px;
    list-style: none;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .cm-ev {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  .cm-ev:first-child {
    border-top: 0;
  }
  .cm-evic {
    flex: none;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .cm-evic.warn {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .cm-evic.good {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .cm-evtx {
    display: grid;
    gap: 2px;
    flex: 1;
    min-width: 0;
    line-height: 1.3;
  }
  .cm-evtx b,
  .cm-evtx small {
    overflow-wrap: break-word;
  }
  .cm-wk {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: var(--accent);
    font-weight: 600;
  }
  .cm-days {
    flex: none;
    font-weight: 700;
    font-size: var(--fs-label);
    white-space: nowrap;
  }
  .cm-days.warn {
    color: var(--warn);
  }

  /* race year: a line with the races on it */
  .cm-tl,
  ol.cm-tl {
    position: relative;
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 10px;
  }
  .cm-tl::before {
    content: '';
    position: absolute;
    left: 9px;
    top: 6px;
    bottom: 6px;
    border-left: 2px solid var(--line);
  }
  .cm-mo {
    padding: 6px 0 0 30px;
  }
  .cm-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding-left: 30px;
    position: relative;
    min-width: 0;
  }
  .cm-row::before {
    content: '';
    position: absolute;
    left: 3px;
    top: 22px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--hi);
    box-shadow: 0 0 0 3px var(--bg, var(--paper));
  }
  .cm-row.frame {
    margin-left: 0;
    padding: 10px 10px 10px 30px;
    border-radius: var(--r-3);
    background: var(--warn-soft);
  }
  .cm-row.frame::before {
    left: 3px;
    top: 36px;
  }
  .cm-frame-h {
    display: flex;
    gap: 6px;
    align-items: center;
    color: var(--warn);
    font-size: var(--fs-label);
    font-weight: 700;
  }
  .cm-item {
    display: grid;
    grid-template-columns: 54px minmax(0, 1fr);
    gap: 12px;
    padding: 12px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius-card);
    background: var(--paper);
    min-width: 0;
    position: relative;
  }
  a.cm-name::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-card);
  }
  .cm-item.mine {
    border: 1px solid var(--accent);
    box-shadow: var(--card-shadow);
  }
  .cm-tile {
    display: grid;
    align-content: center;
    justify-items: center;
    height: 54px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    line-height: 1.05;
  }
  .cm-item.mine .cm-tile {
    background: var(--accent-soft);
  }
  .cm-tile b {
    font-size: var(--fs-sub);
  }
  .cm-tile i {
    font-style: normal;
    font-size: var(--fs-tiny);
    color: var(--ink-3);
  }
  .cm-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 5px;
    min-width: 0;
  }
  .cm-line {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    align-items: baseline;
  }
  .cm-name {
    font-size: var(--fs-body);
    font-weight: 700;
    line-height: 1.25;
    color: var(--ink);
    text-decoration: none;
    overflow-wrap: break-word;
    min-width: 0;
  }
  a.cm-name:hover {
    text-decoration: underline;
  }
  .cm-in {
    flex: none;
    color: var(--hi);
    font-weight: 700;
    font-size: var(--fs-label);
    white-space: nowrap;
  }
  :global(.cm-star) {
    flex: none;
    color: var(--accent);
  }
  .cm-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .cm-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    align-items: center;
  }
  .cm-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    font-weight: 600;
  }
  .cm-pill.ok {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .cm-pill.soon {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .cm-pill.shut {
    background: var(--bad-soft);
    color: var(--bad);
  }
  .cm-bar {
    display: block;
    height: 5px;
    border-radius: var(--r-1);
    background: var(--paper-2);
  }
  .cm-bar i {
    display: block;
    height: 5px;
    border-radius: var(--r-1);
    background: var(--accent);
  }
</style>
