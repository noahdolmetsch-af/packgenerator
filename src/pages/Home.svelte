<script>
  import { backupRows } from '../lib/home/backuprows.js';
  import { UNDO_MS } from '../lib/ui/undo.js';
  import AlertLine from '../lib/clear/AlertLine.svelte';
  import TipWeek from '../lib/clear/TipWeek.svelte';
  import DueToday from '../lib/home/DueToday.svelte';
  import { WALL_TIME_KEY, byTime } from '../lib/clear/tipweek.js';
  import { SECTIONS_KEY, AREAS_KEY } from '../lib/home/sections.js';
  import AreasEdit from '../lib/home/AreasEdit.svelte';
  /**
   * Today (Heute). v0.46.0 «Startseite neu» (Noah, 9.10.2026, answers 1a 2b 3a 4b 5a+menu 6-33a 34b):
   * a calm cockpit instead of many big tiles, top to bottom (a phone stacks it in the same order):
   *
   *  1. Greeting band: "Good morning, Noah." and the weather in one sentence (home forecast); beside it
   *     the suggestion of the day (a day ride when it stays dry, "Other bike").
   *  2. The next trip as a compact card: countdown, name, bike · items · weight · km, the steps as thin
   *     bars, ONE button for the current step; several trips: "+2 more trips ▾"
   *     (the 0.35 switcher) and a swipe on a phone. Test trips ("test" in the name) never lead here.
   *  3. "What do you want to do?": 12 buttons (phone 8), the last "All 16 functions" (lib/home/functions.js).
   *  4. "Important today" (at most 3 rows, urgent first, one action each; a bike job can be done right
   *     here) beside "Tried it yet?" (one function never used, "Next ›", "You use 9 of 16 · Level 2").
   *  5. The bikes as four small cards; 6. the last 12 months in one row with the series.
   *  Evening (from 18:00): "Review today" and "Charge batteries" come first in Important today.
   *  A milestone (10th trip, 1000 km on a bike, the first night out) is a quiet row for a day.
   *  "Customise the start page" switches sections on and off and moves them (settings "homeLayout").
   *
   * Kept from before: First steps for a new user (until its three steps are done), "How was {trip}?"
   * with "All good" (v0.24.1), the ride day opening by itself (v0.20) and the footer.
   * The rules are pure and tested: lib/home/heute.js, lib/home/functions.js, today.js, schedule.js.
   *
   * v0.94.0 «Kachel-Wand» (Noah 11.10.2026, Trello nLi5yNmS «1-5 a», mockups #startseite-kacheln):
   * under the greeting the page is a wall of tiles (lib/home/Wall.svelte, tiles.js): the trip, Important
   * today, Im Flow, the series over everything, what is new, Meditation, the playground, the 16
   * functions as small buttons, the bikes and the 12 months. «Customise the start page» (or a long
   * press on a phone) moves, resizes and removes tiles; «+» adds any tile (TileCatalog.svelte); «Reset»
   * brings the ready wall back. Stored in «homeWall» (in every backup). «Your data» lives under Me now.
   *
   * 0.155.0 «Heute neu geordnet» (HN4, Noah 14.10.2026 21:51 «1a 2a 3a 4b HN4 freigegeben»; HN4b 22:13): the
   * greeting with «Vorschlag für heute», then the small meditation card (MedCard), the day card
   * (TagesKarte), «Important today» as one line, Im Flow with the compact balance, This week with «Swim or
   * sauna?», the bike month, the series, a year ago, the milestones, the trip card (4b: on the day before a
   * trip and on its days right under the day card, tiles.js tripUp), Aktiv (AktivTile), the small tiles, the
   * bikes, the 12 months and «Connect Strava» at the very bottom while Strava is not connected.
   */
  import { equipmentRows, dueCare } from '../lib/maingear.js';
  import { todayNotes } from '../lib/notebook.js';
  import { COMPASS_KEY, compassOf, todayStep, setStepDone } from '../lib/compass.js';
  import { WEEKPLAN_KEY } from '../lib/training/wochenplan.js';
  import { PLAN_KEY as TRAINING_PLAN_KEY, plannerSessions as trainingSessionsOf } from '../lib/training.js';
  import { WEEKLOG_KEY, logOf as planLogOf, setDone as planSetDone, dueToday as planDueToday } from '../lib/training/wochenlog.js';
  import { UNIT_NAME } from '../lib/training/wochenplan-text.js';
  import { startUnitDone } from '../lib/flow/ui.svelte.js';
  import { needsSheet as needsUnitSheet } from '../lib/flow/unitdone.js';
  import { WEG_KEY, wegOf, todayStep as wegTodayStep, setDone as wegSetDone } from '../lib/weg/weg.js';
  import Skeleton from '../lib/ui/Skeleton.svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { localDay } from '../lib/localday.js';
  import { LAST_BACKUP, LAST_IMPORT, backupDue, downloadBackup } from '../lib/backup.js';
  import { folderBackupSupported, folderStatus, allowAgain } from '../lib/folderBackup.js';
  import { backupAfterTrip } from '../lib/todos.js';
  import { zustandRows } from '../lib/home/zustand.js';
  import { keepState, askKeep } from '../lib/storagekeep.js';
  import { sync as autoSync, runSync } from '../lib/sync/auto.svelte.js';
  import { knownWeight, isInventory } from '../lib/gear.js';
  import { sortBikes, bikesHash } from '../lib/bikes.js';
  import { activeBikes } from '../lib/bikeretire.js';
  import { sheetReminders, laterChanges } from '../lib/sheets2.js';
  import { withVisits, tripPrep, tyreSetup } from '../lib/workshop.js';
  import { tripSchedule, stepWords, STEP_NAME, weatherKnown } from '../lib/schedule.js';
  import { shopList, shopCount } from '../lib/shop.js';
  import { layerSuggest, openRows } from '../lib/layers.js';
  import { bikeCare, eventPrep, eventPrepLine, isShortRide } from '../lib/readiness.js';
  import { tripStats } from '../lib/trips.js';
  import { onTripDay } from '../lib/ride.js';
  import { demoState } from '../lib/demo.js';
  import { startStaerken, TOUR_EVENT, END_EVENT } from '../lib/tour/run.js';
  import { readRun } from '../lib/tour.js';
  import Continue from '../lib/home/Continue.svelte';
  import TagesSatz from '../lib/home/TagesSatz.svelte';
  import { stepOf, lastEvening, notBegun } from '../lib/phase.js';
  import { quickDebrief, templateOffer, templateName, nextTrip, learningsFor } from '../lib/debrief.js';
  import TemplateOffer from '../lib/debrief/TemplateOffer.svelte';
  import StartHier from '../lib/home/StartHier.svelte';
  import { health } from '../lib/health/client.svelte.js'; // connected Fitbit: the body tile also stands on an empty device (its line says why there is no value)
  import { openNew, openNote, openTrip, openPrep, addItem, wantBike, take, dayRide, openData, openPlay } from '../lib/nav.js';
  import { todayFocus, openDebrief, endedOn } from '../lib/today.js';
  import { t, tn, num, locale, lang, setLang, nameOf } from '../lib/i18n.svelte.js';
  import { hasBike, domainOf, domainName } from '../lib/domains.js';
  import MeineTour from '../lib/home/MeineTour.svelte';
  import { momentOf } from '../lib/moment.js';
  import { meineTour } from '../lib/tourpfad/karte.js';
  import { phone } from '../lib/media.svelte.js';
  import { newsHint, newerThan, pointCount, SEEN_KEY, BEFORE, WHATS_NEW } from '../lib/whatsnew.js';
  import { tileDaysLeft, unpinNews, messageOn } from '../lib/know/wasneu.js';
  import { readUpdate, writeUpdate, readPin, writePin, readMute } from '../lib/know/wasneuStore.js';
  import NewsBanner from '../lib/know/NewsBanner.svelte';
  import MaintHint from '../lib/maintenance/MaintHint.svelte';
  import { HOME_PLACE, HOME_FORECAST, usable, needsFetch, knowCards, wearWhat } from '../lib/know.js';
  import { openTodos } from '../lib/todos.js';
  import { weightText } from '../lib/gear.js';
  import { homeForecast } from '../lib/home-weather.js';
  import { toWx } from '../lib/weather.js';
  import { lastBikeId } from '../lib/dayride.js';
  import { quickPlan, quickStart } from '../lib/quickstart.js';
  import { RAIN } from '../lib/trips.js';
  import Btn from '../lib/ui/Btn.svelte';
  import { explain } from '../lib/ui/explain.js';
  import { readyLight, quickHints, dueAll } from '../lib/quickcare.js';
  import { chargeList, chargeCount } from '../lib/charge.js';
  import { TIPS_KEY, usedTips } from '../lib/tips.js';
  import { PACE_KEY, paceOf } from '../lib/pace.js';
  import { SETS_KEY } from '../lib/sets.js';
  import { TEMPLATES_KEY } from '../lib/templates.js';
  import { standalone } from '../lib/install.js';
  import HelloSheet from '../lib/home/HelloSheet.svelte'; // HG1d
  import { helloPart, NAME_ASKED_KEY } from '../lib/home/hallo.js'; // HG1
  import { homeTrips, testTrips, archiveChanges, greeting, weatherLine, dayDry, dayPart, countdown, timeLeft, packedOf, soonTrips, milestoneLevels, milestoneStep, milestonesNow, milestoneText, stepOf as stepOfMs, MILESTONE_KEY, LAYOUT_KEY } from '../lib/home/heute.js';
  import { isEveningOn } from '../lib/dayclock.js';
  import { cfgQuery, rowsQuery as freiRows } from '../lib/freidb.js';
  import { todayImpulse } from '../lib/frei.js';
  import { WALL_KEY, TILE, wallOf, wallRecord, addTile, removeTile, isNew, REMOVED_TILES, hideTiles, keepHidden, tripUp, HEAD_0155 } from '../lib/home/tiles.js';
  import { tourNear } from '../lib/home/heuteneu.js';
  import HabitCards from '../lib/home/HabitCards.svelte';
  import HabitsSheet from '../lib/home/HabitsSheet.svelte';
  import RowsSheet from '../lib/home/RowsSheet.svelte';
  import { ROWS_KEY, isHidden, putOff } from '../lib/home/rows.js';
  import { HABITS_KEY } from '../lib/home/habits.js';
  import TagesKarte from '../lib/home/TagesKarte.svelte';
  import AktivTile from '../lib/home/AktivTile.svelte';
  import BodyTile from '../lib/home/BodyTile.svelte';
  import VitalsTile from '../lib/home/VitalsTile.svelte';
  import Vo2Tile from '../lib/home/Vo2Tile.svelte';
  import WochenTraumTile from '../lib/home/WochenTraumTile.svelte'; // «Traum der Woche» (Noah 07.11.2026)
  import { wochentraum, candidates } from '../lib/dreams/wochentraum.js';
  import { DREAMS_KEY } from '../lib/dreams.js';
  import { DREAM_WX, refreshDreamWx } from '../lib/dreams/wetterfenster.js';
  import HeuteCheckTile from '../lib/home/HeuteCheckTile.svelte';
  import MomentTile from '../lib/home/MomentTile.svelte'; // «Heute als Begleiter» PR 4
  import DiscoverTile from '../lib/home/DiscoverTile.svelte'; // PR 5
  import IdeenZeile from '../lib/home/IdeenZeile.svelte'; // «Heute entdecken» (Noah 23.11.2026 «2b»)
  import SpruchTile from '../lib/home/SpruchTile.svelte'; // «Spruch zum Einstieg» PR 1
  import { vo2Of, VO2_DAYS } from '../lib/home/vo2.js';
  import { addDays as addHealthDays } from '../lib/health.js';
  import WeighTile from '../lib/home/WeighTile.svelte';
  import { weight as weightStore } from '../lib/weight.svelte.js';
  import { WEIGH_KEY, weighDue } from '../lib/home/weighin.js';
  import GoalChips from '../lib/home/GoalChips.svelte';
  import ActsTile from '../lib/home/ActsTile.svelte';
  import HakenBlock from '../lib/home/HakenBlock.svelte';
  import HakenHinweis from '../lib/home/HakenHinweis.svelte';
  import ZaehlenZeile from '../lib/home/ZaehlenZeile.svelte'; // «Zählen?» (Noah 27.11.2026 «2a»): the watch knows workouts that do not count yet
  import { SERIES_STEPS } from '../lib/home/series.js';
  import { readSeries, seriesTables } from '../lib/home/series-data.js';
  import { FUNCTIONS, USAGE_KEY, usageOf, dataUsed, usedFunctions } from '../lib/home/functions.js';
  import { countUse } from '../lib/home/usage.js';
  import { recordCare, undoCare } from '../lib/home/care-tap.js';
  import { yearReview, tripDone } from '../lib/yearreview.js';
  import { tripState, tripStates } from '../lib/tripstate.js';
  import { asksRide } from '../lib/trip/fixed.js';
  import { answerRide } from '../lib/trip/reopen.svelte.js';
  import TripState from '../lib/ui/TripState.svelte';
  import InProgress from '../lib/trip/InProgress.svelte';
  import Wall from '../lib/home/Wall.svelte';
  import PullRefresh from '../lib/home/PullRefresh.svelte'; // «Ziehen zum Aktualisieren mit Velorad» (Paket D, Idee 10)
  import TileCatalog from '../lib/home/TileCatalog.svelte';
  import PinsTile from '../lib/home/PinsTile.svelte';
  import SmallTile from '../lib/home/SmallTile.svelte';
  import IntroKT from '../lib/home/IntroKT.svelte';
  import RaceLine from '../lib/race/RaceLine.svelte'; // Paket U «3b»: «Race in X days»
  import { INTRO_KEY, introDue } from '../lib/home/introkt.js';
  import SeriesTile from '../lib/home/SeriesTile.svelte';
  import NewsTile from '../lib/home/NewsTile.svelte';
  import NeuSeitCard from '../lib/home/NeuSeitCard.svelte';
  import MedTile from '../lib/home/MedTile.svelte';
  import BalanceTile from '../lib/home/BalanceTile.svelte';
  import RoundTile from '../lib/home/RoundTile.svelte'; // WG: the round of «Wi gaht's?» (was the morning check)
  import SkiTile from '../lib/home/SkiTile.svelte';
  import { bookingNotes, bookingRow } from '../lib/booking/notice.js'; // Termine buchen (BU4, 9a)
  import { suggest, watchSuggest } from '../lib/clear/suggest.svelte.js'; // Einzelidee 36: «Ideas to buy» can be off on every page
  import BikeCards from '../lib/home/BikeCards.svelte';
  import YearRow from '../lib/home/YearRow.svelte';
  import WeekTile from '../lib/home/WeekTile.svelte';
  import TodaySuggest from '../lib/home/TodaySuggest.svelte';
  import ImpulseHint from '../lib/home/ImpulseHint.svelte'; // Paket T «2a»: an impulse when there is no ride idea
  import WesentlichHint from '../lib/home/WesentlichHint.svelte'; // «Was mir wesentlich ist»: once a quarter, look again
  import { essentialDue } from '../lib/frei/wesentlich-rueckblick.js';
  import RoutineTile from '../lib/home/RoutineTile.svelte'; // Routine «Das tut mir gut» (D1)
  import BagReminder from '../lib/home/BagReminder.svelte';
  import { CHALLENGES_KEY, challengesOf, freshDone } from '../lib/challenge.js';
  import MonthTile from '../lib/home/MonthTile.svelte';
  import NextMsTile from '../lib/home/NextMsTile.svelte';
  import ChronikKarte from '../lib/lernen/ChronikKarte.svelte'; // Paket M #1027: replaces YearAgoTile (Noah «1b»)
  import WochenKarte from '../lib/home/WochenKarte.svelte'; // «Wochenrückblick» card, Sunday 17:00 to Monday 12:00 (Noah «1b»)
  import NeuHeute from '../lib/neuland/NeuHeute.svelte'; // Träume und Neuland N11 «Neu heute»: one line after a ride, no tile
  import GemeindenZeile from '../lib/neuland/GemeindenZeile.svelte'; // Noah 27.11.2026 «1a»: «Gemeinden: 849 von 2134», one line, no tile
  import MonthAdventureRow from '../lib/dreams/MonthAdventureRow.svelte'; // Träume und Neuland N12 «Ein Abenteuer im Monat»: one line, no tile
  import WearToday from '../lib/home/WearToday.svelte';
  import FlowCard from '../lib/home/FlowCard.svelte';
  import AbCard from '../lib/abfragen/AbCard.svelte';
  import { stampOf, afterMorning } from '../lib/abfragen.js';
  import DataWidget from '../lib/wohl/DataWidget.svelte'; // Paket P «Daten-Widget» (Noah «2 beides»)
  import PhotoGreeting from '../lib/wohl/PhotoGreeting.svelte'; // Paket P «Fotoalbum» (Noah «3a»): own photo on top
  import HomeWindow from '../lib/home/HomeWindow.svelte'; // Noah 19.10.2026: the evening before a trip, the Wochenrückblick
  import KmCard from '../lib/home/KmCard.svelte';
  import StravaChanges from '../lib/strava/StravaChanges.svelte';
  import StravaTile from '../lib/strava/StravaTile.svelte';
  import { strava } from '../lib/strava/client.svelte.js';
  import HomePlaceForm from '../lib/know/HomePlaceForm.svelte';
  import { tripToday } from '../lib/home/ruhig.js';
  import { todayTrip, liveHref } from '../lib/live/start.js'; // Paket U3: the tile «Start a ride»
  import { quietHome, ops } from '../lib/bedienung.svelte.js';
  import { mundartFor } from '../lib/home/mundart.js'; // «Wetter-Sprüche auf Mundart» (Idee 27)
  import HeuteBild from '../lib/home/HeuteBild.svelte'; // «Paket G»: the drawn landscape on top
  import { bildOf, moodOf } from '../lib/home/heutebild.js';
  import { PartyPopper, Sun, RotateCcw, Route, ChevronRight, SlidersHorizontal, Hand, X, ClipboardList, Flower2, Bike as BikeIcon, LayoutGrid, Check, Footprints } from '@lucide/svelte';
  import DuTile from '../lib/home/DuTile.svelte'; // «Heute neu» A (Noah 20.10.2026 «3a»): «You today»
  import MedStartSheet from '../lib/flow/MedStartSheet.svelte';
  import NachtragHint from '../lib/flow/NachtragHint.svelte'; // «Heute · Gestern» (Noah 22.11.2026 «b»): the morning hint of Aktiv also on top of Heute
  import { flowQuery, seedIfNeeded } from '../lib/flow/data.svelte.js';
  import { flowStates } from '../lib/flow.js';
  import { isMedAct } from '../lib/flow/hobby/medstart.js';
  import Profile from '../lib/ui/Profile.svelte';
  import { MERKEN_KEY } from '../lib/merkendb.js';
  import { SP_KEY, prefsOf as spPrefsOf, dueToday as spDueToday, teamSessions } from '../lib/spielerplus.js';
  import { LISTS_KEY } from '../lib/ownlists.js';
  import { TRELLO_KEY, dueInTrello } from '../lib/trello.js';
  import { backClose } from '../lib/ui/backclose.js';
  import { unitsOf as trelloUnits } from '../lib/trello/client.svelte.js';

  /* ---------- the records ---------- */
  const tripsQ = liveQuery(() => db.trips.toArray());
  const itemsQ = liveQuery(() => db.items.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const visitsQ = liveQuery(() => db.visits.toArray());
  const bagsQ = liveQuery(() => db.containers.toArray());
  const tasksQ = liveQuery(() => db.maintenance.toArray());
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const notesQ = liveQuery(() => db.notes.toArray());
  const ridesQ = liveQuery(() => db.rides.toArray());
  const learnQ = liveQuery(() => db.learnings.toArray());
  // AU1 «Ausrüstung» 4a (Noah 15.10.2026): the care due of the main equipment is a row of «Important today»
  const mainLogQ = liveQuery(async () => ((await db.items.filter((i) => !!i.main).count()) ? db.flowLog.toArray() : []));
  const NEWS_OFF_KEY = 'homeNewsOff'; // P6 H1: «New» on top taken away for this version
  const SKEYS = [DREAMS_KEY, MERKEN_KEY, LISTS_KEY, TRELLO_KEY, WALL_TIME_KEY, 'riderWeightG', TEMPLATES_KEY, USAGE_KEY, LAYOUT_KEY, WALL_KEY, 'userName', NAME_ASKED_KEY, MILESTONE_KEY, SETS_KEY, HOME_PLACE, TIPS_KEY, PACE_KEY, CHALLENGES_KEY, 'homeHintLongPress', INTRO_KEY, COMPASS_KEY, WEG_KEY, WEIGH_KEY, NEWS_OFF_KEY, SECTIONS_KEY, AREAS_KEY, HABITS_KEY, ROWS_KEY, SP_KEY, WEEKPLAN_KEY, WEEKLOG_KEY, TRAINING_PLAN_KEY];
  const setQ = liveQuery(async () => {
    const rows = await db.settings.bulkGet(SKEYS);
    return Object.fromEntries(SKEYS.map((k, i) => [k, rows[i]?.value ?? null]));
  });
  const metaQ = liveQuery(async () => {
    const [file, folder, imp, fc] = await Promise.all([db.meta.get(LAST_BACKUP), db.meta.get('backupFolder'), db.meta.get(LAST_IMPORT), db.meta.get(HOME_FORECAST)]);
    return { last: [file?.at, folder?.lastWrite].filter(Boolean).sort().at(-1) ?? null, imp: imp ?? null, fc: fc ?? null };
  });
  const demoQ = liveQuery(() => demoState(db));

  const allTrips = $derived($tripsQ ?? []);
  // Noah 10a: test trips and archived ones never lead on Today
  const trips = $derived(homeTrips(allTrips));
  const items = $derived($itemsQ ?? []);
  const visits = $derived($visitsQ ?? []);
  const debriefs = $derived($debriefsQ ?? []);
  // «Velos ausmustern» (Noah 1.11.2026): a retired bike never leads on Heute (idea, care, weighing, cards); trips
  // that were ridden on it still find it (allBikes: the name on the trip card)
  const allBikes = $derived(sortBikes($bikesQ ?? []).map((b) => withVisits(b, visits)));
  const bikes = $derived(activeBikes(allBikes));
  const tasks = $derived($tasksQ ?? []);
  const S = $derived($setQ ?? {});
  const templates = $derived(S[TEMPLATES_KEY] ?? []);
  const notes = $derived(($notesQ ?? []).filter((n) => n.status === 'open'));
  const loaded = $derived(!!$tripsQ && !!$itemsQ);
  const ready = $derived(loaded && !!$bikesQ && !!$visitsQ && !!$tasksQ && !!$debriefsQ && !!$setQ && !!$metaQ && !!$notesQ && !!$ridesQ);
  const itemsById = $derived(Object.fromEntries(items.map((i) => [i.id, i])));

  /* ---------- the clock: greeting, evening rows ---------- */
  let now = $state(new Date());
  $effect(() => {
    const id = setInterval(() => (now = new Date()), 60_000);
    return () => clearInterval(id);
  });
  const today = $derived(localDay(now));
  watchSuggest();
  // FE8 «Nachtruhe» (Noah 13.10.2026): 22–06 Today keeps its tips back (switch in Ich › Darstellung)
  const hush = $derived(quietHome(now));
  const evening = $derived(dayPart(now.getHours()) === 'evening' && isEveningOn(now.getHours()));

  /* ---------- v0.35.0: "New in the app" once after an update ---------- */
  // v0.110.0 Design-Refresh P10 (I11b, I11e): after a real update the device keeps it (wasneuStore:
  // version, the one before, the day); the message comes at each start until «Do not show again»
  // (until the next update) and the tile «New» goes on top of the wall for 14 days.
  let newsN = $state(0);
  let newsChecked = false;
  let newsUpdate = $state(readUpdate());
  $effect(() => {
    // the stored wall must be read before the tile «New» moves on it ($setQ)
    if (newsChecked || !loaded || !$bikesQ || !$setQ) return;
    newsChecked = true;
    let seen = null;
    try {
      seen = localStorage.getItem(SEEN_KEY);
    } catch {
      return; // private mode: no line, nothing stored
    }
    const h = newsHint(seen, !!(allTrips.length || items.length || $bikesQ.length));
    try {
      if (h.mark) localStorage.setItem(SEEN_KEY, h.mark);
    } catch {
      /* private mode */
    }
    // v0.78.0 (Ü9a): after a real update (a version was seen before) a calm sheet says what is new;
    // a first visit with data (a backup, an import) keeps the quiet line.
    if (h.show && seen) {
      writeUpdate({ v: h.mark, from: seen, at: localDay() });
      newsUpdate = readUpdate();
      // «Heute neu» A 5b: no tile «New» pinned on Heute any more; the news stay under Ich
    } else newsN = h.show ? newerThan(seen ?? BEFORE).reduce((n, e) => n + pointCount(e), 0) : 0;
    // v0.127.0 A-U1: the calm banner after an update; «Heute neu» A 5b: it shows under Ich (Me.svelte)
    unpinNewsTile();
  });
  const newsDays = $derived(tileDaysLeft(newsUpdate, today));
  // «Banner Was ist neu» (Noah 23.11.2026 «1-5a»): ONE narrow line under the chips after an update, «since your last visit»
  let bannerOff = $state(false);
  const bannerEntries = $derived.by(() => {
    if (bannerOff) return [];
    try {
      return messageOn({ update: newsUpdate, mute: readMute(), today }) ? newerThan(newsUpdate.from ?? BEFORE) : [];
    } catch {
      return [];
    }
  });
  // I11e: a tile «New» pinned by an earlier version goes back where it stood after the 14 days
  function unpinNewsTile() {
    const p = readPin();
    if (!p || p.done || p.v !== WHATS_NEW[0].version || tileDaysLeft(readUpdate(), localDay()) > 0) return;
    writePin({ ...p, done: true });
    const back = unpinNews(wall, p.from, HEAD_0155);
    if (back) saveWall(back);
  }

  /* ---------- 1. greeting and weather (Noah 18a, 19a, 20a) ---------- */
  const place = $derived(S[HOME_PLACE] ?? null);
  const fc = $derived.by(() => {
    const raw = $metaQ?.fc;
    if (!place || !raw || !usable(place, raw, now.getTime())) return null;
    return { ...raw, days: (raw.days ?? []).map((d) => ({ ...d, rain: toWx([d])?.rain ?? null })) };
  });
  let fetched = false;
  $effect(() => {
    if (fetched || !$setQ || !$metaQ || !place || !navigator.onLine || !needsFetch(place, $metaQ.fc)) return;
    fetched = true;
    homeForecast(db); // saves into meta; the greeting follows the saved forecast
  });
  const hello = $derived(greeting(now.getHours(), S.userName ?? ''));
  // HG1 3: at night only «Guät Nacht, Nachtülä», no tap line and no name question
  const night = $derived(helloPart(now.getHours()) === 'night');
  // HG1b: no name yet: one quiet row under the greeting, asked only once
  const wx = $derived(fc ? weatherLine(fc, now) : null);
  const mundart = $derived(ops.mundart && wx && !night ? mundartFor(wx, today) : null); // «Wetter-Sprüche auf Mundart» (Idee 27)
  // «Paket G» (Noah 03.11.2026 «a»): the picture on top shows the next trip still to come and its countdown
  const bildTrip = $derived(loaded ? soonTrips(trips, today)[0] ?? null : null);
  const bild = $derived(bildTrip ? bildOf(bildTrip, today) : null);
  const shortDate = $derived(now.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }));
  const dateLine = $derived([now.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }), place?.name?.split(',')[0]].filter(Boolean).join(' · '));
  let placeOpen = $state(false);

  // The suggestion of the day: a ride when today stays dry, on the bike of the last ride or the best
  // ready one; "Other bike" goes round the bikes.
  // v0.119.0 «Schnellstart» (Noah Q1 1a): always today (the day ride's «after 14:00 tomorrow» is gone).
  let otherBike = $state(null);
  const tripOnRideDay = $derived(trips.some((x) => !x.skipped && !x.finished && x.startDate && onTripDay(x, today)));
  const suggestBikeId = $derived.by(() => {
    if (otherBike && bikes.some((b) => b.id === otherBike)) return otherBike;
    const last = lastBikeId(trips, bikes, today);
    const tone = (b) => readyLight(b, { tasks, visits, today }).tone;
    const lastBike = bikes.find((b) => b.id === last);
    if (lastBike && tone(lastBike) !== 'due') return last;
    return bikes.find((b) => ['ok', 'soon'].includes(tone(b)))?.id ?? last;
  });
  const suggestion = $derived.by(() => {
    if (!ready || !bikes.length || tripOnRideDay || !fc) return null;
    if (!dayDry(fc, today, now.getHours())) return null;
    const plan = quickPlan(trips, bikes, { now, bikeId: suggestBikeId });
    return plan ? { bike: plan.bike, hours: plan.hours } : null;
  });
  // v0.73.0 (Noah, Heute ruhiger 1a 3a): with a trip today the suggestion is one slim row under the
  // trip card; without one it stays big beside the greeting (then it is the main thing).
  // «Heute neu» A: the idea for today is one row of «Up now»; no slim row under the trip card any more
  const slim = false;
  // v0.119.0 «Schnellstart» (mockups Q1, Q2a): one click makes the trip and Noah stays on Today; the
  // green card says what was made, «Open» goes to it, «Undo» deletes it again.
  let made = $state(null); // { id, title, line }
  // the hours as in the approved mockup («2,5 Std.»; de-CH would write 2.5)
  const hrs = (n) => (lang.v === 'de' ? String(n).replace('.', ',') : num(n));
  let quickBusy = false;
  async function startQuick() {
    if (quickBusy) return;
    quickBusy = true;
    countUse('dayride');
    try {
      // offline: no weather (Noah 1a); online the home forecast (saved when fresh, else fetched)
      const forecast = navigator.onLine ? await homeForecast(db).catch(() => null) : null;
      const raw = sortBikes(activeBikes($bikesQ ?? []).map((b) => ({ ...b })));
      const trip = await quickStart(db, { trips: allTrips.map((x) => ({ ...x })), bikes: raw, items: items.map((x) => ({ ...x })), forecast, bikeId: suggestion?.bike?.id ?? suggestBikeId });
      if (!trip) return openNew('list'); // no bike yet: the New trip window says why
      const w = trip.wx?.min != null && trip.wx?.max != null ? `${trip.wx.min}–${trip.wx.max} °C ${t(RAIN[trip.wx.rain ?? 'none'])}` : t('no weather|quick');
      const weather = w && trip.wxFrom === 'forecast' && place?.name ? t('{weather} (forecast {place})', { weather: w, place: place.name.split(',')[0] }) : w;
      made = { id: trip.id, title: trip.title, line: t('Today · {h} h · {weather} · listed under Trips › Planned', { h: hrs(trip.hours), weather }) };
    } finally {
      quickBusy = false;
    }
  }
  async function undoQuickStart() {
    const m = made;
    made = null;
    if (m) await db.trips.delete(m.id);
  }
  const madeTrip = $derived(made ? allTrips.find((x) => x.id === made.id) ?? null : null);
  function nextBike() {
    const i = bikes.findIndex((b) => b.id === suggestion?.bike?.id);
    otherBike = bikes[(i + 1) % bikes.length]?.id ?? null;
  }

  /* ---------- 2. the trip card ---------- */
  // v0.67.0 (U007): «Open the trip» leads into the step the trip is in now, not always to Plan.
  const stepHere = (tr) => stepOf(tr, today, { debriefDone: debriefs.some((d) => d.tripId === tr.id && d.status === 'done') });
  const focus = $derived(loaded ? todayFocus(trips, debriefs, today) : null);
  // TZ-2 «Fest nach der Fahrt» (mockup TZ2 Heute): a trip whose date passed but was never ended asks
  // «Bist du gefahren?» (a row of its own) instead of waiting in the debrief row; a reopened trip does
  // not wait for a debrief. The card's «How was …?» of a fresh trip stays («All good» says you rode).
  const states = $derived(loaded && $ridesQ ? tripStates(trips, { debriefs, rides: $ridesQ, today }) : {});
  const heroAsks = $derived(focus?.kind === 'debrief' ? focus.trip?.id : null);
  const askTrips = $derived(trips.filter((x) => x.id !== heroAsks && asksRide(states[x.id])).sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? '')));
  const waitTrips = $derived(trips.filter((x) => !asksRide(states[x.id]) && !states[x.id]?.reopened));
  const lead = $derived(focus?.trip ?? null);
  const next = $derived(nextTrip(trips, today));
  // «Favoriten mit Leben» (Noah 27.11.2026 «1, 2, 3, 4», point 1): the quiet line on a favourite card of the packing page and of a bike's care page
  const favLive = $derived({ packed: packedOf(next, itemsById, nameOf), bikes, visits, today });
  // Noah 7a, 31a: the trip Today leads with, then the other trips still to come (swipe, "1 / 3 ›")
  const cardTrips = $derived.by(() => {
    const soon = soonTrips(trips, today);
    return lead ? [lead, ...soon.filter((x) => x.id !== lead.id)] : soon;
  });
  let cardIdx = $state(0);
  const shown = $derived(cardTrips.length ? cardTrips[Math.min(cardIdx, cardTrips.length - 1)] : null);
  const isLead = $derived(!!shown && !!lead && shown.id === lead.id);
  const ask = $derived(isLead && !!focus?.ask);
  // v0.125.0 TZ-1 «Zustand sichtbar» (mockup TZ2 Heute): the state pill of the trip on the card
  const shownState = $derived(shown ? tripState(shown, { debrief: debriefs.find((d) => d.tripId === shown.id) ?? null, rides: $ridesQ ?? [], today }) : null);
  const shownBike = $derived(shown ? allBikes.find((b) => b.id === shown.bikeId) ?? null : null);
  const stats = $derived(shown ? tripStats(shown, items, $bagsQ ?? [], shownBike, S.riderWeightG) : null);
  // The facts the schedule needs (schedule.js is pure), as in v0.34.0, for the trip shown.
  function ctxFor(tr) {
    const b = hasBike(tr) ? allBikes.find((x) => x.id === tr.bikeId) : null;
    let service = null;
    if (b && !isShortRide(tr)) {
      const rows = (tripPrep(b, tr, tasks, tyreSetup(b, visits), today)?.rows ?? []).filter((r) => r.group === 'bike' && !r.key.startsWith('bike:inspectQuick:'));
      // the Kurzcheck before a tour (Velo-Inspektion) stays on Velopflege; it is no workshop step on the trip card
      service = { n: rows.length, late: rows.some((r) => r.late), href: bikesHash({ tab: 'care', bike: b.id, open: true }) };
    }
    return {
      service,
      weather: { known: weatherKnown(tr), open: hasBike(tr) ? openRows(layerSuggest(tr, items), tr).length : 0 },
      shop: shopCount(shopList(tr, itemsById)),
      charge: null,
      debriefDone: debriefs.some((d) => d.tripId === tr.id && d.status === 'done'),
    };
  }
  const ctx = $derived(shown && !ask ? ctxFor(shown) : null);
  const sched = $derived(ctx ? tripSchedule(shown, ctx, today) : null);
  const stepNow = $derived(sched?.next ? stepWords(sched.next, shown, ctx, today) : null);
  const bars = $derived(sched ? sched.steps.filter((s) => s.key !== 'plan' && s.key !== 'debrief') : []);
  const cd = $derived(shown ? countdown(shown, now) : null);
  // 0.96.0 (Noah 11.10.2026 «bild wieder vom homescreen weg»): Heute shows no photo; the photos
  // stay under Velos › Setup.
  const meta = $derived.by(() => {
    if (!shown || !stats) return '';
    const who = hasBike(shown) ? shown.bike : t(domainName(domainOf(shown)));
    // HN0 check H1 (Noah «3a»): the weight is a number box of its own now (base weight big, all in a small line)
    const km = shown.route?.km ? `${num(Math.round(shown.route.km))} km` : null;
    // once packing has started, how far it is (the same words as Pack)
    const es = shown.entries ?? [];
    const pk = es.filter((e) => e.packed).length;
    const pct = pk ? t('{n} % packed', { n: Math.round((pk / es.length) * 100) }) : null;
    return [who, tn(stats.count, '{n} item', '{n} items'), km, pct].filter(Boolean).join(' · ');
  });
  // v0.137.0 (Durchklick DK3, Noah 2a): the whole trip with food, water and worn items is the number of the trip head.
  const kgTrip = (g) => `${(g / 1000).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`; // as the trip head
  // v0.101.0 Design-Refresh P2 (H1): number boxes (days, hours, open steps), the packing bar and,
  // with a route, its distance, climbing and profile on the right.
  const left = $derived(shown && !ask ? timeLeft(shown, now) : null);
  // HN0 check H1 (Noah 14.10.2026 «3a») with Durchklick 0.137.0 («3a», DK3 «2a»): the base weight big (gear without
  // food, water and what you wear, as the line of 0.137.0), and in a small line the whole trip, the same as the trip head
  const weight = $derived.by(() => {
    if (!stats || !stats.packG) return null;
    const base = knownWeight(stats.baseG, stats.baseMissing);
    const all = knownWeight(stats.packG, stats.packMissing, kgTrip); // HN4b: always, also when nothing is added
    return { base, all };
  });
  const openSteps = $derived(bars.filter((s) => s.state !== 'done' && s.state !== 'skip').length);
  const packed = $derived(shown ? packedOf(shown, itemsById, nameOf) : null);
  const prof = $derived(shown?.route?.km && shown.route.profile?.length > 1 ? shown.route.profile : null);
  const startLine = $derived(shown?.startDate ? new Date(`${shown.startDate}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'long' }) : '');
  function go(dir) {
    if (cardTrips.length < 2) return;
    cardIdx = (Math.min(cardIdx, cardTrips.length - 1) + dir + cardTrips.length) % cardTrips.length;
  }
  // Noah 31a: a swipe sideways on the card (touch); a short tap stays a tap.
  let sx = null;
  const pdown = (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') sx = { x: e.clientX, y: e.clientY };
  };
  const pup = (e) => {
    if (!sx) return;
    const dx = e.clientX - sx.x;
    const dy = e.clientY - sx.y;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };

  /* ---------- v0.24.1 (Noah 3a): "How was {trip}?" → "All good" saves the debrief right here ---------- */
  let quick = $state(null);
  let quickTimer;
  async function allGood(of = lead) {
    const trip = $state.snapshot(of);
    const prev = debriefs.find((x) => x.tripId === trip.id) ?? null;
    const record = quickDebrief(trip, prev ? structuredClone($state.snapshot(prev)) : null);
    const offer = templateOffer(trip, templates, trips) ? templateName(trip, allBikes.find((b) => b.id === trip.bikeId), templates) : null;
    await db.transaction('rw', db.debriefs, db.trips, async () => {
      await db.debriefs.put(record);
      await db.trips.update(trip.id, { status: 'done' });
    });
    clearTimeout(quickTimer);
    quick = { trip, prev, prevStatus: trip.status, offer, undo: true };
    quickTimer = setTimeout(() => {
      if (!quick) return;
      quick.undo = false;
      if (!quick.offer) quick = null;
    }, UNDO_MS);
  }
  async function undoQuick() {
    const q = $state.snapshot(quick);
    clearTimeout(quickTimer);
    quick = null;
    await db.transaction('rw', db.debriefs, db.trips, async () => {
      if (q.prev) await db.debriefs.put(q.prev);
      else await db.debriefs.delete(q.trip.id);
      await db.trips.update(q.trip.id, { status: q.prevStatus });
    });
  }
  $effect(() => () => clearTimeout(quickTimer));

  /* ---------- v0.30.2 (L9): First steps for a new user, until its three steps are done ---------- */
  const FIRST = 'home.firstSteps';
  const steps = $derived({ bike: bikes.length > 0, gear: items.length > 0, trip: allTrips.length > 0 });
  const stepsAll = $derived(steps.bike && steps.gear && steps.trip);
  let firstOn = $state(
    (() => {
      try {
        return localStorage.getItem(FIRST) === '1';
      } catch {
        return false;
      }
    })(),
  );
  $effect(() => {
    if (!loaded || !$bikesQ) return;
    const empty = !steps.bike && !steps.gear && !steps.trip;
    if (empty && !firstOn) firstOn = true;
    else if (stepsAll && firstOn) firstOn = false;
    else return;
    try {
      if (firstOn) localStorage.setItem(FIRST, '1');
      else localStorage.removeItem(FIRST);
    } catch {
      /* private mode: only while the app is empty */
    }
  });
  const showFirst = $derived(loaded && !!$bikesQ && firstOn && !stepsAll);
  // Klick-Rundgang H32 (Noah 24.10.2026 «1a»): on an empty device Today starts with First steps only; the wall
  // (body, Aktiv, week, balance) comes as soon as there is a first bike, item or trip. «Show everything» keeps it on.
  // A wall you arranged yourself (stored in WALL_KEY) counts as «show everything»: your own tiles never hide.
  let wallAnyway = $state(false);
  const emptyDevice = $derived(showFirst && !steps.bike && !steps.gear && !steps.trip && !wallAnyway && !editing && !S[WALL_KEY]);
  // Rule 11: «Dein Körper heute» stays on top and what is due today never hides, also on an empty device
  // «VO2max auf Heute» (28.10.2026): it shows only with a value, so it stays like the body
  const EMPTY_KEEP = new Set(['body', 'important', 'vo2max']);

  /* ---------- 3. the 16 functions (Noah 12a, 13a, 15a) ---------- */
  const usage = $derived(usageOf(S[USAGE_KEY]));
  const unweighed = $derived(items.filter((i) => isInventory(i) && i.weightG == null).length);
  const due = $derived(dueAll(bikes, { tasks, visits, today }));
  const spDue = $derived(spDueToday(spPrefsOf(S[SP_KEY]), today)); // Spielerplus (Noah 06.11.2026): today's team dates in «Heute fällig»
  const badges = $derived({ weigh: unweighed, care: due.points, note: notes.length });
  const used = $derived(usedFunctions(usage, dataUsed({ trips: allTrips, items, bikes: $bikesQ ?? [], debriefs, templates, rides: $ridesQ ?? [], notesN: ($notesQ ?? []).length, sets: S[SETS_KEY] ?? [] })));
  let wearOpen = $state(false);
  let wearDlg = $state();
  $effect(() => {
    if (wearOpen && wearDlg && !wearDlg.open) wearDlg.showModal();
    if (!wearOpen && wearDlg?.open) wearDlg.close();
  });
  $effect(() => {
    if (take('home.wear')) wearOpen = true;
    const on = () => take('home.wear') && (wearOpen = true);
    window.addEventListener('pg:wear', on);
    return () => window.removeEventListener('pg:wear', on);
  });
  /** One of the 16 functions: counted (the order and "Tried it yet?"), then done. */
  function runFn(f) {
    countUse(f.id);
    if (f.go.href) {
      if (location.hash === f.go.href) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else location.hash = f.go.href;
      return;
    }
    const what = f.go.run;
    if (what === 'dayride') startQuick();
    else if (what === 'trip') openNew('list');
    else if (what === 'wear') wearOpen = true;
    else if (what === 'note') notes.length ? (location.hash = '#/inbox') : openNote('');
    else if (what === 'km') openNew('km');
  }

  /* ---------- 4b. "Tried it yet?" (Noah 16a, 17a, 28a) ---------- */
  const tipUsed = $derived(
    usedTips({ trips: allTrips, items, bikes: $bikesQ ?? [], visits, debriefs, templates, sets: S[SETS_KEY] ?? [], notesN: ($notesQ ?? []).length, homePlace: place, pace: paceOf(S[PACE_KEY]), lastBackup: $metaQ?.last ?? null, demo: $demoQ ?? null, langSet: (() => { try { return localStorage.getItem('lang') != null; } catch { return false; } })(), standalone: standalone() }),
  );
  /* ---------- 4a. Important today (Noah 26a, 27a, 32a, 10a, 21a) ---------- */
  const backup = $derived.by(() => {
    if (!$metaQ || !items.length || $demoQ) return { due: false, days: null };
    const b = backupDue($metaQ.last);
    return backupAfterTrip($metaQ.last, debriefs) ? { ...b, due: true, afterTrip: true } : b;
  });
  // Backup-Ordner (Noah 31.10.2026 «1a»): the browser asks again for the right to write after a restart;
  // until the click the folder backup writes nothing, so Today says it and offers the one tap
  let folderNeedsOk = $state(false);
  let folderName = $state('');
  $effect(() => {
    $metaQ; // re-check when the stored folder changes
    if (!folderBackupSupported) return;
    folderStatus(db).then((f) => {
      folderNeedsOk = f.state === 'needs-ok';
      folderName = f.name ?? '';
    }).catch(() => {});
  });
  // «Ist alles in Ordnung?» (Noah 02.11.2026): space, «browser keeps the data» and the sync show here only when not right
  let space = $state(null);
  let keep = $state('unknown');
  $effect(() => {
    navigator.storage?.estimate?.().then((e) => (space = e?.quota ? { used: e.usage ?? 0, quota: e.quota } : null), () => {});
    keepState().then((k) => (keep = k));
  });
  // Noah 22.11.2026 «3a»: a tap that the browser turns down says so and what helps (it did nothing visible before)
  async function keepNow() {
    keep = await askKeep();
    say(keep === 'kept' ? t('Done: the browser keeps your data now.') : t('The browser said no for now. It decides by itself; the app icon on the home screen and regular use help. Your backups protect you meanwhile.'));
  }
  const zustand = $derived(zustandRows({ storage: space, keep, sync: autoSync, health: autoSync.health, hasData: items.length + allTrips.length > 0 && !$demoQ }, { keepNow: keepNow, syncNow: () => runSync(), onlyOne: () => db.meta.put({ key: 'syncNudge', off: true, at: new Date().toISOString() }) }));
  async function allowFolder() {
    folderNeedsOk = !(await allowAgain(db));
  }
  let backingUp = $state(false);
  async function backupNow() {
    backingUp = true;
    try {
      await downloadBackup(db);
    } finally {
      backingUp = false;
    }
  }
  const debrief = $derived(loaded && focus?.kind !== 'debrief' ? openDebrief(null, waitTrips, debriefs, today) : null);
  // TZ-2: «Ja» ends the trip on its last day, «Nicht gefahren» marks it skipped; both with Undo
  async function rideAnswer(trip, yes) {
    const undo = await answerRide($state.snapshot(trip), yes);
    if (undo) say(yes ? t('Saved: you rode {trip}. The list is fixed now.', { trip: trip.title }) : t('{trip}: marked as not ridden.', { trip: trip.title }), undo);
  }
  const shortDay = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) : '');
  const alsoToday = $derived(trips.filter((x) => x !== lead && !x.skipped && !x.finished && onTripDay(x, today)));
  // «Meine Tour» (Plan 2a, Noah 08.11.2026 «2 a»): the card for the tour that is planned next. The preparation tasks of the
  // Excel list («Event preparation») are its hint line now; only while the card is off the wall they stay a row of «Up now»
  const tourPrep = $derived(bildTrip && hasBike(bildTrip) ? eventPrep(bildTrip, tasks, today) : null);
  // form, bike care, fuel plan and ride of the tour (the same facts the Tour-Pfad uses), read once, not live; lazy, only for a planned tour
  let tourExtra = $state({});
  $effect(() => {
    const tr = bildTrip;
    if (!tr) return;
    const day = today;
    let live = true;
    import('../lib/tourpfad/kontext.js').then((m) => m.loadTourExtra($state.snapshot(tr), day)).then((x) => live && (tourExtra = x)).catch(() => {}); // offline and the part not loaded yet: the card simply stays without the extras
    return () => (live = false);
  });
  const meineCard = $derived(bildTrip ? meineTour(bildTrip, { today, debriefDone: debriefs.some((d) => d.tripId === bildTrip.id && d.status === 'done'), ...tourExtra }, { prep: tourPrep }) : null);
  // «Tour nur einmal» (Noah 17.11.2026 «1-5a»): while «My tour» is on Today, the sentence, the chip and «Your moment» do not say the same about the same tour
  // the picture sits in the card «My tour» while that card names the tour (Noah 17.11.2026 «1-5a», step 3)
  const bildInCard = $derived(!!ops.heutebild && !editing && !!bild && on('meinetour') && !!meineCard);
  const tourOnce = $derived(!editing && on('meinetour') && !!meineCard && !!bildTrip);
  const momentHere = $derived(momentOf({ today, hour: now.getHours(), weekday: now.getDay(), trips, debriefDone: (tr) => debriefs.some((d) => d.tripId === tr.id && d.status === 'done'), careDue: due.points, inbox: notes.length }));
  const momentOnce = $derived(tourOnce && !!momentHere.trip); // «Your moment» is about the tour: «My tour» says it
  const prep = $derived.by(() => {
    if (on('meinetour') && meineCard && meineCard.tripId === next?.id) return null; // the card says it in its hint line
    const p = next && hasBike(next) ? eventPrep(next, tasks, today) : null;
    return p?.total && p.status === 'open' ? p : null;
  });
  const tests = $derived(testTrips(allTrips));
  const milestones = $derived(milestonesNow(S[MILESTONE_KEY], today));
  // Milestones: the levels of now against the stored ones (first time: stored, nothing celebrated).
  // v0.46.0 (Gesamttest S6): read in ONE transaction, not from the live queries: right after an import
  // they change one by one (the new trips with the old, empty bikes), so the levels were stored half
  // (bikes {}, or 0 trips) and written again a moment later; with 0 trips stored first, the import
  // itself could later be celebrated as "Your 10th trip".
  async function stepMilestones(day) {
    await db.transaction('rw', [...new Set([db.bikes, ...seriesTables(db)])], async () => {
      const [all, bikeRows, drs, stored, ser] = await Promise.all([db.trips.toArray(), db.bikes.toArray(), db.debriefs.toArray(), db.settings.get(MILESTONE_KEY), readSeries(db, day)]);
      if (!all.length && !bikeRows.length) return; // nothing to count yet
      const home = homeTrips(all);
      const done = home.filter((x) => tripDone(x, drs, day));
      const nights = yearReview({ today: day, trips: home, debriefs: drs, rides: [] }).ride.nights + 0;
      // v0.94.0 (idea 6): the series over everything reaching 2, 4, 8 … weeks is celebrated too
      // UI-Test T4: the one series (series-data.js), the same number as the tiles
      const series = stepOfMs(ser.s.n, SERIES_STEPS);
      const cur = milestoneLevels({ tripsDone: done.length, bikes: bikeRows, nights: done.some((x) => Number(x.days) > 1 && x.overnight !== 'lodging' && x.overnight !== 'none') ? Math.max(1, nights) : 0, series });
      const r = milestoneStep(stored?.value ?? null, cur, day);
      if (r.changed) await db.settings.put({ key: MILESTONE_KEY, value: r.state });
    });
  }
  $effect(() => {
    if (!ready || !$ridesQ || (!allTrips.length && !($bikesQ ?? []).length)) return; // nothing to count yet
    void [allTrips, debriefs, $bikesQ, S[MILESTONE_KEY]]; // run again when one of them changes
    stepMilestones(today).catch(() => {});
  });
  const SOON_KM = 60;
  const careRows = $derived.by(() => {
    const out = [];
    for (const b of bikes) {
      const c = bikeCare(b, { tasks, visits, today });
      if (c?.status === 'due') {
        const one = c.rows.length === 1 ? c.rows[0] : null;
        const kind = one?.part === 'chain' && one.kind === 'km' ? 'chain' : one?.part === 'tyres' && one.kind === 'time' ? 'sealant' : null;
        const text = kind === 'chain' ? t('{bike}: lube the chain', { bike: b.name }) : kind === 'sealant' ? t('{bike}: top up the sealant', { bike: b.name }) : tn(c.rows.length, '{bike}: {n} due', '{bike}: {n} due', { bike: b.name }); // HN0 check H2 (Noah «4a»): «3 fällig», as on the bike row
        out.push({ key: `care:${b.id}`, tone: 'bad', text, act: kind ? { label: kind === 'chain' ? t('Lubed ✓') : t('Done ✓'), care: { bikeId: b.id, kind } } : { label: t('View|care'), href: c.href } });
        continue;
      }
      const h = quickHints(b, { visits, today });
      if (h.chain && h.chain.left > 0 && h.chain.left <= SOON_KM) out.push({ key: `chain:${b.id}`, tone: 'warn', text: t('{bike}: lube the chain in {km} km', { bike: b.name, km: num(h.chain.left) }), act: { label: t('Lubed ✓'), care: { bikeId: b.id, kind: 'chain' } } });
    }
    return out;
  });
  /* Noah 34b: what "Good to know" had to do (know.js knowCards) is a row here now: the demo, what is
     still open, the wear forecast, template suggestions, the best upgrade, long unused items and a
     learning for the next trip. The weather, weekend, season, trend and pace cards are not repeated
     (the greeting, the trip card and the last 12 months say it). */
  const todoText = (r) =>
    r.key === 'bikes' ? tn(r.n, 'Weigh {n} bike', 'Weigh {n} bikes')
    : r.key === 'pace' ? t('Load a few GPX rides')
    : r.key === 'check' ? tn(r.n, 'Check {n} item in the inventory', 'Check {n} items in the inventory')
    : r.key === 'favourites' ? t('Apply the favourites file')
    : t('Ride your first real trip with the app');
  const wearLine = (r) => {
    const what = t(wearWhat(r), { km: num(r.every) });
    return t('{what} {bike}: due in about {km} km', { what, bike: r.bike, km: num(r.left) });
  };
  const knowRows = $derived.by(() => {
    if (!ready || !$learnQ) return [];
    const pace = paceOf(S[PACE_KEY]);
    const todos = openTodos({ bikes, items, pace, debriefs, trips }).filter((x) => !(x.key === 'trip' && showFirst) && !(x.key === 'pace' && !bikes.length)); // H32 (Noah 24.10.2026 «1a»): GPX only after the first bike
    const tips = learningsFor(next, $learnQ, 1);
    const cards = knowCards({ today, todos, demo: $demoQ ?? null, next, tips, pace, bikes, trips, debriefs, visits, items, containers: $bagsQ ?? [], templates, placeLoading: true });
    const out = [];
    for (const c of cards) {
      const d = c.data;
      if (c.key === 'demo') out.push({ key: 'demo', tone: 'info', text: `${t('Demo running')}: ${t('No backups while the demo runs; your own data waits until you end it.')}`, act: { label: t('Open your data'), run: openData } });
      else if (c.key === 'todo') {
        const f = d.rows[0];
        const run = f.action === 'data' ? openData : () => openNew('list');
        out.push({ key: 'todo', tone: c.prio === 1 ? 'warn' : 'quiet', text: todoText(f), act: f.href ? { label: t('Do it now'), href: f.href } : { label: t('Do it now'), run } });
      } else if (c.key === 'wear') out.push({ key: 'wear', tone: 'quiet', text: wearLine(d.rows[0]), act: { label: t('Plan in Bike care'), href: bikesHash({ tab: 'care', bike: d.rows[0].bikeId, open: true }) } });
      else if (c.key === 'templates') out.push({ key: 'templates', tone: 'info', text: tn(d.n, '{n} suggestion for your templates', '{n} suggestions for your templates'), act: { label: t('Look at them'), href: '#/pack/templates' } });
      else if (c.key === 'upgrade' && suggest.on.buy) out.push({ key: 'upgrade', tone: 'quiet', text: t('{name}: {g} g lighter for CHF {chf} ({x} g per 100 CHF)', { name: nameOf(d.item), g: num(d.savedG), chf: num(d.chf), x: num(d.gPer100) }), act: { label: t('Open wishlist'), href: '#/gear?tab=wishlist' } });
      else if (c.key === 'unused') out.push({ key: 'unused', tone: 'quiet', text: `${d.full ? tn(d.items.length, '{n} item not on any trip for 12 months', '{n} items not on any trip for 12 months') : tn(d.items.length, '{n} item not on any trip since {date}', '{n} items not on any trip since {date}', { date: new Date(`${d.since}T00:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' }) })} · ${t('{w} in total', { w: weightText(d.g, d.missing) })}`, act: { label: t('Look through'), href: '#/gear?unused=1' } });
      else if (c.key === 'learnings') out.push({ key: 'learnings', tone: 'quiet', text: d.tip.rule, act: { label: t('All learnings'), href: '#/debrief/learnings' } });
    }
    return out;
  });
  const allImportant = $derived.by(() => {
    if (!ready) return [];
    const rows = [];
    for (const m of milestones) rows.push({ key: `ms:${m.key}:${m.bikeId ?? ''}:${m.day}`, tone: 'party', text: milestoneText(m) });
    // v0.102.0 (D1b/D5): a challenge reached becomes a milestone
    for (const c of freshDone(challengesOf(S[CHALLENGES_KEY]), today)) rows.push({ key: `ch:${c.id}`, tone: 'party', text: t('Challenge reached: {n}× {what}', { n: num(c.times), what: t(c.what) }) });
    if (evening) {
      // Noah 32a: in the evening the day's review and charging come first
      const endedToday = trips.filter((x) => !x.skipped && x.entries?.length && endedOn(x) === today && !notBegun(x, today) && !debriefs.some((d) => d.tripId === x.id && d.status === 'done'));
      for (const x of endedToday) rows.push({ key: `eve:${x.id}`, tone: 'eve', text: t('Review today: {trip}', { trip: x.title }), act: { label: t('Debrief'), href: `#/debrief/${encodeURIComponent(x.id)}`, trip: x.id } });
      const soon = soonTrips(trips, today).find((x) => x.startDate > today && x.startDate <= rideDateTomorrow(today)) ?? null;
      if (soon) {
        const list = chargeList(soon, items);
        const c = chargeCount(soon, list);
        if (c.total > c.done) rows.push({ key: 'charge', tone: 'eve', text: tn(c.total - c.done, 'Charge batteries: {n} device for {trip}', 'Charge batteries: {n} devices for {trip}', { trip: soon.title }), act: { label: t('Charge list'), href: '#/pack?charge', trip: soon.id } });
      }
    }
    // TZ-2 (mockup TZ2 Heute): «Jura-Höhen (1. Okt.): Rückblick ausfüllen · 2 Min.» with «Rückblick»; «All good»
    // (v0.24.1, quickDebrief) stays beside it as a quiet second way
    if (debrief) rows.push({ key: 'debrief', tone: 'warn', st: 'done', text: t('{title} ({date}): fill in the debrief · 2 min.', { title: debrief.title, date: shortDay(debrief.startDate) }), act: { label: t('Debrief'), trip: debrief.id, run: () => (location.hash = `#/debrief/${encodeURIComponent(debrief.id)}`) }, act2: { label: t('All good'), run: () => allGood(debrief), quiet: true } });
    // TZ-2: the newest trip whose date passed without an end: «Datum vorbei. Bist du gefahren?» Ja · Nicht gefahren
    const askT = askTrips[0];
    if (askT) rows.push({ key: 'ride', tone: 'warn', st: 'done', text: hasBike(askT) ? t('{title} ({date}): date passed. Did you ride?', { title: askT.title, date: shortDay(askT.startDate) }) : t('{title} ({date}): date passed. Did you go?', { title: askT.title, date: shortDay(askT.startDate) }), act: { label: t('Yes|rode'), run: () => rideAnswer(askT, true) }, act2: { label: hasBike(askT) ? t('Not ridden|answer') : t('Did not happen'), run: () => rideAnswer(askT, false) } });
    if (folderNeedsOk && !$demoQ) rows.push({ key: 'folderok', tone: 'warn', text: t('The backup folder «{name}» waits for your OK.', { name: folderName }), hint: `${t('One tap, the folder stays.')} ${t('Tip: in Chrome choose «Allow on every visit» so it asks less often.')}`, act: { label: t('Allow backup'), run: allowFolder }, short: t('Backup folder needs OK') });
    rows.push(...zustand);
    // Noah 08.11.2026 «1-5 a»: «noch kein Backup» and «Daten aus dem Backup vom …» are two lines (backuprows.js)
    rows.push(...backupRows({ backup, from: $metaQ?.imp?.from ? new Date($metaQ.imp.from).toLocaleDateString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '', backupNow }));
    rows.push(...careRows.filter((r) => r.tone === 'bad'));
    if (prep) rows.push({ key: 'prep', tone: prep.overdue ? 'bad' : 'warn', text: eventPrepLine(prep), act: { label: t('Tick off in the trip'), href: '#/pack', prep: next.id } });
    rows.push(...careRows.filter((r) => r.tone !== 'bad'));
    for (const d of dueCare(equipmentRows(items, { trips: allTrips, log: $mainLogQ ?? [], today })).slice(0, 2)) rows.push({ key: `main:${d.row.item.id}:${d.care.id}`, tone: 'warn', text: t('{name}: {care}', { name: nameOf(d.row.item), care: t(d.care.name) }), act: { label: t('View|care'), href: `#/equipment?item=${encodeURIComponent(d.row.item.id)}` } });
    for (const x of alsoToday) rows.push({ key: `also:${x.id}`, tone: 'info', text: `${t('Also today: {title}', { title: x.title })}${x.bike ? ` · ${x.bike}` : ''}`, act: { label: t('Open the trip'), href: stepHere(x).href, trip: x.id } });
    if (focus?.kind === 'debrief' && next) rows.push({ key: 'next', tone: 'info', text: t('Next trip: {title}', { title: next.title }), act: { label: t('Open the trip'), href: stepHere(next).href, trip: next.id } });
    // Trello (Noah 19.10.2026 «5a»): due cards of the Trello lists, one line (more than one: how many)
    if (S[TRELLO_KEY]?.on) {
      const due = dueInTrello(trelloUnits({ todos: S[MERKEN_KEY] ?? [], lists: S[LISTS_KEY] ?? [], prefs: S[TRELLO_KEY] }, t('To-dos')), today);
      if (due.length) {
        const one = due[0];
        rows.push({ key: 'trello', tone: 'warn', text: due.length === 1 ? t('Trello: {text} ({list})', { text: one.item.text, list: one.unit.name }) : tn(due.length, '{n} Trello card due', '{n} Trello cards due'), act: { label: t('Open'), href: due.length === 1 && one.unit.kind === 'list' ? `#/calendar/list/${encodeURIComponent(one.unit.key)}` : '#/calendar' } });
      }
    }
    if (notes.length) rows.push({ key: 'inbox', tone: 'info', text: tn(notes.length, '{n} note to sort', '{n} notes to sort'), act: { label: t('Inbox'), href: '#/inbox' } });
    // v0.48.0 (Noah 17a): one line only for a pinned note with an open checklist.
    for (const x of todayNotes($notesQ ?? [], 1)) rows.push({ key: `note:${x.id}`, tone: 'info', text: tn(x.open, 'Note «{title}»: {n} point open', 'Note «{title}»: {n} points open', { title: x.title }), act: { label: t('Notes'), href: '#/notes' } });
    // Paket N idea 3 (Noah 19.10.2026 «1-5 a»): the next step of a goal in Mein Kompass, one line; due → tick it here
    if (compassStep) {
      const { goal, step, due, late } = compassStep;
      const text = t('Goal «{goal}»: {step}', { goal: goal.title, step: step.text }) + (late ? ` · ${t('since {day}', { day: shortDay(step.date) })}` : due ? '' : ` · ${shortDay(step.date)}`);
      rows.push({ key: `compass:${step.id}`, tone: due ? 'warn' : 'quiet', text, act: due ? { label: t('Done ✓'), run: () => stepDone(goal.id, step.id) } : { label: t('My compass'), href: '#/me/compass' } });
    }
    // «Weg zum Ziel» (Noah 05.11.2026, Entwurf G4): the next open step of the way that starts first, one line; due → tick it here
    if (wegStep) {
      const { goal, row } = wegStep;
      const late = row.state === 'late';
      const due = row.due <= today;
      const text = t('Way «{goal}»: {step}', { goal: goal.title, step: row.step.title }) + (late ? ` · ${t('since {day}', { day: shortDay(row.due) })}` : due ? '' : ` · ${shortDay(row.due)}`);
      rows.push({ key: `weg:${row.step.id}`, tone: due ? 'warn' : 'quiet', text, act: due ? { label: t('Done ✓'), run: () => wegStepDone(goal, row.step.id) } : { label: t('Way to the goal'), href: `#/trips/weg?g=${encodeURIComponent(goal.id)}` } });
    }
    // «Wochenplan» part 3 (Noah 09.11.2026, «4a»): today's next open unit of the weekly plan, one line; tick it here
    if (planToday) {
      const { next, more } = planToday;
      const what = t(UNIT_NAME[next.type]);
      const text = more ? t('Up today: {what} at {time} · {n} more', { what, time: next.t, n: more }) : t('Up today: {what} at {time}', { what, time: next.t });
      rows.push({ key: `plan:${next.id}`, tone: 'info', text, act: { label: t('Done ✓'), run: () => planTick(next) } });
    }
    if (!bikes.length && !showFirst) rows.push({ key: 'nobike', tone: 'info', text: t('No bikes yet.'), act: { label: t('Add a bike'), href: '#/bikes', run: wantBike } });
    rows.push(...knowRows);
    // v0.70.0 «Velo-Blätter Teil 2» (W3 a, W6 a): a due step of a Break-in plan, a warranty that ends soon; «later» waits a week
    for (const r of sheetReminders(bikes, { visits, today })) rows.push({ key: `sheet:${r.bikeId}:${r.key}`, tone: r.tone, text: r.text, act: { label: t('Open the sheet'), href: r.href }, later: () => sheetLater(r) });
    for (const n of $bookingNotes) rows.push(bookingRow(n));
    if (tests.length) rows.push({ key: 'tests', tone: 'quiet', text: tn(tests.length, 'Clean up {n} test trip', 'Clean up {n} test trips'), act: { label: t('Clean up'), run: () => (cleanAsk = true) } });
    // milestones and the evening rows first, then the urgent ones (bad, warn), then the rest
    const rank = { party: 0, eve: 1, bad: 2, warn: 3, info: 4, quiet: 5 };
    // «Heute lädt nicht» (19.10.2026): a key twice would stop all of Heute (Svelte keyed each); the first one stays
    const seen = new Set();
    // «Jetzt dran» steuern (Noah 05.11.2026 «4a»): a kind that is switched off and a row put off for a week stay away;
    // every calm row gets «Later» (one week, with Undo)
    const uniq = rows
      .filter((r) => !seen.has(r.key) && seen.add(r.key))
      .filter((r) => r.tone === 'party' || !isHidden(r, S[ROWS_KEY], today))
      .map((r) => (r.tone === 'quiet' && !r.later ? { ...r, later: () => laterRow(r) } : r));
    return uniq.map((r, i) => ({ r, i })).sort((a, b) => rank[a.r.tone] - rank[b.r.tone] || a.i - b.i).map((x) => x.r);
  });
  // Gesamttest 20.10.2026 (Noah «5a»): milestones and challenges are a quiet line of their own;
  // «Heute wichtig» keeps only what is to be done
  // «Gut gemacht» (Noah 20.10.2026 «5a»: one quiet line): only the first congratulation shows
  const cheers = $derived(allImportant.filter((r) => r.tone === 'party').slice(0, 1));
  const important = $derived(allImportant.filter((r) => r.tone !== 'party'));
  const compassStep = $derived(todayStep(compassOf(S[COMPASS_KEY]), today));
  const wegStep = $derived(wegTodayStep(wegOf(S[WEG_KEY]), today));
  const planToday = $derived(planDueToday(S[WEEKPLAN_KEY], S[WEEKLOG_KEY], today, trainingSessionsOf(S[TRAINING_PLAN_KEY], teamSessions(spPrefsOf(S[SP_KEY])))));
  async function planTick(u) {
    const due = planToday;
    if (!due) return;
    const before = (await db.settings.get(WEEKLOG_KEY))?.value ?? null;
    const ticked = () => say(t('Ticked off: {what}.', { what: t(UNIT_NAME[u.type]) }), () => (before === null ? db.settings.delete(WEEKLOG_KEY) : db.settings.put({ key: WEEKLOG_KEY, value: before })));
    // «Plan zuerst» (T4): a unit opens the short sheet (duration from the plan, feeling) and then «Geschafft»; the daily habits tick at once
    if (needsUnitSheet(u.type)) return startUnitDone({ id: u.id, type: u.type, mins: u.mins, monday: due.monday, units: due.units, hours: due.hours, today, done: ticked });
    await db.settings.put({ key: WEEKLOG_KEY, value: planSetDone(planLogOf(before), due.monday, u.id, true, today, due.units, due.hours) });
    ticked();
  }
  async function wegStepDone(goal, stepId) {
    const before = wegOf(S[WEG_KEY]);
    const next = { ...$state.snapshot(before), goals: before.goals.map((g) => (g.id === goal.id ? wegSetDone($state.snapshot(g), stepId, true, today) : $state.snapshot(g))) };
    await db.settings.put({ key: WEG_KEY, value: next });
    say(t('Step done.'), () => db.settings.put({ key: WEG_KEY, value: $state.snapshot(before) }));
  }
  async function stepDone(goalId, stepId) {
    const before = compassOf(S[COMPASS_KEY]);
    await db.settings.put({ key: COMPASS_KEY, value: setStepDone($state.snapshot(before), goalId, stepId, true) });
    say(t('Step done.'), () => db.settings.put({ key: COMPASS_KEY, value: $state.snapshot(before) }));
  }
  function rideDateTomorrow(day) {
    const d = new Date(`${day}T12:00:00`);
    d.setDate(d.getDate() + 1);
    return localDay(d);
  }
  async function sheetLater(r) {
    const bike = await db.bikes.get(r.bikeId);
    if (bike) await db.bikes.update(r.bikeId, { sheets: laterChanges(bike, r.key, today) });
  }
  let allRows = $state(false);
  let openHints = $state({}); // a row's longer explanation («More»), by the row's key
  let rowsOpen = $state(false); // the window «Which rows in Up now?» (lib/home/RowsSheet.svelte)
  async function laterRow(r) {
    const before = $state.snapshot(S[ROWS_KEY] ?? null);
    await db.settings.put({ key: ROWS_KEY, value: putOff(before, r, today) });
    say(t('Hidden for a week: {text}', { text: String(r.short ?? r.text).slice(0, 60) }), () => db.settings.put({ key: ROWS_KEY, value: before }));
  }

  /* ---------- «Heute neu» A «Ein Blick» (Noah 20.10.2026 10:14 «1A 2 … 3a 4a 5b») ---------- */
  // «Up now»: the round (when it waits), meditation and the idea for today first, then what is due (important)
  let abDue = $state(0); // questions of the round due now (AbCard)
  let abAreas = $state([]); // P6 AB3: the areas of those questions, named on the check row of «Dein Körper heute»
  let abEvening = $state(false);
  let abAsk = $state(false); // set → AbCard opens its window again
  const medQ = $derived(flowQuery(today));
  const nachtragActs = $derived($medQ ? flowStates($medQ.acts, $medQ.log, today, $medQ.tripDays).filter((x) => !x.resting).map((x) => x.act) : []);
  const medSt = $derived($medQ ? (flowStates($medQ.acts, $medQ.log, today, $medQ.tripDays).find((x) => isMedAct(x.act) && !x.act.paused) ?? null) : null);
  let medOpen = $state(false);
  // the ready activities (meditation …) are written on the first start, as the tile «Im Flow» did before
  $effect(() => {
    if ($medQ) seedIfNeeded($medQ);
  });
  const nowRows = $derived.by(() => {
    if (!ready) return [];
    const rows = [];
    // «Heute neu» N2: with «Your body today» on the wall the check lives there, with the Aktiv tiles meditation too
    if (abDue && !roundOpen && !(on('body') && !on('heutecheck'))) rows.push({ key: 'check', tone: 'now', ic: ClipboardList, text: tn(abDue, abEvening ? 'Evening check · {n} question' : afterMorning(stampOf()) ? 'Open from this morning · {n} question' : 'Morning check · {n} question', abEvening ? 'Evening check · {n} questions' : afterMorning(stampOf()) ? 'Open from this morning · {n} questions' : 'Morning check · {n} questions'), act: { label: t('Start|round'), run: () => (abAsk = true) } });
    if (medSt && !medSt.todayDone && !night && !on('acts')) rows.push({ key: 'med', tone: 'now', ic: Flower2, text: t('Meditation, like last time'), act: { label: t('Start|meditation'), run: () => (medOpen = true) } });
    if (suggestion && !night && !isHidden({ key: 'idea' }, S[ROWS_KEY], today)) rows.push({ key: 'idea', tone: 'now', ic: BikeIcon, text: t('Idea: ride up to {h} h with the {bike}, today', { h: hrs(suggestion.hours), bike: suggestion.bike.name }), act: { label: t('Quick start'), run: startQuick }, ...(bikes.length > 1 ? { act2: { label: t('Other bike'), run: nextBike, quiet: true } } : {}) });
    return rows;
  });
  // Impeccable 20.10.2026: on the last evening of a trip its evening rows (review, charging; Noah 32a) stay; other
  // rows of that same trip wait until it is finished, so it does not show three next steps at once
  const lastEveIds = $derived(new Set(trips.filter((x) => lastEvening(x, today, now.getHours())).map((x) => x.id)));
  const hereRows = $derived(important.filter((r) => r.tone === 'eve' || !(r.act?.trip && lastEveIds.has(r.act.trip))));
  // «Jetzt dran» (Noah 05.11.2026 «3a»): only what is red, amber or blue is «up now» and counted; the calm hints
  // («Kette wachsen …», «3 Velos wägen», «183 Teile …») wait in their own folded line «Good to know»
  const calmRows = $derived(hereRows.filter((r) => r.tone === 'quiet'));
  const upRows = $derived([...nowRows, ...hereRows.filter((r) => r.tone !== 'quiet')]);
  const UP_N = 4;
  const upShown = $derived(allRows ? upRows : upRows.slice(0, UP_N));
  // the personal sentence under the greeting: the next trip and how much is up today
  const daysTo = (day) => Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 864e5);
  // Impeccable: a title that ends with a full stop gets no second one («Heute: Tour..»)
  const bare = (x) => String(x ?? '').replace(/[.!?…]+\s*$/, '');
  const sentence = $derived.by(() => {
    if (!ready || night || emptyDevice) return null; // «Starte hier» (V2): no «Nothing urgent» while there is nothing yet
    const parts = [];
    const d = next?.startDate ? daysTo(next.startDate) : null;
    if (tourOnce) { /* the card «My tour» names the tour and its countdown */ } else if (d != null && d >= 1 && d <= 14) parts.push({ hi: true, text: tn(d, '{n} day until {trip}.', '{n} days until {trip}.', { trip: bare(next.title) }) });
    else if (d === 0) parts.push({ hi: true, text: t('Today: {trip}.', { trip: bare(next.title) }) });
    // the count leads to «Up now» (Nutzer-Durchgang 23.11.2026): a tap scrolls there; without the tile on the wall it is a plain sentence
    parts.push({ hi: false, to: upRows.length && onWall.has('important') ? 'imp-h' : '', text: upRows.length ? tn(upRows.length, 'One thing is up today.', '{n} things are up today.') : t('Nothing urgent today.') });
    return parts;
  });
  // the sentence under the greeting leads to «Up now»: scrolls to its heading (a tap never changes the address)
  function jumpTo(e, id) {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    // at once (not smooth), and once more a frame later: lazy cards above may still change their height while a smooth scroll runs, and the jump would end beside the heading
    el.scrollIntoView({ block: 'start' });
    requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
  let notice = $state(null); // { text, undo() } for a few seconds
  let noticeTimer;
  function say(text, undo) {
    clearTimeout(noticeTimer);
    notice = { text, undo };
    noticeTimer = setTimeout(() => (notice = null), undo ? UNDO_MS : 10000);
  }
  $effect(() => () => clearTimeout(noticeTimer));
  async function act(row) {
    const a = row.act;
    if (a.care) {
      countUse('care');
      const r = await recordCare(a.care.bikeId, a.care.kind, today);
      if (r) say(r.text, () => undoCare(r.undo));
      return;
    }
    if (a.prep) openPrep(a.prep);
    else if (a.trip) openTrip(a.trip);
    a.run?.();
  }
  // Noah 10a: clean up the test trips: asked here on the page (no browser question), archived, Undo.
  let cleanAsk = $state(false);
  async function cleanTests() {
    const before = $state.snapshot(tests);
    const ch = archiveChanges();
    await db.transaction('rw', db.trips, async () => {
      for (const x of before) await db.trips.update(x.id, ch);
    });
    cleanAsk = false;
    say(tn(before.length, '{n} test trip archived.', '{n} test trips archived.'), () => db.transaction('rw', db.trips, async () => {
      for (const x of before) await db.trips.put(x);
    }));
  }
  async function undoNotice() {
    const n = notice;
    clearTimeout(noticeTimer);
    notice = null;
    await n?.undo?.();
  }

  /* ---------- v0.94.0 «Kachel-Wand»: the wall, customising and «+» ---------- */
  // the stored wall; without one the ready wall (minus sections switched off in the old layout)
  const wall = $derived(wallOf(S[WALL_KEY], S[LAYOUT_KEY]));
  const onWall = $derived(new Set(wall.map((x) => x.id)));
  const on = (key) => onWall.has(key);
  let editing = $state(false);
  let catalogOpen = $state(false);
  // «Deine Gewohnheiten» (Noah 27.10.2026 «1a»): the pencil on the card and «Choose habits on top» open the same window
  let habitsOpen = $state(false);
  const saveWall = (tiles) => db.settings.put({ key: WALL_KEY, value: wallRecord(tiles) });
  // «KI entfernen» (Schritt 7): the tile «Helper» is gone for good; an old wall keeps it stored but it never shows
  // A-U1 (Noah ★ «Nur das Banner»): at most one «new» on Today; while the banner shows, the tile «New» waits
  const hiddenTiles = REMOVED_TILES;
  // HN4 4b: on the day before a trip and on its days the trip card stands right under the day card (not while customising)
  const near = $derived(loaded ? tourNear(allTrips, today) : null);
  // the day card at night: the trip of tomorrow, with how far it is packed
  const dayAfter = (d) => ((x) => (x.setUTCDate(x.getUTCDate() + 1), x.toISOString().slice(0, 10)))(new Date(`${d}T12:00:00Z`));
  const tomorrowTrip = $derived.by(() => {
    // only a trip that starts tomorrow: a trip already on its way (started yesterday) is no «Tomorrow: …»
    if (!near || near.startDate !== dayAfter(today)) return null;
    const p = packedOf(near, itemsById, nameOf);
    return { title: near.title, href: stepHere(near).href, packed: p ? { packed: p.packed, of: p.of } : null };
  });
  // 0.155.0 «Im Flow + Balance» (Noah 15.10.2026 «4a»): Im Flow with the balance right after it is one card over the
  // whole row; while customising they are two tiles again (each moves, resizes and goes on its own)
  const joinFlow = (list) => {
    const i = list.findIndex((x) => x.id === 'flow');
    return i >= 0 && list[i + 1]?.id === 'balance' ? [...list.slice(0, i), { id: 'flow', size: 'long', join: list[i + 1].size }, ...list.slice(i + 2)] : list;
  };
  // «Heute neu» N2 (Noah «5a»): «Up now» shows only when something is up (the check and meditation live on top now)
  // the impulse of the day (ImpulseHint, every day since 21.11.2026) also counts: without it a day with nothing due showed no idea at all
  const impQ = cfgQuery();
  const impulseUp = $derived(!night && !!$impQ && !!todayImpulse($impQ, today));
  const essQ = freiRows('essential');
  const essUp = $derived(!night && !!$impQ && !!$essQ && !!essentialDue({ entries: $essQ, cfg: $impQ, today }));
  const upEmpty = $derived(ready && !upRows.length && !calmRows.length && !cheers.length && !notice && !quick && !impulseUp && !essUp);
  // «Starte hier» (Noah 23.11.2026 «1-5a», V2): on an empty device the body block and «Up now» (with the idea) show only with content
  const healthQ = liveQuery(() => (db.healthDays ? db.healthDays.count() : 0));
  const emptyTiles = $derived(timeWall.filter((x) => EMPTY_KEEP.has(x.id) && (x.id === 'body' ? ($healthQ ?? 0) > 0 || !!health.prefs?.connected : x.id === 'important' ? !upEmpty : true)));
  // P6 SN2l: the weekly weight only while no weight for 7 days (and not put away today); after «Save» it stays for its thanks
  let weighedNow = $state(false);
  const weighOn = $derived(weighedNow || (weightStore.loaded && weighDue(weightStore.entries, today, S[WEIGH_KEY] ?? null)));
  // P6 H1 (Noah 21.10.2026 «2b»): after an update «New» stands on top as a whole row for 14 days, unless the wall has the tile itself
  // «VO2max auf Heute» (Noah 28.10.2026 «2 a und b»): the tile only while there is a value of the last 90 days
  const vo2Q = $derived(liveQuery(() => (db.healthDays ? db.healthDays.where('date').aboveOrEqual(addHealthDays(today, -VO2_DAYS)).toArray() : [])));
  const vo2On = $derived(!!vo2Of($vo2Q ?? [], today));
  // «Traum der Woche» (Noah 07.11.2026 «1a … 3a»): the dream that fits now; the tile stays away while none does
  const dreamWxQ = liveQuery(async () => (await db.meta.get(DREAM_WX)) ?? null);
  const wochen = $derived(ready ? wochentraum(S[DREAMS_KEY], place, $dreamWxQ ?? null, today) : null);
  $effect(() => {
    // the forecast for the place of the dream: kept for 3 hours, only when the tile can show
    if (!ready || !onWall.has('wochentraum')) return;
    const ds = candidates(S[DREAMS_KEY], today);
    if (ds.length) refreshDreamWx(db, ds, place).catch(() => {});
  });
  // «Tour nur einmal», step 3b (Noah 17.11.2026 «1-5a»): the big trip card is away while «My tour» says the same tour (one trip, no debrief question, no route profile)
  const tripMerged = $derived(tourOnce && cardTrips.length === 1 && !!shown && shown.id === bildTrip?.id && !ask && !prof);
  const quiet = $derived([...(upEmpty && on('body') ? ['important'] : []), ...(tripMerged ? ['trip'] : []), ...(weighOn ? [] : ['weighin']), ...(vo2On ? [] : ['vo2max']), ...(wochen ? [] : ['wochentraum']), 'discover', ...(meineCard ? [] : ['meinetour']), ...(momentOnce ? ['moment'] : [])]);
  const shownWall = $derived(editing ? hideTiles(wall, hiddenTiles) : joinFlow(tripUp(hideTiles(wall, [...hiddenTiles, ...quiet]), !!near)));
  // Paket Q #74 (Noah 19.10.2026 «4a»): the wall follows the time of day; while editing the stored order shows
  const timeOn = $derived(S[WALL_TIME_KEY] !== false);
  // «Heute ruhiger» (Noah 26.10.2026 «3a»): the tiles in areas with a heading; a suggestion, switched off under «Customise»
  const secOn = $derived(S[SECTIONS_KEY] !== false);
  const areasCfg = $derived(S[AREAS_KEY] ?? null);
  const timeWall = $derived(editing ? shownWall : byTime(shownWall, now.getHours(), timeOn));
  // «Heute abhaken» right under the chips (Noah 23.11.2026 «1a 2a»): not in the wall then, so the cards above the wall (adventure, ideas, news …) stand under it.
  // While customising it stays a tile of the wall (move, hide, size); a wall without it shows nothing here.
  const hakenTop = $derived(!editing && ready && !emptyDevice && on('haken'));
  // «Favoriten» (Noah 27.11.2026 «1-5a», 1a): right under the greeting, even before «Heute abhaken»; same way: not in the wall then, a tile of the wall while customising
  const pinsTop = $derived(!editing && ready && !emptyDevice && on('pins'));
  const wallTiles = $derived(timeWall.filter((x) => !(hakenTop && x.id === 'haken') && !(pinsTop && x.id === 'pins')));
  const hakenTile = $derived(timeWall.find((x) => x.id === 'haken') ?? null);
  const pinsTile = $derived(timeWall.find((x) => x.id === 'pins') ?? null);
  const keepTop = (kept) => [...(pinsTop && pinsTile ? [pinsTile] : []), ...(hakenTop && hakenTile ? [hakenTile] : []), ...kept];
  const saveShown = (tiles) => saveWall(keepHidden(tiles, wall, hiddenTiles));
  const toggleTile = (id) => saveWall(onWall.has(id) ? removeTile(wall, id) : addTile(wall, id));
  // «Reset» (Noah 3a): the ready wall again; the old layout no longer counts after that
  async function resetWall() {
    await db.settings.delete(WALL_KEY);
    await db.settings.delete(LAYOUT_KEY);
  }
  let nameIn = $state('');
  $effect(() => {
    if (editing) nameIn = S.userName ?? '';
  });
  async function saveName(e) {
    e.preventDefault();
    await db.settings.put({ key: 'userName', value: nameIn.trim() });
  }
  const newTile = (id) => isNew(TILE[id], today);
  // v0.127.0 «Tages-Check» 2: the hint to the long press shows until it is closed (settings, in every backup)
  const HINT_KEY = 'homeHintLongPress';
  const closeHint = () => db.settings.put({ key: HINT_KEY, value: true });
  // KT «Kacheln antippbar» (Noah 14.10.2026, 3a, mockup KT3): the short intro, once after the update (or
  // again from Me). Not while editing, over a sheet, in the playground or with «Nachtruhe»; it waits a
  // moment until Today has laid out its tiles. Its end closes the long-press tip too (it says the same).
  let introOn = $state(false);
  $effect(() => {
    if (introOn || !ready || $demoQ === undefined) return;
    if (!introDue({ value: S[INTRO_KEY], updated: !!newsUpdate, editing, play: !!$demoQ, hush })) return;
    const id = setTimeout(() => {
      const onToday = /^#?\/?(\?.*)?$/.test(location.hash);
      if (onToday && !editing && !document.querySelector('dialog[open]')) introOn = true;
    }, 700);
    return () => clearTimeout(id);
  });
  async function endIntro() {
    introOn = false;
    await db.settings.bulkPut([
      { key: INTRO_KEY, value: true },
      { key: HINT_KEY, value: true },
    ]);
  }
  // 0.125.0 Tagespaket: one hint on top at a time, the tip waits while «Connect Strava» shows
  let stravaCard = $state(false);
  // Paket C: the Tages-Check window (AbCard) is open or loading; the other window of Heute (HomeWindow) waits
  let roundOpen = $state(true);
  // A window of Heute (Wochenrückblick, the evening before) never covers First steps or a running tour of the app
  let touring = $state(!!readRun());
  $effect(() => {
    const on = () => (touring = !!readRun());
    const off = () => (touring = false);
    window.addEventListener(TOUR_EVENT, on);
    window.addEventListener(END_EVENT, off);
    return () => {
      window.removeEventListener(TOUR_EVENT, on);
      window.removeEventListener(END_EVENT, off);
    };
  });
  // «App-Wartung» (BF7, BF8): the maintenance line comes after «Connect Strava», the long-press tip after it
  let maintHint = $state(false);
  const tripsDone = $derived(homeTrips(allTrips).filter((x) => tripDone(x, debriefs, today)).length);
  // a short line under a small function tile (a computer, or a wide tile)
  const gearN = $derived(items.filter(isInventory).length);
  function fnSub(id) {
    if (id === 'dayride') return suggestion ? t('{h} h ride, dry', { h: hrs(suggestion.hours) }) : '';
    if (id === 'gear') return gearN ? tn(gearN, '{n} item', '{n} items') : '';
    return '';
  }
  const seriesParty = $derived(milestones.some((m) => m.key === 'series'));

  // v0.80.0 «Tests stabil»: <html data-today="n"> says Today has made its decisions (since 0.140.1 the start card) with n
  // trips loaded (after them, in the same run). Nothing in the app reads it; the browser tests wait for it.
  $effect(() => {
    if (!loaded || !$debriefsQ) return;
    document.documentElement.dataset.today = String(allTrips.length);
    return () => delete document.documentElement.dataset.today;
  });

  let online = $state(navigator.onLine);
  $effect(() => {
    const update = () => (online = navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  });
</script>

<!-- 1. greeting and weather, the suggestion of the day -->
{#snippet greetingS()}
  <section class="greet solo" aria-labelledby="hello-h" data-section="greeting">
    <div class="ghead">
      <div class="hi-text">
        <!-- UI-Ziele #15 (Noah 20.10.2026 «freigabe»): the short greeting is the button itself, no «antippen» line -->
        {#if night}<h1 id="hello-h" class="hello">{hello}</h1>{:else}<HelloSheet name={S.userName ?? ''} label={hello} />{/if}
        <p class="dl">{phone.matches ? shortDate : dateLine}{#if wx}<span aria-hidden="true">{'\u00a0· '}</span><a class="wxa" href="#/wetter" title={t('Weather at your home place')} data-weather-home><span class="sr">{t('Weather at your home place')}: </span><span class="wx" data-weather>{wx.text}</span>{#if wx.hi != null}{' '}<span class="wxr" data-weather-range>{t('↑{hi}° ↓{lo}°', { hi: wx.hi, lo: wx.lo })}</span>{/if}{'\u00a0›'}</a>{:else if ready}<span aria-hidden="true">{'\u00a0· '}</span><a class="wxa" href="#/wetter" data-weather-home>{t('Weather at your home place')}{'\u00a0›'}</a>{/if}{#if ready}<span aria-hidden="true">{'\u00a0· '}</span><button type="button" class="wearq" onclick={() => (wearOpen = true)} data-wear-open>{t('What do I wear?')}</button>{/if}{#if strava.changes.length}<span aria-hidden="true">{'\u00a0· '}</span><span data-strava-questions>{tn(strava.changes.length, '{n} question from Strava', '{n} questions from Strava')}</span>{/if}</p>
        {#if mundart}<p class="mundart" data-mundart lang="gsw">{mundart}</p>{/if}
        {#if loaded}<RaceLine {today} />{/if}
        <!-- UI-Ziele #17 (Noah 20.10.2026 «freigabe»): «Was häsch vor?» as chips; while customising a list to sort -->
        <!-- «Alltag sichtbar» (Noah 24.10.2026 «1a»): the quick start «Heute fahren» stays visible at night too -->
        {#if ready}<GoalChips {editing} {next} {now} hideTrip={tourOnce} hideTick={hakenTop} onride={startQuick} ontrip={() => (countUse('trip'), openNew('list'))} />{/if}
        {#if !wx && ready && !emptyDevice}
          {#if !place}
            <button type="button" class="linkq" aria-expanded={placeOpen} onclick={() => (placeOpen = !placeOpen)}>{t('Set your home place for the weather')}</button>
            <!-- Alles fertig (Versteckte Funktionen, Noah 24.10.2026 «1a»): the weather page is one tap away without a home place too -->
            <a class="linkq wxpage" href="#/wetter" data-weather-page>{t('Weather page ›')}</a>
          {/if}
        {/if}
        {#if placeOpen}<div class="pf"><HomePlaceForm onchosen={() => (placeOpen = false)} /></div>{/if}
      </div>
    </div>
    {#if pinsTop}<div class="pntop" data-pins-top><PinsTile live={favLive} /></div>{/if}
    {#if hakenTop}<div class="hktop" data-haken-top><HakenBlock {today} /><HakenHinweis {today} /><ZaehlenZeile {today} /></div>{/if}
    {#if ready && !editing && bannerEntries.length}<NewsBanner entries={bannerEntries} from={newsUpdate?.from ?? BEFORE} onclose={() => (bannerOff = true)} />{/if}
    <!-- «Heute neu» A: one personal sentence; the idea for today moved into «Up now» -->
    {#if sentence}<p class="say" data-say>{#each sentence as p, i (i)}{#if i}{' '}{/if}{#if p.to}<a class="jump" href={`#${p.to}`} data-say-jump onclick={(e) => jumpTo(e, p.to)}>{p.text}</a>{:else}<span class:hi={p.hi}>{p.text}</span>{/if}{/each}</p>{/if}
    <!-- «Heute erholen» / «Welcher Berg ruft?» (Noah 24.11.2026 «1-5»): one quiet sentence from the form of the day, the zone minutes and the weather -->
    {#if ready && !editing && !night && !emptyDevice}<TagesSatz {today} dry={fc ? dayDry(fc, today, now.getHours()) : null} />{/if}
    <!-- «Heute entdecken» (Noah 23.11.2026 «2b»): one idea with its «Warum», right under the chips; it was the card «Entdecken» under «Mehr» -->
    {#if ready && !editing}<IdeenZeile {today} hour={now.getHours()} weekday={now.getDay()} {trips} debriefDone={(tr) => debriefs.some((d) => d.tripId === tr.id && d.status === 'done')} careDue={due.points} inbox={notes.length} />{/if}
  </section>
{/snippet}

<!-- 2. the next trip -->
{#snippet tripS(half = false)}
  {#if focus || shown}
    <section class="trip noswipe" class:wide2={!!prof && !half} class:half aria-labelledby="next-h" data-section="trip" data-trip={shown?.id} onpointerdown={pdown} onpointerup={pup} onpointercancel={() => (sx = null)}>
      <div class="tc">
        <div class="kl">
          <Route size={16} aria-hidden="true" />
          <!-- Gesamttest 20.10.2026: a trip under way is no «Geplant · Nächste Tour»; the countdown says «Unterwegs · Tag 2 von 3» -->
          {#if !(cd?.under && shownState === 'plan')}<TripState state={shownState} />{/if}
          {#if ask}
            <span class="cdn">{t('trip ended')}</span>
          {:else if cd}
            {#if !cd.under}<span class="sub">{isLead ? t('Next trip') : t('Later trip')}</span>{/if}
            <span class="cdn" class:near={cd.near} data-countdown>{cd.text}</span>
            <!-- Paket 3 (bug from the 0.136.0 pictures): «noch 23 h · 2 Tage», with a separator -->
            {#if Number(shown.days) > 1 && !cd.under}<span class="sub" data-trip-days>{'· '}{tn(Number(shown.days), '{n} day', '{n} days')}</span>{/if}
          {/if}
          <span class="kr">
            {#if cardTrips.length > 1}
              <button type="button" class="pos num" onclick={() => go(1)} aria-label={t('Trip {i} of {n}, show the next', { i: Math.min(cardIdx, cardTrips.length - 1) + 1, n: cardTrips.length })}>{t('Trip {i} of {n}', { i: Math.min(cardIdx, cardTrips.length - 1) + 1, n: cardTrips.length })} ›</button>
            {/if}
            {#if !phone.matches}<InProgress current={shown?.id} light label={(n) => t('Also in progress: {n}', { n })} />{/if}
          </span>
        </div>
        <div>
          <h2 id="next-h" class="tt">{ask ? t('How was {trip}?', { trip: shown.title }) : shown.title}</h2>
          <p class="meta num">{meta}{#if startLine && !phone.matches}{' · '}{startLine}{/if}</p>
        </div>
        {#if !ask && (left || openSteps || weight)}
          <dl class="boxes num" data-boxes>
            {#if left}
              {#if left.days}<div><dt>{left.days === 1 ? t('day|left') : t('days|left')}</dt><dd>{left.days}</dd></div>{/if}
              <div><dt>{left.hours === 1 ? t('hour|left') : t('hours|left')}</dt><dd>{left.hours}</dd></div>
            {/if}
            <div><dt>{t('open|steps')}</dt><dd>{openSteps}</dd></div>
            {#if weight}<div class="wt" data-weight><dt>{t('Base weight|box')}<span class="ws" data-pack-weight>{t('with food, water and worn items {w}', { w: weight.all })}</span></dt><dd>{weight.base}</dd></div>{/if}
          </dl>
        {/if}
        {#if !ask && packed}
          <div class="packed" data-packed>
            <div class="bar" role="progressbar" aria-label={t('Packed')} aria-valuemin="0" aria-valuemax={packed.of} aria-valuenow={packed.packed}><span style:width="{Math.round((packed.packed / packed.of) * 100)}%"></span></div>
            <p class="pl"><b>{t('{n} of {m} packed', { n: packed.packed, m: packed.of })}</b>{#if packed.left.length}<span>{t('Still: {list}', { list: packed.left.join(', ') })}</span>{/if}</p>
          </div>
        {/if}
        {#if bars.length}
          <ol class="steps" aria-label={t('Trip schedule')}>
            {#each bars as s (s.key)}
              {@const cur = s.key === sched.next?.key}
              <li class:done={s.state === 'done'} class:skip={s.state === 'skip'} class:cur class:late={s.late} aria-current={cur ? 'step' : undefined}>
                <span>{#if s.state === 'done'}<Check size={14} class="ic-in" aria-hidden="true" />{' '}{/if}{t(STEP_NAME[s.key])}</span>
              </li>
            {/each}
          </ol>
        {/if}
        <div class="acts">
          {#if ask}
            <button type="button" class="btn hi main" onclick={() => allGood()}>{t('All good')}</button>
            <a class="btn" href={focus.href} onclick={() => openTrip(shown.id)}>{t(focus.label)}</a>
          {:else if stepNow}
            <a class="btn hi main" href={stepNow.href} onclick={() => openTrip(shown.id)} data-step={sched.next.key}>{stepNow.button}<ChevronRight size={20} aria-hidden="true" /></a>
            {#each stepNow.links.slice(0, 1) as l (l.href)}<a class="btn" href={l.href} onclick={() => openTrip(shown.id)}>{l.label}</a>{/each}
            {#if stepNow.href !== stepHere(shown).href}<a class="btn" href={stepHere(shown).href} onclick={() => openTrip(shown.id)}>{t('Open the trip')}</a>{/if}
          {:else if focus && isLead}
            <a class="btn hi main" href={focus.href} onclick={() => openTrip(shown.id)}>{t(focus.label)}</a>
          {/if}
          {#if phone.matches}<InProgress current={shown?.id} light label={(n) => t('Also in progress: {n}', { n })} />{/if}
        </div>
      </div>
      {#if prof && !half}
        <div class="route" data-route>
          <dl class="boxes sm num">
            <div><dt>{t('Distance')}</dt><dd>{num(Math.round(shown.route.km))} km</dd></div>
            {#if shown.route.gainM}<div><dt>{t('Climbing')}</dt><dd>{num(Math.round(shown.route.gainM))} m</dd></div>{/if}
          </dl>
          <Profile detail points={prof} />
        </div>
      {/if}
      <!-- «Neuer Schwung» Stil S2 (Noah 26.10.2026 «1a»): a drawn landscape with the dashed route at the foot of the trip card -->
      <svg class="land" viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true" data-trip-land><path class="h1" d="M0 30 C60 14 110 18 160 26 S260 40 310 22 S380 12 400 18 V44 H0 Z" /><path class="h2" d="M0 38 C70 28 140 34 200 38 S330 30 400 34 V44 H0 Z" /><path class="rt" d="M8 40 C80 34 150 36 210 32 S320 18 392 16" /></svg>
    </section>
    {#if slim}
      <div class="srow" data-suggestion data-slim>
        <Sun size={20} aria-hidden="true" />
        <span class="st"><b>{t('Dry today')}:</b> <span>{t('Ride up to {h} h with the {bike}, today', { h: hrs(suggestion.hours), bike: suggestion.bike.name })}</span></span>
        <Btn label={t('Quick start')} explain={explain('Quick start')} onclick={startQuick} data-quickstart />
        {#if bikes.length > 1 && !phone.matches}<button type="button" class="linkq" onclick={nextBike}>{t('Other bike')}</button>{/if}
      </div>
    {/if}
  {:else if loaded && !showFirst}
    <section class="trip none" aria-labelledby="next-h" data-section="trip">
      <div class="tc">
        <h2 id="next-h" class="tt">{t('No trip planned')}</h2>
        <p class="meta">{t('Start a packing list from a template, from your last trip or from Standard.')}</p>
        <div class="acts"><button type="button" class="btn hi main" onclick={() => (countUse('trip'), openNew('list'))} data-explain={t('Start a new trip')}>{t('New trip')}</button></div>
      </div>
    </section>
  {/if}
{/snippet}

<!-- one row of «Up now» and of «Good to know» -->
{#snippet upRow(r, line = false)}
    <li class="row {r.tone}" data-row={r.key.split(':')[0]}>
      {#if r.tone === 'party'}<PartyPopper size={20} aria-hidden="true" />{:else if r.ic}<span class="rico" aria-hidden="true"><r.ic size={18} /></span>{:else}<span class="dot" aria-hidden="true"></span>{/if}
      {#if r.key === 'tests' && cleanAsk}
        <span class="tx">{tn(tests.length, 'Archive {n} test trip? It stays in your data, Today leaves it out.', 'Archive {n} test trips? They stay in your data, Today leaves them out.')}</span>
        <span class="ra"><button type="button" class="btn sm" onclick={cleanTests}>{t('Archive')}</button><button type="button" class="lkb" onclick={() => (cleanAsk = false)}>{t('Cancel')}</button></span>
      {:else}
        <span class="tx" title={line && !allRows ? r.text : undefined}>{#if r.st}<span class="tsw"><TripState state={r.st} /></span>{/if}{line && !allRows ? (r.short ?? r.text) : r.text}{#if r.hint}
          <button type="button" class="lkb hintbtn" aria-expanded={!!openHints[r.key]} onclick={() => (openHints[r.key] = !openHints[r.key])}>{t('More')}</button>
          {#if openHints[r.key]}<span class="rhint" data-row-hint>{r.hint}</span>{/if}
        {/if}</span>
        {#if r.act2?.run}
          <!-- TZ-2: two answers («Ja · Nicht gefahren», «Rückblick · Alles gut») stay together on one line -->
          <span class="ra"><button type="button" class="btn sm" onclick={() => act(r)}>{r.act.label}</button><button type="button" class={r.act2.quiet ? 'lkb' : 'btn sm'} onclick={r.act2.run}>{r.act2.label}</button></span>
        {:else}
        {#if r.act}
          {#if r.act.href}<a class="lk" href={r.act.href} onclick={() => act(r)}>{r.act.label}</a>
          {:else if r.act.care}<button type="button" class="btn sm" onclick={() => act(r)}>{r.act.label}</button>
          {:else}<button type="button" class="btn sm" disabled={r.act.busy && backingUp} onclick={() => act(r)}>{r.act.label}</button>{/if}
        {/if}
        {#if r.act2}<a class="lk" href={r.act2.href} onclick={() => r.act2.trip && openTrip(r.act2.trip)}>{r.act2.label}</a>{/if}
        {/if}
        {#if r.later}<button type="button" class="lkb" onclick={r.later}>{t('later')}</button>{/if}
      {/if}
    </li>
{/snippet}

<!-- 4. Important today and Tried it yet? -->
{#snippet todayS(line = false)}
  <div class="impw" class:line data-section="today">
    {#if ready && !editing && $medQ}<div class="nhw"><NachtragHint {today} log={$medQ.log} acts={nachtragActs} /></div>{/if}
    {#if cheers.length}
      <section class="cheers" aria-label={t('Well done')} data-cheers>
        <ul>
          {#each cheers as r (r.key)}<li data-row={r.key.split(':')[0]}><PartyPopper size={16} aria-hidden="true" /><span>{r.text}</span></li>{/each}
        </ul>
      </section>
    {/if}
    <section class="imp" class:ln={line} class:open={line && allRows} aria-labelledby="imp-h">
      <div class="ih"><span class="ico" aria-hidden="true"><Sun size={16} /></span><h2 id="imp-h">{t('Up now')}</h2>{#if upRows.length}<span class="cnt num" aria-hidden="true">{upRows.length}</span>{/if}</div>
      {#if notice}<p class="notice" role="status"><span>{notice.text}</span>{#if notice.undo}<button type="button" class="btn sm" onclick={undoNotice}>{t('Undo')}</button>{/if}</p>{/if}
      {#if quick}
        <div class="notice" role="status"><span>{t('Saved: {trip}.', { trip: quick.trip.title })}</span>{#if quick.undo}<button type="button" class="btn sm" onclick={undoQuick}>{t('Undo')}</button>{/if}</div>
        {#if quick.offer}<TemplateOffer trip={quick.trip} name={quick.offer} />{/if}
      {/if}
      {#if upRows.length}
        <ul>
          {#each line ? (allRows ? upRows : upRows.slice(0, 2)) : upShown as r (r.key)}
            {@render upRow(r, line)}
          {/each}
        </ul>
        {#if upRows.length > (line ? 2 : UP_N)}<button type="button" class="lkb more" aria-expanded={allRows} onclick={() => (allRows = !allRows)}>{allRows ? t('Show fewer') : t('Show all {n}', { n: upRows.length })}{#if line && !allRows}<ChevronRight size={16} aria-hidden="true" />{/if}</button>{/if}
      {:else if ready}
        <p class="calm">{t('Nothing urgent. Enjoy the day.')}</p>
      {/if}
      {#if calmRows.length}
        <details class="good" data-good>
          <summary>{t('Good to know')} <span class="num">· {calmRows.length}</span></summary>
          <ul>
            {#each calmRows as r (r.key)}{@render upRow(r, false)}{/each}
          </ul>
        </details>
      {/if}
      {#if ready}<button type="button" class="lkb rowsbtn" onclick={() => (rowsOpen = true)} data-rows-open>{t('Choose rows')}</button>{/if}
      {#if ready && !night}<div class="impl"><WesentlichHint {today} /></div>{/if}
      {#if ready && !line && !night}<div class="impl"><ImpulseHint {today} {now} dry={wx?.dry ?? null} /></div>{/if}
    </section>
  </div>
{/snippet}

<!-- v0.94.0 «Kachel-Wand»: what each tile shows (lib/home/tiles.js) -->
{#snippet tileBody(x)}
  {#if x.id === 'meinetour'}{#if meineCard && bildTrip}<div class="stack"><MeineTour trip={bildTrip} card={meineCard} {now} {today} season={momentOnce} pack={tripMerged ? { packed, weight } : null} bild={bildInCard ? { line: bild, mood: moodOf(now.getHours(), wx?.dry === false), weather: '', href: stepHere(bildTrip).href, onopen: () => openTrip(bildTrip.id) } : null} />{#if tripMerged && ready}<KmCard {today} />{/if}</div>{/if}
  {:else if x.id === 'trip'}
    <!-- Start-Karten ST1/ST2 (HN4): the card travels with the trip card, right before it (with one tour: with «Meine Tour») -->
    {#if focus || shown || (loaded && !showFirst)}<div class="stack">{@render tripS(x.size === 'l' && !phone.matches)}{#if ready && x.size !== 'l'}<KmCard {today} />{/if}</div>{/if}
  {:else if x.id === 'important'}{@render todayS(x.size === 'long')}
  {:else if x.id === 'flow'}
    {#if x.join}
      <!-- 4a: the balance inside; its own data-tile so a long press on it customises the balance -->
      <!-- Tages-Check T3b (Noah 18.10.2026 «2b»): the big balance ring first, in place of the 3 small Im-Flow rings -->
      {#snippet balAside()}<div class="joined" data-tile="balance" data-size={x.join}><BalanceTile {today} size="l" isnew={newTile('balance')} {bikes} {tripsDone} bare big /></div>{/snippet}
      <FlowCard {today} round={!onWall.has('daycard')} aside={balAside} rings={false} asideFirst />
    {:else}<FlowCard {today} round={!onWall.has('daycard')} rings={!onWall.has('balance')} />{/if}
  {:else if x.id === 'daycard'}<TagesKarte {today} {now} {fc} {items} {trips} {bikes} {tasks} {visits} rides={$ridesQ ?? []} idea={suggestion ? { text: t('Ride up to {h} h with the {bike}, today', { h: hrs(suggestion.hours), bike: suggestion.bike.name }) } : null} onquick={startQuick} onplan={() => (countUse('trip'), openNew('list'))} onother={suggestion ? nextBike : null} onkm={() => (countUse('km'), openNew('km'))} {debrief} care={careRows} careN={due.points} tomorrowTrip={tomorrowTrip} />
  {:else if x.id === 'du'}<DuTile {today} />
  {:else if x.id === 'body'}<div class="bodyw"><BodyTile {today} check={!on('heutecheck')} due={abDue} areas={abAreas} evening={abEvening} open={roundOpen} onstart={() => (abAsk = true)} />{#if ready && !editing}<DueToday todos={S[MERKEN_KEY] ?? []} {today} care={due.points} sp={spDue} />{/if}</div>
  {:else if x.id === 'haken'}<HakenBlock {today} />
  {:else if x.id === 'acts'}<ActsTile {today} top={shownWall.some((w) => w.id === 'meditation' && w.size === 'long')} haken={onWall.has('haken')} cfg={S[HABITS_KEY] ?? null} />
  {:else if x.id === 'aktiv'}<AktivTile {today} rides={$ridesQ ?? []} size={x.size} hm={`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`} />
  {:else if x.id === 'series'}<SeriesTile {today} size={x.size} party={seriesParty} />
  {:else if x.id === 'news'}<NewsTile size={x.size} days={newsDays} onremove={() => saveWall(removeTile(wall, 'news'))} />
  {:else if x.id === 'meditation'}{#if x.size === 'long'}<HabitCards {today} cfg={S[HABITS_KEY] ?? null} onpick={() => (habitsOpen = true)} />{:else}<MedTile {today} size={x.size} isnew={newTile('meditation')} />{/if}
  {:else if x.id === 'play'}<SmallTile tile={TILE.play} size={x.size} isnew={newTile('play')} sub={$demoQ?.play ? t('The playground is running') : t('try without risk')} onclick={openPlay} />
  {:else if x.id === 'ski'}<SkiTile {today} size={x.size} isnew={newTile('ski')} />
  {:else if x.id === 'bikes'}{#if ready}<div data-section="bikes"><BikeCards {bikes} {tasks} {visits} {next} {today} /></div>{/if}
  {:else if x.id === 'year'}<div data-section="year"><YearRow {today} /></div>
  {:else if x.id === 'milestones'}<SmallTile tile={TILE.milestones} size={x.size} href="#/flow/milestones" />
  {:else if x.id === 'features'}<SmallTile tile={TILE.features} size={x.size} href="#/features" />
  {:else if x.id === 'tools'}<SmallTile tile={TILE.tools} size={x.size} href="#/me/tools" />
  {:else if x.id === 'diary'}<SmallTile tile={TILE.diary} size={x.size} href="#/tagebuch?neu" isnew={newTile('diary')} sub={t('write or dictate')} />
  {:else if x.id === 'liveride'}{@const lt = todayTrip(trips, today)}<SmallTile tile={TILE.liveride} size={x.size} href={liveHref(lt)} isnew={newTile('liveride')} sub={lt ? lt.title : t('a free ride, without a trip')} />
  {:else if x.id === 'inbox'}<SmallTile tile={TILE.inbox} size={x.size} href="#/inbox" badge={notes.length} />
  {:else if x.id === 'data'}<SmallTile tile={TILE.data} size={x.size} onclick={openData} badge={backup.due ? 1 : 0} />
  {:else if x.id === 'suggest'}<TodaySuggest {today} />
  {:else if x.id === 'tipweek'}<TipWeek used={tipUsed} />
  {:else if x.id === 'routine'}<RoutineTile {today} isnew={newTile('routine')} />
  {:else if x.id === 'weighin'}<WeighTile {today} isnew={newTile('weighin')} onsaved={() => (weighedNow = true)} onstop={() => saveWall(removeTile(wall, 'weighin'))} />
  {:else if x.id === 'vitals'}<VitalsTile {today} isnew={newTile('vitals')} />
  {:else if x.id === 'heutecheck'}<HeuteCheckTile {today} due={abDue} evening={abEvening} isnew={newTile('heutecheck')} />
  {:else if x.id === 'moment'}<MomentTile {today} hour={now.getHours()} weekday={now.getDay()} {trips} debriefDone={(tr) => debriefs.some((d) => d.tripId === tr.id && d.status === 'done')} careDue={due.points} inbox={notes.length} isnew={newTile('moment')} />
  {:else if x.id === 'spruch'}<SpruchTile {today} {now} forecast={fc} trip={bildTrip} packed={bildTrip ? packedOf(bildTrip, itemsById, nameOf) : null} place={place?.lat != null ? { lat: Number(place.lat), lon: Number(place.lon) } : null} isnew={newTile('spruch')} />
  {:else if x.id === 'discover'}<DiscoverTile isnew={newTile('discover')} />
  {:else if x.id === 'wochentraum'}<WochenTraumTile pick={wochen} isnew={newTile('wochentraum')} />
  {:else if x.id === 'vo2max'}<Vo2Tile {today} isnew={newTile('vo2max')} />
  {:else if x.id === 'values'}<DataWidget idp="hdw" />
  {:else if x.id === 'week'}<WeekTile {today} rides={$ridesQ ?? []} isnew={newTile('week')} />
  {:else if x.id === 'month'}<MonthTile {today} rides={$ridesQ ?? []} isnew={newTile('month')} />
  {:else if x.id === 'nextms'}<NextMsTile {bikes} {tripsDone} isnew={newTile('nextms')} />
  {:else if x.id === 'strava'}<StravaTile isnew={newTile('strava')} />
  {:else if x.id === 'balance'}<BalanceTile {today} size={x.size} isnew={newTile('balance')} {bikes} {tripsDone} big />
  {:else if x.id === 'morningcheck'}<RoundTile {today} size={x.size} isnew={newTile('morningcheck')} />
  <!-- Paket M #1027 (Noah «1b»): the Chronik-Karte «Früher um diese Zeit» replaces «Vor einem Jahr»; the tile id stays -->
  {:else if x.id === 'yearago'}<ChronikKarte trips={homeTrips(allTrips)} {debriefs} {today} rides={$ridesQ ?? null} size={x.size} isnew={newTile('yearago')} />
  {:else if x.id === 'pins'}<PinsTile live={favLive} />
  {:else if TILE[x.id]?.fn}
    {@const f = FUNCTIONS.find((y) => y.id === TILE[x.id].fn)}
    <SmallTile tile={TILE[x.id]} size={x.size} fn={f.id} badge={badges[f.id] ?? 0} sub={fnSub(f.id)} onclick={() => runFn(f)} />
  {/if}
{/snippet}

<div class="home">
  <PullRefresh />
  <!-- «Paket G» (Noah 03.11.2026 «a»): the drawn landscape with the next trip and its countdown, on top; a switch in Ich › Darstellung › Bedienung takes it away -->
  {#if ops.heutebild && !editing && bild && !bildInCard}<HeuteBild trip={bildTrip} line={bild} mood={moodOf(now.getHours(), wx?.dry === false)} weather="" href={stepHere(bildTrip).href} onopen={() => openTrip(bildTrip.id)} />{/if}
  <!-- «Heute neu» A (Noah «5b»): «New in …», the tip of the week and «Connect Strava» live under Ich only -->
  <!-- HG1 2a: the greeting always first on Today, the evening before a trip too; the Vorabend line follows -->
  {@render greetingS()}
  <!-- Paket P «Fotoalbum» (Noah 19.10.2026 «3a»): an own photo on top, only with photos in the album -->
  {#if !editing && ready}<PhotoGreeting />{/if}
  <!-- v0.67.0 «Übergänge 1» (U3, U007, U24b, Ü6a): «Weitermachen» and the evening reminders, on top
       (HG1 2a: right under the greeting). -->
  {#if loaded && $debriefsQ}<Continue {trips} {debriefs} {today} hour={now.getHours()} cardId={tripMerged ? bildTrip?.id ?? null : on('trip') ? cardTrips[0]?.id ?? null : null} />{/if}
  <!-- «Sporttasche» (mockup AK3, 4a): the evening before a fixed date, «Morgen Yoga 07:00: Tasche packen» -->
  <!-- «Alltag sichtbar» (Noah 24.10.2026 «1a»): «Heute fällig», only what is really due today: to-dos, birthdays, plants, bike care.
       It stands right under «Dein Körper heute» (rule 11: the body check stays on top); here only when that tile is off. -->
  {#if ready && !editing && !on('body')}<DueToday todos={S[MERKEN_KEY] ?? []} {today} care={due.points} sp={spDue} />{/if}
  {#if loaded}<BagReminder {today} now={now.getTime()} />{/if}
  {#if loaded && !editing}<WochenKarte now={stampOf(now)} />{/if}
  {#if loaded && !editing}<NeuHeute {today} />{/if}
  {#if loaded && !editing}<GemeindenZeile />{/if}
  {#if loaded && !editing}<MonthAdventureRow {today} />{/if}
  <!-- «Starte hier» (Noah 23.11.2026 «1-5a», V2): a new user: one main button, the three steps as a line, the tour, the sample race and a backup as quiet lines -->
  {#if showFirst}<StartHier {steps} onbike={wantBike} onitem={() => addItem()} ontrip={() => openNew('list')} ondata={openData} ontour={startStaerken} />{/if}

  {#if editing}
    <div class="ebar" role="region" aria-label={t('Customise the start page')}>
      <b>{t('Customise the start page')}</b>
      {#if !phone.matches}<span class="eh">{t('Drag to move · tap a tile for its size · × takes it away')}</span>{/if}
      <span class="ea">
        <button type="button" class="btn sm" onclick={resetWall}><RotateCcw size={16} aria-hidden="true" />{t('Reset')}</button>
        <button type="button" class="btn sm hi" onclick={() => (editing = false)}>{t('Done|customise')}</button>
      </span>
    </div>
  {/if}
  <!-- v0.116.0 «Strava-Verbindung» (4b, S4): a changed Strava bike asks here, on top, until you choose -->
  {#if !editing}<StravaChanges wide={!phone.matches} />{/if}
  <!-- AB3 «Deine Abfragen» (replaces SN2l): what is due now, a calm card under the greeting -->
  {#if !editing && ready}<AbCard {today} bind:busy={roundOpen} bind:due={abDue} bind:areas={abAreas} bind:evening={abEvening} bind:ask={abAsk} />{/if}
  <!-- Fenster (Noah 19.10.2026 «1a 3a»): the evening before a trip and Sunday's review, only after the round window -->
  {#if !editing && ready}<HomeWindow now={stampOf(now)} trips={allTrips} {itemsById} name={nameOf} blocked={roundOpen || showFirst || touring} />{/if}
  <!-- «App-Wartung» (Noah 13.10.2026): one calm line when a key runs out, a link fails or Strava's limit is near -->
  {#if !editing}<MaintHint blocked={stravaCard} bind:shown={maintHint} />{/if}
  <!-- Paket Q #148 (Noah 19.10.2026 «1a»): one small line, only when a warning, the avalanche danger or a pass concerns you -->
  {#if !editing}<AlertLine />{/if}
  {#if !editing}{#await import('../lib/wetter/HeuteWetter.svelte') then m}<m.default {today} />{:catch}{/await}{/if}
  <!-- «Stopps in der Nähe»: on a ride day up here, on other days at the bottom (so «Dein Körper heute» stays in the first screen) -->
  {#if !editing}{#await import('../lib/stops/HeuteStopps.svelte') then m}<m.default {today} top />{:catch}{/await}{/if}
  <!-- v0.127.0 A-U2 (mockup «Laden»): calm placeholders until Today has read its data, then the wall -->
  {#if ready && emptyDevice}
    {#if emptyTiles.length}<Wall tiles={emptyTiles} body={tileBody} {editing} sections={secOn} areas={areasCfg} onedit={() => (editing = true)} onchange={(kept) => saveShown(timeWall.map((x) => kept.find((y) => y.id === x.id) ?? x))} onadd={() => (catalogOpen = true)} />{/if}
    <!-- what is due today never hides (rule 11), also with a calendar and nothing else: without the body tile it stands here -->
    {#if !emptyTiles.some((x) => x.id === 'body')}<DueToday todos={S[MERKEN_KEY] ?? []} {today} care={due.points} sp={spDue} />{/if}
    <p class="muted emptywall" data-empty-wall>{t('Everything else (body, up now, weather) shows up as soon as you have data.')} <button type="button" class="linkq" onclick={() => (wallAnyway = true)}>{t('Show everything now')}</button></p>
  {:else if ready}<Wall tiles={wallTiles} body={tileBody} {editing} sections={secOn} areas={areasCfg} onedit={() => (editing = true)} onchange={(kept) => saveShown(keepTop(kept))} onadd={() => (catalogOpen = true)} />
  {:else}<Skeleton kind="home" rows={2} />{/if}
  <!-- «Heute neu» A: the half-width trip card has no room for the weekly km check; it shows under the wall then -->
  {#if ready && !editing && timeWall.some((x) => x.id === 'trip' && x.size === 'l')}<div class="kmrow"><KmCard {today} /></div>{/if}
  <!-- «Bilder bei jeder Neuheit» PR 3 (Noah 23.11.2026 «1b 2a 3a 4b 5a»): «N Neuheiten seit …» under the content (Content first) -->
  {#if ready && !editing && !emptyDevice}<NeuSeitCard {today} />{/if}
  <!-- SV1 «Strava verbinden» (Noah 13.10.2026): until Strava is connected on this device, one card;
       0.155.0 HN4: at the very bottom, under the wall (was on top) -->

  <div class="custom">
    {#if editing}
      <form class="nm" onsubmit={saveName}>
        <label><span class="lbl">{t('Your name for the greeting')}</span><input class="inp" type="text" bind:value={nameIn} autocomplete="given-name" maxlength="40" /></label>
        <button type="submit" class="btn">{t('Save name')}</button>
      </form>
      <label class="bytime" data-wall-bytime><input type="checkbox" role="switch" checked={timeOn} onchange={(e) => db.settings.put({ key: WALL_TIME_KEY, value: e.currentTarget.checked })} />{t('Order the tiles by time of day (morning tiles in the morning, evening tiles in the evening)')}</label>
      <label class="bytime" data-wall-sections><input type="checkbox" role="switch" checked={secOn} onchange={(e) => db.settings.put({ key: SECTIONS_KEY, value: e.currentTarget.checked })} />{t('Show the tiles in areas with a heading (Now, Your body, Your week …)')}</label>
      {#if secOn}<AreasEdit cfg={areasCfg} tiles={timeWall} />{/if}
      {#if timeWall.some((x) => x.id === 'meditation')}<button type="button" class="btn sm" onclick={() => (habitsOpen = true)} data-habits-open>{t('Choose habits on top')}</button>{/if}
      <button type="button" class="btn sm" onclick={() => (rowsOpen = true)} data-rows-open-custom>{t('Choose rows of «Up now»')}</button>
    {:else}
      <!-- «Neuer Schwung» (Noah 26.10.2026 «3a», then «diesen bereich zusammen nehmen»): the end of Heute is one quiet
           block: stops nearby, all areas, «Customise the start page» (on a computer too; it was a button at the top
           right) and the online line. A long press on a tile still opens customising. «Diese Seite anpassen» is not on
           Heute (App.svelte): customising the start page does that here. -->
      <footer class="endbar" data-home-end>
        {#await import('../lib/stops/HeuteStopps.svelte') then m}<m.default {today} top={false} />{:catch}{/await}
        <div class="lkrow">
          <a class="lkb" href="#/me/karte" data-all-areas><LayoutGrid size={16} aria-hidden="true" />{t('All areas|home')}</a>
          <button type="button" class="lkb" data-tour-end onclick={startStaerken}><Footprints size={16} aria-hidden="true" />{t('Tour of the strengths')}</button>
          <button type="button" class="lkb" data-intro="custom" onclick={() => (editing = true)}><SlidersHorizontal size={16} aria-hidden="true" />{t('Customise the start page')}</button>
        </div>
        <p class="ver"><span class="odot" class:off={!online}></span>{online ? t('Online') : t('Offline')} · v{__APP_VERSION__}</p>
      </footer>
    {/if}
  </div>

</div>

<!-- KT (3a): the short intro, once -->
{#if introOn}<IntroKT onend={endIntro} />{/if}

<!-- v0.119.0 «Schnellstart» (mockup Q2a): what one click made, Noah stays on Today -->
{#if made}
  <div class="qmade" role="status" data-quick-made>
    <p class="qt"><Check size={14} class="ic-in" aria-hidden="true" />{'\u00a0'}{t('Trip planned: {name}', { name: made.title })}</p>
    <p class="qs">{made.line}</p>
    <div class="qa">
      <Btn kind="hi" label={t('Open')} explain={explain('Open|quick')} href={madeTrip ? stepHere(madeTrip).href : '#/pack'} onclick={() => (openTrip(made.id), (made = null))} />
      <Btn label={t('Undo')} explain={explain('Undo|quick')} onclick={undoQuickStart} />
    </div>
    <button type="button" class="qx" aria-label={t('Close')} onclick={() => (made = null)}>×</button>
  </div>
{/if}
{#if medOpen && medSt}<MedStartSheet st={medSt} {today} onclose={() => (medOpen = false)} />{/if}
{#if rowsOpen}<RowsSheet {today} cfg={S[ROWS_KEY] ?? null} onclose={() => (rowsOpen = false)} />{/if}
{#if habitsOpen}<HabitsSheet {today} cfg={S[HABITS_KEY] ?? null} onclose={() => (habitsOpen = false)} />{/if}
{#if catalogOpen}<TileCatalog on={onWall} hidden={hiddenTiles} ontoggle={toggleTile} onclose={() => (catalogOpen = false)} />{/if}
<dialog data-backdrop="own" class="sheet wear" bind:this={wearDlg} use:backClose onclose={() => (wearOpen = false)} onclick={(e) => e.target === wearDlg && (wearOpen = false)} aria-label={t('What do I wear?')}>
  <div class="wh"><button type="button" class="btn sm" onclick={() => (wearOpen = false)}>{t('Close')}</button></div>
  {#if wearOpen}
    <WearToday {items} {trips} edit />
    <p class="muted wnote">{t('Your clothes for the coldest hour of a ride at your home place, from the wardrobe.')} <a href="#/wardrobe" onclick={() => (wearOpen = false)}>{t('Open the wardrobe')}</a></p>
  {/if}
</dialog>

<style>
  .bytime {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-top: var(--sp-3);
  }
  /* v0.127.0 «Tages-Check» 2 (mockup T3): the hint to the long press, a calm yellow line */
  .lphint {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 12px;
    padding: 4px 4px 4px 14px;
    border: 1px solid color-mix(in srgb, var(--warn) 25%, var(--paper));
    border-radius: 14px;
    background: var(--warn-soft);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .lphint > :global(svg) {
    flex: none;
    color: var(--warn);
  }
  .lphint span {
    flex: 1;
    min-width: 0;
    padding: 8px 0;
  }
  .lpx {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  /* v0.119.0 «Schnellstart» (mockup Q2a): the green card after one click, above the page */
  .qmade {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 96px;
    z-index: 40;
    width: min(520px, calc(100vw - 32px));
    padding: 14px 48px 14px 16px;
    border: 1px solid color-mix(in srgb, var(--ok) 40%, var(--ok-soft));
    border-radius: 14px;
    background: var(--ok-soft);
    box-shadow: 0 6px 24px var(--shadow);
  }
  .qmade p {
    margin: 0;
    overflow-wrap: break-word;
  }
  .qmade .qt {
    font-weight: 600;
  }
  .qmade .qs {
    margin-top: 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .qmade .qa {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }
  .qmade .qx {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font-size: var(--fs-section);
    cursor: pointer;
  }
  @media (max-width: 719px) {
    .qmade {
      bottom: calc(96px + env(safe-area-inset-bottom));
    }
  }
  .home {
    display: flex;
    flex-direction: column;
    gap: 24px;
    max-width: 1328px;
    margin: 0 auto;
    /* «Neuer Schwung» Stil S2 «Kacheln mit Tiefe» (Noah 26.10.2026 «1a»): on Today the cards lose their frame, get a
       soft shadow and rounder corners; the other pages keep the palette's cards */
    --card-line: transparent;
    --card-shadow: 0 1px 2px color-mix(in srgb, var(--shadow) 30%, transparent), 0 10px 24px -14px var(--shadow);
    --radius-card: 18px;
  }
  .land {
    grid-column: 1 / -1;
    display: block;
    width: 100%;
    height: 44px;
    margin-top: -4px;
  }
  .land .h1 {
    fill: color-mix(in srgb, var(--accent) 14%, var(--paper));
  }
  .land .h2 {
    fill: color-mix(in srgb, var(--accent) 24%, var(--paper));
  }
  .land .rt {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    stroke-dasharray: 6 6;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
  @media (prefers-reduced-motion: no-preference) {
    .land .rt {
      animation: land-go 1200ms ease-out 200ms backwards;
    }
  }
  @keyframes land-go {
    from {
      opacity: 0;
      stroke-dashoffset: 120;
    }
  }
  @media (max-width: 719px) {
    .home {
      gap: 14px;
    }
  }
  .muted {
    color: var(--ink-3);
  }
  .kick {
    margin: 0;
    font: 600 13px/1.3 var(--font-body);
    color: var(--ink-2);
  }
  .lk,
  .lkb {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    text-decoration-thickness: 1.5px;
    cursor: pointer;
  }
  /* «Jetzt dran»: the long explanation of a row waits behind «More» (Noah 05.11.2026 «2a») */
  .hintbtn {
    min-height: 32px;
    margin-left: var(--sp-2);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .rhint {
    display: block;
    margin-top: var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .emptywall {
    margin: var(--sp-3) 0;
  }
  .wxpage {
    display: inline-flex;
    align-items: center;
    margin-left: var(--sp-3);
  }
  .linkq {
    min-height: 44px;
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
    text-align: left;
  }

  /* 1. greeting */
  .greet {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    align-items: end;
  }
  @media (min-width: 900px) {
    .greet {
      grid-template-columns: minmax(0, 1fr) minmax(320px, 480px);
      gap: 32px;
    }
    .greet.solo {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* v0.101.0 Design-Refresh P2 (H1): the greeting alone in the heading, date and weather in one quiet
     line under it (since «Neuer Schwung» 26.10.2026 «Customise the start page» is at the bottom) */
  .ghead {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px 24px;
    min-width: 0;
  }
  .hi-text {
    flex: 1 1 440px; /* HG1a: room for the greeting's question (was 320px) */
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .greet :global(.hello) {
    margin: 0;
    font: 700 var(--fs-page) / 1.1 var(--font-body);
    /* HG1a: the longer Swiss greeting (a question) is a little smaller, as in the mockup */
    font-size: var(--fs-title);
    line-height: 1.15;
    letter-spacing: -0.01em;
    overflow-wrap: break-word;
  }
  /* «Wetter-Sprüche auf Mundart» (Idee 27): one quiet line under the date and weather */
  .mundart {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-style: italic;
  }
  .dl {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  @media (max-width: 719px) {
    .greet :global(.hello) {
      font-size: 25px;
    }
  }
  .pf {
    max-width: 520px;
  }
  .sugg {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px 18px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .sugg .kick {
    font-size: 12.5px;
  }
  .sq {
    font: 600 19px/1.25 var(--font-body);
  }
  .ss {
    font-size: 15px;
    color: var(--ink-2);
  }
  .sa {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 16px;
  }
  .sa .btn {
    min-height: 44px;
    padding-inline: 18px;
    border-radius: 12px;
    font-size: 16px;
  }
  @media (max-width: 719px) {
    .sugg {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 10px;
      padding: 8px 12px;
      border-radius: 14px;
    }
    .sugg .kick {
      display: none;
    }
    .sq {
      flex: 1 1 140px;
      font-size: 15px;
    }
    .sa .btn {
      min-height: 44px;
      padding-inline: 12px;
      font-size: 15px;
    }
  }

  /* 2. the trip card */
  .trip {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    overflow: hidden;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    touch-action: pan-y;
  }
  @media (min-width: 900px) {
    .trip.wide2 {
      grid-template-columns: minmax(0, 1.4fr) minmax(260px, 1fr);
    }
  }
  .route {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    padding: 0 14px 14px;
  }
  @media (min-width: 900px) {
    .route {
      padding: 22px 24px 18px 0;
    }
  }
  /* the number boxes: days, hours and open steps; the route's distance and climbing */
  .boxes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
  }
  .boxes div {
    display: flex;
    flex-direction: column-reverse;
    align-items: center;
    padding: 10px 8px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .boxes dd {
    margin: 0;
    font: 600 24px/1.15 var(--font-body);
  }
  .boxes dt {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    text-align: center;
  }
  .boxes .ws {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  @media (max-width: 719px) {
    .boxes div {
      padding: 6px;
    }
    .boxes:has(> [data-weight]) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .boxes div[data-weight] {
      grid-column: 1 / -1;
    }
    .boxes dd {
      font-size: 20px;
    }
  }
  .boxes.sm div {
    align-items: flex-start;
    padding: 8px 12px;
  }
  .boxes.sm dd {
    font-size: 18px;
  }
  .packed {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .bar {
    height: 8px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--hi);
  }
  .pl {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 16px;
    margin: 0;
    font-size: var(--fs-small);
  }
  .pl b {
    font-weight: 600;
  }
  .pl span {
    color: var(--ink-2);
  }
  .tc {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    padding: 22px 28px;
  }
  @media (max-width: 719px) {
    .tc {
      gap: 8px;
      padding: 12px 14px;
    }
  }
  .kl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .kl > :global(svg) {
    flex: none;
  }
  /* v0.125.0 TZ-1: the state pill on its own line above the text of a row in «Heute wichtig» */
  .tsw {
    display: flex;
    margin-bottom: 2px;
  }
  .cdn {
    font-weight: 600;
    color: var(--ink-2);
  }
  .cdn.near {
    color: var(--hi);
  }
  .sub {
    color: var(--ink-2);
  }
  .kr {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }
  .pos {
    min-height: 44px;
    min-width: 44px;
    padding: 0 6px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 14px var(--font-body);
    cursor: pointer;
  }
  .tt {
    margin: 0;
    font: 700 clamp(21px, 1vw + 14px, 28px) / 1.15 var(--font-body);
    overflow-wrap: break-word;
  }
  .meta {
    margin: 4px 0 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  @media (max-width: 719px) {
    .meta {
      margin: 2px 0 0;
      font-size: 14px;
    }
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
  }
  .steps li {
    min-width: 0;
    padding-top: 6px;
    border-top: 3px solid var(--paper-2);
    color: var(--ink-2);
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .steps li.done {
    border-top-color: var(--ok);
    color: var(--ink-2);
    font-weight: 500;
  }
  .steps li.skip {
    color: var(--ink-3);
  }
  .steps li.cur {
    border-top-color: var(--hi);
    color: var(--hi);
    font-weight: 600;
  }
  @media (max-width: 719px) {
    .steps {
      gap: 4px;
      font-size: 12.5px;
      line-height: 1.25;
    }
    /* a phone: five words in 60 px columns break mid-word, so only the current step is named, in one line under the bars */
    .steps {
      position: relative;
      padding-bottom: 22px;
    }
    .steps li {
      padding-top: 0;
    }
    .steps li span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .steps li.cur span {
      left: 0;
      bottom: 0;
      width: auto;
      height: auto;
      overflow: visible;
      clip: auto;
    }
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 18px;
  }
  .acts {
    gap: 8px 10px;
  }
  @media (max-width: 719px) {
    .btn.main {
      flex: 1 1 100%;
    }
  }
  /* v0.73.0 (Noah 1a): «Idea for tomorrow» beside a trip today is one slim row with a light button */
  .srow {
    display: flex;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    min-height: 56px;
    padding: var(--sp-2) 18px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .srow :global(svg) {
    flex: none;
    color: var(--head);
  }
  .st {
    flex: 1 1 0;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .st b {
    font-weight: 600;
  }
  .st span {
    color: var(--ink-2);
  }
  .srow .btn {
    flex: none;
    min-height: 44px;
  }
  @media (max-width: 719px) {
    .srow {
      padding: var(--sp-2) var(--sp-3);
    }
    .st {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .trip.none .tc {
    gap: 10px;
  }

  /* 4. Important today + Tried it yet? */
  /* v0.94.0 «Kachel-Wand»: the trip tile stacks the card, the slim row and the week km */
  .stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  /* the tile is a column: the «Well done» line on top, the card fills the rest (height 100% on the card
     made it overflow by the height of that line onto the next tile, phone 0.165.0) */
  .impw {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .imp {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    box-sizing: border-box;
    min-width: 0;
    padding: 14px 18px 8px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  /* v0.101.0 Design-Refresh P2 (H1): the tile head, an icon in a grey square, the name, the count */
  .ih {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--line);
  }
  .ih h2 {
    flex: 1;
    margin: 0;
    font: 600 var(--fs-body)/1.3 var(--font-body);
  }
  .ico {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .cnt {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .imp ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    min-height: 52px;
    padding: 4px 0;
    border-bottom: 1px solid var(--line);
  }
  .row:last-child {
    border-bottom: 0;
  }
  .row .tx {
    flex: 1 1 200px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .row .dot {
    flex: none;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--ink-3);
  }
  .row.bad .dot {
    background: var(--bad);
  }
  .row.warn .dot {
    background: var(--warn);
  }
  .row.eve .dot {
    background: var(--accent);
  }
  .row.quiet {
    color: var(--ink-2);
    font-size: 15px;
  }
  .row.quiet .dot {
    background: transparent;
    border: 1.5px solid var(--line-strong);
  }
  .cheers ul {
    display: grid;
    gap: 2px;
    margin: 0 0 var(--sp-2);
    padding: 0;
    list-style: none;
  }
  .cheers li {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    color: var(--ink-2);
    font-size: var(--fs-body);
    line-height: 1.4;
  }
  .cheers li :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--accent);
  }
  .row.party {
    margin: 4px 0;
    padding: 6px 12px;
    border: 0;
    border-radius: 12px;
    background: var(--accent-soft);
  }
  .row.party :global(svg) {
    color: var(--accent);
    flex: none;
  }
  .ra {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  .row .btn.sm {
    min-height: 44px;
    border-radius: 22px;
    padding-inline: 14px;
  }
  .more {
    align-self: flex-start;
    color: var(--ink-2);
    font-size: 14px;
  }
  .notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    margin: 4px 0 6px;
    padding: 6px 10px;
    border-radius: 10px;
    background: var(--accent-soft);
    font-weight: 500;
  }
  .notice span {
    min-width: 0;
    overflow-wrap: break-word;
  }
  /* «Gut zu wissen» (Noah 05.11.2026 «3a»): the calm hints, folded under «Up now» */
  .good {
    margin-top: var(--sp-2);
    border-top: 1px solid var(--line);
  }
  .good summary {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: 44px;
    color: var(--ink-2);
    font-size: var(--fs-body);
    cursor: pointer;
  }
  .rowsbtn {
    min-height: 44px;
    margin-top: var(--sp-1);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .calm {
    margin: 8px 0;
    color: var(--ink-2);
  }
  /* 0.155.0 HN4 2a: «Important today» as one line under the day card; «Show all» opens the list below */
  .imp.ln {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 18px;
    padding: 6px 16px;
  }
  .imp.ln .ih {
    padding: 0;
    border: 0;
  }
  .imp.ln .ih h2 {
    flex: none;
  }
  .imp.ln ul {
    display: flex;
    flex: 1 1 320px;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 18px;
    min-width: 0;
  }
  .imp.ln .row {
    flex-wrap: nowrap;
    gap: 8px;
    min-height: 44px;
    max-width: 100%;
    padding: 0;
    border: 0;
    font-size: var(--fs-small);
  }
  .imp.ln .row .tx {
    flex: 0 1 auto;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .imp.ln .row.party {
    margin: 0;
    padding: 0 10px;
  }
  .imp.ln .row .btn.sm {
    min-height: 44px;
    padding-inline: 12px;
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .imp.ln .more {
    align-self: center;
    margin-left: auto;
    gap: 2px;
    color: var(--accent);
    font-weight: 600;
    white-space: nowrap;
  }
  .imp.ln .notice,
  .imp.ln .calm {
    flex-basis: 100%;
  }
  .imp.ln .calm {
    flex-basis: auto;
    margin: 0;
    font-size: var(--fs-small);
  }
  .imp.ln.open ul {
    flex-basis: 100%;
    flex-direction: column;
    align-items: stretch;
  }
  .imp.ln.open .row {
    flex-wrap: wrap;
    border-bottom: 1px solid var(--line);
  }
  .imp.ln.open .row .tx {
    flex: 1 1 200px;
    white-space: normal;
  }
  @media (max-width: 719px) {
    .imp.ln {
      padding: 6px 12px;
    }
    .imp.ln .row {
      flex-wrap: wrap;
      padding: 4px 0;
    }
    .imp.ln .row .tx {
      flex: 1 1 140px;
      white-space: normal;
    }
    .imp.ln .more {
      margin-left: 0;
    }
  }

  .kmrow {
    margin-top: var(--sp-3);
  }
  .custom {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .endbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 4px 20px;
    align-self: stretch;
    padding: 12px 16px;
    border-top: 1px solid var(--line);
  }
  .lkrow {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px 20px;
  }
  .ver {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .custom .lkb {
    gap: 6px;
    color: var(--ink-2);
    font-size: 14px;
  }
  .nm {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 8px 12px;
    align-self: stretch;
    max-width: 560px;
    margin: 0 auto;
  }
  .nm label {
    flex: 1 1 220px;
  }
  /* edit mode: one dark bar on top of the wall, «Reset» and «Done» always in reach */
  .ebar {
    position: sticky;
    top: 8px;
    z-index: 30;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    padding: 10px 16px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--paper);
  }
  .eh {
    color: color-mix(in srgb, var(--paper) 75%, transparent);
    font-size: var(--fs-small);
  }
  .ea {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }
  .ea .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .wear {
    width: min(560px, calc(100vw - 24px));
  }
  .wh {
    display: flex;
    justify-content: flex-end;
  }
  .wnote {
    font-size: 14px;
  }

  .odot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ok);
  }
  .odot.off {
    background: var(--ink-3);
  }
  .hktop {
    margin: 12px 0 4px;
  }
  .pntop {
    margin: 12px 0 4px;
  }
  /* «Heute neu» A «Ein Blick» (Noah 20.10.2026 «1A»): the personal sentence, the row icons of «Up now» */
  .say {
    margin: 6px 0 0;
    max-width: 60ch;
    font: 650 var(--fs-sub) / 1.4 var(--font-body);
    color: var(--ink);
    text-wrap: pretty;
  }
  .say .jump {
    position: relative;
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .say .jump::after {
    content: '';
    position: absolute;
    inset: -14px -6px;
  }
  .say .hi {
    color: var(--hi);
  }
  .imp {
    scroll-margin-top: 72px;
  }
  .rico {
    display: grid;
    flex: none;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--hi-soft);
    color: var(--hi);
  }
  .row.now .tx {
    font-weight: 600;
  }
  .nhw:not(:empty) {
    margin-bottom: 10px;
  }
  .impl {
    margin-top: auto;
    padding: 10px 0 6px;
  }
  .impl :global(.ih) {
    border: 0;
    box-shadow: none;
    padding: 0;
    background: transparent;
  }
  .trip.half {
    height: 100%;
    box-sizing: border-box;
  }
  /* «Alltag sichtbar»: «Heute fällig» right under «Dein Körper heute», inside its tile; the body card keeps filling the tile */
  .bodyw {
    display: flex;
    flex-direction: column;
  }
  .bodyw > :global(section.bd) {
    flex: 1 1 auto;
  }
  .wxr {
    white-space: nowrap;
  }
  /* «Neuer Schwung» (Noah 26.10.2026 «diese beiden buttons scheinen verschoben zu sein»): the weather and «What do I
     wear?» sit in the date line as two quiet links (they were a crooked row of their own under the chips);
     «332 Use Cases»: «was ziehe ich an, wetter für meinen standort (höchst- und tiefsttemperatur)» on Heute */
  .wxa,
  .wearq {
    display: inline;
    padding: 12px 0; /* a taller tap area without moving the line */
    margin: -12px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    text-decoration-color: var(--line-strong);
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .wxa:hover,
  .wearq:hover {
    color: var(--ink);
    text-decoration-color: currentColor;
  }
</style>
