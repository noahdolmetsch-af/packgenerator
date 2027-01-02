<script>
  /**
   * v0.46.1 (Noah: «Touren» opened the last trip at Packen): #/trips, the calm overview of all trips
   * behind «Touren». #/pack and #/pack?… still open a trip directly.
   * v0.78.0 «Fünf Orte» 2 / «Übergänge 2»: the Touren page proper (tiles grouped by state).
   * v0.102.0 Design-Refresh P4 «Touren» (T1): the count line, «Weitermachen», the Wetter-Fenster, the best values.
   * v0.126.0 TZ-1 «Zustand sichtbar»: the three trip states (tripstate.js) with their pills and chips.
   * SN4g–SN4i «Touren-Seite, Runde 2» (mockups seiten-neu-touren-2, Noah 13.10.2026 22:24 «SN4g–SN4i
   * freigegeben»; answers 1b 2 3b 4a 5a 6 7 8 and 1a / 2b of the second round). The page from top to bottom:
   *   - the narrow band «Packmodus» above everything (two states: a pack draft exists / nothing open);
   *   - «Geplant»: a short list of the planned trips, the next first, with the packing bar;
   *   - «Abgeschlossene Touren»: all trips of the period by month (12 Monate / year / Alle), the state chips,
   *     «Filter» (FL1–FL8, touren/FilterSheet.svelte) with the active filters as chips to tap away and the
   *     saved ones as «Meine Filter» right above the list. Every row carries its values: Fahrzeit,
   *     Verstrichen, Ø Tempo, Ø and max. Puls, Wetter, Temp.; with a power meter also Ø and max. Leistung
   *     and NP, without one a quiet «ohne Wattwerte». A row with a Rückblick is highlighted, one without is
   *     grey and keeps «Bewerten» / «Kurz bewerten». On a phone every trip is a card.
   *   - «In Zahlen» (review/InZahlen.svelte, tours): five groups, all open, a jump bar; they follow the
   *     period, chips and filters, except «Zum Vorjahr».
   *   - «Weiter»: the tiles DG-O1 Gute Tage (never filtered), DG-O2 Offene Rückblicke and DG-O5 Karte aller
   *     Touren (both follow the filters), touren/TourTiles.svelte.
   * AT1 «Abgeschlossene Touren aus Strava» (mockup AT1, Noah 14.10.2026 21:19 «1a 2a 3b 4b at1 freigeben»):
   * «Abgeschlossene Touren» is now every Strava activity with its values (touren/Activities.svelte); the
   * trips packed in the app follow as «Packmodus» (the name instead of «App-Touren»), the only place to rate.
   * Their rows keep their values (Noah 14.10.2026 «1-5a», answer 4a of the release inventory: ride time,
   * heart rate, power, weather and temp. stay) and add the things packed and the Strava activity of the trip.
   * Gone from here: «Weitermachen», the tile groups, the legend «Drei Zustände», the best values (now in
   * «Rekorde und Vergleich») and the Wetter-Fenster (now DG-O1). Health values only to look at.
   * 0.163.0 «Handy kurz» (Durchklick 2, Noah 15.10.2026 «freigabe», answers 1 «wo sinnvoll» and 2b): on a phone
   * the page is at most three screens. «Abgeschlossene Touren» and «Packmodus» show their newest five rows,
   * then «Show n more»; a row's values are one grey line (2b), a missing value is left out; «ohne Route», the
   * things packed, the legend, the notes and the pill «im Packmodus» under the band go; «In Zahlen» and «Weiter» are one closed line. A computer
   * keeps the page as before.
   * Gesamttest 20.10.2026 B3 (Noah «3a»): Übersicht shows your trips first: the band, «Geplant» and the trips with a
   * packing list («Mit Packliste», the word «Packmodus» is gone), then one quiet row «Fahrten aus Strava · n ›». The
   * Strava activities with their filters, tiles, map and calendar moved to their own tab «Fahrten» (#/trips/rides,
   * sub 'rides'), the same page with only that list. B4: the band no longer repeats a pack draft that stands in «Geplant»;
   * its card there carries «wird gepackt · Packen öffnen ›».
   */
  import AreaTile from '../lib/ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  import LiveLabel from '../lib/live/LiveLabel.svelte';
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import AllHere from '../lib/ui/AllHere.svelte';
  import PasstHier from '../lib/ui/PasstHier.svelte'; // «Werkzeuge hier»: the tools of a tour (Noah «2b» 01.01.2027)
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import { sayHere } from '../lib/pageinfo/here.svelte.js';
  import { racesQuery } from '../lib/race/store.js';
  import { raceTrips } from '../lib/race/race.js';
  import ZweiWege from '../lib/touren/ZweiWege.svelte'; // «Zwei grosse Wege» (Noah «1-5a» 02.01.2027): Neue Tour und Vorschläge open Touren
  import PlanNext from '../lib/touren/PlanNext.svelte'; // «Eine Liste» (Noah «4a» 07.12.2026): the main button of a planned trip says its next step
  import { komootFindUrl } from '../lib/komoot.js';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import { liveQuery } from 'dexie';
  import Skeleton from '../lib/ui/Skeleton.svelte';
  import { db } from '../lib/db.js';
  import { tripsOverview } from '../lib/tripsoverview.js';
  import { stateExtra } from '../lib/tripstate.js';
  import { stateExtraText } from '../lib/tripstatetext.js';
  import TripState from '../lib/ui/TripState.svelte';
  import FrageTour from '../lib/trip/FrageTour.svelte'; // Noah 21.12.2026 «1b»: «Bist du gefahren?» on the card of an unanswered trip
  import Profile from '../lib/ui/Profile.svelte'; // HP4
  import RouteShape from '../lib/touren/RouteShape.svelte'; // Paket E 23: the shape of the route
  import { shapeOf } from '../lib/touren/streckenform.js';
  import StateChips from '../lib/ui/StateChips.svelte';
  import Btn from '../lib/ui/Btn.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import TripTable from '../lib/touren/TripTable.svelte';
  import { savedView, saveView } from '../lib/listtable.js';
  import Empty from '../lib/ui/Empty.svelte';
  import SoSiehts from '../lib/firststart/SoSiehts.svelte';
  import { tripWays } from '../lib/touren/wege.js'; // UI-Prüfung T2: the ways on a planned trip's card
  import { overviewCounts, weatherWindow, packBand, tileRows, rideBand, PACK_HREF } from '../lib/touren.js';
  import { homeForecast } from '../lib/home-weather.js';
  import { toWx, forecastForTrip } from '../lib/weather.js';
  import TourSymbol from '../lib/touren/TourSymbol.svelte';
  import BereitRing from '../lib/touren/BereitRing.svelte';
  import { tourArt, bereit } from '../lib/touren/tourart.js';
  import { HOME_PLACE } from '../lib/know.js';
  import { switchTrip, openNew, openTrip, newTrip, RIDES_HREF } from '../lib/nav.js';
  import KomootSign from '../lib/komoot/KomootSign.svelte'; // SN1d (answer 3b)
  import { TEMPLATES_KEY, templateUse } from '../lib/templates.js';
  import { riddenTrips } from '../lib/trips.js';
  import { planAgain } from '../lib/trip/ending.js';
  import { localDay } from '../lib/localday.js';
  import { tidyAllTitles } from '../lib/touren/titel.js';
  import { t, tn, num, locale } from '../lib/i18n.svelte.js';
  import { stravaName } from '../lib/stravanames.js';
  import Help from '../lib/ui/Help.svelte';
  import { FIELD_HELP } from '../lib/daumen.js'; // FE14
  import { ChevronRight, ChevronDown, Route, Upload, Flag, Star, Bookmark, X, Zap, ZapOff, Info, Calendar, Backpack, Search, Activity, ExternalLink } from '@lucide/svelte';
  // SN4g: the rows, their values and the filters
  import { loadReview } from '../lib/review/load.js';
  import { tripFacts, periodOf, withActs } from '../lib/review/rueckblick.js';
  import { factStates, factCounts, matchesState, waitingCount, ridesLine } from '../lib/review/state.js';
  import { testTrips } from '../lib/home/heute.js';
