<script>
  /**
   * Paket U «Bikepacking und Ultra-Rennen» (Noah 19.10.2026, ideas 1–40): Touren › Rennen (#/race).
   * The list of your races, a new race, and one race with its five parts (#/race/<tripId>/<part>).
   * A race is a trip; everything the race adds lives in the settings record 'races' (race.js).
   */
  import { Flag, Plus, ChevronRight, Upload } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import Crumb from '../lib/flow/kit/Crumb.svelte';
  import LazyPage from '../lib/nav/LazyPage.svelte';
  import RaceSheet from '../lib/race/RaceSheet.svelte';
  import Atlas from '../lib/race/Atlas.svelte';
  import Coming from '../lib/race/Coming.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import { db } from '../lib/db.js';
  import { newTrip } from '../lib/trips.js';
  import { racesQuery, saveRace } from '../lib/race/store.js';
  import { atlasQuery } from '../lib/race/atlas-store.js';
  import { comingItems } from '../lib/race/coming-lib.js';
  import { raceTrips, countdown } from '../lib/race/race.js';
  import { POI_CACHE } from '../lib/race/outside.js';
  import { raceRoute, raceHref } from '../lib/race/parts.js';
  import { makeSample, SAMPLE_ID } from '../lib/race/sample.js';
  import { putRace } from '../lib/race/store.js';
  import { startTour } from '../lib/tour/run.js';
  import { homeTrips } from '../lib/home/heute.js';
  import { localDay } from '../lib/localday.js';
  import { kurzdatum } from '../lib/kurzdatum.js';
  import { sayHere } from '../lib/pageinfo/here.svelte.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { t, tn, locale } from '../lib/i18n.svelte.js';
  import KoerperZeile from '../lib/koerper/KoerperZeile.svelte'; // «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden)
  import '../lib/race/race.css';

  let { hash = '' } = $props();
  const DETAIL = () => import('../lib/race/RaceDetail.svelte');
  const where = $derived(raceRoute(hash));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const racesQ = racesQuery();
  const atlasQ = atlasQuery();
  // the places from OpenStreetMap of every race (kept on this device) count for the supply check of «Kommende»
  const osmQ = liveQuery(() => db.meta.where('key').startsWith(POI_CACHE).toArray());
  const osmOf = (rows) => Object.fromEntries(rows.map((r) => [String(r.key).slice(POI_CACHE.length), Array.isArray(r.data) ? r.data : []]));
  const today = localDay();
  const list = $derived(raceTrips(homeTrips($tripsQ ?? []), $racesQ ?? {}, today));
  // «Kommende Rennen» (Noah 29.11.2026): the races of the app and the registered and favourite races of the race list, in one list
  const coming = $derived(comingItems({ trips: $tripsQ ?? [], races: $racesQ ?? {}, atlas: $atlasQ?.rows ?? [], today, t, osm: osmOf($osmQ ?? []) }));
  const others = $derived(homeTrips($tripsQ ?? []).filter((x) => !list.coming.includes(x) && !list.past.includes(x) && !x.skipped));
  // Impeccable-Gesamttest 04.12.2026 (Noah «1a 2a 3a», P-5): «How it works» is no second help line on the page any more; it
  // stands in the «?» window as «Good to know» (Content first: one closed line, «What you can do here»)
  $effect(() => (where ? undefined : sayHere({ more: [t('Bikepacking races and ultra rides: plan the strategy, know the route, ride with a calm head and learn afterwards.'), t('A race is one of your trips. Here it gets five parts: strategy, prepare, along the route, race mode and after the race.'), t('Everything is a suggestion: every number can be changed, every list is yours.'), t('The data: your route files and stops, your rides (Strava), OpenStreetMap, Open-Meteo and the Swiss timetable. Free, and only when you tap.')].join(' ') })));
  let tab = $state('coming'); // «C mit A» (Noah 24.11.2026): Kommende | Rennliste | Erledigt, like Mein Tag

  let draft = $state(null); // { title, startDate, days, bikeId, files }
  let pick = $state('');
  const openNew = () => (draft = { title: '', startDate: '', days: 7, bikeId: ($bikesQ ?? [])[0]?.id ?? '', files: null });
  const fileNames = $derived(draft?.files?.length ? [...draft.files].map((f) => f.name).join(', ') : '');
  async function create() {
    const title = draft.title.trim();
    if (!title) return t('Please give the race a name.');
    // «Rennen anlegen, Strecke laden» (Noah 14.12.2026 «ok so», 20.12.2026 «ja»): the route can come with the new race; then the route book makes itself
    let res = null;
    if (draft.files?.length) {
      const { readSectorFiles } = await import('../lib/race/files.js');
      try {
        res = await readSectorFiles(draft.files);
      } catch (err) {
        console.error(err);
        return t('These files could not be read. Are they GPX files?');
      }
      if (!res?.route) return t('No track found in these files.');
    }
    const bike = ($bikesQ ?? []).find((b) => b.id === draft.bikeId) ?? { id: '', name: '', setup: {} };
    const trip = newTrip({ title, startDate: draft.startDate || null, days: draft.days, bike }, await db.trips.toArray(), await db.items.toArray());
    await db.trips.add(trip);
    await saveRace(trip.id, { createdAt: new Date().toISOString() });
    if (res) {
      const [{ keepRouteFiles }, { bookAfterRoute }] = await Promise.all([import('../lib/race/routefiles.js'), import('../lib/routenbuch/autorun.svelte.js')]);
      await keepRouteFiles(trip.id, title, res);
      await bookAfterRoute(trip.id, res.route, title);
    }
    offerDone(res ? t('Race «{name}» created with its route ({km} km). The route book makes itself.|buch', { name: title, km: Math.round(res.route.km) }) : t('Race «{name}» created.', { name: title }));
    location.hash = raceHref(trip.id);
  }
  async function markRace() {
    if (!pick) return;
    await saveRace(pick, { createdAt: new Date().toISOString() });
    location.hash = raceHref(pick);
  }
  // Muster-Rennen (Noah «7b»): open it, or make it first
  const hasSample = $derived(!!($racesQ ?? {})[SAMPLE_ID] && ($tripsQ ?? []).some((x) => x.id === SAMPLE_ID));
  async function openSample(tour = false) {
    if (!hasSample) await makeSample({ db, newTrip, putRace, today, title: t('Sample race 1000'), tr: t });
    // making the sample takes a moment: someone who went elsewhere meanwhile stays there
    if (!location.hash.startsWith('#/race')) return;
    if (tour) return startTour('race');
    location.hash = raceHref(SAMPLE_ID);
  }
  // «No race yet» leads to the box «Make a trip a race» further down (Noah «1-5a» 18.12.2026, point 9)
  function toMark() {
    const h = document.getElementById('rc-mark-h');
    h?.scrollIntoView({ block: 'center' });
    document.querySelector('[data-race-pick]')?.focus({ preventScroll: true });
  }
  let asked = false;
  $effect(() => {
    // #/race?sample (from First steps and «What the app can do») opens the sample once
    if (!where && /[?&]sample\b/.test(hash) && $racesQ !== undefined && $tripsQ !== undefined && !asked) {
      asked = true;
      openSample(/[?&]tour\b/.test(hash));
    }
  });
  const dateOf = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' }) : t('no date yet'));
