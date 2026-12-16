<script>
  /**
   * Bikes (v0.21.0, Noah's answers 6a and 5): one page with a tab per view, Setup and Care.
   * The tab and the chosen bike live in the address (#/bikes?tab=care&bike=<id>), so a link,
   * the back button and a reload come back to the same place. The old #/care lands on Care.
   * v0.78.0 «Fünf Orte» 2: the tabs are the place's tabs on top (nav/PlaceTabs), with Masse.
   */
  import AreaTile from '../lib/ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  import BikeCards from '../lib/bikes/BikeCards.svelte';
  import PinnedLists from '../lib/merken/PinnedLists.svelte';
  import LinkedTodos from '../lib/merken/LinkedTodos.svelte'; // N3: the to-dos that belong to this bike
  import { parseBikesHash, bikesHash, sortBikes } from '../lib/bikes.js';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { activeBikes } from '../lib/bikeretire.js';
  import StandVelos from '../lib/stand/StandVelos.svelte'; // «Dein Stand in Zahlen» (Noah 24.11.2026 «b»): the three numbers of the area, content first
  import HintCard from '../lib/pageinfo/HintCard.svelte'; // Velos aufräumen: the «Einstieg» lives in the «?» window, no second help row on the page
  import SetupTab from '../lib/bikes/SetupTab.svelte';
  import CareTab from '../lib/care/CareTab.svelte';
  import Compare from '../lib/bikes/Compare.svelte';
  import Equipment from '../lib/bikes/Equipment.svelte';
  import ValuesPage from '../lib/bikes/ValuesPage.svelte';
  import ShopTab from '../lib/bikes/ShopTab.svelte';
  import KmImport from '../lib/care/KmImport.svelte';
  import StravaPage from '../lib/strava/StravaPage.svelte';
  import StravaCheck from '../lib/strava/StravaCheck.svelte';
  import SheetView from '../lib/bikes/SheetView.svelte';
  import AllHere from '../lib/ui/AllHere.svelte'; // «Alles hier»: every Velos function one tap away (Noah 03.11.2026 «1a»)
  import PageTiles from '../lib/sk/PageTiles.svelte'; // SK: the tile row at the page end
  import RigTab from '../lib/bikes/RigTab.svelte';
  import GarminPages from '../lib/bikes/GarminPages.svelte';
  import GarminPage from '../lib/bikes/GarminPage.svelte';
  import { t } from '../lib/i18n.svelte.js';
  import { ChevronRight } from '@lucide/svelte';
  import Abschnitte from '../lib/ui/Abschnitte.svelte'; // «Navigation verbessern» 5: «Abschnitte»-Knopf nach dem Scrollen
  import { lastBikeChoice, chooseBike } from '../lib/lastchoice.js';

  let route = $state(parseBikesHash(location.hash));
  $effect(() => {
    const read = () => {
      if (location.hash.startsWith('#/bikes') || location.hash.startsWith('#/care')) route = parseBikesHash(location.hash);
    };
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  });
  // Old links (#/care) and "open this bike" are written back as the plain address of the tab.
  $effect(() => {
    const want = bikesHash({ tab: route.tab, bike: route.bike, open: route.open, trip: route.trip, visit: route.visit, view: route.view, sheet: route.sheet, from: route.from, edit: route.edit, back: route.back, page: route.page, level: route.level });
    if (location.hash !== want && !route.open) history.replaceState(null, '', want);
  });

  /** Another bike chosen (a bike tab in Setup, a bike opened in Care): kept for the other tab. */
  function pickBike(id) {
    route = { ...route, bike: id, open: false };
  }
  // P3b 4a: the bike chosen last stays chosen on every Velos tab (an address with a bike names it)
  let lastBike = $state(lastBikeChoice());
  $effect(() => {
    if (route.bike) {
      chooseBike(route.bike);
      lastBike = route.bike;
    }
  });
  const shownBike = $derived(route.bike ?? lastBike);
  // «Alles hier»: the bike folder tiles open the bike chosen last, else the first bike
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const tileBike = $derived.by(() => {
    const list = sortBikes(activeBikes($bikesQ ?? []));
    return (list.find((b) => b.id === shownBike) ?? list[0])?.id ?? null;
  });
  const opened = () => (route = { ...route, open: false });
  // «Garmin-Seiten»: the Edge chosen on the pages list stays while you open a page and come back
  let garminDevice = $state('1040');
  // The parts of the bike page the «Sections» button lists (only the ones on the page are shown)
  const SECTIONS_BIKES = [
    { key: 'stand', label: t('Your standing in numbers'), sel: '#stand-velos' },
    { key: 'bikes', label: t('Your bikes'), sel: '[data-bikes-head]' },
    { key: 'care', label: t('Care and equipment'), sel: '#pa-h' },
    { key: 'bags', label: t('Bags'), sel: '#std-h' },
    { key: 'more', label: t('More'), sel: '#vm-h' },
  ];