import { listTrips, hiddenExamples, findDoubles, joinedGroups, extraCount, shortTimeS, testLooking } from '../lib/touren/aufraeumen.js';
import DoppelteSheet from '../lib/touren/DoppelteSheet.svelte';
import AufraeumKarte from '../lib/touren/AufraeumKarte.svelte';
import ZeilenMenu from '../lib/touren/ZeilenMenu.svelte';
import { isPreparing } from '../lib/pack/packkarten.js';
import { normState, skKey } from '../lib/sk/tiles.js';
  import TestDataSheet from '../lib/testdata/TestDataSheet.svelte';
  import { loadPastActs, zonesOf, zoneValues } from '../lib/review/actdata.js';
  import { rowValues, linesOf, routeMap } from '../lib/review/inzahlen.js';
  import { TOUR_VIEW_KEY } from '../lib/review/pastcols.js';
  import { tourViewOf, bikeOfRow } from '../lib/review/tourzahlen.js';
  import { n0, n1, temps, dates, monthLong, rainText, DASH } from '../lib/review/fmt.js';
  import { TOURS_KEY, KINDS, toursOf, emptyFilter, normFilter, filterRows, activeChips, withoutChip, kindOf, sameFilter, saveFilter, dropFilter, choiceCounts } from '../lib/touren/filter.js';
  import TourBar from '../lib/touren/TourBar.svelte';
  import { wordRows, kindCounts, yearsOf, yearPeriod } from '../lib/touren/tourbar.js';
  import InZahlen from '../lib/review/InZahlen.svelte';
  import PackBand from '../lib/touren/PackBand.svelte';
  import FilterSheet from '../lib/touren/FilterSheet.svelte';
  import { saveActFilter } from '../lib/touren/actfilter.js';
  import { TOUR_GROUPS_KEY, TOUR_PAGE_KEY, pageOpts, linesOf as tourLines, tourHref } from '../lib/touren/tour.js';
  import { joinTour, restoreGroups, setHidden } from '../lib/touren/touredit.js';
  import RenameSheet from '../lib/ui/RenameSheet.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import TourTiles from '../lib/touren/TourTiles.svelte';
  import NextRaceRow from '../lib/race/NextRaceRow.svelte'; // Alles fertig: «Dein Rennen» oben in Touren
  import DreamNowRow from '../lib/dreams/DreamNowRow.svelte'; // «Träume und Neuland»: a dream that fits now
  // AT1: the Strava activities
  import Activities from '../lib/touren/Activities.svelte';
  import { tourRows, stravaOfTrip, inPeriodRows } from '../lib/touren/aktivitaeten.js';
  import { loadActsLite } from '../lib/review/actdata.js';
  import { phone, cols12 } from '../lib/media.svelte.js';
  import { PHONE_ROWS, TOUR_ROWS, nextRows, capGroups } from '../lib/touren/kurz.js';
  import { untrack, tick } from 'svelte';
  import { ftpEstimate } from '../lib/training.js';
  import { zones } from '../lib/strava/zones.svelte.js';
  import { strava } from '../lib/strava/client.svelte.js';
  import { actHref } from '../lib/strava/acthref.js';
  import '../lib/review/review.css';
  import AreaIntro from '../lib/intro/AreaIntro.svelte';

  import OldTripsSports from '../lib/trip/OldTripsSports.svelte';
  import '../lib/sports.css';
  import { oldTripSuggestions, OLD_TRIPS_DONE, oldTripsLater } from '../lib/sports.js';

  // Gesamttest 20.10.2026 B3: sub 'rides' is the tab «Fahrten» (#/trips/rides), the Strava activities on their own
  let { sub = '' } = $props();
  const onRides = $derived(sub === 'rides');
  // the two lines that stood above the list now sit in the «?» window (Gut zu wissen), where this page says what it holds
  $effect(() => (onRides ? sayHere({ more: t('This is everything Strava recorded, each ride with all its values: tap one for its laps, splits per km and segment times. Your trips with a packing list are under Trips.') }) : undefined));
  const tripsQ = liveQuery(() => db.trips.toArray());
  // Paket H «3a und b»: the trips as an editable table, remembered on this device
  let tableOn = $state(savedView('trips') === 'table');
  const setTable = (on) => ((tableOn = on), saveView('trips', on ? 'table' : 'list'));
  // «Computer-Breite» (Noah 26.10.2026 «1a»): from 1200 px a right column that goes along while you scroll
  const side = $derived(cols12.matches && !phone.matches);
  // «Design-Potenzial» (Noah «1-5a» 05.12.2026, Bereich 4): on a phone, with trips, the list is first; the race row, the dream row and the filter come after it
  const railBelow = $derived(phone.matches && !!view && !view.empty && !onRides);
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const ridesQ = liveQuery(() => db.rides.toArray());
  const placeQ = liveQuery(() => db.settings.get(HOME_PLACE));
  // v0.143.0 WS3a (Release-Analyse F5, Noah 14.10.2026 «ws1-ws7 freigeben»): start quickly again, like the last
  // trip ridden or from the two templates used last; «All templates» leads on.
  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const loaded = $derived(!!$tripsQ && !!$debriefsQ);
  const today = localDay();
  const hasRidden = $derived(riddenTrips($tripsQ ?? [], today).some((x) => x.bikeId));
  const recentTpls = $derived(
    ($tplQ?.value ?? [])
      .filter((x) => !x.archivedAt)
      .map((tp) => ({ tp, use: templateUse(tp, $tripsQ ?? [], today) }))
      .filter((r) => r.use.n)
      .sort((a, b) => (b.use.last ?? '').localeCompare(a.use.last ?? ''))
      .slice(0, 2),
  );
  // SA3 (Noah 14.10.2026 «SA1–SA3 freigegeben», «4b»): once, a sport for the old bike trips (sports.js).
  // A quiet band opens the window («nothing jumps by itself», app rules 14.10.2026); «Später» hides it
  // until the app is opened again, «Alle übernehmen» for good.
  const bikesQ = liveQuery(() => db.bikes.toArray());
  let routeFinden = $state(false); // «Find a route» (Noah 30.11.2026 «1a»)
  const oldDoneQ = liveQuery(() => db.settings.get(OLD_TRIPS_DONE).then((r) => r ?? null));
  let oldLater = $state(oldTripsLater.v);
  const oldRows = $derived(loaded && $bikesQ && $oldDoneQ !== undefined && !$oldDoneQ?.value && !oldLater ? oldTripSuggestions($tripsQ, $bikesQ) : []);
  // the rows are fixed while the window is open (a trip saved meanwhile does not move them)
  let shownRows = $state(null);
  const rides = $derived($ridesQ ?? []);
  // 0.161.0 (Bugfixes 0.132.2 B1, Noah 1b + H3a): trips with the «Test trip» switch count nowhere, as on Today
  const view = $derived(loaded ? tripsOverview(listTrips($tripsQ, { showExamples }), $debriefsQ, today, rides) : null);
  const hiddenTests = $derived(testTrips($tripsQ ?? []).length);
  // «Touren-Liste aufräumen» (Noah 23.11.2026): the made-up trips of the first start stay out once there are real ones,
  // doubled trips are suggested for joining (nothing by itself), the details of a row open on a tap
  let showExamples = $state(false);
  let doublesOpen = $state(false);
  const nExamples = $derived(hiddenExamples($tripsQ ?? []));
  const doubles = $derived($tripsQ ? findDoubles($tripsQ, $debriefsQ ?? []) : []);
  const nDoubled = $derived(extraCount(doubles));
  const testRows = $derived(testLooking($tripsQ ?? []));
  // «Eine Liste» (Noah «4a» 07.12.2026): a trip that is being prepared has its main button in its row of «Geplant» (it stood as a card
  // «Packing» on top before), so the row has no second «Open packing»
  const racesQ = racesQuery();
  const raceIds = $derived(new Set(raceTrips($tripsQ ?? [], $racesQ ?? {}, today).coming.map((x) => x.id)));
  const preparing = (r) => r.kind === 'trip' && isPreparing(byId[r.tripId], today);
  const nJoined = $derived(joinedGroups($tripsQ ?? []).reduce((s, g) => s + g.ids.length, 0));
  let openRows = $state(new Set());
  const toggleRow = (id) => {
    const next = new Set(openRows);
    next.has(id) ? next.delete(id) : next.add(id);
    openRows = next;
  };
  let tidyOpen = $state(false);
  // E2-003: the counts of «ridden» and «waiting for review» come from the second query (dataQ below); before it is
  // there they read «0 ridden». The line shows only when both queries are in.
  const counts = $derived(overviewCounts(view));
  const byId = $derived(Object.fromEntries(($tripsQ ?? []).map((x) => [x.id, x])));
  const debriefOf = $derived(Object.fromEntries(($debriefsQ ?? []).map((d) => [d.tripId, d])));
  const extraOf = (r) => stateExtraText(stateExtra(r.tstate, { trip: byId[r.tripId], debrief: debriefOf[r.tripId] ?? null, today }));

  /* ---- SN4g: the page record (saved filters, the band) ---- */
  const tilesQ = liveQuery(() => db.settings.get(skKey('trips')));
  const toursQ = liveQuery(() => db.settings.get(TOURS_KEY));
  const tours = $derived(toursOf($toursQ?.value));
  const saveTours = (patch) => db.settings.put({ key: TOURS_KEY, value: { ...$state.snapshot(tours), ...patch, at: new Date().toISOString() } });

  /* ---- SN4g: the Packmodus band and «Geplant» ---- */
  const current = (() => {
    try {
      return localStorage.getItem('pack.currentTrip');
    } catch {
      return null;
    }
  })();
  const plan = $derived(view?.plan ?? []);
  const band = $derived(packBand(plan, $tripsQ ?? [], current));
  const bandRow = $derived(band.state === 'draft' ? band.row : null);
  // Impeccable 18.10.2026 (Touren 1): while a trip is on the way the band shows it; the pack draft moves
  // to its row in «Geplant» (the pill «im Packmodus» there becomes the way into Packmodus)
  const ride = $derived(rideBand(plan, $tripsQ ?? [], today));
  const PLAN_SHORT = 3;
  let planAll = $state(false);
  // «Laufende Tour nur im Banner» (Noah «3a» 12.12.2026): a trip that is on the way stands in the band on top and not a second time in «Geplant»
  const rideOnTop = $derived(!!ride && !onRides && !!view && !view.empty && tours.band !== 'hidden');
  const planList = $derived(rideOnTop ? plan.filter((r) => r.tripId !== ride.tripId) : plan);
  const planShown = $derived(planAll ? planList : planList.slice(0, PLAN_SHORT));
  // Gesamttest 20.10.2026 B4: a pack draft whose trip stands in «Geplant» is not said twice; its card leads into Packen
  const draftInPlan = $derived(!!bandRow && planShown.some((r) => r.tripId === bandRow.tripId));
  const topBand = $derived(ride ?? (draftInPlan ? null : band));
  const bandShown = $derived(!onRides && !!view && !view.empty && tours.band !== 'hidden' && !!topBand);
  // Paket D (Noah 18.10.2026 «1b»): on a phone «Schnell starten» is one line in the head of «Geplant» (where «New trip»
  // sits on a computer); a tap opens its buttons. So Touren stays within three phone screens (Handy kurz).
  let quickOpen = $state(false);
  const quickShown = $derived(!phone.matches || quickOpen);
  const pct = (s) => (s?.total ? Math.round((100 * (s.done ?? 0)) / s.total) : null);
  const go = (r) => switchTrip(r.tripId, r.go.href);
  const tripDays = (id) => Math.max(1, Number(byId[id]?.days) || 1);
  const thisYear = String(new Date().getFullYear());
  const day = (iso) => {
    if (!iso) return t('No date set');
    const y = iso.slice(0, 4) !== thisYear ? { year: 'numeric' } : {};
    return new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', ...y });
  };
  // «Tour-Karte mit Symbol» (Noah «1-5a» 13.12.2026): the weather of the saved forecast joins the plan line (no new line), only when the trip has one
  const wxText = (id) => {
    const w = byId[id]?.forecast ? toWx(forecastForTrip(byId[id])) : null;
    return w ? `${w.min}–${w.max}°` : '';
  };
  const planLine = (r) => [day(r.date), tn(tripDays(r.tripId), '{n} day', '{n} days'), r.bike, wxText(r.tripId)].filter(Boolean).join(' · ');

  /* ---- SN4g: the finished trips (the same rows as Vergangene Touren, review/rueckblick.js) ---- */
  const dataQ = liveQuery(() => loadReview(db));
  // 0.161.0 B1 (Noah 1b): no archived and no test trips, the same trips as Today and the Rückblick
  const facts = $derived($dataQ ? tripFacts({ ...$dataQ, trips: listTrips($dataQ.trips, { showExamples }), today }) : []);
  const states = $derived($dataQ ? factStates(facts, { debriefs: $dataQ.debriefs, rides: $dataQ.rides, today }) : {});
  const bikes = $derived($dataQ?.bikes ?? []);
  const bikeName = $derived(Object.fromEntries(bikes.map((b) => [b.id, b.name])));
  // SN4g: wire to training.js when the Training PR lands (the activities: power, NP, moving and elapsed time)
  const moreQ = liveQuery(async () => {
    const [acts, entries, zones] = await Promise.all([loadPastActs(db), db.kmBook.toArray(), zoneValues(db)]);
    return { acts, entries, zones: zonesOf(zones, entries, acts) };
  });
  const vals = $derived($dataQ && $moreQ ? Object.fromEntries(facts.map((r) => [r.id, rowValues(r, { acts: $moreQ.acts, entries: $moreQ.entries, bikes, bounds: $moreQ.zones?.bounds ?? null })])) : {});

  /* ---- AT1: «Abgeschlossene Touren» = every Strava activity; a trip of the Packmodus marks its own ---- */
  // Tempo (05.12.2026): the list reads the activities without their raw curves (the summary table); the page of ONE ride reads the full row
  const actsQ = liveQuery(() => loadActsLite(db));
  const acts = $derived($actsQ ?? []);
  const packed = $derived(facts.filter((r) => r.kind === 'trip' && r.trip && (states[r.id]?.state === 'done' || states[r.id]?.state === 'rated')).map((r) => ({ trip: r.trip, state: states[r.id].state })));
  // Tour-Seite (Noah 19.10.2026 «4 beides 5a»): joined tours, hidden ones (shown on demand), the list view, the lines
  const groupsQ = liveQuery(() => db.settings.get(TOUR_GROUPS_KEY));
  const tourGroups = $derived(Array.isArray($groupsQ?.value) ? $groupsQ.value : []);
  const pageQ = liveQuery(() => db.settings.get(TOUR_PAGE_KEY));
  const tourOpts = $derived(pageOpts($pageQ?.value));
  const actRows = $derived(tourRows(acts, { packed, kmBook: $moreQ?.entries ?? [], bounds: zones.bounds, ftp: ftpEstimate(acts, today), groups: tourGroups, showHidden: true }));
  const actById = $derived(new Map(acts.map((a) => [String(a.id), a])));
  // UI-Test T6 (G2-05): a trip row takes km, Hm and its line from its Strava rides too, as the tour page
  // does, so «ohne Strecke · – km» only shows when there is really nothing
  const lineOfRow = (r) => tourLines(r.actIds.map((id) => actById.get(String(id))).filter(Boolean));
  let joining = $state(null); // the rows to join (5a), while the name is asked
  async function join(name) {
    const ids = joining.flatMap((r) => r.actIds);
    const { before } = await joinTour(db, ids, name);
    offerDone(t('Joined into «{name}».', { name }), () => restoreGroups(db, before));
  }
  async function hideRows(list, hidden = true) {
    const before = list.map((r) => ({ r, was: !!r.hidden }));
    for (const r of list) await setHidden(db, { kind: r.grp ? 'g' : 'a', id: r.grp ? r.grp.id : r.actIds[0] }, hidden);
    offerDone(hidden ? tn(list.length, '{n} hidden.', '{n} hidden.') : tn(list.length, '{n} shown again.', '{n} shown again.'), async () => {
      for (const { r, was } of before) await setHidden(db, { kind: r.grp ? 'g' : 'a', id: r.grp ? r.grp.id : r.actIds[0] }, was);
    });
  }
  const stravaOf = (r) => (r.kind === 'trip' && r.trip ? stravaOfTrip(r.trip, acts, $moreQ?.entries ?? []) : { n: 0, name: '', list: [] });

  let mode = $state('12m');
  const year = today.slice(0, 4);
  const PERIODS = $derived([
    { key: '12m', name: t('12 months') },
    { key: 'year', name: year },
    { key: 'all', name: t('All|period') },
  ]);
  // «Ein Filter auf Touren» (Noah 26.11.2026 «Ja», «a»): the field and the four buttons on top filter this list; a chosen calendar year
  // takes the place of the period (12 months, this year, all) until one of those is tapped
  let word = $state('');
  let yearSel = $state('');
  const period = $derived(yearSel ? yearPeriod(yearSel, today) : periodOf(mode, today));
  const inPeriod = $derived(facts.filter((r) => (!period.from || r.start >= period.from) && r.start <= period.to));
  let st = $state('all');
  let filter = $state(emptyFilter());
  const ctx = $derived({ bikeOf: (r) => bikeOfRow(r, vals), wattsOf: (r) => !!vals[r.id]?.watts });
  // «Touren neu ordnen» (Noah «a» 14.12.2026, Zahlen-Abgleich 20.12.): «gefahren in 12 Monaten» zählt Touren, wie Rückblick und Tabelle (ridesLine in review/state.js); hochgeladene Fahrten ohne Tour stehen in der Liste, zählen hier nicht mit
  const stCounts = $derived({ ...factCounts(inPeriod, states), done: waitingCount(inPeriod, states), trips: inPeriod.filter((r) => r.kind === 'trip').length });
  // «Touren-Liste aufräumen»: the open debriefs stand once at the top. On a computer that is the tile «Offene Rückblicke»;
  // while it is hidden, and on a phone, the line under the title is the way (no button on every row any more).
  const openTop = $derived(!phone.matches && !normState($tilesQ?.value).hidden.includes('o2'));
  const rows = $derived(wordRows(filterRows(inPeriod, filter, ctx), word, rowBike).filter((r) => matchesState(states, r.id, st)));
  const barCounts = $derived(choiceCounts(inPeriod, ctx));
  const barKinds = $derived(kindCounts(inPeriod, KINDS));
  const barYears = $derived(yearsOf(facts));
  const chips = $derived(activeChips(filter, bikeName));
  const filtered = $derived(chips.length > 0 || st !== 'all' || !!word.trim() || !!yearSel);
  const filterWords = $derived([...(st !== 'all' ? [t(st === 'rated' ? 'Rated|state' : 'Completed|state')] : []), ...(yearSel ? [yearSel] : []), ...(word.trim() ? [`«${word.trim()}»`] : []), ...chips.map((c) => t(c.label, c.vars))].join(', '));
  let sheet = $state(false);
  const clearAll = () => {
    filter = emptyFilter();
    st = 'all';
    word = '';
    yearSel = '';
  };
  const setSaved = (s) => (filter = sameFilter(filter, s.f) ? emptyFilter() : normFilter(s.f));

  /** Month groups, newest first: [{ month, rows }]. */
  const groups = $derived.by(() => {
    const out = [];
    for (const r of rows) {
      const m = r.start.slice(0, 7);
      if (out.at(-1)?.month !== m) out.push({ month: m, rows: [] });
      out.at(-1).rows.push(r);
    }
    return out;
  });
  /* ---- 0.163.0 «Handy kurz»: five rows first on a phone, the values as one grey line ---- */
  let doneAll = $state(false);
  let extrasOpen = $state(false);
  // «Alles hier» › «In numbers»: #/trips?numbers opens «In Zahlen» (on a phone behind one line) and goes there
  function numbersFromHash() {
    if (!/[?&]numbers\b/.test(location.hash)) return;
    extrasOpen = true;
    tick().then(() => setTimeout(() => document.getElementById('iz-h')?.scrollIntoView({ block: 'start' }), 50));
  }
  $effect(() => {
    numbersFromHash();
    addEventListener('hashchange', numbersFromHash);
    return () => removeEventListener('hashchange', numbersFromHash);
  });
  let packOpen = $state(false);
  // UI-Prüfung T2: «4 warten auf deinen Rückblick» shows exactly those trips (the chip «Abgeschlossen» of the list)
  async function showWaiting() {
    st = 'done';
    packOpen = true;
    await tick();
    document.getElementById('trips-done')?.scrollIntoView({ block: 'start' });
  }
  // Noah 27.12.2026 «Link zu allen gefahrenen Touren»: «19 Touren gefahren in 12 Monaten» opens the list with exactly those trips, no filter left on
  async function showAllRidden() {
    clearAll();
    packOpen = true;
    await tick();
    document.getElementById('trips-done')?.scrollIntoView({ block: 'start' });
  }
  // «Ein Filter auf Touren»: a field or button above filters the list, so on a phone the list opens by itself; «To the list» goes there
  $effect(() => {
    if (word.trim() || yearSel || chips.length) packOpen = true;
  });
  async function showList() {
    packOpen = true;
    await tick();
    document.getElementById('trips-done')?.scrollIntoView({ block: 'start' });
  }
  const shortDone = $derived(phone.matches && !doneAll);
  // Tempo (Noah 19.10.2026 «3a»): 20 rows first on every screen, «Show n more» adds 20 at a time; a new
  // filter or period starts at 20 again. Before, every trip and ride was drawn at once.
  let tourLimit = $state(TOUR_ROWS);
  // tour critique 2b: trips still called like their GPX file get a readable name once (renamable)
  $effect(() => {
    untrack(() => tidyAllTitles(db, { t, loc: locale(), name: stravaName }));
  });
  $effect(() => {
    void [JSON.stringify(filter), st, mode, word, yearSel];
    untrack(() => (tourLimit = TOUR_ROWS));
  });
  const cap = $derived(shortDone ? PHONE_ROWS : tourLimit);
  const shownGroups = $derived(rows.length > cap ? capGroups(groups, cap) : groups);
  const moreN = $derived(rows.length > cap ? nextRows(rows.length, cap) : 0);
  const showMore = () => {
    tourLimit = cap + moreN;
    doneAll = true;
  };
  const KIND_NAME = Object.fromEntries(KINDS.map((k) => [k.key, k.name]));
  const what = (r) => (r.kind === 'ride' ? t(KIND_NAME.ride) : r.days > 1 ? tn(r.days, '{n} day', '{n} days') : t(KIND_NAME[kindOf(r)] ?? 'Day ride|art'));
  const rowBike = (r) => r.bike ?? bikeName[vals[r.id]?.bikeId] ?? null;
  const openRow = (r) => r.trip && openTrip(r.trip.id);
  // Tour-Seite (Noah 19.10.2026 «1a»): a trip of the Packmodus opens its page «Tour»; its Rückblick is a part of it
  const rowHref = (r) => (r.kind === 'trip' && r.trip ? tourHref(`t:${r.trip.id}`) : r.href);
  // «Bewerten» opens the trip's Rückblick; an uploaded ride on its own opens its short one («Kurz bewerten»)
  const rateHref = (r) => (r.kind === 'ride' ? r.href : `#/debrief/${encodeURIComponent(r.id)}`);
  const hasRide = (v) => !!v && [v.movingS, v.elapsedS, v.kmh, v.hrAvg, v.hrMax].some((x) => x != null);
  const tempOf = (r, v) => (r.tmin != null || r.tmax != null ? temps(r.tmin, r.tmax) : v?.tempAvg != null ? `${v.tempAvg}°` : DASH);
  /** «Touren-Liste aufräumen»: the few numbers of a closed row, the empty ones left out («26 km · 2'047 Hm · 1 h 28 min»). */
  const statsOf = (r) => {
    const kv = withActs(r, vals[r.id]?.acts ?? []);
    return [kv.km > 0 ? `${n0(kv.km)} km` : '', kv.gainM > 0 ? `${n0(kv.gainM)} ${t('Hm|col')}` : '', shortTimeS(vals[r.id]?.movingS)].filter(Boolean).join(' · ');
  };
  // Impeccable 18.10.2026 (Touren 2): «Keine Fahrt verknüpft» once above the list instead of in every card
  const noRide = $derived($moreQ ? rows.filter((r) => !hasRide(vals[r.id])).length : 0);

  /* ---- SN4h: «In Zahlen» (all groups open at first; Blöcke and closed blocks remembered) ---- */
  const tvQ = liveQuery(() => db.settings.get(TOUR_VIEW_KEY));
  let openNow = $state(null);
  let tvNow = $state(null);
  // Paket M (#1002, Noah «5a»): «In Zahlen» starts folded; each group's head keeps its main numbers
  const izView = $derived({ ...tourViewOf(tvNow ?? $tvQ?.value ?? null), open: openNow ?? [] });
  function saveIz(next) {
    const plain = $state.snapshot(next);
    openNow = [...plain.open];
    const keep = { off: plain.off, shut: plain.shut };
    tvNow = keep;
    db.settings.put({ key: TOUR_VIEW_KEY, value: { ...keep, at: new Date().toISOString() } });
  }
  // UI-Test T6 (G2-04): the Strava card counts the rows of «Fahrten» (visible ones) and names the period,
  // «309 in 12 months · 1440 in all», so it agrees with the page it opens
  const shownActs = $derived(actRows.filter((r) => !r.hidden));
  const actsInPeriod = $derived(inPeriodRows(shownActs, period).length);
  const actsWords = $derived(!shownActs.length ? t('No activity yet') : mode === 'all' && !yearSel ? tn(shownActs.length, '{n} activity', '{n} activities') : `${tn(actsInPeriod, '{n} activity', '{n} activities')} ${periodWords} · ${t('{n} in all', { n: num(shownActs.length) })}`);
  const periodWords = $derived(yearSel ? t('in {year}', { year: yearSel }) : mode === '12m' ? t('in 12 months') : mode === 'year' ? t('in {year}', { year }) : t('since the start'));
  const periodName = $derived(yearSel || (PERIODS.find((p) => p.key === mode)?.name ?? ''));
  const scope = $derived([periodName, filtered ? t('{n} of {all} trips', { n: num(rows.length), all: num(inPeriod.length) }) : tn(inPeriod.length, 'the {n} trip', 'all {n} trips')].join(', '));

  /* ---- SN4i: the tiles (O1 the forecast, O2 and O5 the rows shown) ---- */
  let forecast = $state(null);
  let wxTried = $state(false);
  async function loadWx() {
    try {
      forecast = await homeForecast(db);
    } catch {
      forecast = null;
    } finally {
      wxTried = true;
    }
  }
  $effect(() => {
    void $placeQ;
    loadWx();
  });
  const wx = $derived({ window: weatherWindow(forecast, today), tried: wxTried, place: !!$placeQ?.value });
  const tileData = $derived(tileRows(rows, states));
  const map = $derived(routeMap(tileData.map));
  const tileExtra = (r) => stateExtraText(states[r.id]?.extra, { list: true });
