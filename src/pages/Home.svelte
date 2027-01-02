<script>
  import { shortPlace } from '../lib/wetter/ort.js';
  import { backupRows } from '../lib/home/backuprows.js';
  import Bausteine from '../lib/home/heute/Bausteine.svelte';
  import Gruss from '../lib/home/heute/Gruss.svelte';
  import Kacheln from '../lib/home/heute/Kacheln.svelte';
  import Ende from '../lib/home/heute/Ende.svelte';
  import Teile from '../lib/home/heute/Teile.svelte';
  import { BLOCK_LIST } from '../lib/home/heute/Bausteine.svelte';
  import HeuteListe from '../lib/home/HeuteListe.svelte';
  import TeilMenu from '../lib/home/heute/TeilMenu.svelte';
  import { ORDER_KEY, isCustom, normOrder, orderRecord, arrange, startOrder, moveStep, moveEdge, hidePart, showPart, isTileId, nameOf as partName } from '../lib/home/order.js';
  import { defaultParts, infoOf } from '../lib/home/teile.js';
  import { setHeute } from '../lib/home/heute/kontext.js';
  import { skiTourToday } from '../lib/ski/tourtag.js'; // «Der Tourtag»: the ski tour of today stands on top (bausteine/SkiTourtag.svelte)
  import { dockedRows } from '../lib/home/heute/jetzt.js';
  import { UNDO_MS } from '../lib/ui/undo.js';
  import DueToday from '../lib/home/DueToday.svelte';
  import { WALL_TIME_KEY, byTime } from '../lib/clear/tipweek.js';
  import { SECTIONS_KEY, AREAS_KEY } from '../lib/home/sections.js';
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
  import { folderBackupSupported, folderStatus, allowAgain, chooseFolder } from '../lib/folderBackup.js';
  import { backupAfterTrip } from '../lib/todos.js';
  import { zustandRows } from '../lib/home/zustand.js';
  import { keepState, askKeep } from '../lib/storagekeep.js';
  import { sync as autoSync, runSync } from '../lib/sync/auto.svelte.js';
  import { knownWeight, isInventory } from '../lib/gear.js';
  import { sortBikes, bikesHash } from '../lib/bikes.js';
  import { activeBikes } from '../lib/bikeretire.js';
  import { sheetReminders, laterChanges } from '../lib/sheets2.js';
  import { withVisits, tripPrep, tyreSetup } from '../lib/workshop.js';
  import { tripSchedule, stepWords, weatherKnown } from '../lib/schedule.js';
  import { shopList, shopCount } from '../lib/shop.js';
  import { layerSuggest, openRows } from '../lib/layers.js';
  import { bikeCare, eventPrep, eventPrepLine, isShortRide } from '../lib/readiness.js';
  import { tripStats } from '../lib/trips.js';
  import { onTripDay } from '../lib/ride.js';
  import { demoState } from '../lib/demo.js';
  import { startStaerken, TOUR_EVENT, END_EVENT } from '../lib/tour/run.js';
  import { readRun } from '../lib/tour.js';
  import { stepOf, lastEvening, notBegun } from '../lib/phase.js';
  import { quickDebrief, templateOffer, templateName, nextTrip, learningsFor } from '../lib/debrief.js';
  import StartHier from '../lib/home/StartHier.svelte';
  import { newcomerQuiet } from '../lib/firststart/karten.js';
  import { FIRST_KEY, fillExamples, interestsOf, wantsTours } from '../lib/firststart.js'; // «Starte hier»: what was picked in the welcome window, and «Fill with examples»
  import { sayExamples } from '../lib/firststart/meldung.js';
  import { health } from '../lib/health/client.svelte.js'; // connected Fitbit: the body tile also stands on an empty device (its line says why there is no value)
  import { openNew, newTrip, openNote, openTrip, openPrep, addItem, wantBike, take, dayRide, openData } from '../lib/nav.js';
  import { todayFocus, openDebrief, endedOn } from '../lib/today.js';
  import { t, tn, num, locale, lang, setLang, nameOf } from '../lib/i18n.svelte.js';
  import { hasBike, domainOf, domainName } from '../lib/domains.js';
  import { momentOf } from '../lib/moment.js';
  import { meineTour } from '../lib/tourpfad/karte.js';
  import { phone } from '../lib/media.svelte.js';
  import { newsHint, newerThan, pointCount, SEEN_KEY, BEFORE, WHATS_NEW } from '../lib/whatsnew.js';
  import { tileDaysLeft, unpinNews } from '../lib/know/wasneu.js';
  import { readUpdate, writeUpdate, readPin, writePin } from '../lib/know/wasneuStore.js';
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
  import { helloPart, NAME_ASKED_KEY } from '../lib/home/hallo.js'; // HG1
  import { homeTrips, testTrips, archiveChanges, greeting, weatherLine, dayDry, dayPart, countdown, timeLeft, packedOf, soonTrips, milestoneLevels, milestoneStep, milestonesNow, milestoneText, stepOf as stepOfMs, MILESTONE_KEY, LAYOUT_KEY } from '../lib/home/heute.js';
  import { isEveningOn } from '../lib/dayclock.js';
  import { cfgQuery, rowsQuery as freiRows } from '../lib/freidb.js';
  import { todayImpulse } from '../lib/frei.js';
  import { WALL_KEY, TILE, wallOf, wallRecord, addTile, removeTile, isNew, REMOVED_TILES, hideTiles, tripUp, resizeTile, HEAD_0155 } from '../lib/home/tiles.js';
  import { tourNear } from '../lib/home/heuteneu.js';
  import RowsSheet from '../lib/home/RowsSheet.svelte';
  import { ROWS_KEY, isHidden, putOff, kindOf } from '../lib/home/rows.js';
  import { IMMER_KEY, noteLater, withRoom } from '../lib/immerso/zaehlen.js'; // «Immer so?» (UX mutiger, Probe 5): counts «later» per kind of row
  import { HABITS_KEY } from '../lib/home/habits.js';
  import TagesKarte from '../lib/home/TagesKarte.svelte';
  import AktivTile from '../lib/home/AktivTile.svelte';
  import { wochentraum, candidates } from '../lib/dreams/wochentraum.js';
  import { DREAMS_KEY } from '../lib/dreams.js';
  import { DREAM_WX, refreshDreamWx } from '../lib/dreams/wetterfenster.js';
  import { vo2Of, VO2_DAYS } from '../lib/home/vo2.js';
  import { addDays as addHealthDays } from '../lib/health.js';
  import { weight as weightStore } from '../lib/weight.svelte.js';
  import { WEIGH_KEY, weighDue } from '../lib/home/weighin.js';
  import { SERIES_STEPS } from '../lib/home/series.js';
  import { readSeries, seriesTables } from '../lib/home/series-data.js';
  import { USAGE_KEY, usageOf, dataUsed, usedFunctions } from '../lib/home/functions.js';
  import { countUse } from '../lib/home/usage.js';
  import { recordCare, undoCare } from '../lib/home/care-tap.js';
  import { yearReview, tripDone } from '../lib/yearreview.js';
  import { tripState, tripStates } from '../lib/tripstate.js';
  import { asksRide, waitsForAnswer } from '../lib/trip/fixed.js';
  import Wall from '../lib/home/Wall.svelte';
  import PullRefresh from '../lib/home/PullRefresh.svelte'; // «Ziehen zum Aktualisieren mit Velorad» (Paket D, Idee 10)
  import TileCatalog from '../lib/home/TileCatalog.svelte';
  import IntroKT from '../lib/home/IntroKT.svelte';
  import { INTRO_KEY, introDue } from '../lib/home/introkt.js';
  import { bookingNotes, bookingRow } from '../lib/booking/notice.js'; // Termine buchen (BU4, 9a)
  import { suggest, watchSuggest } from '../lib/clear/suggest.svelte.js'; // Einzelidee 36: «Ideas to buy» can be off on every page
  import ImpulseHint from '../lib/home/ImpulseHint.svelte'; // Paket T «2a»: an impulse when there is no ride idea
  import { essentialDue } from '../lib/frei/wesentlich-rueckblick.js';
  import { CHALLENGES_KEY, challengesOf, freshDone } from '../lib/challenge.js';
  import WearToday from '../lib/home/WearToday.svelte';
  import AbCard from '../lib/abfragen/AbCard.svelte';
  import { stampOf } from '../lib/abfragen.js';
  import HomeWindow from '../lib/home/HomeWindow.svelte'; // Noah 19.10.2026: the evening before a trip, the Wochenrückblick
  import { tripToday } from '../lib/home/ruhig.js';
  import { quietHome, ops } from '../lib/bedienung.svelte.js';
  import { mundartFor } from '../lib/home/mundart.js'; // «Wetter-Sprüche auf Mundart» (Idee 27)
  import HeuteBild from '../lib/home/HeuteBild.svelte'; // «Paket G»: the drawn landscape on top
  import { bildOf, moodOf } from '../lib/home/heutebild.js';
  import { Hand, X, Flower2, Bike as BikeIcon, Check } from '@lucide/svelte';
  import { flowQuery, seedIfNeeded } from '../lib/flow/data.svelte.js';
  import { flowStates } from '../lib/flow.js';
  import { isMedAct } from '../lib/flow/hobby/medstart.js';
  import { MERKEN_KEY } from '../lib/merkendb.js';
  import { SP_KEY, prefsOf as spPrefsOf, dueToday as spDueToday, teamSessions } from '../lib/spielerplus.js';
  import { LISTS_KEY } from '../lib/ownlists.js';
  import { TRELLO_KEY, dueInTrello } from '../lib/trello.js';
  import { backClose } from '../lib/ui/backclose.js';
  import { unitsOf as trelloUnits } from '../lib/trello/client.svelte.js';
  import { readAll } from '../lib/sharedread.js';

  /* ---------- the records ---------- */
  const tripsQ = liveQuery(() => readAll(db, 'trips'));
  const itemsQ = liveQuery(() => db.items.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const visitsQ = liveQuery(() => readAll(db, 'visits'));
  const bagsQ = liveQuery(() => db.containers.toArray());
  const tasksQ = liveQuery(() => readAll(db, 'maintenance'));
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const notesQ = liveQuery(() => readAll(db, 'notes'));
  const ridesQ = liveQuery(() => db.rides.toArray());
  const learnQ = liveQuery(() => db.learnings.toArray());
  // AU1 «Ausrüstung» 4a (Noah 15.10.2026): the care due of the main equipment is a row of «Important today»
  const mainLogQ = liveQuery(async () => ((await db.items.filter((i) => !!i.main).count()) ? readAll(db, 'flowLog') : []));
  const NEWS_OFF_KEY = 'homeNewsOff'; // P6 H1: «New» on top taken away for this version
  const SKEYS = [FIRST_KEY, DREAMS_KEY, MERKEN_KEY, LISTS_KEY, TRELLO_KEY, WALL_TIME_KEY, 'riderWeightG', TEMPLATES_KEY, USAGE_KEY, LAYOUT_KEY, WALL_KEY, 'userName', NAME_ASKED_KEY, MILESTONE_KEY, SETS_KEY, HOME_PLACE, TIPS_KEY, PACE_KEY, CHALLENGES_KEY, 'homeHintLongPress', INTRO_KEY, COMPASS_KEY, WEG_KEY, WEIGH_KEY, NEWS_OFF_KEY, SECTIONS_KEY, AREAS_KEY, ORDER_KEY, HABITS_KEY, ROWS_KEY, SP_KEY, WEEKPLAN_KEY, WEEKLOG_KEY, TRAINING_PLAN_KEY];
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
  // «Tempo» (Noah 30.11.2026): read every store in one go. `a && b` only subscribes to `b` once `a` has answered, so the ten reads queued up one after the other
  const loaded = $derived([$tripsQ, $itemsQ].every(Boolean));
  // the three stores under the rows of «Up now» (bags, learnings, the care log) are part of it: without them the calm hints would come one after the other
  // after the first paint and the list would grow under the reader's eyes (JR1)
  const ready = $derived([$tripsQ, $itemsQ, $bikesQ, $visitsQ, $tasksQ, $debriefsQ, $setQ, $metaQ, $notesQ, $ridesQ, $bagsQ, $learnQ, $mainLogQ].every(Boolean));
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
  let calmDay = $state(false);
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
  // «Update-Fenster» (Noah 30.11.2026 «1b»): the card under the chips is gone; after an update one window opens by itself on any page (know/NeuFenster.svelte, App.svelte)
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
  // «Der Tourtag» (Noah 19.12.2026 «1-5a», Frage 4; with the Heute thread): on the day of a ski tour the block SkiTourtag names it on top, so
  // «My tour» and its picture give way for that trip and the rules that hang on tourOnce treat the tour as shown. Reads only trips and today.
  const skiOwnsTour = $derived(loaded && !!bildTrip && skiTourToday(trips, today)?.id === bildTrip.id);
  const bild = $derived(bildTrip && !skiOwnsTour ? bildOf(bildTrip, today) : null);
  const shortDate = $derived(now.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }));
  const dateLine = $derived([now.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }), shortPlace(place?.name)].filter(Boolean).join(' · '));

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
  // the hours with a decimal point («2.5 h», Noah «a» 14.12.2026: point everywhere, times «h» and «min»)
  const hrs = (n) => num(n);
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
      const weather = w && trip.wxFrom === 'forecast' && place?.name ? t('{weather} (forecast {place})', { weather: w, place: shortPlace(place.name) }) : w;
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
  const focus = $derived(loaded ? todayFocus(trips, debriefs, today, $ridesQ ?? null) : null);
  // TZ-2 «Fest nach der Fahrt» (mockup TZ2 Heute): a trip whose date passed but was never ended asks
  // «Bist du gefahren?» (a row of its own) instead of waiting in the debrief row; a reopened trip does
  // not wait for a debrief. The card's «How was …?» of a fresh trip stays («All good» says you rode).
  const states = $derived(loaded && $ridesQ ? tripStates(trips, { debriefs, rides: $ridesQ, today }) : {});
  const heroAsks = $derived(focus?.kind === 'debrief' ? focus.trip?.id : null);
  const askTrips = $derived(trips.filter((x) => x.id !== heroAsks && asksRide(states[x.id])).sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? '')));
  const waitTrips = $derived(trips.filter((x) => !waitsForAnswer(states[x.id]) && !states[x.id]?.reopened));
  const lead = $derived(focus?.trip ?? null);
  const next = $derived(nextTrip(trips, today));
  // «Favoriten mit Leben» (Noah 27.11.2026 «1, 2, 3, 4», point 1): the quiet line on a favourite card of the packing page and of a bike's care page
  const favLive = $derived({ packed: packedOf(next, itemsById, nameOf), packedId: next?.id ?? null, trips: (allTrips ?? []).map((x) => ({ id: x.id, startDate: x.startDate, days: x.days })), bikes, visits, today });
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
  /** «Erst ansehen? Mit Beispielen füllen» (Noah «3a» 07.12.2026): the examples from «Starte hier» */
  // «Welche Sportart zuerst?» (Noah «1a» 01.01.2027): the first new trip of «Starte hier» opens in the sport named in the welcome window
  function firstTrip() {
    const sport = S[FIRST_KEY]?.sports?.[0];
    if (sport) newTrip('standard', sport);
    else openNew('list');
  }
  async function fillFirst() {
    const value = await fillExamples(db, today, interestsOf(S[FIRST_KEY]?.interests));
    sayExamples(value);
  }
  const emptyDevice = $derived(showFirst && !steps.bike && !steps.gear && !steps.trip && !wallAnyway && !S[WALL_KEY]);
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
    // «Ruhige Karten» (Noah «1-5a» 01.01.2027): a new person without any backup is asked by the calm card first, the red line comes after 14 days
    if (newcomerQuiet(S[FIRST_KEY]?.at, $metaQ.last, localDay())) return { ...b, due: false };
    return backupAfterTrip($metaQ.last, debriefs) ? { ...b, due: true, afterTrip: true } : b;
  });
  // Backup-Ordner (Noah 31.10.2026 «1a»): the browser asks again for the right to write after a restart;
  // until the click the folder backup writes nothing, so Today says it and offers the one tap
  let folderNeedsOk = $state(false);
  let folderName = $state('');
  let folderState = $state('unknown');
  $effect(() => {
    $metaQ; // re-check when the stored folder changes
    if (!folderBackupSupported) return;
    folderStatus(db).then((f) => {
      folderNeedsOk = f.state === 'needs-ok';
      folderName = f.name ?? '';
      folderState = f.state;
    }).catch(() => {});
  });
  // «Nothing saved outside the app» (Noah «1-4a» 18.12.2026): only on a phone (touch or narrow), see zustand.js
  const onPhone = typeof matchMedia === 'function' && matchMedia('(pointer: coarse), (max-width: 700px)').matches;
  async function pickFolder() {
    try {
      await chooseFolder(db);
      folderState = 'on';
      say(t('Done: the app now writes the newest backup into your folder.'));
    } catch (err) {
      if (err?.name !== 'AbortError') say(t('That folder did not work. Choose another one: some system folders are not allowed.'));
    }
  }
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
  const zustand = $derived(zustandRows({ storage: space, keep, sync: autoSync, health: autoSync.health, hasData: items.length + allTrips.length > 0 && !$demoQ, folder: { supported: folderBackupSupported, state: folderState === 'unknown' ? 'on' : folderState, phone: onPhone } }, { keepNow: keepNow, folderNow: pickFolder, syncNow: () => runSync(), onlyOne: () => db.meta.put({ key: 'syncNudge', off: true, at: new Date().toISOString() }) }));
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
  const meineCard = $derived(bildTrip && !skiOwnsTour ? meineTour(bildTrip, { today, debriefDone: debriefs.some((d) => d.tripId === bildTrip.id && d.status === 'done'), ...tourExtra }, { prep: tourPrep, ohne: careInJetzt ? ['velo'] : [] }) : null);
  // «Tour nur einmal» (Noah 17.11.2026 «1-5a»): while «My tour» is on Today, the sentence, the chip and «Your moment» do not say the same about the same tour
  // the picture sits in the card «My tour» while that card names the tour (Noah 17.11.2026 «1-5a», step 3)
  const bildInCard = $derived(!!ops.heutebild && !!bild && on('meinetour') && !!meineCard);
  const tourOnce = $derived((on('meinetour') && !!meineCard && !!bildTrip) || skiOwnsTour);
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
    // «Bist du gefahren?» (Noah 21.12.2026 «1b 2d 3a 4b»): EVERY trip whose date passed without an answer asks, each with its own row (FrageTour.svelte);
    // until «Yes» it does not count as ridden (tripstate.js). After 14 days the app stops asking (the trip page says «Not confirmed»)
    for (const askT of askTrips) rows.push({ key: `ride:${askT.id}`, tone: 'warn', st: 'plan', frage: askT, text: hasBike(askT) ? t('{title} ({date}): date passed. Did you ride?', { title: askT.title, date: shortDay(askT.startDate) }) : t('{title} ({date}): date passed. Did you go?', { title: askT.title, date: shortDay(askT.startDate) }) });
    if (folderNeedsOk && !$demoQ) rows.push({ key: 'folderok', tone: 'warn', text: t('The backup folder «{name}» waits for your OK.', { name: folderName }), hint: `${t('One tap, the folder stays.')} ${t('Tip: in Chrome choose «Allow on every visit» so it asks less often.')}`, act: { label: t('Allow backup'), run: allowFolder }, short: t('Backup folder needs OK') });
    rows.push(...zustand);
    // Noah 08.11.2026 «1-5 a»: «noch kein Backup» and «Daten aus dem Backup vom …» are two lines (backuprows.js)
    rows.push(...backupRows({ backup, from: $metaQ?.imp?.from ? new Date($metaQ.imp.from).toLocaleDateString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '', backupNow }));
    rows.push(...careRows.filter((r) => r.tone === 'bad'));
    if (prep) rows.push({ key: 'prep', tone: prep.overdue ? 'bad' : 'warn', text: eventPrepLine(prep), act: { label: t('Tick off in the trip'), href: '#/pack', prep: next.id } });
    rows.push(...careRows.filter((r) => r.tone !== 'bad'));
    for (const d of dueCare(equipmentRows(items, { trips: allTrips, log: $mainLogQ ?? [], today })).slice(0, 2)) rows.push({ key: `main:${d.row.item.id}:${d.care.id}`, tone: 'warn', text: t('{name}: {care}', { name: nameOf(d.row.item), care: t(d.care.name) }), act: { label: t('View|care'), href: `#/equipment?item=${encodeURIComponent(d.row.item.id)}` } });
    // «Tour nur einmal» (Noah «3a» 08.12.2026): while «My tour» names the tour, a second tour of today is only a number with a link here (one tour: the link to its step, more: the trips)
    if (tourOnce && alsoToday.length) rows.push({ key: 'also', tone: 'info', text: tn(alsoToday.length, '{n} more tour today.', '{n} more tours today.'), act: alsoToday.length === 1 ? { label: t('Open the trip'), href: stepHere(alsoToday[0]).href, trip: alsoToday[0].id } : { label: t('Open the trips'), href: '#/trips' } });
    else for (const x of alsoToday) rows.push({ key: `also:${x.id}`, tone: 'info', text: `${t('Also today: {title}', { title: x.title })}${x.bike ? ` · ${x.bike}` : ''}`, act: { label: t('Open the trip'), href: stepHere(x).href, trip: x.id } });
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
    // rows that dock themselves (lib/home/heute/jetzt/*.js, «rows(h)»): they stand with the others and are sorted, hidden and put off like them
    rows.push(...dockedRows(heuteState));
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
    // «Immer so?» (UX mutiger, Probe 5): a question (ask) comes right after the urgent rows, so it is seen and not behind «Show all»
    const rk = (r) => (r.frage ? 2.2 : r.ask ? 2.5 : rank[r.tone]);
    return uniq.map((r, i) => ({ r, i })).sort((a, b) => rk(a.r) - rk(b.r) || a.i - b.i).map((x) => x.r);
  });
  // Gesamttest 20.10.2026 (Noah «5a»): milestones and challenges are a quiet line of their own;
  // «Heute wichtig» keeps only what is to be done
  // «Gut gemacht» (Noah 20.10.2026 «5a»: one quiet line): only the first congratulation shows
  const cheers = $derived(allImportant.filter((r) => r.tone === 'party').slice(0, 1));
  // Noah 30.11.2026 «3a» (Gesamttest: «Heute sind 4 Dinge dran» meinte Technik): what the app needs for itself (backup, browser space, sync, inbox) waits under Ich › «Wartet auf dich», not in
  // «Jetzt dran». Only when something urgent waits (no backup, changes not sent) Heute shows one quiet line (`appWait`).
  const isAppRow = (r) => r.key === 'backup' || r.key === 'backupfrom' || r.key === 'inbox' || String(r.key).startsWith('z:');
  const important = $derived(allImportant.filter((r) => r.tone !== 'party' && !isAppRow(r)));
  // «Phone nearly full» (Noah «2a» 19.12.2026) goes first: it says why the backup matters now
  const appUrgent = $derived(allImportant.filter((r) => r.key === 'backup' || r.key === 'z:unsent' || r.key === 'z:low' || (r.key === 'z:folder' && !backup.due)).sort((a, b) => (b.key === 'z:low') - (a.key === 'z:low')));
  const appWait = $derived(appUrgent.length ? { text: appUrgent[0].short ?? appUrgent[0].text, more: appUrgent.length - 1, href: '#/me' } : null);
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
  let rowsOpen = $state(false); // the window «Which rows in Up now?» (lib/home/RowsSheet.svelte)
  async function laterRow(r) {
    const before = $state.snapshot(S[ROWS_KEY] ?? null);
    await db.settings.put({ key: ROWS_KEY, value: putOff(before, r, today) });
    if (ops.immerso) await db.settings.put({ key: IMMER_KEY, value: noteLater((await db.settings.get(IMMER_KEY))?.value, kindOf(r), today) });
    say(t('Hidden for a week: {text}', { text: String(r.short ?? r.text).slice(0, 60) }), () => db.settings.put({ key: ROWS_KEY, value: before }));
  }

  /* ---------- «Heute neu» A «Ein Blick» (Noah 20.10.2026 10:14 «1A 2 … 3a 4a 5b») ---------- */
  // «Up now»: the round (when it waits), meditation and the idea for today first, then what is due (important)
  let abAsk = $state(false); // set → AbCard opens its window again
  let abDue = $state(0); // how many questions the window of AbCard can show right now (0: it would not open)
  const medQ = $derived(flowQuery(today));
  const nachtragActs = $derived($medQ ? flowStates($medQ.acts, $medQ.log, today, $medQ.tripDays).filter((x) => !x.resting).map((x) => x.act) : []);
  const medSt = $derived($medQ ? (flowStates($medQ.acts, $medQ.log, today, $medQ.tripDays).find((x) => isMedAct(x.act) && !x.act.paused) ?? null) : null);
  let medOpen = $state(false);
  // Noah 30.11.2026 «2a»: the meditation stands once on Heute, in «Für heute» (variant C, docs/decisions/fuer-heute.md); its card, its tile and its row leave the rest
  const medInFuer = $derived(ready && !emptyDevice && !!medSt);
  // «Jede Sache nur einmal» (Noah 07.12.2026, Gesamtklicktest mit echtem Backup, docs/decisions/heute-einmal-sagen.md): where a fact has its one place on Heute, the other
  // tiles leave it out while that place is on Heute. The minutes of the challenge «Draussen» stand in the line of the card «Für heute» (it shows under the same condition as
  // FuerHeute.svelte); the care points of the bikes stand in «Jetzt dran» (only a row of a bike that is due counts).
  const draussenInZeile = $derived(ready && !emptyDevice);
  const careInJetzt = $derived(ready && !emptyDevice && onWall.has('important') && careRows.some((r) => /^(care|chain):/.test(String(r.key)) && !isHidden(r, S[ROWS_KEY], today))); // reads careRows, not upRows: the tour card reads it too (no loop)
  // the ready activities (meditation …) are written on the first start, as the tile «Im Flow» did before
  $effect(() => {
    if ($medQ) seedIfNeeded($medQ);
  });
  const nowRows = $derived.by(() => {
    if (!ready) return [];
    const rows = [];
    // Fragen an dich selbst, ein Weg (Noah 01.12.2026 «1-9», Punkt 7): the round has ONE door on Heute, «Weitere Fragen» in the question strip (no check row here any more)
    // «Heute neu» N2: with the Aktiv tiles the meditation stands in «Für heute» too
    if (medSt && !medInFuer && !medSt.todayDone && !night && !on('acts')) rows.push({ key: 'med', tone: 'now', ic: Flower2, text: t('Meditation, like last time'), act: { label: t('Start|meditation'), run: () => (medOpen = true) } });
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
  // «Immer so?» (Probe 5): the question stands only where there is room, never in front of a to-do that would slide behind «Show all»
  const upRows = $derived(withRoom([...nowRows, ...hereRows.filter((r) => r.tone !== 'quiet')]));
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
  // «Heute frei anordnen» (Noah 14.12.2026 «1-5a»): with an own order (setting homeOrder) the parts are drawn by Teile.svelte in that one list; a tile the person hid
  // no longer counts as «on Heute» (the rules «every thing once» then show the thing at its other place). `ordPending` holds a change until the database has it.
  let ordPending = $state(null);
  const ordStored = $derived(ordPending ? ordPending.cfg : (S[ORDER_KEY] ?? null));
  const ordCfg = $derived(isCustom(ordStored) ? normOrder(ordStored) : null);
  const ordHiddenTiles = $derived((ordCfg?.hidden ?? []).filter(isTileId).map(partName));
  $effect(() => {
    if (ordPending && JSON.stringify(S[ORDER_KEY] ?? null) === JSON.stringify(ordPending.cfg)) ordPending = null;
  });
  const onWall = $derived(new Set(wall.filter((x) => !ordHiddenTiles.includes(x.id)).map((x) => x.id)));
  const on = (key) => onWall.has(key);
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
  // «Traum der Woche» (Noah 07.11.2026 «1a … 3a»): the dream that fits now; the tile stays away while none does, and while no tour is planned the card «Vorschlag des Tages» says it (Noah «1-5a» 02.01.2027)
  const dreamWxQ = liveQuery(async () => (await db.meta.get(DREAM_WX)) ?? null);
  const wochen = $derived(ready ? wochentraum(S[DREAMS_KEY], place, $dreamWxQ ?? null, today) : null);
  $effect(() => {
    // the forecast for the place of the dream: kept for 3 hours, only when the tile can show
    if (!ready || !onWall.has('wochentraum')) return;
    const ds = candidates(S[DREAMS_KEY], today);
    if (ds.length) refreshDreamWx(db, ds, place).catch(() => {});
  });
  // «Tour nur einmal», step 3b (Noah 17.11.2026 «1-5a»): the big trip card is away while «My tour» says the same tour (one trip, no debrief question, no route profile)
  // Noah 30.11.2026 «2a» (Gesamttest: «die Tour zweimal»): one tour card on Heute also with several tours; the others are one quiet line in «Meine Tour»
  const tripMerged = $derived(tourOnce && !!shown && shown.id === bildTrip?.id && !ask); // the route's profile moved into «My tour» (closed line «See the route», Noah «2a» 29.12.2026); before, a tour with a route kept its second card
  const moreTours = $derived(Math.max(0, cardTrips.length - 1));
  // «Nachts ruhig» (Noah «1-5a» 05.12.2026, impeccable Heute, Frage 4a): from 22 to 5 o'clock the day card, «Weight this week?» and «Swim or sauna today?» wait for the morning;
  // at night «Heute abhaken», meditation and sleep stay (customising still shows them)
  const quiet = $derived([...(night ? ['daycard', 'weighin', 'suggest'] : []), ...(upEmpty && on('body') ? ['important'] : []), ...(tripMerged ? ['trip'] : []), ...(weighOn ? [] : ['weighin']), ...(vo2On ? [] : ['vo2max']), ...(wochen && (bildTrip || meineCard) ? [] : ['wochentraum']), 'discover', ...(meineCard ? [] : ['meinetour']), ...(momentOnce ? ['moment'] : [])]);
  const shownWall = $derived(joinFlow(tripUp(hideTiles(wall, [...hiddenTiles, ...quiet, ...ordHiddenTiles]), !!near)));
  // Paket Q #74 (Noah 19.10.2026 «4a»): the wall follows the time of day
  const timeOn = $derived(S[WALL_TIME_KEY] !== false);
  // «Heute ruhiger» (Noah 26.10.2026 «3a»): the tiles in areas with a heading; a suggestion
  const secOn = $derived(S[SECTIONS_KEY] !== false);
  const areasCfg = $derived(S[AREAS_KEY] ?? null);
  const timeWall = $derived(byTime(shownWall, now.getHours(), timeOn));
  // «Heute abhaken» right under the chips (Noah 23.11.2026 «1a 2a»): not in the wall then, so the cards above the wall (adventure, ideas, news …) stand under it.
  // A wall without it shows nothing here.
  const hakenTop = $derived(ready && !emptyDevice && on('haken'));
  // «Favoriten» (Noah 27.11.2026 «1-5a», 1a; Noah 29.11.2026 «b»: under «Heute abhaken»); same way: not in the wall then, a tile of the wall otherwise
  const pinsTop = $derived(ready && !emptyDevice && on('pins'));
  const wallTiles = $derived(timeWall.filter((x) => !(hakenTop && x.id === 'haken') && !(pinsTop && x.id === 'pins')));

  /* ---------- «Heute frei anordnen» (Noah 14.12.2026 «1-5a», docs/decisions/heute-anordnen.md): one order for blocks and tiles ---------- */
  // own order: Heute draws the parts under the greeting as one list (Teile.svelte); not while customising the old way and not on an empty device
  const custom = $derived(!!ordCfg && ready && !emptyDevice);
  const partDefaults = $derived(defaultParts(BLOCK_LIST, hideTiles(wall, hiddenTiles), areasCfg));
  // without an order of the person the list shows the app's own order, with what stood under «Mehr» hidden (the first change stores it)
  const ordBase = $derived(ordCfg ?? startOrder(partDefaults.ids, partDefaults.more));
  const arr = $derived(arrange(partDefaults.ids, ordBase));
  // a tile part also carries its sizes (the row of the window shows them when it is opened): what «Customise the start page» did with a tap on a tile
  const partRow = (id) => {
    const tid = isTileId(id) ? partName(id) : null;
    const cur = tid ? wall.find((x) => x.id === tid) : null;
    return { id, ...infoOf(id), ...(cur && TILE[tid]?.sizes?.length > 1 ? { sizes: TILE[tid].sizes, size: cur.size } : {}) };
  };
  const ordSize = (id, size) => saveWall(resizeTile(wall, partName(id), size));
  const listTiles = $derived(hideTiles(wall, [...hiddenTiles, ...quiet]));
  let arrangeOpen = $state(false);
  let menuId = $state(null); // the part whose short menu is open (a right click or a long press on a part, TeilMenu)
  const ordWrite = (cfg) => {
    const rec = orderRecord(cfg);
    ordPending = { cfg: rec };
    return db.settings.put({ key: ORDER_KEY, value: rec });
  };
  const ordMove = (id, dir) => ordWrite(moveStep(partDefaults.ids, ordBase, id, dir));
  const ordEdge = (id, edge) => ordWrite(moveEdge(partDefaults.ids, ordBase, id, edge));
  const ordHide = (id) => ordWrite(hidePart(partDefaults.ids, ordBase, id));
  const ordShow = (id) => ordWrite(showPart(partDefaults.ids, ordBase, id));
  async function ordReset() {
    const before = S[ORDER_KEY] ?? null;
    ordPending = { cfg: null };
    await db.settings.delete(ORDER_KEY);
    if (before)
      say(t('Heute is back in its own order.'), async () => {
        ordPending = { cfg: before };
        await db.settings.put({ key: ORDER_KEY, value: before });
      });
  }
  const toggleTile = (id) => saveWall(onWall.has(id) ? removeTile(wall, id) : addTile(wall, id));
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
    if (!introDue({ value: S[INTRO_KEY], updated: !!newsUpdate, play: !!$demoQ, hush })) return;
    const id = setTimeout(() => {
      const onToday = /^#?\/?(\?.*)?$/.test(location.hash);
      if (onToday && !document.querySelector('dialog[open]')) introOn = true;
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

  // «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026): once Heute is quiet, the pulse of the watch is fetched for the ticks of the last days that miss it (the meditation
  // sessions too), at most every 10 minutes and only when the watch gave data lately. Nothing on this page waits for it and nothing shows here: the pulse stands on the
  // pages of the ticks and in the list «Alle Aktivitäten».
  $effect(() => {
    if (!loaded) return;
    const id = setTimeout(() => {
      Promise.all([import('../lib/flow/tickpuls.js'), import('../lib/health.js')])
        .then(([m, h]) => m.autoRunQuiet(db, { call: h.call, today }))
        .catch(() => {});
    }, 4000);
    return () => clearTimeout(id);
  });

  // Heute in Bausteine (Noah 29.11.2026 «a»): the shared state the blocks in lib/home/heute/bausteine read (getters, read-only)
  const heuteState = {
    get today() { return today; },
    get now() { return now; },
    get ready() { return ready; },
    get loaded() { return loaded; },
    get custom() { return custom; },
    get hello() { return hello; },
    get userName() { return S.userName ?? ''; },
    get shortDate() { return shortDate; },
    get dateLine() { return dateLine; },
    get wx() { return wx; },
    get mundart() { return mundart; },
    get place() { return place; },
    get next() { return next; },
    get tourOnce() { return tourOnce; },
    startQuick,
    openWear: () => (wearOpen = true),
    get night() { return night; },
    get emptyDevice() { return emptyDevice; },
    get trips() { return trips; },
    get debriefs() { return debriefs; },
    get debriefsLoaded() { return !!$debriefsQ; },
    get due() { return due; },
    get notes() { return notes; },
    get fc() { return fc; },
    get todos() { return S[MERKEN_KEY] ?? []; },
    get spDue() { return spDue; },
    get on() { return on; },
    get favLive() { return favLive; },
    get pinsTop() { return pinsTop; },
    get hakenTop() { return hakenTop; },
    get sentence() { return sentence; },
    jumpTo,
    get continueCardId() { return tripMerged ? bildTrip?.id ?? null : on('trip') ? cardTrips[0]?.id ?? null : null; },
    get kmRowUnderWall() { return timeWall.some((x) => x.id === 'trip' && x.size === 'l'); },
    get timeOn() { return timeOn; },
    get secOn() { return secOn; },
    get areasCfg() { return areasCfg; },
    get timeWall() { return timeWall; },
    openArrange: () => (arrangeOpen = true),
    act,
    get backingUp() { return backingUp; },
    get calmRows() { return calmRows; },
    get cheers() { return cheers; },
    get cleanAsk() { return cleanAsk; },
    cleanTests,
    get medQ() { return medQ; },
    get nachtragActs() { return nachtragActs; },
    get notice() { return notice; },
    get quick() { return quick; },
    get tests() { return tests; },
    undoNotice,
    say,
    undoQuick,
    get upRows() { return upRows; },
    cancelClean: () => (cleanAsk = false),
    openRowsSheet: () => (rowsOpen = true),
    allGood,
    get ask() { return ask; },
    get bars() { return bars; },
    get cardIdx() { return cardIdx; },
    get cardTrips() { return cardTrips; },
    get cd() { return cd; },
    go,
    get isLead() { return isLead; },
    get left() { return left; },
    get meta() { return meta; },
    get openSteps() { return openSteps; },
    get prof() { return prof; },
    get sched() { return sched; },
    get shownState() { return shownState; },
    slim,
    get startLine() { return startLine; },
    get stepNow() { return stepNow; },
    get S() { return S; },
    get allTrips() { return allTrips; },
    get backup() { return backup; },
    get badges() { return badges; },
    get bikes() { return bikes; },
    get bild() { return bild; },
    get bildInCard() { return bildInCard; },
    get bildTrip() { return bildTrip; },
    get careRows() { return careRows; },
    get debrief() { return debrief; },
    demoQ,
    get evening() { return evening; },
    fnSub,
    get focus() { return focus; },
    hrs,
    get important() { return important; },
    get items() { return items; },
    get itemsById() { return itemsById; },
    get meineCard() { return meineCard; },
    get milestones() { return milestones; },
    get momentOnce() { return momentOnce; },
    newTile,
    get newsDays() { return newsDays; },
    nextBike,
    get onWall() { return onWall; },
    get packed() { return packed; },
    ridesQ,
    get roundOpen() { return roundOpen; },
    runFn,
    get seriesParty() { return seriesParty; },
    get showFirst() { return showFirst; },
    // «Starte hier» stands under the greeting and the idea row and goal card wait (Noah «1a» 07.12.2026): only for someone who came for trips and gear;
    // whoever picked only «Tick off every day» in the welcome window keeps them (their «Starte hier» never ends with a first trip)
    get firstQuiet() { return showFirst && wantsTours(S[FIRST_KEY]?.interests); },
    get shown() { return shown; },
    get shownWall() { return shownWall; },
    stepHere,
    get suggestion() { return suggestion; },
    get tasks() { return tasks; },
    get tipUsed() { return tipUsed; },
    get tomorrowTrip() { return tomorrowTrip; },
    get tripMerged() { return tripMerged; },
    get moreTours() { return moreTours; },
    get medInFuer() { return medInFuer; },
    get draussenInZeile() { return draussenInZeile; },
    get careInJetzt() { return careInJetzt; },
    get calmDay() { return calmDay; }, // the card «Für heute» says today asks for calm (rest or easy): the lines that push to training keep quiet (Noah «2a» 02.01.2027)
    setCalmDay(v) { calmDay = !!v; },
    get hasPlace() { return !!place; }, // a home place is set (the day card says «loads when online» instead of «set your home place»)
    get appWait() { return appWait; },
    get tripsDone() { return tripsDone; },
    get used() { return used; },
    get visits() { return visits; },
    get weight() { return weight; },
    get wochen() { return wochen; },
    get abDue() { return abDue; },
    askRound: () => (abAsk = true),
    openHabits: () => (habitsOpen = true),
    markWeighed: () => (weighedNow = true),
    dropTile: (id) => saveWall(removeTile(wall, id)),
  };
  setHeute(heuteState);

</script>

<!-- 2. the next trip -->

<!-- 4. Important today and Tried it yet? -->

<!-- v0.94.0 «Kachel-Wand»: what each tile shows (lib/home/tiles.js) is the component Kacheln (lib/home/heute); the trip card and «Up now» are still drawn here -->
<!-- «Kachel-Wand»: what each tile shows is the component Kacheln (lib/home/heute); the trip card and «Up now» are components of their own too -->
{#snippet tileS(x)}<Kacheln {x} />{/snippet}
<!-- «Starte hier» (Noah 23.11.2026 «1-5a», V2): a new user: one main button, the three steps as a line, the tour, the sample race and a backup as quiet lines.
     Noah «1a» 07.12.2026: it stands in the greeting band, directly under the chips, while the app is new (the idea and the goal cards wait: ZieleKarte, IdeenZeileBlock) -->
{#snippet startHier()}<StartHier {steps} focus={S[FIRST_KEY]?.interests ?? null} canFill={S[FIRST_KEY]?.choice !== 'examples'} onbike={wantBike} onitem={() => addItem()} ontrip={firstTrip} ondata={openData} ontour={startStaerken} onfill={fillFirst} />{/snippet}

<div class="home">
  <PullRefresh />
  <!-- «Abschnitte» (Noah «d» 08.12.2026): the calm line «Sections ▾» is a block of its own right under the greeting (bausteine/AbschnitteZeile.svelte) -->
  <!-- «Paket G» (Noah 03.11.2026 «a»): the drawn landscape with the next trip and its countdown, on top; a switch in Ich › Darstellung › Bedienung takes it away -->
  {#if ops.heutebild && bild && !bildInCard}<HeuteBild trip={bildTrip} line={bild} mood={moodOf(now.getHours(), wx?.dry === false)} weather="" href={stepHere(bildTrip).href} onopen={() => openTrip(bildTrip.id)} />{/if}
  <!-- «Heute neu» A (Noah «5b»): «New in …», the tip of the week and «Connect Strava» live under Ich only -->
  <!-- HG1 2a: the greeting always first on Today, the evening before a trip too; the Vorabend line follows -->
  <Gruss first={showFirst ? startHier : null} />
  <!-- the rows under the greeting (photo, «Weitermachen», due today, bag, week review, new today, Gemeinden, adventure) are blocks of their own: lib/home/heute/bausteine, place «unter-gruss» -->
  <Bausteine slot="unter-gruss" />

  <Bausteine slot="vor-abfrage" />
  <!-- AB3 «Deine Abfragen» (replaces SN2l): what is due now, a calm card under the greeting -->
  {#if ready}<AbCard {today} bind:busy={roundOpen} bind:ask={abAsk} bind:due={abDue} />{/if}
  <!-- Fenster (Noah 19.10.2026 «1a 3a»): the evening before a trip and Sunday's review, only after the round window -->
  {#if ready}<HomeWindow now={stampOf(now)} trips={allTrips} {itemsById} name={nameOf} blocked={roundOpen || showFirst || touring} />{/if}
  <!-- «App-Wartung» (Noah 13.10.2026): one calm line when a key runs out, a link fails or Strava's limit is near -->
  <MaintHint blocked={stravaCard} bind:shown={maintHint} />
  <Bausteine slot="vor-wand" />
  <!-- v0.127.0 A-U2 (mockup «Laden»): calm placeholders until Today has read its data, then the wall -->
  {#if ready && emptyDevice}
    {#if emptyTiles.length}<Wall tiles={emptyTiles} body={tileS} sections={secOn} areas={areasCfg} onedit={() => (arrangeOpen = true)} onadd={() => (catalogOpen = true)} />{/if}
    <!-- what is due today never hides (rule 11), also with a calendar and nothing else: without the body tile it stands here -->
    {#if !emptyTiles.some((x) => x.id === 'body')}<DueToday todos={S[MERKEN_KEY] ?? []} {today} care={careInJetzt ? 0 : due.points} sp={spDue} />{/if}
    <p class="muted emptywall" data-empty-wall>{t('Everything else (body, up now, weather) shows up as soon as you have data.')} <button type="button" class="linkq" onclick={() => (wallAnyway = true)}>{t('Show everything now')}</button></p>
  {:else if custom}<Teile ids={arr.shown} tiles={listTiles} body={tileS} onmenu={(id) => (menuId = id)} />
  {:else if ready}<Wall tiles={wallTiles} body={tileS} sections={secOn} areas={areasCfg} onedit={() => (arrangeOpen = true)} onadd={() => (catalogOpen = true)} />
  {:else}<Skeleton kind="home" rows={2} />{/if}
  <Bausteine slot="nach-wand" />
  <!-- SV1 «Strava verbinden» (Noah 13.10.2026): until Strava is connected on this device, one card;
       0.155.0 HN4: at the very bottom, under the wall (was on top) -->

  <Ende />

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
{#if medOpen && medSt}{#await import('../lib/flow/MedStartSheet.svelte') then { default: MedStartSheet }}<MedStartSheet st={medSt} {today} onclose={() => (medOpen = false)} />{/await}{/if}
{#if rowsOpen}<RowsSheet {today} cfg={S[ROWS_KEY] ?? null} onclose={() => (rowsOpen = false)} />{/if}
{#if habitsOpen}{#await import('../lib/home/HabitsSheet.svelte') then { default: HabitsSheet }}<HabitsSheet {today} cfg={S[HABITS_KEY] ?? null} onclose={() => (habitsOpen = false)} />{/await}{/if}
{#if menuId && arr.shown.includes(menuId)}<TeilMenu part={partRow(menuId)} first={arr.shown[0] === menuId} last={arr.shown.at(-1) === menuId} onup={(id) => ordMove(id, -1)} ondown={(id) => ordMove(id, 1)} ontop={(id) => ordEdge(id, 'top')} onhide={ordHide} onmore={() => (arrangeOpen = true)} onclose={() => (menuId = null)} />{/if}
{#if arrangeOpen}<HeuteListe shown={arr.shown.map(partRow)} hidden={arr.hidden.map(partRow)} custom={!!ordCfg} onmove={ordMove} onedge={ordEdge} onhide={ordHide} onshow={ordShow} onreset={ordReset} onsize={ordSize} onadd={() => ((arrangeOpen = false), (catalogOpen = true))} userName={S.userName ?? ''} onname={(n) => db.settings.put({ key: 'userName', value: n })} showHabits={timeWall.some((x) => x.id === 'meditation')} onhabits={() => ((arrangeOpen = false), (habitsOpen = true))} onrows={() => ((arrangeOpen = false), (rowsOpen = true))} areasCfg={areasCfg} areaTiles={secOn && !ordCfg ? timeWall : null} onclose={() => (arrangeOpen = false)} />{/if}
{#if catalogOpen}<TileCatalog on={onWall} hidden={hiddenTiles} ontoggle={toggleTile} onclose={() => (catalogOpen = false)} />{/if}
<dialog data-backdrop="own" class="sheet wear" bind:this={wearDlg} use:backClose onclose={() => (wearOpen = false)} onclick={(e) => e.target === wearDlg && (wearOpen = false)} aria-label={t('What do I wear?')}>
  <div class="wh"><button type="button" class="btn sm" onclick={() => (wearOpen = false)}>{t('Close')}</button></div>
  {#if wearOpen}
    <WearToday {items} {trips} edit />
    <p class="muted wnote">{t('Your clothes for the coldest hour of a ride at your home place, from the wardrobe.')} <a href="#/wardrobe" onclick={() => (wearOpen = false)}>{t('Open the wardrobe')}</a></p>
  {/if}
</dialog>

<style>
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
              @media (max-width: 719px) {
    .home {
      gap: 14px;
    }
  }
  /* «Platz am Computer» (Noah «1-5a» 03.12.2026, Seite Heute): with a mouse the blocks stand one step closer (the shared step --sp-4 is 14 px there) */
  @media (min-width: 900px) and (pointer: fine) {
    .home {
      gap: var(--sp-4);
    }
  }
  .muted {
    color: var(--ink-3);
  }
        .emptywall {
    margin: var(--sp-3) 0;
  }
    .linkq {
    min-height: var(--tap);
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

                            </style>