</script>

<div class="bikes">
  <!-- Design-Refresh P7: «Velos» heads the bike page only; every sub-page (folder, care, import, workshop,
       equipment, compare) has its own path back and title (VeloHead). -->
  <!-- Impeccable Runde 2 (Setup 1): Setup has its own head «‹ Velo › {bike} › Setup» too -->
  {#if !(route.sheet && route.bike) && !['care', 'shop', 'compare', 'garmin', 'rig'].includes(route.tab)}
    <header class="head">
      <h1 class="title"><AreaTile place="bikes" />{t('My bikes|tab')}</h1>
      <!-- Gesamttest 20.10.2026 B7: on a phone Ausrüstung shares the slot of Velos; this quiet link replaces the switch Velos | Ausrüstung -->
      <a class="eqlink" href="#/equipment" data-equipment-link>{t('Equipment|place')}<ChevronRight size={16} aria-hidden="true" /></a>
      <!-- N1 «Neue Leiste» (Noah 20.10.2026 «2a»): Material belongs to Velos; on a phone it shares this slot -->
      <a class="eqlink" href="#/gear" data-gear-link>{t('Gear|place')}<ChevronRight size={16} aria-hidden="true" /></a>
      <!-- «Abschnitte» (Noah «d» 08.12.2026): a calm line in the head, right of «Material ›»; it scrolls away with the page and takes no row of its own (Handy-Dichte) -->
      <Abschnitte sections={SECTIONS_BIKES} inline />
    </header>
  {/if}
  {#if route.sheet && route.bike}
    <!-- v0.69.0 «Velo-Blätter»: one sheet of the bike's folder (or the whole folder) -->
    <SheetView bikeId={route.bike} sheet={route.sheet} from={route.from ?? null} />
  {:else if route.tab === 'compare' && route.view === 'all'}
    <!-- Bugfix Dateneingabe: «enter» on a sheet opens one value of its bike here, then goes back -->
    <Compare bikeId={route.bike} target={route.edit ?? null} back={route.back ?? null} from={route.from ?? null} />
  {:else if route.tab === 'compare' && route.view === 'enter'}
    <!-- «Bugfix Dateneingabe» D2–D4: every value of one bike on one page, «Next» goes to the next field -->
    <ValuesPage bikeId={shownBike} onbike={pickBike} />
  {:else if route.tab === 'compare'}
    <!-- v0.83.0 «Ausstattung» (A1–A5 a): every part of one bike in groups, «Compare bikes» one tap away -->
    <Equipment bikeId={shownBike} onbike={pickBike} />
  {:else if route.tab === 'rig'}
    <!-- UC3 (Noah 14.10.2026 «UC3-1-UC3-3 freigeben»): Setup per bike; &view=bags the bag plan, &view=log the setup log;
         Taschen-Setups TS2–TS4: &view=setup one setup, &view=compare two side by side, &view=table all -->
    <RigTab bikeId={shownBike} view={route.view ?? null} setupId={route.setup ?? null} a={route.a ?? null} b={route.b ?? null} onbike={pickBike} />
  {:else if route.tab === 'garmin' && route.page}
    <!-- «Garmin-Seiten» GA-A3 (Noah 14.10.2026): one model page in detail -->
    {#key route.page}<GarminPage bikeId={shownBike} profileId={route.view ?? null} pageId={route.page} />{/key}
  {:else if route.tab === 'garmin'}
    <!-- «Garmin-Seiten» GA-A2 (Noah 14.10.2026): the model pages of one Garmin profile of a bike -->
    <GarminPages bikeId={shownBike} profileId={route.view ?? null} bind:device={garminDevice} />
  {:else if route.tab === 'shop'}
    <ShopTab bikeId={shownBike} visitId={route.visit ?? null} onbike={pickBike} />
  {:else if route.tab === 'care' && route.view === 'strava'}
    <!-- v0.116.0 «Strava-Verbindung» (S1–S3): connect, the first fetch, the settings -->
    <StravaPage bikeId={route.bike} />
  {:else if route.tab === 'care' && route.view === 'strava-check'}
    <!-- v0.116.0 (S5): the rides from Strava that wait for a bike -->
    <StravaCheck bikeId={route.bike} />
  {:else if route.tab === 'care' && route.view === 'spick'}
    <!-- «Velo im Griff» #327: the workshop cheat sheet (torque, breakdowns); loaded only when opened -->
    {#await import('../lib/care/SpickPage.svelte') then m}<m.default bikeId={route.bike} />{/await}
  {:else if route.tab === 'care' && route.view === 'faq'}
    <!-- «Velo-FAQ» (Noah 19.10.2026): questions and answers with a wink; loaded only when opened -->
    {#await import('../lib/care/FaqPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'wear'}
    <!-- «Verschleiss» (Noah 20.10.2026): km per part, life, forecast, counter; loaded only when opened -->
    {#await import('../lib/care/WearPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'photos'}
    <!-- Paket VG «Das Velo im Griff» (Noah 20.10.2026); loaded only when opened -->
    {#await import('../lib/care/WearPhotos.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'sell'}
    <!-- Paket VG «Das Velo im Griff» (Noah 20.10.2026); loaded only when opened -->
    {#await import('../lib/care/SellPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'bikepack'}
    <!-- Paket VG «Das Velo im Griff» (Noah 20.10.2026); loaded only when opened -->
    {#await import('../lib/care/BikePackPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'stock'}
    <!-- Paket VG «Das Velo im Griff» (Noah 20.10.2026); loaded only when opened -->
    {#await import('../lib/care/StockPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'rounds'}
    <!-- Velo-Idee 76 «Werkstatt-Runden» (Noah 26.10.2026 «4a 5a»); loaded only when opened -->
    {#await import('../lib/werkstatt/RoundsPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'year'}
    <!-- Velo-Jahresrückblick (Noah 26.10.2026 «3a»); loaded only when opened -->
    {#await import('../lib/care/YearPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'season'}
    <!-- Velo einwintern (Noah 26.10.2026 «12a»); loaded only when opened -->
    {#await import('../lib/care/SeasonPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'templates'}
    <!-- «Velo im Griff» #1009: the part template per bike kind; loaded only when opened -->
    {#await import('../lib/care/TemplatePage.svelte') then m}<m.default bikeId={route.bike} />{/await}
  {:else if route.tab === 'care' && route.view === 'inspect'}
    <!-- «Velo-Inspektion» (Noah 19.10.2026): a bike's inspections, or one running (&level=); loaded only when opened -->
    {#await import('../lib/inspect/InspectPage.svelte') then m}{#key `${route.bike}:${route.level ?? ''}`}<m.default bikeId={route.bike} level={route.level ?? null} />{/key}{/await}
  {:else if route.tab === 'care' && route.view === 'km'}
    <!-- Sitemap K1 (Noah 24.11.2026): the ride ledger «Every km counts» on its own page, one tap from Bikes (was only in Care › More); loaded only when opened -->
    {#await import('../lib/care/KmBookPage.svelte') then m}<m.default bikeId={route.bike} />{:catch}<p class="quiet">{t('This page could not load. Please check the connection and try again.')}</p>{/await}
  {:else if route.tab === 'care' && route.view === 'import'}
    <!-- v0.68.0 «Q1 Jeder km zählt» (Q1.3 a): import rides, «Check» first, then per bike -->
    <KmImport bikeId={route.bike} />
  {:else if route.tab === 'care'}
    <CareTab bikeId={route.bike} open={route.open} tripId={route.trip ?? null} onbike={pickBike} onopened={opened} />
  {:else}
    <!-- «Dein Stand in Zahlen» (Noah 24.11.2026 «b»): what you came for, first; the help line follows -->
    <StandVelos />
    <HintCard page="velos" intro="velos" />
    <!-- Noah 06.11.2026 «2a» (Durchklick Etappe 4): the bikes first, «Alles hier» (the functions) under them -->
    <BikeCards bikeId={shownBike} onbike={pickBike} />
    <SetupTab bikeId={shownBike} more={route.open} onbike={pickBike} onopened={opened} />
    <PinnedLists place="bikes" />
    {#if shownBike}<LinkedTodos kind="bike" ref={shownBike} />{/if}
    <PageTiles page="bikes" extrasHint />
    <!-- Hilfen neu 1b (Noah 21.11.2026): «Alles hier» at the end of the page, as one line -->
    <AllHere area="bikes" vars={{ bike: tileBike }} />
  {/if}
</div>

<style>
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
    margin-bottom: 14px;
  }
  .eqlink {
    display: none;
  }
  @media (max-width: 719px) {
    /* P-1 (Noah 04.12.2026): room behind «Velos» for the star of the page (it lay on the tabs above), the two links keep to the right */
    .head {
      column-gap: 8px;
      /* «Meine Velos» is longer than «Velos»: the two links wrap to a second row on a phone; the rows stand close so the page does not get looser (Handy-Dichte) */
      row-gap: 0;
      margin-bottom: 8px;
    }
    .eqlink {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      min-height: var(--tap);
      margin-left: auto;
      padding: 0 4px;
      color: var(--ink-2);
      font: 500 var(--fs-small) / 1.3 var(--font-body);
      text-decoration: none;
    }
    .eqlink + .eqlink {
      margin-left: 0;
    }
  }
  .head .title {
    font-size: var(--fs-page);
    line-height: var(--lh-title);
    margin: 0;
  }
</style>