</script>

{#if where}
  {#key where.id}<LazyPage load={DETAIL} id={where.id} part={where?.part} box={hash.match(/[?&]box=([\w-]+)/)?.[1] ?? ''} />{/key}
{:else}
  <div class="rc" data-page="race">
    <Crumb path={[{ href: '#/trips', label: t('Trips|place') }]} here={t('Races')} />
    <!-- Gesamttest 20.10.2026 Design 1: the common page head (title, one line, one main button); the explanation of the page is in the «?» window (see sayHere above) -->
    <h1 class="rc-h1" tabindex="-1" data-page-title>{t('Races')}</h1>
    <!-- Impeccable-Test Rennen F6 (Noah «alle befunde» 29.12.2026): the views stand right under the title in all three, so the bar never jumps when you change the view; the one-line intro moved into the «?» window (Content first) -->
    {#if $tripsQ !== undefined}
      <div class="rc-tabs">
        <Seg label={t('Views of the races')} value={tab} options={[{ key: 'coming', name: t('Coming|races'), n: coming.length }, { key: 'list', name: t('Race atlas') }, { key: 'done', name: t('Finished|races'), n: list.past.length }]} onchange={(k) => (tab = k)} />
      </div>
    {/if}

    {#if tab !== 'list'}
      <div class="rc-acts">
        <button type="button" class="btn hi" onclick={openNew} data-race-new><Plus size={16} aria-hidden="true" />{t('New race')}</button>
        <!-- «Rennen detailliert planen» (Noah 27.10.2026 «1b»): the Rennen-Check of every race on its own page -->
        <a class="btn" href="#/racecheck" data-race-to-check>{t('Plan races in detail')}</a>
      </div>
    {/if}

    {#if $tripsQ !== undefined}
      {#if tab === 'coming'}
        {#if !coming.length && !list.past.length}
          <section class="rc-box rc-soft" data-race-empty>
            <h2 class="rc-h2"><Flag size={20} aria-hidden="true" /> {t('No race yet')}</h2>
            <p class="rc-text">{t('Create a race, or make one of your trips a race. Then load the route files and the stops of the organiser.')}</p>
            <p class="rc-note" data-race-empty-check>{t('Every race then gets its race check: packing from A to Z, target setup, basic list, sleep and one night.')}</p>
            <div class="rc-acts">
              {#if others.length}<button type="button" class="btn hi" onclick={toMark} data-race-empty-mark>{t('Make a trip a race')}</button>{/if}
              <button type="button" class="btn" onclick={() => (tab = 'list')} data-race-to-list>{t('Open the race atlas')}</button>
            </div>
          </section>
        {/if}
      {/if}
      <!-- P-5: «Your body today» stands under the next race, not before it -->
      {#if tab === 'coming' && coming.length}<Coming items={coming} bikes={$bikesQ ?? []} {today}>{#snippet afterHero()}<KoerperZeile where="race" {today} />{/snippet}</Coming>{/if}
      {#each [{ key: 'done', rows: list.past }] as g (g.key)}
        {#if tab === g.key && g.rows.length}
          <section class="rc-box" aria-label={t(g.key === 'coming' ? 'Coming|races' : 'Finished|races')}>
            <!-- Gesamttest 20.10.2026 C9: rows like the app's other lists (title, the date small, ›; the whole row is the link) -->
            <ul class="rowlist rc-races">
              {#each g.rows as tr (tr.id)}
                {@const cd = countdown(tr.startDate, today)}
                <li>
                  <a class="lrow" href={raceHref(tr.id)} data-race-row={tr.id}>
                    <span class="ic" aria-hidden="true"><Flag size={20} /></span>
                    <span class="m"><span class="t">{tr.title}</span><span class="s">{dateOf(tr.startDate)}{#if cd && cd.days > 0}{' '}· {tn(cd.days, 'in {n} day', 'in {n} days')}{/if}</span></span>
                    <ChevronRight class="chev" size={20} aria-hidden="true" />
                  </a>
                </li>
              {/each}
            </ul>
          </section>
        {/if}
      {/each}
      {#if tab === 'done' && !list.past.length}
        <section class="rc-box rc-soft" data-race-done-empty><p class="rc-text">{t('Races that are over stand here.')}</p></section>
      {/if}
      <div hidden={tab !== 'list'}><Atlas trips={$tripsQ ?? []} bikes={$bikesQ ?? []} ondone={() => (tab = 'coming')} /></div>
      {#if tab === 'coming'}
      {#if coming.length || list.past.length}
        <div class="rc-acts rc-tolist"><button type="button" class="btn" onclick={() => (tab = 'list')} data-race-to-list>{t('Open the race atlas')}</button></div>
      {/if}
      <!-- Impeccable: the sample race comes after your own races, not above them -->
      <section class="rc-box rc-soft" data-race-sample-offer>
        <h2 class="rc-h2">{t('Sample race')}</h2>
        <p class="rc-text">{t('A made-up 1000 km race with 11 sectors, a depot and gaps: see what the app can do and what you can change, with small tasks.')}</p>
        <div class="rc-acts">
          <button type="button" class="btn" onclick={() => openSample(false)} data-race-sample-open>{t('See the sample race')}</button>
          <button type="button" class="btn sm" onclick={() => openSample(true)} data-race-sample-tour>{t('Show me around')}</button>
        </div>
      </section>
      {#if others.length}
        <section class="rc-box" aria-labelledby="rc-mark-h">
          <h2 id="rc-mark-h" class="rc-h2">{t('Make a trip a race')}</h2>
          <p class="rc-note">{t('The trip stays as it is; it gets the race parts on top.')}</p>
          <div class="rc-inline">
            <select class="inp" bind:value={pick} aria-label={t('Trip')} data-race-pick>
              <option value="">{t('Choose a trip')}</option>
              {#each others as tr (tr.id)}<option value={tr.id}>{tr.title}{tr.startDate ? ` · ${kurzdatum(tr.startDate)}` : ''}</option>{/each}
            </select>
            <button type="button" class="btn" disabled={!pick} onclick={markRace}>{t('Make it a race')}</button>
          </div>
        </section>
      {/if}
      {/if}
    {/if}
  </div>
{/if}

{#if draft}
  <RaceSheet title={t('New race')} onsave={create} onclose={() => (draft = null)} saveLabel={t('Create')}>
    <label class="rc-lab">{t('Name of the race')}<input class="inp" bind:value={draft.title} maxlength="80" placeholder={t('e.g. Alpine race 2027')} data-race-title /></label>
    <label class="rc-lab">{t('Start day')}<input class="inp" type="date" bind:value={draft.startDate} data-race-date /></label>
    <label class="rc-lab">{t('Days you plan for')}<input class="inp rc-num" type="number" min="1" max="40" bind:value={draft.days} /></label>
    {#if ($bikesQ ?? []).length}
      <label class="rc-lab">{t('Bike')}
        <select class="inp" bind:value={draft.bikeId}>
          {#each $bikesQ as b (b.id)}<option value={b.id}>{b.name}</option>{/each}
        </select>
      </label>
    {/if}
    <div class="rc-lab">{t('Route (GPX, optional)|buch')}
      <label class="btn" data-race-new-route>
        <Upload size={16} aria-hidden="true" />{fileNames ? t('Other route files|buch') : t('Choose the route files|buch')}
        <input type="file" accept=".gpx" multiple hidden onchange={(e) => (draft.files = e.currentTarget.files?.length ? e.currentTarget.files : null)} />
      </label>
      {#if fileNames}<small class="rc-note" data-race-new-files>{fileNames}</small>{/if}
    </div>
    <p class="rc-note">{t('The race becomes a trip with a packing list from your last trip on this bike.')} {t('With the route, the route book makes itself at once; you can also load it later under «Prepare».|buch')}</p>
  </RaceSheet>
{/if}