</script>

{#snippet actList()}
  <!-- AT1: every Strava activity (answers 1a 2a 3b 4b); since Gesamttest 20.10.2026 B3 on the tab «Fahrten» -->
  <Activities rows={actRows} {bikes} {today} {periodOf} connected={strava.key || acts.length > 0} saved={tours.actSaved} onsave={(name, f) => saveTours({ actSaved: saveActFilter(tours.actSaved, name, f) })} ondrop={(id) => saveTours({ actSaved: dropFilter(tours.actSaved, id) })} view={tourOpts.list} onview={(v) => db.settings.put({ key: TOUR_PAGE_KEY, value: { ...tourOpts, list: v } })} lineOf={lineOfRow} onjoin={(list) => (joining = list)} onhide={(list) => hideRows(list, true)} onshow={(list) => hideRows(list, false)} />
{/snippet}

{#snippet ridesRow()}
  <!-- Gesamttest 20.10.2026 B3: one quiet row to the tab «Fahrten» -->
  {#if $actsQ}
    <a class="phone-more extras torides" href={RIDES_HREF} data-to-rides><Activity size={16} aria-hidden="true" /><span><b>{t('Rides from Strava')}</b><small class="num" data-rides-count>{actsWords}</small></span><ChevronRight size={16} aria-hidden="true" /></a>
  {/if}
{/snippet}

{#snippet activeRow()}
  {#if chips.length}
    <div class="active" data-active-filters>
      <span class="al">{t('Active|filter')}</span>
      {#each chips as c (c.id)}<button type="button" class="ac" data-chip={c.id} aria-label={t('Remove filter {name}', { name: t(c.label, c.vars) })} onclick={() => (filter = withoutChip(filter, c))}>{t(c.label, c.vars)}<X size={16} aria-hidden="true" /></button>{/each}
      <button type="button" class="btn btn-link clear" onclick={() => (filter = emptyFilter())} data-clear-filters>{t('Clear filters')}</button>
    </div>
  {/if}
{/snippet}

{#snippet saBand()}
  <button type="button" class="sa-band" onclick={() => (shownRows = oldRows)}>
    <span class="sa-bt"><b>{t('New: every trip has a sport')}</b><small>{tn(oldRows.length, 'Choose one for {n} old bike trip', 'Choose one for {n} old bike trips')}</small></span>
    <ChevronRight size={20} aria-hidden="true" />
  </button>
{/snippet}

{#snippet tourBar(compact)}
  <TourBar {compact} bind:word bind:year={yearSel} bind:filter counts={barCounts} years={barYears} {bikes} kinds={barKinds} n={chips.length} shown={rows.length} total={inPeriod.length} onlist={showList} onmore={() => (sheet = true)} />
{/snippet}

{#snippet filterTools()}
  <div class="tools">
    <Seg full={false} label={t('Period')} value={yearSel ? '' : mode} options={PERIODS} onchange={(v) => ((yearSel = ''), (mode = v))} />
    <StateChips value={st} counts={stCounts} onchange={async (v) => { st = v; if (v !== 'all') { /* Klicktest Tour-Reise 6.3: the chip shows the trips it names, the list opens and comes into view */ packOpen = true; await tick(); document.getElementById('trips-done')?.scrollIntoView({ block: 'start' }); } }} />
  </div>
  {#if tours.saved.length}
    <div class="mine" role="group" aria-label={t('My filters')} data-my-filters>
      <span class="al"><Bookmark size={14} aria-hidden="true" />{t('My filters')}</span>
      {#each tours.saved as s (s.id)}<button type="button" class="mf" aria-pressed={sameFilter(filter, s.f)} onclick={() => setSaved(s)} data-saved={s.name}>{s.name}</button>{/each}
    </div>
  {/if}
{/snippet}

{#snippet cell(label, value, unit = '', help = '')}
  <!-- FE14: a difficult value explains itself with a «?» (one sentence, in place) -->
  <!-- «Touren-Liste aufräumen» (Noah 23.11.2026): a value without data is left out, no «–» -->
  {#if value !== DASH && value !== ''}
  <div class="vc"><dt>{label}{#if help}<Help {label} text={t(FIELD_HELP[help])} />{/if}</dt><dd class="num">{value}{#if unit}{' '}<small>{unit}</small>{/if}</dd></div>
  {/if}
{/snippet}

{#snippet values(r)}
  {@const v = vals[r.id]}
  {@const ride = hasRide(v)}
  {@const tempText = tempOf(r, v)}
  <div class="vals" data-values>
    <dl class="vg">
      {#if ride}
        {@render cell(t('Moving time|col'), shortTimeS(v.movingS) || DASH)}
        {@render cell(t('Elapsed|col'), shortTimeS(v.elapsedS) || DASH)}
        {@render cell(t('Ø pace'), n1(v.kmh), 'km/h')}
        {@render cell(t('Ø heart rate'), n0(v.hrAvg), t('bpm'))}
        {@render cell(t('Max. heart rate'), n0(v.hrMax), t('bpm'))}
      {/if}
      {@render cell(t('Weather'), rainText(r.rain, r.days))}
      {@render cell(t('Temp.'), tempText)}
    </dl>
    {#if v?.watts}
      <div class="pw" data-power>
        <span class="pwh"><Zap size={16} aria-hidden="true" />{t('Power')}</span>
        <dl class="vg">
          {@render cell(t('Ø power'), n0(v.wAvg), 'W')}
          {@render cell(t('Max. power'), n0(v.wMax), 'W')}
          {@render cell(t('NP'), n0(v.wNorm), 'W')}
        </dl>
      </div>
    {:else if ride}
      <!-- Impeccable Touren 2: «ohne Wattwerte» only where a ride could have them; «Keine Fahrt verknüpft» is said once above the list -->
      <p class="nw" data-no-power><ZapOff size={16} aria-hidden="true" /><span>{[t('without power values'), v.hrAvg == null ? t('No heart rate.') : ''].filter(Boolean).join(' · ')}</span></p>
    {/if}
    {@render packInfo(r)}
  </div>
{/snippet}

{#snippet packInfo(r)}
  <!-- AT1: below the values of a Packmodus row: the things packed and the Strava activity of the trip -->
  {@const ents = r.trip?.entries ?? []}
  {@const sv = stravaOf(r)}
  <p class="pinfo" data-pack-info>
    {#if ents.length}<span><Backpack size={14} aria-hidden="true" />{tn(ents.length, '{n} item in the list', '{n} items in the list')}</span>{/if}
    {#if sv.n}<span data-strava-of={sv.n}><Activity size={14} aria-hidden="true" />{#if sv.n === 1}<a class="actl" href={actHref(sv.list[0].id)} data-act-link={sv.list[0].id}>{t('Strava: {name}', { name: sv.name || t('1 activity') })}</a>{:else if sv.n > 1}{t('Strava: {n} activities', { n: sv.n })}{#each sv.list as a, i (a.id)}{i ? ',' : ':'} <a class="actl" href={actHref(a.id)} data-act-link={a.id}>{a.name || t('1 activity')}</a>{/each}{/if}</span>{/if}
  </p>
{/snippet}

<div class="trips">
  <header class="ph">
    <div>
      {#if onRides}
        <!-- Gesamttest 20.10.2026 B3: the tab «Fahrten» says what it holds and where the trips with a packing list are -->
        <!-- «Strava-Fahrten» (Noah 29.12.2026 «alle befunde lösen», impeccable F1/F5/F8): no text above the list; what the page holds stands in the «?» window -->
        <h1 class="title"><AreaTile place="trips" />{t('Strava rides|tab')}</h1>
      {:else}
      <h1 class="title"><AreaTile place="trips" />{t('Trips|place')}</h1>
      <!-- 0.161.0 B1 (Noah 2a): completed and rated count the chosen period, as the chips, and say which -->
      {#if counts && $dataQ}<p class="cnt num" data-counts>{tn(counts.plan, '{n} planned', '{n} planned')}{' · '}{#if stCounts.trips}<!-- Noah 27.12.2026: the number is a way: it shows ALL the trips it counts (no filter), each with its «⋯» menu --><button type="button" class="cntride" onclick={showAllRidden} data-ridden-go>{ridesLine({ mode: yearSel ? 'year' : mode, n: stCounts.trips, year: yearSel || year })}</button>{:else}{ridesLine({ mode: yearSel ? 'year' : mode, n: stCounts.trips, year: yearSel || year })}{/if}{#if stCounts.done && !openTop}<span class="cntsep">{' · '}</span><!-- UI-Prüfung T2: the number is a way: it shows the trips that wait for a Rückblick --><button type="button" class="btn btn-link cntgo" onclick={showWaiting} data-waiting-go>{tn(stCounts.done, '{n} waits for your review', '{n} wait for your review')}<ChevronRight size={14} aria-hidden="true" /></button>{/if}</p>{/if}
      {#if hiddenTests}<p class="cnt tests" data-hidden-tests>{tn(hiddenTests, '{n} test trip hidden', '{n} test trips hidden')} · <button type="button" class="btn btn-link" onclick={() => (tidyOpen = true)}>{t('Clean up test data')}</button></p>{/if}
      {/if}
    </div>
    <!-- Paket D (Noah 19.10.2026 «1a»): on a phone the folded «Was hier steht ›» sits in the head beside «Fahrt hochladen» -->
    <LinkRow class="ph-acts">
      {#if !onRides && phone.matches && view && !view.empty}<HintCard page="trips" foldedOnPhone only="line" />{/if}
      <!-- Paket U «Rennen» (Noah 19.10.2026 «1b»): the races have their own area under Touren -->
      <!-- Gesamttest 20.10.2026 Design 1: one head with at most one button; «Races» is a quiet link beside it -->
      {#if !onRides}<a class="btn btn-link racelink" href="#/race" data-to-races><Flag size={16} aria-hidden="true" />{t('Races')} ›</a>{/if}
      <!-- «Sitemap» Touren (Noah 24.11.2026 «K7»): with a planned tour, «On the way» is one tap away (its day overview of the next tour) -->
      <!-- the blue band under the head («On the way · day 2 of 3», with «Open On the way») says the same: then no second link here (Gesamttest 04.12.2026, Punkt 7) -->
      {#if !onRides && plan.length && !bandShown}<a class="btn btn-link racelink" href="#/ride" data-to-ontheway><Route size={16} aria-hidden="true" />{t('On the way')} ›</a>{/if}
      <!-- «Knopf-Formen» (Noah 24.11.2026 «7»): three kinds in this row: the main action, the side actions as quiet text links (an outside page gets the arrow) -->
      <!-- Tourenplanung (Noah 30.11.2026 «1a»): the first question of a tour has one door: «Find a route» (own, suggestions, new) -->
      {#if !onRides}<button type="button" class="btn btn-link racelink" data-to-routen onclick={() => (routeFinden = true)}><Route size={16} aria-hidden="true" />{t('Find a route')} ›</button>{/if}
      {#if !onRides}<button type="button" class="btn btn-link racelink" data-to-komoot onclick={() => window.open(komootFindUrl(), '_blank', 'noopener')}><ExternalLink size={16} aria-hidden="true" />{t('Tour from komoot')}</button>{/if}
      <!-- «Touren: laufende Tour zuerst» (Noah «1-5a» 24.11.2026, impeccable F2): «Upload ride» is a quiet link under «Planned» once there are trips -->
      {#if onRides}<Btn kind="quiet" icon={Upload} label={t('Upload ride')} href="#/debrief/ride" data-rides-upload />{:else if view?.empty}<Btn icon={Upload} label={t('Upload ride')} href="#/debrief/ride" />{/if}
    </LinkRow>
  </header>
  <!-- the band of the running trip («On the way · day n of m», or «Packing mode») comes first, right under the title -->
  {#if bandShown}
    <PackBand band={topBand} extra={!ride && bandRow ? extraOf(bandRow) : ''} onhide={() => saveTours({ band: 'hidden' })} />
  {/if}
  <!-- «Zwei grosse Wege» (Noah «1-5a» 02.01.2027, Frage 1a): Touren opens with the two doors into a tour; «New trip» no longer stands in the head of «Geplant» -->
  {#if !onRides && view && !view.empty}<ZweiWege />{/if}
  <!-- «Ein Filter auf Touren» (Noah 26.11.2026 «Ja», «a»): one field and four buttons behind the title, they filter the list «Meine Touren» -->
  <!-- «Design-Potenzial» (Noah «1-5a» 05.12.2026, Bereich 4): on a phone the list comes first; the filter is one button right above the list it filters -->
  {#if !onRides && !phone.matches}{@render tourBar(false)}{/if}
  <!-- «332 Use Cases» (Noah 24.10.2026 «2b»): pages for every tour that were only reachable through search -->
  <!-- «Alles hier» (Noah 03.11.2026 «1a»): every Touren function as a tile on top; the row «More for your tours» keeps only komoot (an outside page), its other links are tiles now -->
  {#if !onRides && !railBelow}<NextRaceRow />{/if}
  {#if !onRides && !railBelow}<DreamNowRow />{/if}
  {#if onRides}
    <!-- Gesamttest 20.10.2026 B3 (Noah «3a»): every Strava activity, with its filters, tiles, map and calendar (AT1, Tour-Seite) -->
    {#if $actsQ}{@render actList()}{:else}<Skeleton rows={4} />{/if}
  {:else}
  {#if view}
    {#if view.empty}
      <!-- Noah 19.10 «2a»: one card per page; the Einstieg lives in the card «Was hier steht» (its own card only while the page is empty) -->
      <AreaIntro place="touren" />
      <!-- v0.127.0 A-U2: the one empty building block -->
      <Empty icon={Route} title={t('No trips yet')} text={t('A trip is the packing list for one ride or journey.')} action={{ label: t('Create a trip|first'), onclick: () => openNew('list'), explain: t('Create the first trip') }}>
        <SoSiehts area="trips" />
        {t('Best values come after your first ride with a GPX file.')} <a href="#/debrief/ride">{t('Upload a ride')}</a>
        <!-- «Zwei grosse Wege» (Noah «1-5a» 02.01.2027): the second door is there from the first minute -->
        <a class="vorl" href="#/trips/vorschlaege" data-weg="vorschlaege" data-to-vorschlaege>{t('Or see suggestions')}</a>
      </Empty>
      {#if acts.length}{@render ridesRow()}{/if}
    {:else}
      <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the tip of the day, at the end the fold and the examples -->
      <!-- Paket D (Noah 19.10.2026 «1a», Handy kurz): on a phone the card starts as its quiet line and the tip of the day
           waits behind the line «In Zahlen · Weiter» -->
      <HintCard page="trips" intro="touren" foldedOnPhone only={phone.matches ? 'card' : ''} />
      {#if !phone.matches && !side}<TipLine page="trips" name={t('Trips|place')} />{/if}
      <!-- SN4g: the band «Packmodus» (answer 1b), a suggestion: «×» hides it, a quiet link brings it back -->

      <!-- Paket M (#1002, Noah «5a» 14.10.2026): «Offene Rückblicke» first, what is still to talk about -->
      <!-- Handy kurz: on a phone the open debriefs stay in the folded tiles at the end («Packmodus» counts them) -->
      <!-- Impeccable 20.10.2026 P4 (UI-Ziele #14): on a wide computer the open debriefs stand right of the trips, not above them -->
      <div class="tcols">
      {#if $dataQ && !phone.matches && !side}<TourTiles top {wx} open={tileData.open} {map} filtered={filtered ? filterWords : ''} go={openRow} {rateHref} extraOf={tileExtra} />{/if}
      <!-- «Computer-Breite» (UI-Ziel #14, Noah 26.10.2026 «1a»): from 1200 px the right column goes along while you
           scroll: period and filter of the list, the open debriefs, the new sport band and the tip of the day -->
      {#if side}
        <aside class="tside" aria-label={t('Beside the trips')} data-trips-side>
          {#if $dataQ}<TourTiles top {wx} open={tileData.open} {map} filtered={filtered ? filterWords : ''} go={openRow} {rateHref} extraOf={tileExtra} />{/if}
          {#if oldRows.length}{@render saBand()}{/if}
          <TipLine page="trips" name={t('Trips|place')} />
        </aside>
      {/if}

      <!-- SN4g: «Geplant», a short list (answer 3b) -->
      <section class="plan" aria-labelledby="trips-plan" data-planned>
        <div class="sh">
          <div>
            <h2 id="trips-plan">{t('Planned|group')}</h2>
            {#if planList.length}<p class="ss">{tn(planList.length, '{n} trip', '{n} trips')} · {t('the next first')}</p>{/if}
          </div>
          <div class="sha">
            {#if tours.band === 'hidden'}<button type="button" class="btn btn-link" onclick={() => saveTours({ band: null })} data-band-show><Backpack size={16} aria-hidden="true" />{t('Show the packing band')}</button>{/if}
            <!-- «Zwei grosse Wege» (Noah «1-5a» 02.01.2027): «New trip» stands on top of the page with «Suggestions»; here «Upload ride» stays -->
            <span data-trips-quiet><a class="btn" href="#/debrief/ride" data-upload-ride><Upload size={16} aria-hidden="true" />{t('Upload ride')}</a></span>
            {#if phone.matches && (hasRidden || recentTpls.length)}<button type="button" class="btn btn-link qopen" aria-expanded={quickOpen} aria-controls="trips-quick" onclick={() => (quickOpen = !quickOpen)} data-quick-open>{t('Start quickly')}<ChevronDown size={16} aria-hidden="true" /></button>{/if}
          </div>
        </div>
        <!-- v0.143.0 WS3a (Release-Analyse F5, Noah 14.10.2026 «ws1-ws7 freigeben»), Paket 3 on the SN4g layout:
             «Schnell starten» right under the head of «Geplant», next to «New trip» -->
        {#if (hasRidden || recentTpls.length) && quickShown}
          <div class="quick" id="trips-quick" role="group" aria-label={t('Start quickly')} data-quick>
            <span class="ql">{t('Start quickly:')}</span>
            {#if hasRidden}<button type="button" class="btn sm" onclick={() => newTrip('last')}>{t('Like the last trip')}</button>{/if}
            {#each recentTpls as r (r.tp.id)}<button type="button" class="btn sm" onclick={() => newTrip(r.tp.id)}>{r.tp.name}</button>{/each}
            <a class="qa" href="#/pack/templates">{t('All templates')}<ChevronRight size={16} aria-hidden="true" /></a>
          </div>
        {/if}
        {#if planList.length}
          <!-- the trips are cards, not list rows: «article» (the density guard measures list rows) -->
          <div class="pcards">
            {#each planShown as r (r.id)}
              {@const ents = byId[r.tripId]?.entries ?? []}
              {@const packed = ents.filter((e) => e.packed).length}
              {@const p = r.kind === 'trip' && ents.length ? Math.round((100 * packed) / ents.length) : r.kind === 'ride' ? pct(r.state) : null}
              {@const onTrip = (r.kind === 'trip' || r.kind === 'ride') && !!byId[r.tripId]}
              {@const rt = onTrip ? byId[r.tripId].route : null}
              <article class="pc" data-trip={r.tripId} data-pack-card={preparing(r) ? r.tripId : undefined}>
                <div class="pt">
                  <TourSymbol art={r.kind === 'ride' ? 'ride' : tourArt(byId[r.tripId], tripDays(r.tripId))} />
                  {#if r.kind === 'replan'}<b class="pn">{r.title}</b>{:else}<a class="pn whole" href={r.go.href} onclick={(e) => (e.preventDefault(), go(r))} aria-label="{t(r.go.label)}: {r.title}">{r.title}</a>{/if}
                  <TripState state="plan" extra={extraOf(r)} />
                </div>
                <p class="ps">{r.kind === 'replan' ? `${day(r.date)} · ${t(r.state.label, r.state)}` : planLine(r)}</p>
                <!-- v0.151.0 HP4 (Noah «2a»): a planned trip with a route shows its small profile -->
                <!-- «Karten auf der Touren-Übersicht» (Noah 20.12.2026): a trip on its day («Unterwegs», kind 'ride') keeps its route shape and profile like the days before -->
                {#if rt?.profile?.length > 1}
                  <div class="pmid">
                    {#if onTrip}<RouteShape d={shapeOf({ trip: byId[r.tripId] })} />{/if}
                    <div class="mprof" data-plan-profile><Profile points={rt.profile} small label="Elevation of the route" /><p class="ms num">{[rt.km != null ? `${num(Math.round(rt.km))} km` : '', rt.gainM != null ? `↑ ${num(Math.round(rt.gainM))} Hm` : '', t('highest point {m} m', { m: num(Math.max(...rt.profile.map((x) => x[1]))) })].filter(Boolean).join(' · ')}</p></div>
                  </div>
                {:else if onTrip && rt?.line?.length > 1}
                  {@const nums = [rt.km != null ? `${num(Math.round(rt.km))} km` : '', rt.gainM != null ? `↑ ${num(Math.round(rt.gainM))} Hm` : '', rt.maxM != null ? t('highest point {m} m', { m: num(Math.round(rt.maxM)) }) : ''].filter(Boolean).join(' · ')}
                  <!-- a route without a profile (a ski route from swisstopo) says its numbers next to the shape, so the card is not an empty line -->
                  <div class="pmid"><RouteShape d={shapeOf({ trip: byId[r.tripId] })} />{#if nums}<div class="mprof" data-plan-nums><p class="ms num">{nums}</p></div>{/if}</div>
                {/if}
                <KomootSign trip={byId[r.tripId]} small />
                {#if r.kind === 'replan'}
                  <button type="button" class="btn k rp" onclick={() => planAgain(byId[r.tripId])} aria-label="{t(r.go.label)}: {r.title}"><span class="kl">{t(r.go.label)}</span></button>
                {:else if r.kind === 'trip' && ents.length}
                  <!-- the same count as the band: the things ticked as packed -->
                  <span class="pr"><BereitRing share={bereit(ents)} /><span class="num">{packed ? tn(ents.length, '{done} of {n} packed', '{done} of {n} packed', { done: packed }) : t('not packed yet')}</span></span>
                {:else if p != null}
                  <span class="pr"><span class="bar" aria-hidden="true"><i style:width="{p}%"></i></span><span class="num">{tn(r.state.total, '{done} of {n} packed', '{done} of {n} packed', { done: r.state.done ?? 0 })}</span></span>
                {:else if r.kind !== 'ask'}
                  <span class="pr"><span class="num">{t(r.state.label, r.state)}</span></span>
                {/if}
                <!-- Noah 21.12.2026 «1b»: a trip whose date passed asks right on its card; «Ja», «Nicht gefahren», «Anders …» (FrageTour) -->
                {#if r.kind === 'ask' && byId[r.tripId]}<div class="frg" data-trips-frage><FrageTour trip={byId[r.tripId]} /></div>{/if}
                <!-- «Eine Liste» (Noah «4a» 07.12.2026): the main button says the next step of the tour; before, the same trip stood on top as a card -->
                {#if preparing(r)}<PlanNext trip={byId[r.tripId]} race={raceIds.has(r.tripId)} />{/if}
                <!-- B4: the band above no longer repeats this trip, so its card is the way into Packen -->
                {#if bandRow?.tripId === r.tripId && (!ride || ride.tripId !== r.tripId) && !preparing(r)}
                  <a class="inpm go-pm" href={PACK_HREF} onclick={(e) => (e.preventDefault(), switchTrip(r.tripId, PACK_HREF))} data-in-pack-mode><Backpack size={14} aria-hidden="true" />{t('being packed')} · {t('Open packing')}<ChevronRight size={14} aria-hidden="true" /></a>
                {/if}
                <!-- UI-Prüfung T2: the ways of the trip by its phase (Packen, Wetter, Form; after the trip Rückblick, Form) -->
                {#if r.kind === 'trip' && byId[r.tripId]}
                  <!-- «Touren-Seite klarer» (Noah 25.11.2026 «3a»): a trip with a packing card on top gets no second «Open packing» here -->
                  {@const hasPm = (bandRow?.tripId === r.tripId && (!ride || ride.tripId !== r.tripId)) || preparing(r)}
                  <nav class="pways" aria-label="{t('Ways for this trip')}: {r.title}" data-plan-ways>
                    {#each tripWays(byId[r.tripId], today).filter((w) => !(w.key === 'pack' && hasPm)) as w (w.key)}
                      <a class="pway" href={w.href} onclick={w.key === 'pack' ? (e) => (e.preventDefault(), switchTrip(r.tripId, w.href)) : undefined} data-way={w.key}>{t(w.label)}<ChevronRight size={14} aria-hidden="true" /></a>
                    {/each}
                  </nav>
                {/if}
              </article>
            {/each}
          </div>
          {#if planList.length > PLAN_SHORT}<button type="button" class="btn btn-link more" aria-expanded={planAll} onclick={() => (planAll = !planAll)}>{planAll ? t('Fewer|list') : tn(planList.length, 'All {n} planned trip', 'All {n} planned trips')}<ChevronRight size={16} aria-hidden="true" /></button>{/if}
        {:else if rideOnTop}
          <p class="noplan" data-no-plan><Calendar size={16} aria-hidden="true" />{t('No other trip planned.')}</p>
        {:else}
          <p class="noplan" data-no-plan><Calendar size={16} aria-hidden="true" />{t('No trip planned.')} <button type="button" class="btn btn-link" onclick={() => openNew('list')}>{t('New trip')}<ChevronRight size={14} aria-hidden="true" /></button></p>
        {/if}
      </section>

      <!-- AT1: «Mit Packliste» (was «App-Touren», then «Packmodus»): the trips packed in the app, the only place to rate (SN4g answers 4a, 5a).
           Gesamttest 20.10.2026 B3: the Strava activities above it moved to the tab «Fahrten»; one quiet row below leads there. -->
      {#if railBelow}
        <NextRaceRow />
        <DreamNowRow />
        {@render tourBar(true)}
      {/if}
      {#if phone.matches && !packOpen}
        <!-- 0.163.0: on a phone the list is one line with its count and what waits for a rating -->
        <button type="button" class="phone-more extras" aria-expanded="false" onclick={() => (packOpen = true)} data-packmode-open><Backpack size={16} aria-hidden="true" /><span><b>{t('My trips|section')}</b><small class="num">{[$dataQ ? [tn(stCounts.trips, '{n} trip', '{n} trips'), inPeriod.length > stCounts.trips ? tn(inPeriod.length - stCounts.trips, '{n} uploaded ride', '{n} uploaded rides') : ''].filter(Boolean).join(' · ') : '', stCounts.done ? tn(stCounts.done, '{n} waits for your review', '{n} wait for your review') : ''].filter(Boolean).join(' · ')}</small></span><ChevronRight size={16} aria-hidden="true" /></button>
      {:else}
      <section class="done" aria-labelledby="trips-done" data-finished data-packmode>
        <div class="sh">
          <div>
            <h2 id="trips-done"><Backpack size={20} aria-hidden="true" />{t('My trips|section')}</h2>
            <p class="ss">{t('Packed in the app or ridden with live navigation: what came along and what proved itself')}</p>
            <p class="ss" data-list-sub>{filtered ? t('{n} of {all} · filtered', { n: num(rows.length), all: num(inPeriod.length) }) : `${[tn(stCounts.trips, '{n} trip', '{n} trips'), inPeriod.length > stCounts.trips ? tn(inPeriod.length - stCounts.trips, '{n} uploaded ride', '{n} uploaded rides') : ''].filter(Boolean).join(' · ')} · ${t('newest first, by month')}`}</p>
            <!-- «Touren-Liste aufräumen» (Noah 23.11.2026): doubled trips are only suggested, the made-up examples can be shown again -->
            {#if !nDoubled && nJoined}<p class="ss tidy" data-doubles-line>{tn(nJoined, '{n} doubled trip hidden', '{n} doubled trips hidden')} · <button type="button" class="btn btn-link" onclick={() => (doublesOpen = true)} data-doubles-open>{t('Take doubles apart')}</button></p>{/if}
            {#if nExamples}<p class="ss tidy" data-examples-line>{showExamples ? t('The made-up examples are shown.') : tn(nExamples, '{n} made-up example hidden', '{n} made-up examples hidden')} · <button type="button" class="btn btn-link" onclick={() => (showExamples = !showExamples)} data-examples-toggle>{showExamples ? t('Hide examples') : t('Show examples')}</button></p>{/if}
          </div>
          <!-- Paket H «3a und b»: change several trips at once (shared table) -->
          <button type="button" class="btn btn-link more" aria-pressed={tableOn} onclick={() => setTable(!tableOn)} data-trip-table>{tableOn ? t('Done') : phone.matches ? t('Change several') : t('Edit as a table')}</button>
        </div>
        <!-- «Computer-Breite» (Noah 26.10.2026 «1a»): from 1200 px period and filter stand in the right column -->
        <AufraeumKarte {doubles} tests={testRows} onlook={() => (doublesOpen = true)} />
        {@render filterTools()}
        {@render activeRow()}

        {#if tableOn}
          <TripTable trips={$tripsQ ?? []} onclose={() => setTable(false)} />
          <!-- «Touren-Seite klarer» (Noah 25.11.2026 «1-5a», Fehler 6): one «Edit as a table» button; the page of past trips as a table is one link under the table -->
          <a class="btn btn-link more" href="#/pack/past" data-past-table-link>{t('All past trips as a table')}<ChevronRight size={16} aria-hidden="true" /></a>
        {:else if !$dataQ}
          <Skeleton rows={3} />
        {:else if !rows.length}
          <div class="none"><Empty icon={Search} title={t('No trip matches.')} text={filtered ? t('Another filter or period shows more.') : t('No trip in this period.')} action={filtered ? { label: t('Clear filters'), onclick: clearAll, explain: t('Show all trips of the period') } : mode !== 'all' || yearSel ? { label: t('Show all|filter'), onclick: () => ((yearSel = ''), (mode = 'all')), explain: t('Show all years') } : null} /></div>
        {:else}
          <!-- Impeccable Touren 2: what is missing, said once; the «?» of the values explained here once -->
          <div class="vhead" data-values-head>
            {#if noRide}<p class="vmiss" data-no-ride><Info size={16} aria-hidden="true" /><span>{t('For {n} of {all} trips, times, pace and heart rate are missing because no ride is linked.', { n: num(noRide), all: num(rows.length) })} <a href="#/debrief/ride">{t('Upload ride')}<ChevronRight size={14} aria-hidden="true" /></a></span></p>{/if}
            {#if rows.length > noRide && openRows.size}
              <div class="vq" data-values-help>
                <span>{t('Moving time|col')}<Help label={t('Moving time|col')} text={t(FIELD_HELP.moving)} /></span>
                <span>{t('Elapsed|col')}<Help label={t('Elapsed|col')} text={t(FIELD_HELP.elapsed)} /></span>
                {#if rows.some((r) => vals[r.id]?.watts)}<span>{t('NP')}<Help label={t('NP')} text={t(FIELD_HELP.np)} /></span>{/if}
              </div>
            {/if}
          </div>
          <div class="list" data-trip-list>
            {#each shownGroups as g (g.month)}
              <h3 class="mh">{monthLong(g.month)}</h3>
              <ul class="rows">
                {#each g.rows as r (r.id)}
                  {@const s = states[r.id]}
                  {@const bike = rowBike(r)}
                  {@const stats = statsOf(r)}
                  {@const isOpen = openRows.has(r.id)}
                  <li class="tr st-{s?.state}" class:open={isOpen} data-row={r.id} data-kind={r.kind} data-state={s?.state}>
                    <span class="ric" aria-hidden="true">{#if s?.state === 'rated'}<Star size={20} fill="currentColor" />{:else}<Flag size={20} />{/if}</span>
                    <div class="rm">
                      <div class="rt"><a class="rn" href={rowHref(r)} onclick={() => openRow(r)}>{r.title}</a>{#if r.live}<LiveLabel />{/if}<TripState state={s?.state} extra={stateExtraText(s?.extra, { list: true })} /></div>
                      <p class="rs">{[dates(r.start, r.end), what(r), bike].filter(Boolean).join(' · ')}</p>
                      <!-- «Touren-Liste aufräumen» (Noah 23.11.2026): one compact row; a value without data is left out -->
                      {#if stats}<p class="rk num" data-row-stats>{stats}</p>{/if}
                    </div>
                    <RouteShape d={shapeOf(r, (vals[r.id]?.acts ?? []))} />
                    <span class="ends"><ZeilenMenu kind={r.kind === 'ride' ? 'ride' : 'trip'} id={r.id} name={r.title} done={s?.state === 'done' || s?.state === 'rated'} /><button type="button" class="tog" aria-expanded={isOpen} aria-controls="det-{r.id}" aria-label="{isOpen ? t('Hide details') : t('Show details')}: {r.title}" onclick={() => toggleRow(r.id)} data-row-toggle={r.id}><ChevronDown size={20} aria-hidden="true" /></button></span>
                    {#if isOpen}
                      <div class="det" id="det-{r.id}" data-row-details>
                        {@render values(r)}
                        {#if s?.state === 'done'}
                          <a class="btn btn-link drate" href={rateHref(r)} onclick={() => openRow(r)} data-rate={r.id} aria-label="{r.kind === 'ride' ? t('Rate briefly') : t('Rate|debrief')}: {r.title}">{r.kind === 'ride' ? t('Rate briefly') : t('Rate|debrief')}<ChevronRight size={14} aria-hidden="true" /></a>
                        {/if}
                      </div>
                    {/if}
                  </li>
                {/each}
              </ul>
            {/each}
          </div>
          {#if moreN}
            <button type="button" class="phone-more" onclick={showMore} data-pack-phone-more><ChevronDown size={16} aria-hidden="true" />{tn(moreN, 'Show {n} more trip', 'Show {n} more trips')}</button>
          {/if}
          <!-- «Touren-Seite klarer» (Noah 25.11.2026 «4a»): the legend of the colours and the note about where the values come from live in the «?» window now («Reading the list», hints.js) -->
        {/if}
      </section>
      {/if}
      </div>
      {@render ridesRow()}

      {#if phone.matches && !extrasOpen && $dataQ && facts.length}
        <!-- 0.163.0: on a phone «In Zahlen» and «Weiter» wait behind one line -->
        <button type="button" class="phone-more extras" aria-expanded="false" onclick={() => (extrasOpen = true)} data-trips-extras><span><b>{t('In numbers')} · {t('More|tiles')}</b><small>{t('Totals, records, weather, map')}</small></span><ChevronRight size={16} aria-hidden="true" /></button>
      {:else}
      {#if phone.matches}<TipLine page="trips" name={t('Trips|place')} />{/if}
      {#if $dataQ && facts.length}
        <InZahlen tours {rows} {facts} {vals} mode={yearSel ? 'all' : mode} {today} {scope} {states} {bikes} items={$dataQ.items} containers={$dataQ.containers} entries={$moreQ?.entries ?? []} view={izView} onview={saveIz} hrefOf={(id) => facts.find((x) => x.id === id)?.href ?? null} go={(id) => openRow(facts.find((x) => x.id === id) ?? {})} />
      {/if}

      <PageMore page="trips" name={t('Trips|place')} />
      <TourTiles skip={phone.matches ? [] : ['o2']} {wx} open={tileData.open} {map} filtered={filtered ? filterWords : ''} go={openRow} {rateHref} extraOf={tileExtra} chips={activeRow} />
      {/if}
    {/if}
  {:else}
    <!-- v0.127.0 A-U2: a calm placeholder while the trips load -->
    <Skeleton rows={4} />
  {/if}
  {/if}
  <!-- «Touren: laufende Tour zuerst»: the band «New: every trip has a sport» waits at the end of the page, before «All here» -->
  {#if !onRides && !side && oldRows.length}{@render saBand()}{/if}
  <!-- Hilfen neu 1b (Noah 21.11.2026): «Alles hier» at the end of the page, as one line -->
  {#if !onRides}<PasstHier place="tripstools" />{/if}
  {#if !onRides}<AllHere area="trips" />{/if}
</div>
{#if routeFinden}{#await import('../lib/routen/RouteFinden.svelte') then m}<m.default trips={$tripsQ ?? []} bikes={$bikesQ ?? []} onclose={() => (routeFinden = false)} />{:catch}{/await}{/if}
{#if shownRows}
  <OldTripsSports rows={shownRows} bikes={$bikesQ ?? []} onclose={(later) => ((shownRows = null), later && ((oldLater = true), (oldTripsLater.v = true)))} />
{/if}

{#if joining}
  <RenameSheet kicker={t('Tour')} title={t('Join into one tour')} value={joining.find((r) => r.name)?.name ?? ''} hint={tn(joining.flatMap((r) => r.actIds).length, '{n} activity becomes one tour. You can take it apart again any time.', '{n} activities become one tour. You can take it apart again any time.')} empty="" onsave={join} onclose={() => (joining = null)} />
{/if}
{#if tidyOpen}<TestDataSheet onclose={() => (tidyOpen = false)} />{/if}
{#if doublesOpen}<DoppelteSheet onclose={() => (doublesOpen = false)} />{/if}
{#if sheet}
  <FilterSheet {filter} {st} rows={inPeriod} {ctx} {states} {bikes} saved={tours.saved} onapply={(f, s) => ((filter = f), (st = s))} onsave={(name, f) => saveTours({ saved: saveFilter(tours.saved, name, f) })} ondrop={(id) => saveTours({ saved: dropFilter(tours.saved, id) })} onclose={() => (sheet = false)} />
{/if}

<style>
  .trips {
    max-width: 1240px;
    margin: 0 auto;
  }
  .ph {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px 16px;
    margin: 0 0 var(--sp-4);
  }
  /* Gesamttest 04.12.2026 Punkt 7: on a phone the quiet links are one tight row (Races, Find a route, Tour from komoot), the list starts higher */
  @media (max-width: 700px) {
    :global(.ph-acts) .racelink:not([data-to-komoot]) :global(svg) { display: none; } /* only the outside link keeps its arrow icon */
    .ph { margin-bottom: var(--sp-3); }
    /* «Platz am Handy» (Noah «1-5a» 06.12.2026): the quiet links are chips in one row (ui/LinkRow.svelte) */
  }
  .ph .title {
    margin: 0;
  }
  .cnt {
    margin: var(--sp-1) 0 0;
    color: var(--ink-2);
    font: 400 var(--fs-body) / 1.45 var(--font-body);
  }
  .cnt.tests {
    font-size: var(--fs-small);
  }
  .vorl {
    display: inline-block;
    margin-top: var(--sp-2);
  }
  .sh {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 4px 16px;
    margin: 0 0 var(--sp-2);
  }
  .sh h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font: 700 var(--fs-section) / 1.25 var(--font-body);
  }
  .ss {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sha {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }
  .sh .btn-link,
  .more {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    text-decoration: none;
  }
  /* «Geplant» */
  .plan {
    margin: 0 0 var(--sp-5);
  }
  .pcards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pc {
    position: relative;
    display: grid;
    /* Durchklick DK7a: a long trip name without spaces wraps instead of widening the page */
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 6px;
    min-width: 0;
    padding: 12px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .pt {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    min-width: 0;
  }
  .pn {
    min-width: 0;
    max-width: 100%;
    color: var(--ink);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    text-decoration: none;
    overflow-wrap: break-word;
  }
  .whole::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
  .whole:focus-visible {
    outline: none;
  }
  /* SN1d: the komoot sign stays tappable above the whole-row link */
  .pc :global(.kms) {
    position: relative;
    z-index: 1;
    align-self: flex-start;
  }
  .whole:focus-visible::after {
    outline: var(--focus-ring);
    outline-offset: -3px;
  }
  .ps {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .frg {
    display: flex;
    flex-wrap: wrap;
  }
  /* above the link of the whole card, so the buttons can be tapped (not the wrapper: the window inside must not sit in a low layer) */
  .frg > :global(.fa),
  .frg > :global(.seen) {
    position: relative;
    z-index: 1;
  }
  .pr {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .bar {
    flex: 1;
    min-width: 40px;
    height: 6px;
    border-radius: 3px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: var(--st-plan);
  }
  .rp {
    position: relative;
    z-index: 1;
    justify-self: start;
  }
  .inpm {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--st-plan-soft);
    color: var(--st-plan);
    font: 500 var(--fs-tiny) / 1.4 var(--font-body);
  }
  /* Touren 1: with a trip on the way the pill is the way into Packmodus (above the card's own link) */
  a.go-pm {
    position: relative;
    z-index: 1;
    min-height: var(--tap);
    padding: 0 12px;
    font-size: var(--fs-small);
    text-decoration: none;
  }
  /* UI-Prüfung T2: the ways on a planned card (above the card's own whole-card link) */
  .pways {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 6px;
    position: relative;
    z-index: 1;
  }
  .pway {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink);
    font: 500 var(--fs-small) / 1.4 var(--font-body);
    text-decoration: none;
  }
  .pway:hover {
    background: var(--paper-2);
  }
  .cntgo {
    min-height: var(--tap);
    padding: 0 4px;
    font: inherit;
  }
  /* the number stays in its line («5 geplant · 24 Touren gefahren in 12 Monaten ›», Handy-Dichte-Wächter): a text link in the size of the line */
  /* the 44 px tap area (guard.spec: every target) is padding that the negative margin takes back, so the line keeps its height */
  .cntride {
    display: inline-block;
    margin: -11px 0;
    padding: 11px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  /* on a phone the number that leads on stands on its own line (no dot left at the end of the line above) */
  @media (max-width: 719px) {
    .cntsep {
      display: none;
    }
    .cntgo {
      display: flex;
      padding: 0;
    }
  }
  /* Touren 2: the line above the list */
  .vhead {
    display: grid;
    gap: 4px;
    margin: 0 0 var(--sp-3);
  }
  .vmiss {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .vmiss :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .vmiss a {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    white-space: nowrap;
  }
  /* a 44 px tap area around the link, without pushing the line apart */
  .vmiss a::after {
    content: '';
    position: absolute;
    inset: -12px -4px;
  }
  .vq {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* the open sentence of a «?» takes its own line under the three words */
  .vq > span {
    display: contents;
  }
  .vq :global(.q) {
    margin-right: 14px;
  }
  .noplan {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* «Abgeschlossene Touren» */
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    margin: 0 0 var(--sp-2);
  }
  .mine,
  .active {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-2);
  }
  .al {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
  }
  .mf,
  .ac {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px dashed var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.2 var(--font-body);
    cursor: pointer;
  }
  .mf[aria-pressed='true'],
  .ac {
    border: 1px solid var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .clear {
    min-height: var(--tap);
  }
  .mh {
    margin: var(--sp-4) 0 var(--sp-2);
    color: var(--ink-2);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .mh:first-child {
    margin-top: var(--sp-2);
  }
  .rows {
    display: grid;
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tr {
    position: relative;
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) auto auto;
    grid-template-areas: 'ic main shape tog' '. det det det';
    align-items: start;
    gap: 6px 14px;
    padding: 12px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  /* highlighted: with a Rückblick (green, a stripe, the star); grey: none yet */
  .tr.st-rated {
    border-color: color-mix(in srgb, var(--st-rated-line) 35%, transparent);
    border-left: 4px solid var(--st-rated);
    background: var(--st-rated-soft);
  }
  .ric {
    grid-area: ic;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--paper);
    color: var(--st-done);
  }
  .st-rated .ric {
    color: var(--st-rated);
  }
  .rm {
    grid-area: main;
    min-width: 0;
  }
  .rt {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    min-width: 0;
  }
  .rn {
    min-width: 0;
    max-width: 100%;
    color: var(--ink);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    text-decoration: none;
    overflow-wrap: break-word;
  }
  /* the whole row opens the trip */
  .rn::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
  .rn:focus-visible {
    outline: none;
  }
  .rn:focus-visible::after {
    outline: var(--focus-ring);
    outline-offset: -3px;
  }
  .rs {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  /* «Touren-Liste aufräumen»: the few numbers of a closed row, one quiet line under the date */
  .rk {
    margin: 2px 0 0;
    color: var(--ink);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .tr :global(.shape) {
    grid-area: shape;
    align-self: center;
  }
  /* «Touren und Fahrten löschen»: the menu «⋯» and the arrow of the details side by side at the end of the row */
  .ends {
    grid-area: tog;
    position: relative;
    z-index: 1;
    display: flex;
    align-items: flex-start;
    margin: -6px -8px 0 0;
  }
  .tog {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .tog:hover {
    background: var(--paper);
  }
  .tog :global(svg) {
    transition: transform 0.15s;
  }
  .tog[aria-expanded='true'] :global(svg) {
    transform: rotate(180deg);
  }
  /* the opened details: above the link of the whole row, so their links can be tapped */
  .det {
    grid-area: det;
    position: relative;
    z-index: 1;
    display: grid;
    gap: 8px;
    min-width: 0;
  }
  .drate {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
  .tidy {
    margin-top: 4px;
  }
  .vals {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 20px;
    min-width: 0;
  }
  .vg {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 20px;
    margin: 0;
  }
  .vc {
    display: grid;
    min-width: 64px;
  }
  .vc dt {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  /* FE14: the «?» of a value stays small; its sentence opens over the row, the full width of the values */
  .vg {
    position: relative;
  }
  .vc dt :global(.q) {
    z-index: 1; /* above the link of the whole row */
    width: 20px;
    height: 20px;
    font-size: var(--fs-tiny);
  }
  .vc dt :global(.help) {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 3;
    box-shadow: 0 6px 18px var(--shadow);
  }
  .vc dd {
    margin: 0;
    font: 600 var(--fs-body) / 1.3 var(--font-body);
  }
  .vc dd small {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    font-weight: 400;
  }
  .pw {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 20px;
    padding-left: 16px;
    border-left: 1px solid var(--line-strong);
  }
  .pwh,
  .nw {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nw {
    color: var(--ink-3);
  }
  .nw :global(svg) {
    flex: none;
  }
  /* AT1: below the values of a Packmodus row, a line of its own */
  .pinfo {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 18px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pinfo .actl {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-underline-offset: 3px;
  }
  .pinfo span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .legend {
    display: grid;
    gap: 4px;
    margin: var(--sp-3) 0 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lg {
    flex: none;
    width: 22px;
    height: 12px;
    border-radius: 3px;
    background: var(--paper-2);
    border: 1px solid var(--card-line);
  }
  .lg.rated {
    background: var(--st-rated-soft);
    border-left: 3px solid var(--st-rated);
  }
  .hint {
    margin-top: var(--sp-3);
  }
  /* 0.163.0 «Handy kurz»: «Show n more» and the one line for the extras */
  .phone-more {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: var(--tap);
    margin: var(--sp-2) 0 0;
    padding: 10px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  .phone-more.extras {
    margin: var(--sp-4) 0 0;
  }
  /* B3: the row to «Fahrten» is a link that looks like the other lines */
  a.phone-more,
  a.phone-more:visited {
    color: var(--ink);
    text-decoration: none;
  }
  a.phone-more:hover {
    background: var(--paper-2);
  }
  .phone-more.extras span {
    display: grid;
    flex: 1;
    gap: 2px;
  }
  .phone-more.extras span {
    min-width: 0;
  }
  .phone-more.extras small {
    color: var(--ink-2);
    font-weight: 400;
    font-size: var(--fs-small);
    /* Paket Q (Noah 19.10.2026 «1a aber bitte in zukunft lösen»): the grey line is shown whole again and
       wraps when it must; its text is short enough for one line on a phone, so Touren stays within three
       screens (handy-kurz) */
  }
  @media (max-width: 719px) {
    .hide-phone {
      display: none;
    }
    /* 0.163.0: the state chips in one line that scrolls sideways */
    .tools :global(.stchips) {
      order: 3;
      flex-wrap: nowrap;
      width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .tools :global(.stchips .sc) {
      flex: none;
    }
    /* on a phone every trip is one compact card; the details (values in a box of 4 columns, the power below
       with its own head) open on a tap */
    .tr {
      grid-template-columns: 36px minmax(0, 1fr) auto;
      grid-template-areas: 'ic main tog' 'det det det';
    }
    .tr :global(.shape) {
      display: none;
    }
    .vals {
      display: grid;
      gap: 8px;
      padding: 10px 12px;
      border-radius: var(--r-ctl);
      background: var(--paper);
    }
    .vg {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
    }
    .vc {
      min-width: 0;
    }
    .pw {
      display: grid;
      gap: 6px;
      padding: 8px 0 0;
      border-left: 0;
      border-top: 1px solid var(--line);
    }
    .pinfo {
      padding-top: 8px;
      border-top: 1px solid var(--line);
    }
  }
  /* v0.143.0 WS3a: start quickly */
  .quick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 12px 0 16px;
  }
  /* Paket D «1b»: on a phone «Schnell starten» sits on the right of the head of «Geplant» (it wraps below on a very narrow phone) */
  @media (max-width: 599px) {
    .sh {
      flex-direction: column;
      align-items: stretch;
      gap: 0;
    }
    /* «Eine Liste» (Noah «4a» 07.12.2026): the count sits beside the heading, and the links fill their row (no half-empty rows on the first screen) */
    .sh > div:first-child {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 10px;
    }
    .ss {
      margin: 0;
    }
    .sha {
      gap: 0 4px;
    }
    .pcards {
      gap: 8px;
    }
    .pc {
      gap: 4px;
      padding: 10px 14px;
    }
    .plan {
      margin-bottom: var(--sp-3);
    }
    .sha > .btn,
    .sha > .btn-link,
    .sha > span {
      flex: 1 1 auto;
      justify-content: center;
    }
    /* the two buttons share one row, also with the big letters (330 px): a tight frame instead of two stacked rows */
    .sha > .btn,
    .sha > span {
      flex: 1 1 0;
      min-width: 0;
    }
    .sha > .btn,
    .sha > span > .btn {
      padding-inline: 10px;
      gap: 6px;
    }
    /* 02.01.2027: «Upload ride» and «Start quickly» share ONE row, also at 330 px: small letters, one line each (the tap area stays var(--tap)) */
    .sha > span > .btn,
    .sha > .qopen {
      font-size: var(--fs-small);
      white-space: nowrap;
    }
    .sha > .qopen {
      padding-inline: 8px;
    }
    .sha > span > .btn {
      display: flex;
      justify-content: center;
    }
    .sha > .qopen {
      flex: 0 0 auto; /* «Schnell starten» shares the row with «Upload ride» (02.01.2027: «New trip» moved to the two big ways on top) */
      min-height: var(--tap);
    }
    .qopen[aria-expanded='true'] :global(svg) {
      transform: rotate(180deg);
    }
  }
  .quick .ql {
    font-weight: 600;
    margin-right: 4px;
  }
  .quick .qa {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    margin-left: 4px;
  }
  .mprof {
    margin: 2px 0 8px;
  }
  .pmid {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 2px 0 8px;
  }
  .pmid .mprof {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
  .mprof .ms {
    margin: 4px 0 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  @media (min-width: 1200px) {
    .tcols {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(320px, 380px);
      gap: 0 var(--sp-5);
      align-items: start;
    }
    .tcols > :global(*) {
      grid-column: 1;
    }
    /* «Computer-Breite» (Noah 26.10.2026 «1a»): the right column goes along while you scroll; taller than the
       window, it scrolls by itself */
    .tcols > .tside {
      grid-column: 2;
      grid-row: 1 / span 4;
      position: sticky;
      top: var(--sp-4);
      display: flex;
      flex-direction: column;
      gap: var(--sp-3);
      max-height: calc(100vh - 2 * var(--sp-4));
      max-height: calc(100dvh - 2 * var(--sp-4));
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      padding: 2px;
      /* «Nie abgeschnitten» (Noah 24.11.2026): a soft shadow at the edge where more is hidden, as in the windows (app.css, dialog.sheet) */
      --tside-ground: var(--tint, var(--ground));
      background:
        linear-gradient(var(--tside-ground) 30%, transparent) top / 100% 28px no-repeat local,
        linear-gradient(transparent, var(--tside-ground) 70%) bottom / 100% 28px no-repeat local,
        radial-gradient(farthest-side at 50% 0, color-mix(in srgb, var(--shadow) 70%, transparent), transparent) top / 100% 10px no-repeat scroll,
        radial-gradient(farthest-side at 50% 100%, color-mix(in srgb, var(--shadow) 70%, transparent), transparent) bottom / 100% 10px no-repeat scroll;
    }
    .tside .sa-band {
      margin: 0;
    }
  }
</style>
