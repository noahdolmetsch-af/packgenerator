<script>
  import { shortPlace } from '../lib/wetter/ort.js';
  /**
   * «Neue Gemeinden» (Noah 27.11.2026 «1a 2b 3a 4a 5a», Paket 2), Touren › Träume › Neue Gemeinden (#/trips/gemeinden).
   * Goal: every municipality of Switzerland. This page ranks the tours of the suggestions (the 470 stages of «Mountainbikeland Schweiz» and the day
   * tours made of them) by how many municipalities on their line you have not been in yet, for a time window: half day, whole day, weekend.
   * Each card names start and end, round trip or one way, time, km, climb, single trail, the new municipalities and the journey (an estimate
   * from home; the real timetable follows in a later package). A tap opens the tour in the tour suggestions. Your rides and Neuland are only read.
   * The counting is jagd.js (freshOnLine, the same list as Neuland), the ranking jagd-touren.js (pure, tests/jagd-touren.test.js).
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { PACE_KEY, paceOf } from '../lib/pace.js';
  import { HOME_PLACE } from '../lib/know.js';
  import { localDay } from '../lib/localday.js';
  import { REGIONS, splitHours } from '../lib/vorschlaege/regeln.js';
  import { dayHours, ZURICH_HB } from '../lib/vorschlaege/anreise.js';
  import { goalOf, gridFor } from '../lib/neuland/jagd.js';
  import { WINDOWS, FIRST, MORE, countTours, rankTours, countWindows, endsOf } from '../lib/neuland/jagd-touren.js';
  import { SPORTS, SPORT_STD } from '../lib/neuland/jagd-runde.js';
  import GemeindeRunde from '../lib/neuland/GemeindeRunde.svelte';
  import TourFahrplan from '../lib/neuland/TourFahrplan.svelte';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Bereich from '../lib/vorschlaege/Bereich.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import ShowMore from '../lib/ui/ShowMore.svelte';
  import { t, tn, num } from '../lib/i18n.svelte.js';
  import { Clock, MapPin, TrainFront, Target, Compass } from '@lucide/svelte';

  const today = localDay();
  const HIDE_KEY = 'tourvorschlaege';
  const WIN_KEY = 'gemeinden.fenster';
  const SPORT_KEY = 'gemeinden.sport';
  const WIN_NAME = { half: 'Half day', day: 'Whole day', weekend: 'Weekend' };

  // ---- data: the tours load with the page; the municipalities and what you have been in come from Neuland (only read)
  let tours = $state(null);
  let col = $state(null);
  let failed = $state(false);
  onMount(async () => {
    try {
      const [a, b, d] = await Promise.all([import('../lib/vorschlaege/data/netz.js'), import('../lib/vorschlaege/data/netz-mehr.js'), import('../lib/vorschlaege/tage.js')]);
      const stages = [...a.default, ...b.default];
      tours = [...stages, ...d.daysOf(stages)];
    } catch (err) {
      console.error(err);
      failed = true;
    }
  });
  const ridesQ = liveQuery(async () => ({ n: await db.rides.count(), a: db.activities ? await db.activities.count() : 0 }));
  const nlQ = liveQuery(() => db.settings.bulkGet(['neuland', 'gipfelbuch']));
  $effect(() => {
    $ridesQ;
    $nlQ;
    let gone = false;
    import('../lib/neuland/store.js')
      .then((m) => m.computeNeuland(db, { only: ['municipalities'] }))
      .then((r) => !gone && (col = r.collections.find((c) => c.id === 'municipalities') ?? null))
      .catch((err) => {
        console.error(err);
        if (!gone) failed = true;
      });
    return () => (gone = true);
  });
  const paceQ = liveQuery(async () => (await db.settings.get(PACE_KEY))?.value ?? null);
  const homeQ = liveQuery(async () => (await db.settings.get(HOME_PLACE))?.value ?? null);
  const hideQ = liveQuery(async () => (await db.settings.get(HIDE_KEY))?.value ?? null);
  const pace = $derived(paceOf($paceQ));
  const home = $derived($homeQ?.lat != null ? $homeQ : null);
  const hidden = $derived(Array.isArray($hideQ?.hidden) ? $hideQ.hidden : []);

  // ---- the time window (kept as a setting, so it reaches your other device too)
  const winQ = liveQuery(async () => (await db.settings.get(WIN_KEY))?.value ?? null);
  const win = $derived(WINDOWS.includes($winQ?.window) ? $winQ.window : null);
  const setWin = (w) => db.settings.put({ key: WIN_KEY, value: { window: w } });

  // ---- the sport (kept as a setting too): the list holds mountain bike tours; a round can be planned for every sport
  const sportQ = liveQuery(async () => (await db.settings.get(SPORT_KEY))?.value ?? null);
  const sport = $derived(SPORTS.some((x) => x.key === $sportQ?.sport) ? $sportQ.sport : SPORT_STD);
  const setSport = (k) => db.settings.put({ key: SPORT_KEY, value: { sport: k } });
  // a round has no weekend: «Any» plans a day
  const roundWin = $derived(win === 'half' || win === 'weekend' ? win : 'day');
  const roundFrom = $derived(home ? { lat: Number(home.lat), lon: Number(home.lon) } : { lat: ZURICH_HB.lat, lon: ZURICH_HB.lon });

  // ---- the counting (once per tours and municipalities; only the new part changes when you have been somewhere)
  const grid = $derived(col ? gridFor(col.items) : null);
  const counts = $derived(tours && col ? countTours(tours, col.items, grid) : null);
  const opts = $derived({ visited: col?.visited ?? new Map(), pace, home, mode: 'pt', hidden });
  const ranked = $derived(counts ? rankTours(tours, counts, { ...opts, window: win }) : []);
  const perWin = $derived(counts ? countWindows(tours, counts, opts) : { half: 0, day: 0, weekend: 0 });
  const goal = $derived(col ? goalOf(col.items, col.visited, today.slice(0, 4)) : null);
  let shownN = $state(FIRST);
  $effect(() => {
    win; // a new window starts at the top again
    shownN = FIRST;
  });
  const shown = $derived(ranked.slice(0, shownN));
  const loading = $derived(!failed && (!tours || !col));

  // ---- texts
  const regionName = (key) => t(REGIONS.find((r) => r.key === key)?.name ?? '');
  const hoursText = (h) => {
    const { h: hh, min } = splitHours(h);
    return min ? t('{h} h {min}', { h: hh, min }) : t('{h} h|tour', { h: hh });
  };
  const minText = (m) => (m >= 60 ? (m % 60 ? t('{h} h {min}', { h: Math.floor(m / 60), min: m % 60 }) : t('{h} h|tour', { h: Math.floor(m / 60) })) : t('{min} min', { min: m }));
  const NAMES = 4;
  const namesOf = (fresh) => {
    const list = fresh.slice(0, NAMES).map((m) => m.name);
    return fresh.length > NAMES ? t('{names} and {n} more', { names: list.join(', '), n: fresh.length - NAMES }) : list.join(', ');
  };
  const kindOf = (tour) => (tour.kind === 'oneway' ? 'One way|tour' : tour.kind === 'descent' ? 'Downhill|tour' : 'Round trip|tour');
  const dayText = (r) => (r.tour.days > 1 ? tn(r.tour.days, '{n} stage', '{n} stages') : '');
</script>

<div class="ng" data-neue-gemeinden>
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={t('New municipalities')} sub={t('Tours that tick off the most municipalities you have not been in yet')} />
  <Bereich active="neu" />

  {#if goal}
    <p class="ng-goal" data-ng-goal><Target size={16} aria-hidden="true" /><span class="ng-gt">{t('Municipalities: {n} of {total}', { n: goal.been, total: goal.total })} · {tn(goal.left, '{n} municipality still missing', '{n} municipalities still missing')}</span> <a href="#/neuland" data-ng-neuland>{t('New ground')} ›</a></p>
  {/if}

  <section class="card pad ng-filter" aria-label={t('Filters|tour')} data-ng-filter>
    <div class="grp" role="group" aria-label={t('Sport|ng')} data-ng-sports>
      <span class="gl">{t('Sport|ng')}</span>
      {#each SPORTS as sp (sp.key)}
        <button type="button" class="chip" aria-pressed={sport === sp.key} data-ng-sport={sp.key} onclick={() => setSport(sp.key)}>{t(sp.name)}</button>
      {/each}
    </div>
    <div class="grp" role="group" aria-label={t('Time window')}>
      <span class="gl">{t('Time window')}</span>
      <button type="button" class="chip" aria-pressed={win === null} data-ng-win="any" onclick={() => setWin(null)}>{t('Any|tour')}</button>
      {#each WINDOWS as w (w)}
        <button type="button" class="chip" aria-pressed={win === w} data-ng-win={w} onclick={() => setWin(w)}>{t(WIN_NAME[w])}{counts && sport === 'mtb' ? ` (${perWin[w]})` : ''}</button>
      {/each}
    </div>
    <p class="hint" data-ng-hint>{sport === 'mtb' ? t('Mountain bike tours from our list. A half day includes the journey; a weekend is a tour of two or three stages.') : t('Our list holds mountain bike tours only. For this sport the app plans a round for you.')}</p>
  </section>

  {#if failed}
    <Empty icon={Compass} text={t('The tours could not be loaded. Open the page again when you are online.')} />
  {:else if loading}
    <p class="hint" role="status" data-ng-loading>{t('Counting the municipalities on the tours …')}</p>
  {:else if goal && !goal.left}
    <Empty icon={Target} text={t('You have been in every municipality. Nothing is left to tick off.')} action={{ label: t('New ground'), href: '#/neuland' }} />
  {:else}
    <GemeindeRunde items={col.items} visited={col.visited} home={roundFrom} fromName={home ? shortPlace(home.name) || t('home|round') : null} sportKey={sport} windowKey={roundWin} />
    {#if sport === 'mtb'}
      {#if !ranked.length}
        <Empty icon={MapPin} text={win ? t('No tour in this time window brings a new municipality.') : t('No tour brings a new municipality.')} action={win ? { label: t('Any|tour'), onclick: () => setWin(null) } : { label: t('White spots nearby'), href: '#/trips/dreams?spots=1' }} />
      {:else}
        <h2 class="ng-h2" data-ng-list-h>{t('Tours from our list')}</h2>
        <ul class="cards" data-ng-list>
          {#each shown as r (r.tour.id)}
            {@const ends = endsOf(r.tour)}
            <li class="card ng-card" data-ng-tour={r.tour.id}>
              <a class="tl" href={`#/trips/vorschlaege/${r.tour.id}`}>
                <span class="ng-new" data-ng-fresh={r.fresh.length}><b>+{num(r.fresh.length)}</b> {tn(r.fresh.length, 'new municipality', 'new municipalities')}</span>
                <span class="th"><b>{r.tour.title}</b><small>{regionName(r.tour.region)} · {t(kindOf(r.tour))}{dayText(r) ? ` · ${dayText(r)}` : ''}</small></span>
                <span class="nums num"><span><Clock size={14} aria-hidden="true" />{hoursText(r.hours)}</span><span>{num(r.tour.km)} km</span><span>+{num(r.tour.up)} m</span>{#if r.tour.single}<span>{num(r.tour.single)} % {t('Single trail|tour')}</span>{/if}</span>
                {#if ends}<span class="why" data-ng-ends><MapPin size={14} aria-hidden="true" />{t('Start {from}, end {to}', { from: ends.from, to: ends.to })}</span>{/if}
                <span class="why names" data-ng-names>{namesOf(r.fresh)}</span>
                {#if r.trip}
                  <span class="why" data-ng-trip><TrainFront size={14} aria-hidden="true" />{t('Journey about {out} there', { out: minText(r.trip.out) })} {r.trip.back === r.trip.out ? t('and the same back') : t('and {back} back', { back: minText(r.trip.back) })}{#if !(r.tour.days > 1)}{' · '}{t('whole day about {h}', { h: hoursText(dayHours(r.hours, r.trip)) })}{/if} ({t('a rough guess')})</span>
                {/if}
              </a>
              <TourFahrplan tour={r.tour} home={roundFrom} fromName={home ? shortPlace(home.name) || null : null} />
            </li>
          {/each}
        </ul>
        {#if ranked.length > shownN}<ShowMore n={Math.min(MORE, ranked.length - shownN)} onclick={() => (shownN += MORE)} data-ng-more />{/if}
      {/if}
    {/if}
    <p class="next"><Compass size={14} aria-hidden="true" />{t('Next: plan the round or open a tour and keep it as a dream, or look at the white spots around your home.')} <a href="#/trips/dreams?spots=1">{t('White spots nearby')} ›</a></p>
  {/if}
  <p class="src">{t('Tours: © swisstopo, SchweizMobil («Mountainbikeland Schweiz»). A municipality counts when the line of the tour runs through it, the same way as in Neuland.')}</p>
</div>

<style>
  .ng { display: grid; gap: var(--sp-3); min-width: 0; align-content: start; }
  .ng-goal { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin: 0; color: var(--ink-2); }
  .ng-goal :global(svg) { flex: none; }
  .ng-gt { flex: 1 1 12em; min-width: 0; overflow-wrap: break-word; }
  .ng-goal a { margin-left: auto; }
  .pad { padding: var(--sp-3); }
  .ng-filter { display: grid; gap: var(--sp-2); }
  .gl { font-weight: 700; min-width: 6.5em; color: var(--ink-2); }
  .ng-h2 { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); }
  .grp { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
  .chip { min-height: var(--tap); padding: 0 var(--sp-3); border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--card); color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--accent-soft); color: var(--accent-ink); border-color: var(--accent); }
  .hint { display: flex; gap: 6px; align-items: flex-start; margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
  .cards { display: grid; gap: var(--sp-3); list-style: none; margin: 0; padding: 0; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
  .ng-card { padding: var(--sp-3); min-width: 0; }
  .ng-card { display: grid; gap: var(--sp-2); align-content: start; }
  .tl { display: grid; gap: 6px; color: inherit; text-decoration: none; min-width: 0; align-content: start; }
  .ng-new { font-size: var(--fs-section); color: var(--accent-ink); }
  .ng-new b { font-size: var(--fs-page); line-height: 1.1; }
  .th { display: grid; }
  .th b { overflow-wrap: break-word; }
  .th small { color: var(--ink-3); }
  .nums { display: flex; flex-wrap: wrap; gap: 4px 14px; color: var(--ink-2); }
  .nums span { display: inline-flex; gap: 4px; align-items: center; }
  .why { display: flex; gap: 6px; align-items: flex-start; color: var(--ink-2); font-size: var(--fs-small); overflow-wrap: break-word; min-width: 0; }
  .why :global(svg) { flex: none; margin-top: 3px; }
  .names { color: var(--ink); font-weight: 600; }
  .next { display: flex; gap: 6px; align-items: flex-start; margin: 0; color: var(--ink-2); flex-wrap: wrap; }
  .next :global(svg) { flex: none; margin-top: 4px; }
  .src { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
