<script>
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  /**
   * «Tourenvorschläge» (Noah 05.11.2026 «a b, Mockup ja», «1a 2a 3a»), Touren › Träume › Tourenvorschläge (#/trips/vorschlaege).
   * 100 mountain bike tours from the official network «Mountainbikeland Schweiz» (swisstopo, SchweizMobil), nearest first,
   * with the filters canton, kind, start, fitness (hard at the start), skill and time, «Why this suggestion?», a height profile with the ground, and the
   * real map. The rules are in lib/vorschlaege/regeln.js (pure, tests/vorschlaege.test.js). The data (data/netz.js) loads only
   * with this page. Tours that do not fit this month (snow) stand grey in their own group, with the reason.
   * Your own data: pace (Dein Tempo), home place and your rides (for «new for you») are only read; «Not for me» and the
   * filters stay on this device. «Keep as a dream» adds the tour to Touren › Träume.
   */
  import { onMount, untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { PACE_KEY, paceOf } from '../lib/pace.js';
  import { loadActsLite } from '../lib/review/actdata.js';
  import { tempoRides } from '../lib/review/werte.js';
  import { passtMir } from '../lib/vorschlaege/passtmir.js';
  import { HOME_PLACE } from '../lib/know.js';
  import { heatLines } from '../lib/heat/heat.js';
  import { DREAMS_KEY, storeOf, newDream } from '../lib/dreams.js';
  import { saveGpx } from '../lib/gpxout.js';
    import { switchTrip } from '../lib/nav.js';
  import { planDefaults, tripFromTour, plannedOf, sourceUrl, originalOf, bikesForTour } from '../lib/vorschlaege/planen.js';
  import PlanSheet from '../lib/dreams/PlanSheet.svelte';
  import { localDay } from '../lib/localday.js';
  import { deleteWithUndo } from '../lib/ui/ask.js';
  import Empty from '../lib/ui/Empty.svelte';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import ActionRow from '../lib/ui/ActionRow.svelte';
  import { sentenceParts } from '../lib/vorschlaege/ein-satz.js';
  import Help from '../lib/ui/Help.svelte';
  import { sortTours, SORTS, SORT_NAME } from '../lib/vorschlaege/sortieren.js';
  import { tasteOf, tasteMatch } from '../lib/vorschlaege/geschmack.js';
  import MoreActions from '../lib/ui/MoreActions.svelte';
  import ShowMore from '../lib/ui/ShowMore.svelte';
  import MainBar from '../lib/ui/MainBar.svelte';
  import { backClose } from '../lib/ui/backclose.js';
  import { phone } from '../lib/media.svelte.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import SportWahl from '../lib/skivorschlaege/SportWahl.svelte';
  import CardFold, { setCardOpen } from '../lib/ui/CardFold.svelte';
  import { starsQuery } from '../lib/orte/starstore.js';
  import { starsOf } from '../lib/orte/sterne.js';
  import ProfileStrip from '../lib/map/ProfileStrip.svelte';
  import { stopsOfEinkehr, STOP_NAMES } from '../lib/map/profilkarte.js';
  import Untergrund from '../lib/vorschlaege/Untergrund.svelte';
  import Anstiege from '../lib/vorschlaege/Anstiege.svelte';
  import { MASS, massOf, withStep, massCount, massFn, massCounts, massNames } from '../lib/vorschlaege/mass.js';
  import { anstiegeOfTour } from '../lib/vorschlaege/anstiege.js';
  import Technik from '../lib/vorschlaege/Technik.svelte';
  import Stimmen from '../lib/vorschlaege/Stimmen.svelte';
  import Rast from '../lib/vorschlaege/Rast.svelte';
  import Fahrplan from '../lib/vorschlaege/Fahrplan.svelte';
  import Einkehr from '../lib/vorschlaege/Einkehr.svelte';
  import { tourOfTrip, isOwnId, tripIdOf } from '../lib/route/eigene.js'; // «Meine Route wie ein Vorschlag» (Noah «1 2 4 5» 16.12.2026)
  import Uebernachten from '../lib/vorschlaege/Uebernachten.svelte';
  import RoutePois from '../lib/route/RoutePois.svelte';
  import { einkehrNote, suggestPicks, reachHours, BITE } from '../lib/vorschlaege/einkehr.js';
  import { openAt, localParts, zurichMs } from '../lib/vorschlaege/oeffnung.js';
  import { keepForTrip } from '../lib/orte/strecke.js';
  import PasstMir from '../lib/vorschlaege/PasstMir.svelte';
  import Miniprofil from '../lib/vorschlaege/Miniprofil.svelte';
  import HomePlaceSheet from '../lib/ich/HomePlaceSheet.svelte';
  import KartenVorschau from '../lib/skivorschlaege/KartenVorschau.svelte';
  import { fineOfTour, coarseOfTour, steepest, stretchOf, STEEP_PCT } from '../lib/vorschlaege/steil.js';
  import { lineKm, pointAtKm, nearestOnLine } from '../lib/spur/kmmarks.js';
  import { REGIONS, LEVELS, COND_STD, TECH_STD, HOURS, ARTS, AWAYS, TRAVELS, MODES, WHY_KEYS, artsOf, filterTours, splitNow, hoursOf, splitHours, snowOf, gridOf, newShare, whyOf, warnsOf, levelsOf, gpxOf, dreamTextOf } from '../lib/vorschlaege/regeln.js';
  import { anreiseOf, dayHours, HALF_DAY_H } from '../lib/vorschlaege/anreise.js';
  import { freeToday, freeOn, doableToday, notDoableWhy, bikeFit, localCore } from '../lib/vorschlaege/passt.js';
  import { formQuery } from '../lib/form-data.js';
  import { dayAnswer } from '../lib/flow/form/tagesantwort.js';
  import { answerLine } from '../lib/flow/form/words.js';
  import { lightDay } from '../lib/wetter/licht.js';
  import { loadCore, bestWindows, hoursBetween, warningsOf, packHints, darkAfter, PACK_TEXT, WARN_TEXT, costWord, COST_WORD } from '../lib/wetter/kern.js';
  import { CHOICES, cellOf, loadWetter, verdictFor, bestDay, dateOfChoice, weekOf, sortByWeather, addDays, datesOfChoice, slipperyKm, wishLine } from '../lib/vorschlaege/wetter.js';
  import { toggleCompare, MAX_COMPARE } from '../lib/vorschlaege/vergleich.js'; // Klicktest Tour-Reise 2.4: two or three tours side by side
  import { SAVE_KEY, savedOf, savedTours, byWindow, windowOf, withToggled, withGroup, withRenamed, withoutCollection, withNote, groupsOf, notesOf, collectionsOf, idsIn } from '../lib/vorschlaege/merkliste.js';
  import Sammlungen from '../lib/vorschlaege/Sammlungen.svelte';
  import Suchen from '../lib/vorschlaege/Suchen.svelte';
  import { SUCHEN_KEY, searchesOf, activeSearch } from '../lib/vorschlaege/suchen.js';
  import { STAND_MODES, STAND_NAME, standFn, standOk, standMode, standCounts } from '../lib/vorschlaege/stand.js';
  import SammlungWahl from '../lib/vorschlaege/SammlungWahl.svelte';
  import Notiz from '../lib/vorschlaege/Notiz.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { NEU_MODES, spotList, reachedOf, spotIndex, freshSpots, lakeList, reachedLakes, lakeIndex, sightList, reachedSights, cantonNew, runsOf, neuOk, neuSort, GOAL_KEY, GOAL_NS, GOAL_PCTS, goalOf, monthOf, doneIn, tickTour } from '../lib/vorschlaege/neuland.js';
  import { prefsOf, AGENDA_KEY } from '../lib/agenda.js';
  import { ITEMS_KEY } from '../lib/woche.js';
  import { t, tn, num, locale } from '../lib/i18n.svelte.js';
  import { Mountain, Download, Sparkles, SlidersHorizontal, EyeOff, Snowflake, TriangleAlert, Clock, MapPin, Check, Info, ChevronRight, TrainFront, CalendarPlus, ExternalLink, Car, User, CloudRain, Droplets, Shirt, Star, Sunset, Trees, FolderOpen, StickyNote, Scale, Waves } from '@lucide/svelte';
  import '../lib/ich/ich.css';

  const today = localDay();
  const month = Number(today.slice(5, 7));
  const FILTER_KEY = 'vorschlaege.filter';
  const HIDE_KEY = 'tourvorschlaege';

  let tours = $state(null); // the data loads with the page
  onMount(async () => {
    // the 200 first stages, the other stages and the day tours made of them (Noah 24.11.2026 «ziel 3 mal so viele touren»)
    const [a, b, d, o] = await Promise.all([import('../lib/vorschlaege/data/netz.js'), import('../lib/vorschlaege/data/netz-mehr.js'), import('../lib/vorschlaege/tage.js'), import('../lib/vorschlaege/data/osm.js')]);
    const stages = [...a.default, ...b.default];
    // the tours from OpenStreetMap (Thurgau first) come after the official ones; day tours are made of official stages only
    tours = [...stages, ...o.default, ...d.daysOf(stages)];
  });

  // ---- hash: the list or one tour (#/trips/vorschlaege/<id>)
  let hash = $state(location.hash);
  onMount(() => {
    const on = () => (hash = location.hash);
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  });
  const openId = $derived(hash.match(/^#\/trips\/vorschlaege\/([\w-]+)/)?.[1] ?? null);

  // ---- the choice «Mountain bike | Ski tours» (Noah 01.12.2026 «1a»): the same address, the choice stays on this device
  const SPORT_KEY = 'vorschlaege.sport';
  const readSport = () => {
    try {
      return localStorage.getItem(SPORT_KEY) === 'ski' ? 'ski' : 'mtb';
    } catch {
      return 'mtb';
    }
  };
  let sport = $state(readSport());
  const pickSport = (k) => {
    sport = k;
    try {
      localStorage.setItem(SPORT_KEY, k);
    } catch {
      /* private window: the choice is just not kept */
    }
    if (openId) location.hash = '#/trips/vorschlaege';
  };
  // a ski route has its own address (#/trips/vorschlaege/sk-<id>), so a link always opens the right side
  // #/trips/vorschlaege/ski opens the ski side (a link from Skitouren and the catalogue), and the choice is kept
  const skiMode = $derived(openId === 'ski' || (openId ? openId.startsWith('sk-') : sport === 'ski'));
  const syncSport = (h) => {
    if (/^#\/trips\/vorschlaege\/(ski$|sk-)/.test(h) && sport !== 'ski') {
      sport = 'ski';
      try {
        localStorage.setItem(SPORT_KEY, 'ski');
      } catch {
        /* private window */
      }
    }
  };
  syncSport(location.hash);
  onMount(() => {
    const on = () => syncSport(location.hash);
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  });

  // ---- filters (kept on this device)
  // the filters of an object (the kept ones, or a saved search): a field that is not valid is dropped, a missing one gets its start value
  const normalise = (f) => {
    return {
      regions: Array.isArray(f?.regions) ? f.regions.filter((k) => REGIONS.some((r) => r.key === k)) : [],
      conds: Array.isArray(f?.conds) ? f.conds.filter((l) => LEVELS.includes(l)) : [...COND_STD],
      techs: Array.isArray(f?.techs) ? f.techs.filter((l) => LEVELS.includes(l)) : [...TECH_STD],
      maxHours: HOURS.includes(f?.maxHours) ? f.maxHours : null,
      arts: Array.isArray(f?.arts) ? f.arts.filter((k) => ARTS.includes(k)) : [],
      maxAway: AWAYS.includes(f?.maxAway) ? f.maxAway : null,
      maxTravel: TRAVELS.includes(f?.maxTravel) ? f.maxTravel : null,
      mode: MODES.includes(f?.mode) ? f.mode : 'pt',
      wday: CHOICES.includes(f?.wday) ? f.wday : null,
      neu: NEU_MODES.includes(f?.neu) ? f.neu : null,
      stand: standMode(f?.stand),
      mass: massOf(f?.mass),
    };
  };
  const read = () => {
    try {
      return normalise(JSON.parse(localStorage.getItem(FILTER_KEY) || 'null'));
    } catch {
      return { regions: [], conds: [...COND_STD], techs: [...TECH_STD], maxHours: null, arts: [], maxAway: null, maxTravel: null, mode: 'pt', wday: null, neu: null, stand: null, mass: {} };
    }
  };
  let flt = $state(read());
  $effect(() => {
    const v = $state.snapshot(flt);
    try {
      localStorage.setItem(FILTER_KEY, JSON.stringify(v));
    } catch {
      /* private window: the filters are just not kept */
    }
  });
  const toggle = (key, val) => {
    const list = flt[key];
    flt[key] = list.includes(val) ? list.filter((x) => x !== val) : [...list, val];
  };
  const resetFilters = () => {
    flt = { regions: [], conds: [...COND_STD], techs: [...TECH_STD], maxHours: null, arts: [], maxAway: null, maxTravel: null, mode: 'pt', wday: null, neu: null, stand: null, mass: {} };
    doableDay = null;
  };
  // a saved search puts its filters and its order back (read like the kept filters, so an old search never breaks)
  const applySearch = (s) => {
    flt = normalise(s.flt);
    setSort(s.sort);
    doableDay = null;
  };

  // «Sortieren» (Noah 30.11.2026 «5a»): another order for list and map, kept on this device
  const SORT_KEY = 'vorschlaege.sort';
  const readSort = () => {
    try {
      const v = localStorage.getItem(SORT_KEY);
      return SORTS.includes(v) ? v : 'default';
    } catch {
      return 'default';
    }
  };
  let sortKey = $state(readSort());
  const setSort = (v) => {
    sortKey = SORTS.includes(v) ? v : 'default';
    try {
      localStorage.setItem(SORT_KEY, sortKey);
    } catch {
      /* private window */
    }
  };
  // «Only hard tours» (Noah 30.11.2026 «4a»): at the start only tours that are hard for fitness are on; this says so and switches it off with one tap
  const onlyHard = $derived(flt.conds.length === COND_STD.length && flt.conds.every((l) => COND_STD.includes(l)));

  // ---- list or map (kept on this device; the first time: the map on a wide screen, the list on a phone)
  const VIEW_KEY = 'vorschlaege.view';
  const readView = () => {
    try {
      const v = localStorage.getItem(VIEW_KEY);
      if (v === 'map' || v === 'list') return v;
    } catch {
      /* private window */
    }
    return 'list'; // Noah 24.11.2026 «1-5a» (impeccable): phone and computer both open with the list
  };
  let view = $state(readView());
  const setView = (v) => {
    view = v;
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* not kept */
    }
  };

  // ---- the lines of «Why this suggestion?» you do not want (kept on this device)
  const WHY_OFF_KEY = 'vorschlaege.whyoff';
  const readOff = () => {
    try {
      const l = JSON.parse(localStorage.getItem(WHY_OFF_KEY) || '[]');
      return Array.isArray(l) ? l.filter((k) => WHY_KEYS.includes(k)) : [];
    } catch {
      return [];
    }
  };
  let whyOff = $state(readOff());
  $effect(() => {
    const v = $state.snapshot(whyOff);
    try {
      localStorage.setItem(WHY_OFF_KEY, JSON.stringify(v));
    } catch {
      /* not kept */
    }
  });
  const toggleWhy = (k) => (whyOff = whyOff.includes(k) ? whyOff.filter((x) => x !== k) : [...whyOff, k]);
  const WHY_NAME = { time: 'Time|why', trip: 'Journey|why', free: 'Free time|why', form: 'Form today|why', bike: 'Bike|why', weather: 'Weather|why', snow: 'Snow|why', level: 'Difficulty|why', new: 'New for you|why', away: 'Distance from home|why' };

  // ---- your data (only read)
  const paceQ = liveQuery(async () => (await db.settings.get(PACE_KEY))?.value ?? null);
  // «Passt die Tour zu mir?» reads the same rides as «Dein Tempo» and the ledger (tempoRides: Strava rides, the ledger, GPX rides), not only the GPX rides of the pace setting (Klicktest Tour-Reise 2.1, Noah 21.12.2026). Read only when a tour is open.
  const fitRidesQ = liveQuery(async () => {
    const [acts, entries, pace, trips] = await Promise.all([loadActsLite(db), db.kmBook.toArray(), db.settings.get(PACE_KEY), db.trips.toArray()]);
    return tempoRides({ acts, entries, paceRides: pace?.value?.rides ?? [], trips });
  });
  const homeQ = liveQuery(async () => (await db.settings.get(HOME_PLACE))?.value ?? null);
  const hideQ = liveQuery(async () => (await db.settings.get(HIDE_KEY))?.value ?? null);
  const saveQ = liveQuery(async () => (await db.settings.get(SAVE_KEY))?.value ?? null); // «Merkliste»: the tours kept with the star
  const dreamsQ = liveQuery(() => db.settings.get(DREAMS_KEY));
  const ridesQ = liveQuery(async () => {
    const [activities, rides, tracks] = await Promise.all([db.activities ? db.activities.toArray() : [], db.rides.toArray(), db.tracks ? db.tracks.where('kind').equals('rec').toArray() : []]);
    return { activities, rides, tracks };
  });
  // «Passt zu dir» (Noah 23.11.2026): form today, free time today (Mein Tag and your calendar), your bikes. All only read.
  const formQ = formQuery(today);
  const setQ = liveQuery(() => db.settings.bulkGet([AGENDA_KEY, ITEMS_KEY]));
  const evQ = liveQuery(() => db.gEvents.where('day').aboveOrEqual(today).limit(300).toArray().catch(() => []));
  const bikesQ = liveQuery(() => db.bikes.toArray().catch(() => []));
  const tripsQ = liveQuery(() => db.trips.toArray().catch(() => []));
  const debriefsQ = liveQuery(() => db.debriefs.toArray().catch(() => []));
  // «Bei dir» (Noah «fortfahren» 18.12.2026): idea, planned or ridden, from the trips, the debriefs and the kept list (nothing is stored)
  const suchenQ = liveQuery(async () => (await db.settings.get(SUCHEN_KEY))?.value ?? null); // «Saved searches»
  const putSuchen = (value) => db.settings.put({ key: SUCHEN_KEY, value });
  // «Your taste» (Noah 12.12.2026 «1a»): what pleased you in the debrief of earlier tours; null while too few tours say it
  const taste = $derived(tours ? tasteOf({ debriefs: $debriefsQ ?? [], trips: $tripsQ ?? [], tours }) : null);
  const tasteText = (m) => {
    const km = taste?.km ? t('{from} to {to} km', { from: num(taste.km.from), to: num(taste.km.to) }) : '';
    if (m.km && m.trail) return t('Because single trail and {km} pleased you', { km });
    if (m.trail) return t('Because single trail pleased you');
    return t('Because tours of {km} pleased you', { km });
  };
  let core = $state(null);
  let coreKey = '';
  $effect(() => {
    const k = home ? `${home.lat},${home.lon}` : '';
    if (k === coreKey) return;
    coreKey = k;
    core = null;
    if (k) loadCore(db, home).then((c) => k === coreKey && (core = c)).catch(() => {});
  });
  const level = $derived(dayAnswer($formQ?.ready)?.level ?? null);
  const calOn = $derived(prefsOf($setQ?.[0]?.value).calendar);
  const ownItems = $derived(Array.isArray($setQ?.[1]?.value) ? $setQ[1].value : []);
  // without weather data the sunset is calculated for the home place (Klicktest 2.8)
  const winCore = $derived(core ?? (home ? localCore(home) : null));
  const win = $derived(winCore ? freeToday(winCore, calOn ? ($evQ ?? []) : [], ownItems) : null);
  const bikes = $derived($bikesQ ?? []);
  const bikeNow = $derived(bikeFit(bikes));
  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  /** The line «for you today»: the form, the free time, the bike (what is known). */
  const youLine = $derived(
    [
      level ? answerLine(level) : null,
      win ? (win.hours > 0 ? t('Free from {from} to {to} ({h}).', { from: hm(win.start), to: hm(win.end), h: hoursText(win.hours) }) : t('No free time left today.')) : null,
      ...(doableDay && doableDay !== 'today' ? doableWins.filter((d) => d.win).map((d) => (d.win.hours > 0 ? t('On {day}: free from {from} to {to} ({h}).', { day: dateText(d.date), from: hm(d.win.start), to: hm(d.win.end), h: hoursText(d.win.hours) }) : t('On {day}: no free time.', { day: dateText(d.date) }))) : []),
      bikeNow ? (bikeNow.key === 'mtb' ? t('You have a mountain bike.') : t('You have no mountain bike yet: the tours are made for one.')) : null,
    ].filter(Boolean),
  );
  // «Wetter» (Noah 24.11.2026 «a»): one forecast for the starts of all tours (wetter.js); without it the lines and the filter are simply not there
  let wx = $state(null);
  // an own route (`own-<trip id>`) asks for the cell of its own start, kept apart (key «wx-own») so the list of the suggestions keeps its answer
  const ownCell = $derived(ownTour ? cellOf(ownTour) : null);
  $effect(() => {
    if (!tours) return;
    const own = ownCell;
    if (openId && isOwnId(openId) && !own) return;
    const list = own ? untrack(() => (ownTour ? [ownTour] : [])) : tours;
    if (!list.length) return;
    let gone = false;
    loadWetter(db, list, own ? { key: 'wx-own' } : {}).then((d) => !gone && (wx = d)).catch(() => {});
    return () => (gone = true);
  });
  // «Neuland» (Noah 24.11.2026 «1 bis 5»): what is new for you on a tour. Neuland's own count (cantons, passes, peaks, with the summit book) is only read;
  // the goal of the month is the one thing this page keeps (settings «vorschlaege.neuziel»)
  const nlQ = liveQuery(() => db.settings.bulkGet(['neuland', 'gipfelbuch']));
  let nl = $state(null);
  $effect(() => {
    if (!tours) return;
    $ridesQ;
    $nlQ;
    let gone = false;
    import('../lib/neuland/store.js').then((m) => m.computeNeuland(db, { only: ['cantons', 'passes', 'peaks', 'lakes', 'huts', 'towers', 'bridges', 'waterfalls'] })).then((r) => !gone && (nl = r.collections)).catch(() => {});
    return () => (gone = true);
  });
  const spotMap = $derived(nl && tours ? spotIndex(tours, spotList(nl)) : null);
  const reached = $derived(nl ? reachedOf(nl) : new Set());
  const freshOf = (tour) => (spotMap ? freshSpots(spotMap.get(tour.id) ?? [], reached) : []);
  // the lakes on the way (Noah «2b» 23.12.2026): the same rule as Neuland, which of them are new for you
  const lakeMap = $derived(nl && tours ? lakeIndex(tours, lakeList(nl)) : null);
  const reachedLake = $derived(nl ? reachedLakes(nl) : new Set());
  const freshLakesOf = (tour) => (lakeMap ? freshSpots(lakeMap.get(tour.id) ?? [], reachedLake) : []);
  // huts, lookout towers, suspension bridges and waterfalls on the way (Noah «5a und c» 23.12.2026): the same list as Neuland
  const sightMap = $derived(nl && tours ? spotIndex(tours, sightList(nl)) : null);
  const reachedSight = $derived(nl ? reachedSights(nl) : new Set());
  const freshSightsOf = (tour) => (sightMap ? freshSpots(sightMap.get(tour.id) ?? [], reachedSight) : []);
  const shareMap = $derived(grid && tours ? new Map(tours.map((x) => [x.id, newShare(x, grid)])) : null);
  const neuFn = $derived(flt.neu && flt.neu !== 'sort' && (flt.neu === 'half' || nl) ? (x) => neuOk(flt.neu, { share: shareMap?.get(x.id) ?? null, fresh: freshOf(x), freshLakes: freshLakesOf(x), freshSights: freshSightsOf(x), canton: nl ? cantonNew(x, nl) : null }) : null);
  const goalQ = liveQuery(async () => (await db.settings.get(GOAL_KEY))?.value ?? null);
  const goal = $derived(goalOf($goalQ));
  const thisMonth = monthOf(today);
  const saveGoal = (g) => db.settings.put({ key: GOAL_KEY, value: JSON.parse(JSON.stringify(g)) });
  const monthName = new Date(`${today}T12:00:00`).toLocaleDateString(locale(), { month: 'long' });
  // «Doable» (Noah 12.12.2026 «4a»): today, tomorrow or the weekend. A later day uses the free time of that day (calendar, Mein Tag, sunset); the form is only known for today.
  let doableDay = $state(null); // null | 'today' | 'tomorrow' | 'weekend'; starts switched off and is not kept
  const DOABLE = { today: ['Doable today', 'Not doable today'], tomorrow: ['Doable tomorrow', 'Not doable tomorrow'], weekend: ['Doable at the weekend', 'Not doable at the weekend'] };
  const doableWins = $derived(doableDay ? datesOfChoice(doableDay, today).map((d) => ({ date: d, win: core ? freeOn(core, calOn ? ($evQ ?? []) : [], ownItems, d) : null, level: d === today ? level : null })) : []);
  const doableFn = (x) => doableWins.some((d) => doableToday(x, { level: d.level, win: d.win, pace, home, mode: flt.mode }));
  const todayOkFn = $derived(doableDay ? doableFn : null);
  const wxFn = $derived(flt.wday && wx ? (x) => (!todayOkFn || todayOkFn(x)) && verdictFor(x, wx, flt.wday, today)?.level !== 'bad' : todayOkFn);
  const okBase = $derived(neuFn ? (x) => (!wxFn || wxFn(x)) && neuFn(x) : wxFn);
  // «More filters» (size, climbs, ground): one more test next to the others
  const massTest = $derived(massFn(flt.mass));
  const okMass = $derived(massTest ? (x) => (!okBase || okBase(x)) && massTest(x) : okBase);
  const okFn = $derived(standTest ? (x) => (!okMass || okMass(x)) && standTest(x) : okMass);
  const pace = $derived(paceOf($paceQ));
  const home = $derived($homeQ?.lat != null ? $homeQ : null);
  const hidden = $derived(Array.isArray($hideQ?.hidden) ? $hideQ.hidden : []);
  const saved = $derived(savedOf($saveQ));
  const isSaved = (tour) => saved.includes(tour.id);
  const standOf = $derived(standFn({ trips: $tripsQ ?? [], debriefs: $debriefsQ ?? [], kept: saved, today }));
  const standTest = $derived(flt.stand ? (x) => standOk(flt.stand, standOf(x)) : null);
  const standCount = $derived(tours ? standCounts(tours, standOf) : { none: 0, idea: 0, planned: 0, ridden: 0 });
  /** «Ridden · Planned · Idea» of a tour as a word, or '' (an idea that is only the star on the kept list says it with the star) */
  const standText = (tour) => {
    const st = standOf(tour);
    return st && !(st === 'idea' && isSaved(tour)) ? t(STAND_NAME[st]) : '';
  };
  // every write keeps the fields it does not touch (collections and notes live in the same row)
  const putSave = (value) => db.settings.put({ key: SAVE_KEY, value });
  const toggleSave = (tour) => putSave(withToggled($saveQ, tour.id));
  const groupOf = $derived(groupsOf($saveQ));
  const noteOf = $derived(notesOf($saveQ));
  const collNames = $derived(collectionsOf($saveQ));
  let coll = $state(null); // «Collections»: null = all kept, '' = without, a name = that collection; not kept, like «Kept»
  let chooseFor = $state(null); // the tour the collection window is open for
  // a change of the collections or notes, with Undo for a few seconds (the row as it was)
  async function change(next, text) {
    const before = $saveQ ?? { saved: [] };
    await putSave(next);
    offerDone(text, async () => putSave(before));
  }
  // the collection that counts: a collection that is gone (renamed, deleted, emptied) or «without» when nothing is without falls back to all kept,
  // so the chips never vanish under the person's finger
  const collEff = $derived(coll === null ? null : coll === '' ? (collNames.length && idsIn($saveQ, '').length ? '' : null) : collNames.includes(coll) ? coll : null);
  let onlySaved = $state(false); // «Kept»: the list of the saved tours, best weather window first; starts switched off and is not kept
  const grid = $derived($ridesQ ? gridOf(heatLines({ ...$ridesQ, today }).filter((l) => l.kind === 'bike').map((l) => l.pts)) : null);

  async function setHidden(list) {
    await db.settings.put({ key: HIDE_KEY, value: { hidden: list } });
  }
  const hideTour = (tour) =>
    deleteWithUndo({
      name: tour.title,
      text: t('«{name}» is hidden. It will not come back as a suggestion.', { name: tour.title }),
      run: async () => {
        await setHidden([...new Set([...hidden, tour.id])]);
        if (openId) location.hash = '#/trips/vorschlaege';
        return tour.id;
      },
      undo: async (id) => setHidden(hidden.filter((x) => x !== id)),
    });

  // ---- the lists
  const shownRaw = $derived(tours ? (onlySaved ? byWindow(savedTours(tours, collEff === null ? saved : idsIn($saveQ, collEff), hidden), wx, today) : filterTours(tours, { regions: flt.regions, conds: flt.conds, techs: flt.techs, maxHours: flt.maxHours, arts: flt.arts, maxAway: flt.maxAway, maxTravel: flt.maxTravel, mode: flt.mode, home, hidden, pace, ok: okFn })) : []);
  const byWeather = $derived(flt.wday && wx ? sortByWeather(shownRaw, wx, flt.wday, today) : shownRaw);
  const byNeu = $derived(flt.neu === 'sort' && shareMap ? neuSort(byWeather, (x) => shareMap.get(x.id) ?? null) : byWeather);
  const shown = $derived(sortKey === 'default' ? byNeu : sortTours(byNeu, sortKey, { taste, home, mode: flt.mode, pace, win, level, shareOf: (x) => shareMap?.get(x.id) ?? null }));
  const split = $derived(splitNow(shown, month));
  // the ring around each dot of the map: the traffic light of the chosen day (today when none is chosen)
  const lightVerdicts = $derived(wx && tours ? Object.fromEntries(shown.map((x) => [x.id, verdictFor(x, wx, flt.wday ?? 'today', today)]).filter((e) => e[1])) : {});
  const lightMap = $derived(Object.fromEntries(Object.entries(lightVerdicts).map(([id, v]) => [id, v.level])));
  const lightTexts = $derived(Object.fromEntries(Object.entries(lightVerdicts).map(([id, v]) => [id, `${t(WX_DAY[flt.wday ?? 'today'])}: ${wxWord(v)}`])));
  // «Meine Route wie ein Vorschlag»: the route of a trip opens as `own-<trip id>`, shaped like a tour; the ground and the technique come from OpenStreetMap (Technik reports its answer)
  let ownRec = $state(null);
  const ownTrip = $derived(openId && isOwnId(openId) ? ($tripsQ ?? []).find((x) => String(x.id) === tripIdOf(openId)) ?? null : null);
  const ownTour = $derived(ownTrip ? tourOfTrip(ownTrip, ownRec?.id === openId ? ownRec.rec : null) : null);
  const isOwn = $derived(!!ownTour);
  const open = $derived(tours && openId ? (isOwnId(openId) ? ownTour : tours.find((x) => x.id === openId) ?? null) : null);

  // ---- texts
  const regionName = (key) => t(REGIONS.find((r) => r.key === key)?.name ?? '');
  const LEVEL_NAME = { easy: 'Easy|level', medium: 'Medium|level', difficult: 'Difficult|level' };
  const levelName = (l) => t(LEVEL_NAME[l]);
  function hoursText(h) {
    const { h: hh, min } = splitHours(h);
    return min ? t('{h} h {min}', { h: hh, min }) : t('{h} h|tour', { h: hh });
  }
  const minText = (m) => (m >= 60 ? (m % 60 ? t('{h} h {min}', { h: Math.floor(m / 60), min: m % 60 }) : t('{h} h|tour', { h: Math.floor(m / 60) })) : t('{min} min', { min: m }));
  function whyText(r) {
    if (r.k === 'time') {
      const when = hoursText(r.hours);
      if (r.tone === 'warn') return t('About {time}: longer than your {n} h.', { time: when, n: r.window });
      return r.mine ? t('About {time} at your own pace.', { time: when }) : t('About {time} at the standard pace.', { time: when });
    }
    if (r.k === 'trip') {
      // with the real timetable (Fahrplan.svelte, only for public transport) the minutes of the first connection replace the guess
      const rt = timetable && r.mode !== 'car' ? timetable : null;
      const out = rt ? rt.out : r.out;
      const bk = rt ? rt.back : r.back;
      const day = rt ? r.day - (r.out + r.back) / 60 + (rt.out + rt.back) / 60 : r.day;
      const half = rt ? day <= HALF_DAY_H : r.half;
      const way = r.mode === 'car' ? t('By car') : t('Public transport with the bike');
      const from = rt ? t('from {name}, from the timetable', { name: rt.home }) : r.fromHome ? t('from home') : t('from Zurich main station');
      const back = bk === out ? t('and the same back') : t('and {back} back', { back: minText(bk) });
      return `${t('Journey about {out} there', { out: minText(out) })} ${back} (${way}, ${from}${rt ? '' : `, ${t('a rough guess')}`}). ${half ? t('The whole day is about {h}: it fits into half a day.', { h: hoursText(day) }) : t('The whole day is about {h}.', { h: hoursText(day) })}`;
    }
    if (r.k === 'free') {
      const until = r.why === 'sunset' ? t('until sunset') : r.why === 'date' ? t('until your next appointment') : t('until the evening');
      const p = { free: hoursText(r.free), until, h: hoursText(r.day) };
      if (r.day) return r.tone === 'ok' ? t('Free on {day} for {free} {until}. The ride and the journey take about {h}.', { ...p, day: dayName(r.day) }) : t('Free on {day} only for {free} {until}. The ride and the journey take about {h}.', { ...p, day: dayName(r.day) });
      return r.tone === 'ok' ? t('Free today for {free} {until}. The ride and the journey take about {h}.', p) : t('Free today only for {free} {until}. The ride and the journey take about {h}.', p);
    }
    if (r.k === 'form') return t(FORM_TEXT[r.key]);
    if (r.k === 'bike') return r.key === 'mtb' ? t('You have a mountain bike.') : t('You have no mountain bike yet: the tours are made for one.');
    if (r.k === 'weather') {
      const better = r.level !== 'good' && r.best ? ` ${t('Better: {day}.', { day: dateText(r.best.date) })}` : '';
      if (r.day) return r.level === 'good' ? t('The forecast for {day} fits this tour.', { day: dayName(r.day) }) : `${t('{day}: {what}.', { day: dayName(r.day), what: r.reasons.map((x) => t(WX_REASON[x])).join(', ') })}${better}`;
      return r.level === 'good' ? t('The forecast for today fits this tour.') : `${t('Today: {what}.', { what: r.reasons.map((x) => t(WX_REASON[x])).join(', ') })}${better}`;
    }
    if (r.k === 'snow') {
      if (r.state === 'likely') return t('Snow is likely at {m} m in this month.', { m: num(r.max) });
      if (r.state === 'possible') return t('Snow is possible at {m} m in this month.', { m: num(r.max) });
      return t('No snow expected up to {m} m in this month.', { m: num(r.max) });
    }
    if (r.k === 'level') {
      if (r.best) return t('The strongest tour of this canton: only medium for fitness (no hard one in the official network).');
      if (r.cond === 'difficult' && r.tech === 'difficult') return t('Hard for fitness and for skill.');
      return r.cond === 'difficult' ? t('Hard for fitness: long or steep.') : t('Hard for skill: technical trail.');
    }
    if (r.k === 'new') return t('About {n} % of the line is new for you.', { n: r.share });
    return r.zurich ? t('About {km} km from Zurich main station to the start.', { km: r.km }) : t('About {km} km from home to the start.', { km: r.km });
  }
  const FORM_TEXT = {
    rest: 'Your form says rest today: better a short, easy ride or none.',
    easy: 'Your form says an easy day: this tour is long or steep for it.',
    long: 'A very long tour for a normal day: plan it for a rested day.',
    fit: 'Your form today is fine for this tour.',
  };
  // «Wetter»: the words of the traffic light (a forecast, never a rule)
  const WX_LEVEL = { good: 'Fits|wx', fair: 'With care|wx', bad: 'Better not|wx' };
  const WX_REASON = { thunder: 'Thunderstorm|wx', rain: 'Rain|wx', wind: 'Wind|wx', cold: 'Cold|wx', hot: 'Hot|wx' };
  const WX_DAY = { today: 'Today|tour', tomorrow: 'Tomorrow|tour', dayafter: 'Day after tomorrow|wx', weekend: 'Weekend|wx' };
  const wxWord = (v) => (v.level === 'good' || !v.reasons.length ? t(WX_LEVEL[v.level]) : v.reasons.map((r) => t(WX_REASON[r])).join(', '));
  // Klicktest Tour-Reise 2.5 (Noah «a» 22.12.2026): ONE day in words, the day of the chip «Wetter?», else the coming weekend: «Sa. 26.12.: trocken, 3 bis 7 °C, Wind schwach»
  const WISH_SKY = { thunder: 'thunderstorm|wxday', dry: 'dry|wxday', light: 'light rain|wxday', rain: 'rain|wxday', heavy: 'heavy rain|wxday' };
  const WISH_WIND = { light: 'Wind light|wxday', moderate: 'Wind moderate|wxday', strong: 'Wind strong|wxday', storm: 'Storm|wxday' };
  const wishText = (w) => {
    if (!w) return '';
    const temp = w.tmin === null || w.tmax === null ? '' : w.tmin === w.tmax ? t('{a} °C|wxday', { a: num(w.tmax) }) : t('{a} to {b} °C|wxday', { a: num(w.tmin), b: num(w.tmax) });
    return `${dateText(w.date)}: ${[w.sky && t(WISH_SKY[w.sky]), temp, w.wind && t(WISH_WIND[w.wind])].filter(Boolean).join(', ')}`;
  };
  // Klicktest Tour-Reise 2.4 (Noah «c) Beides» 22.12.2026): «Compare» in the ⋯ of a card (list and kept list alike) marks up to three tours; a bar offers the table
  let cmp = $state([]);
  let cmpOpen = $state(false);
  const cmpTours = $derived(tours ? cmp.map((id) => tours.find((x) => x.id === id)).filter(Boolean) : []);
  const cmpCols = $derived(
    cmpTours.map((x) => {
      const tr = anreiseOf(x, home, flt.mode);
      const sh = shareMap?.get(x.id) ?? null;
      const w = wx ? wishLine(x, wx, flt.wday, today) : null;
      return {
        id: x.id,
        title: x.title,
        href: `#/trips/vorschlaege/${x.id}`,
        km: `${num(x.km)} km`,
        up: `+${num(x.up)} m`,
        time: hoursText(hoursOf(x, pace)),
        travel: tr?.fromHome ? t('{out} there, {back} back|vgl', { out: minText(tr.out), back: minText(tr.back) }) : null,
        fresh: sh === null ? null : t('{n} % of the way|vgl', { n: num(Math.round(sh * 100)) }),
        wish: w ? wishText(w) : null,
        wishLevel: w?.level,
      };
    }),
  );
  const dateText = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric' });
  // «Startzeit» and «Anziehen» (Noah 24.11.2026 «a»): the hourly forecast of the start of the open tour (the weather core, kept for the place)
  let tcore = $state(null);
  let tkey = '';
  $effect(() => {
    const p = open?.line?.[0];
    const k = p ? `${p[0]},${p[1]}` : '';
    if (k === tkey) return;
    tkey = k;
    tcore = null;
    if (p) loadCore(db, { lat: p[0], lon: p[1], name: '' }).then((c) => k === tkey && (tcore = c)).catch(() => {});
  });
  const rideH = $derived(open ? Math.max(1, Math.min(10, Math.round(hoursOf(open, pace)))) : 4);
  const starts = $derived(tcore && open ? bestWindows(tcore, { durH: rideH, days: 3 }) : null);
  const startRows = $derived((starts?.days ?? []).map((d) => ({ ...d, warns: warningsOf(hoursBetween(tcore, d.start, d.end)), best: starts.best?.date === d.date })));
  // «Licht und Dämmerung» (Noah 12.12.2026 «5a»): the best day ends after sunset: say when, so the light comes along
  const dusk = $derived.by(() => {
    const b = starts?.best;
    if (!b || !darkAfter(tcore, b.end)) return null;
    const set = lightDay(tcore, b.date)?.set;
    return set ? { date: b.date, back: b.end, set } : null;
  });
  const wear = $derived(starts?.best ? packHints(hoursBetween(tcore, starts.best.start, starts.best.end)) : []);
  const dayName = (d) => (d === today ? t('Today|tour') : dateText(d));
  // «Schnee-Check» (Noah 07.12.2026, Idee 2.3): the snow of the last two days and of the day against the highest point of the tour
  const snowText = (sn) =>
    sn.state === 'falls'
      ? t('Snow falls up high: about {cm} cm, from about {from} m. Your highest point is {max} m.', { cm: num(sn.cm), from: num(sn.from), max: num(sn.max) })
      : t('About {cm} cm of fresh snow in the last two days: from about {from} m it can still lie. Your highest point is {max} m.', { cm: num(sn.cm), from: num(sn.from), max: num(sn.max) });
  // «Matsch genau» (Noah 12.12.2026 «2a»): after rain the line says how many kilometres of single trail are slippery, not only «slippery»
  const trailText = (tr, tour) => {
    const km = slipperyKm(tour);
    const mm = num(tr.mm);
    if (tr.state === 'slippery' && km >= 1) return km >= Number(tour.km) - 1 ? t('After {mm} mm of rain in two days: nearly the whole tour is single trail, roots and stones are slippery.', { mm }) : t('After {mm} mm of rain in two days: about {km} km of single trail are slippery, the rest rides well.', { mm, km: num(km) });
    if (tr.state === 'slippery') return t('After {mm} mm of rain in two days: roots and stones are slippery.', { mm });
    return km >= 2 ? t('After {mm} mm of rain in two days: easy to ride, only about {km} km of single trail are slippery.', { mm, km: num(km) }) : t('After {mm} mm of rain in two days: this tour stays easy to ride.', { mm });
  };
  function weatherOf(tour) {
    if (!wx || !tour) return null;
    const v = verdictFor(tour, wx, 'today', today);
    return v ? { today: v, best: bestDay(tour, wx, today) } : null;
  }
  // the weather figure of the sheet on top: today, with the best day
  const sheetWx = $derived(open ? weatherOf(open) : null);
  const NEU_NAME = { sort: 'Newest first|nl', half: 'Mostly new|nl', places: 'With a new pass or peak|nl', lakes: 'With a new lake|nl', sights: 'With a new sight|nl', canton: 'New canton|nl' };
  const SIGHT_COLL = { hut: 'huts', tower: 'towers', bridge: 'bridges', waterfall: 'waterfalls' };
  const KIND_NAME = { pass: 'Pass|nl', peak: 'Peak|nl', lake: 'Lake|nl', hut: 'Hut|nl', tower: 'Lookout tower|nl', bridge: 'Suspension bridge|nl', waterfall: 'Waterfall|nl' };
  const spotsText = (list) => list.slice(0, 2).map((s) => s.name).join(', ') + (list.length > 2 ? ` +${list.length - 2}` : '');
  // with the gravel sort or the gravel filter the tag also says how much of the tour is unpaved (Noah 23.12.2026 «c Beides nacheinander»)
  const gravelFirst = $derived(sortKey === 'gravel' || flt.arts.includes('gravel'));
  const ART_NAME = { trail: 'Single trail|tour', downhill: 'Downhill|tour', gravel: 'Gravel and paths|tour', loop: 'Round trip|tour' };
  const regionCount = $derived(tours ? tours.reduce((a, x) => ({ ...a, [x.region]: (a[x.region] ?? 0) + 1 }), {}) : {});
  const massN = $derived(tours ? massCounts(tours) : {});
  const artCount = $derived(tours ? Object.fromEntries(ARTS.map((k) => [k, tours.filter((x) => artsOf(x).includes(k)).length])) : {});
  const toneIcon = (r) => (r.tone === 'warn' ? TriangleAlert : Check);

  // ---- the open tour
  // Klicktest Tour-Reise 2.2 (Noah 21.12.2026): «Fitness: Difficult» is red only when the tour is more than you ride anyway. When it is
  // about what your longest rides lately were (or less), the label stays grey and the warning box and the warning line stay away.
  const usualHard = (tour) => {
    if (tour?.cond !== 'difficult' || tour.tech === 'difficult') return false;
    const v = passtMir(tour, { rides: $fitRidesQ ?? [], pace, today }).verdict;
    return v === 'less' || v === 'fits';
  };
  // 2a (Noah 29.12.2026): the page judges the tour for ONE day: the day you wished in the list (flt.wday), else the day of the best start, else today.
  // Free time, weather and the «today» lines follow that day; the form is only known for today, so that line stays away for another day.
  const tourDay = $derived.by(() => {
    if (!open) return today;
    if (flt.wday) {
      const v = wx ? verdictFor(open, wx, flt.wday, today) : null;
      return v?.date ?? dateOfChoice(flt.wday, today) ?? today;
    }
    return starts?.best?.date ?? today;
  });
  const dayOnly = $derived(tourDay !== today);
  const winDay = $derived(dayOnly && winCore ? freeOn(winCore, calOn ? ($evQ ?? []) : [], ownItems, tourDay) : null);
  // F5: «Free … for 0 h» only says something while that day still has time
  const winForWhy = $derived.by(() => {
    const w = dayOnly ? winDay : win;
    return w && w.hours >= 0.25 ? w : null;
  });
  function weatherOfDay(tour) {
    if (!wx || !tour) return null;
    const v = verdictFor(tour, wx, tourDay, today);
    if (!v) return null;
    const b = bestDay(tour, wx, today);
    return { today: v, best: b && b.date !== tourDay ? b : null };
  }
  const why = $derived(open ? whyOf(open, { month, maxHours: flt.maxHours, pace, grid, home, mode: flt.mode, win: winForWhy, form: dayOnly ? null : level, bikes, weather: weatherOfDay(open) }).filter((r) => !whyOff.includes(r.k) && !(r.k === 'level' && usualHard(open))).map((r) => (dayOnly && (r.k === 'free' || r.k === 'weather') ? { ...r, day: tourDay } : r)) : []);
  // Klicktest 2.6: «Where to sleep» is for tours of several stages or a day longer than 8 hours (a 3-hour day tour has no night)
  const sleepRelevant = $derived(!!open && ((open.days ?? 1) > 1 || hoursOf(open, pace) > 8));
  const warns = $derived(open ? warnsOf(open, month).filter((w) => !(w.k === 'level' && usualHard(open))) : []);
  // F1: the box only stands for a warning whose line is switched off, or on your own route (it has no lines)
  const warnsShown = $derived(isOwn ? warns : warns.filter((w) => whyOff.includes(w.k === 'level' ? 'level' : 'snow')));
  // F1: what speaks against the tour first, then what speaks for it
  const whySorted = $derived([...why.filter((r) => r.tone === 'warn'), ...why.filter((r) => r.tone !== 'warn')]);
  // 1a (Noah 29.12.2026): the answer in one sentence under the title: kind of tour, time at your pace, the one thing that speaks against it
  const sentence = $derived.by(() => {
    if (!open) return '';
    const p = sentenceParts({ cond: open.cond, rows: why, verdict: passtMir(open, { rides: $fitRidesQ ?? [], pace, today }).verdict });
    const kind = p.kind === 'hard' ? t('Hard tour') : p.kind === 'medium' ? t('Medium tour') : p.kind === 'easy' ? t('Easy tour') : t('This tour');
    const time = pace.mine ? t('{time} at your pace', { time: hoursText(hoursOf(open, pace)) }) : t('{time} at the standard pace', { time: hoursText(hoursOf(open, pace)) });
    const c = p.concern;
    const why1 = c
      ? c.k === 'snow' ? (c.state === 'likely' ? t('snow is likely up high') : t('snow is possible up high'))
        : c.k === 'weather' ? t('the weather is against it')
        : c.k === 'form' ? t('your form says: take it easy')
        : c.k === 'free' ? t('the free time is short')
        : c.k === 'time' ? t('longer than your limit')
        : t('the journey is long')
      : p.fits ? t('it fits your rides') : '';
    const text = `${kind}, ${time}${why1 ? `, ${why1}` : ''}.`;
    return dayOnly ? t('For {day}: {sentence}', { day: dayName(tourDay), sentence: text.charAt(0).toLowerCase() + text.slice(1) }) : text;
  });
  let homeOpen = $state(false);
  // F3: what a phone keeps behind «…» of the tour page
  const moreActs = $derived(open ? [
    ...(isSaved(open) ? [{ key: 'collection', name: groupOf[open.id] ? t('Collection: {name}', { name: groupOf[open.id] }) : t('Put in a collection'), icon: FolderOpen, run: () => (chooseFor = open) }] : []),
    { key: 'dream', name: t('Keep as a dream'), icon: Sparkles, run: () => keepDream(open) },
    { key: 'gpx', name: t('Save GPX'), icon: Download, run: () => gpx(open) },
    // the «…» list gives its history entry back a moment after it closes; going to the list at once would be undone by that step back
    { key: 'hide', name: t('Not for me'), icon: EyeOff, run: () => { const tour = open; setTimeout(() => hideTour(tour), 300); } },
  ] : []);
  // «Neuland» of the open tour: the pieces you have ridden (grey on the map), the passes and peaks on the way, the canton, the goal
  const runs = $derived(open && grid ? runsOf(open.line, grid) : null);
  const oldRuns = $derived(runs ? runs.filter((r) => !r.fresh) : null);
  const along = $derived(open && spotMap ? spotMap.get(open.id) ?? [] : []);
  const lakesOnWay = $derived(open && lakeMap ? lakeMap.get(open.id) ?? [] : []);
  const sightsOnWay = $derived(open && sightMap ? sightMap.get(open.id) ?? [] : []);
  // «A stop on the way» (Noah 06.12.2026): the places for a bite, drawn on the map as squares beside the passes and peaks
  let foodStops = $state([]);
  // «Höhenprofil und Karte gemeinsam bewegen» Schritt 2 (Noah 20.12.2026): the places of «A stop on the way» as dots in the profile; near the cursor the line names them
  const profStops = $derived(stopsOfEinkehr(foodStops, (kind, name) => [t(STOP_NAMES[kind] ?? STOP_NAMES.food), name].filter(Boolean).join(' · ')));
  let sleepKind = $state(null); // the chip of «Where to sleep»: room, hut, camp or bivouac; the plan form starts with the night that matches
  const NIGHT_OF = { room: 'hotel', hut: 'hotel', camp: 'tent', bivouac: 'bivy' };
  let startChanged = $state(false); // the person changed the day or the time there
  let startPick = $state(null); // the start moment chosen in «A stop on the way» (for «open on my date» of «Where to sleep»)
  const mapSpots = $derived([...along.map((x) => ({ ...x, fresh: !reached.has(x.id) })), ...(open ? foodStops.filter((s) => s.kind !== 'fountain') : []).map((s) => ({ id: s.id, name: s.name, kind: 'food', lat: s.lat, lon: s.lon, alt: null, fresh: false }))]);
  const original = $derived(open ? originalOf(open) : null);
  const originalText = $derived(original ? (original.src === 'osm' ? t('View the route on OpenStreetMap') : original.stage ? t('View the original: SchweizMobil route {route}, stage {stage}', { route: original.route, stage: original.stage }) : t('View the original: SchweizMobil route {route}', { route: original.route })) : '')
  const openShare = $derived(open && shareMap ? shareMap.get(open.id) ?? null : null);
  // F6: «a new canton» is only said when the app knows your rides (without rides every canton is new, and the line above says it does not know)
  const openCanton = $derived(open?.region && nl && grid ? cantonNew(open, nl) : null);
  const ticked = $derived(open ? (goal.done[thisMonth] ?? []).includes(open.id) : false);
  // the profile and the map show the same place in both directions (Noah 23.11.2026 «1-5a», idea B): the cursor of the profile
  // is the dot on the map, and a tap on the map moves the cursor
  let cursorKm = $state(null);
  let vsMapEl = $state();
  let pview = $state(null);
  let picked = $state(null); // the steep piece in the list that is lit on the map and in the profile
  let pickedClimb = $state(null); // the climb of «Climbs» that is lit (one of the two at a time)
  $effect(() => {
    open; // a new tour starts without the dot and with the whole profile
    cursorKm = null;
    pview = null;
    picked = null;
    pickedClimb = null;
  });
  const lineScale = $derived(open ? lineKm(open.line) / (open.km || 1) : 1);
  const mark = $derived(open && cursorKm != null ? pointAtKm(open.line, cursorKm * lineScale) : null);
  const fine = $derived(open ? fineOfTour(open) : null);
  const coarse = $derived(open ? coarseOfTour(open) : []);
  const steep = $derived(open ? steepest(open) : []);
  const climbs = $derived(open ? anstiegeOfTour(open, { pace }) : []);
  const litPiece = $derived(picked != null && steep[picked] ? steep[picked] : pickedClimb != null && climbs[pickedClimb] ? climbs[pickedClimb] : null);
  const lit = $derived(open && litPiece ? { pts: stretchOf(open.line, litPiece.fromKm, litPiece.toKm, pointAtKm, lineScale) } : null);
  // a picked piece fills the map; without one the whole tour is in view
  const focus = $derived(open ? { lines: [lit ? lit.pts : open.line] } : null);
  const ZOOM_PAD_KM = 0.4;
  function pickSteep(i) {
    if (picked === i) {
      picked = null;
      pview = null;
      return;
    }
    const s = steep[i];
    picked = i;
    pickedClimb = null;
    pview = { from: Math.max(0, s.fromKm - ZOOM_PAD_KM), to: Math.min(open.km, s.toKm + ZOOM_PAD_KM) };
    cursorKm = Math.round(((s.fromKm + s.toKm) / 2) * 100) / 100;
  }
  function pickClimb(i) {
    if (pickedClimb === i) {
      pickedClimb = null;
      pview = null;
      return;
    }
    const c = climbs[i];
    pickedClimb = i;
    picked = null;
    pview = { from: Math.max(0, c.fromKm - ZOOM_PAD_KM), to: Math.min(open.km, c.toKm + ZOOM_PAD_KM) };
    cursorKm = c.maxAt;
  }
  const MAP_TAP_KM = 2; // a tap farther than this from the line does nothing
  function onMapTap(pos) {
    const n = open && nearestOnLine(open.line, pos);
    if (n && n.away <= MAP_TAP_KM) cursorKm = Math.round((n.km / lineScale) * 100) / 100;
  }
  let note = $state('');
  // the first real connections of the open tour ({ home, out, back } in minutes), set by Fahrplan.svelte
  let timetable = $state(null);
  $effect(() => {
    openId;
    timetable = null;
  });
  // «Als Tour planen» (Noah 29.11.2026 «4a»): the tour becomes a trip with its route; the form suggests the best weather day; the packing list opens
  let plan = $state.raw(null);
  // «Runde für mich» (Noah 14.12.2026): the round builder, opened from the chip under the intro, or once from the card «Suggestion of the day» on Heute (`?runde=1`, 02.01.2027)
  let roundOpen = $state(/[?&]runde=1(?:&|$)/.test(location.hash));
  if (roundOpen) history.replaceState(null, '', '#/trips/vorschlaege'); // so a reload does not open it again
  // the starred places (shared list, Noah «Stern 1-5» 13.12.2026) are ticked beforehand in the window
  const starsQ = starsQuery();
  // kept by an effect, so the page is subscribed from the start (a store read only inside planTour would come too late, a derived one that nobody reads is never subscribed)
  let starMap = $state.raw({});
  $effect(() => {
    starMap = starsOf($starsQ);
  });
  const planned = (tour) => plannedOf($tripsQ ?? [], tour, today);
  function planTour(tour) {
    const old = planned(tour);
    if (old) return switchTrip(old.id, '#/pack');
    const d = planDefaults(tour, wx, today);
    // «Where do you want to stop?» (Noah «1a» 07.12.2026): the day and the time chosen under «A stop on the way» are the start of the trip too; the places for a bite are
    // ticked beforehand by what closes the longest stretches (suggestPicks); the window shows each one open or closed on the day it holds
    const start = startPick && startChanged ? localParts(startPick).date : d.start;
    const min = startPick ? localParts(startPick).min : 9 * 60; // the time of day is the one of the page («at») either way
    const stateAt = (s, date) => {
      const arrive = zurichMs(date || localParts(Date.now() + 864e5).date, Math.floor(min / 60), min % 60) + reachHours(open ?? tour, s.km, pace) * 36e5;
      return { arrive, ...(s.open ? openAt(s.open, arrive) : { state: 'unknown', today: '' }) };
    };
    const reach = tour.reachKm ?? tour.km;
    const places = foodStops.filter((s) => BITE.includes(s.kind) && s.km <= reach + 0.05).map(({ id, name, kind, km, off, open: hours }) => ({ id, name, kind, km, off, open: hours, star: Boolean(starMap[String(id)]) }));
    const must = tour.variant === 'short' ? places.find((s) => s.name === tour.via && Math.abs(s.km - tour.reachKm) < 0.1)?.id ?? null : null;
    const stars = starMap;
    const picks = suggestPicks(places.map((s) => ({ ...s, ...stateAt(s, start) })), reach, 3, { must, musts: places.filter((s) => stars[String(s.id)]).map((s) => s.id) });
    plan = { tour, ...d, start, places, picks, stateAt };
  }
  // «Jump to» (Noah 07.12.2026): the cards of the tour page are far apart; a tap scrolls to one (the card is there as soon as its data came)
  // a part that is folded on a phone opens first (and stays open: the choice is kept like for every card), then the page scrolls to it
  const CARD_OF = { '[data-vs-stay]': 'vs:schlafen', '[data-vs-fahrplan]': 'vs:anreise', '#vs-prof': 'vs:hoehe' };
  async function jump(sel) {
    if (CARD_OF[sel]) await setCardOpen(CARD_OF[sel], true);
    for (let i = 0; i < 20 && !document.querySelector(sel)?.getClientRects().length; i++) await new Promise((done) => setTimeout(done, 25));
    document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function makeTrip({ name, start, days, bike, night, picks = null }) {
    const [all, items] = await Promise.all([db.trips.toArray(), db.items.toArray()]);
    // the stops on the way and the word about food and water go into the note of the trip (Noah 06.12.2026 «1-4»); the fountains found on this page stay with it
    const reach = plan.tour.reachKm ?? plan.tour.km;
    const picked = picks ? new Set(picks) : null;
    const extra = einkehrNote(picked ? foodStops.filter((s) => !BITE.includes(s.kind) || picked.has(s.id)) : foodStops, reach, { t, num });
    const trip = tripFromTour(plan.tour, { name, start, days, bike, extra, night }, all, items);
    await db.trips.put(trip);
    // the places of the tour page go to the shared place of the trip: the live map, «Rast suchen» and the fuel plan find them without asking again
    await keepForTrip(trip.id, foodStops, { maxKm: reach, picked });
    const found = (await db.meta.get(`pois.vs-${plan.tour.id}`))?.value;
    if (found) await db.meta.put({ key: `pois.${trip.id}`, value: found });
    switchTrip(trip.id, '#/pack');
  }
  async function keepDream(tour) {
    const st = storeOf($dreamsQ?.value);
    if (st.dreams.some((d) => d.url === sourceOf(tour))) {
      note = t('«{name}» is already one of your dreams.', { name: tour.title });
      return;
    }
    const kind = st.kinds.some((k) => k.key === 'other') ? 'other' : null;
    const d = newDream({ title: tour.title, kind, days: 1, note: dreamTextOf(tour), url: sourceOf(tour) }, { id: `dream-${Date.now().toString(36)}`, kinds: st.kinds });
    await db.settings.put({ key: DREAMS_KEY, value: $state.snapshot({ dreams: [d, ...st.dreams], kinds: st.kinds }) });
    note = t('«{name}» is kept under Dreams.', { name: tour.title });
  }
  $effect(() => {
    openId; // a new page starts without the line «kept as a dream»
    note = '';
  });
  const dreamUrls = $derived(new Set(storeOf($dreamsQ?.value).dreams.map((d) => d.url)));
  const isDream = (tour) => dreamUrls.has(sourceOf(tour));
  // ---- the list in pages of ten (phone) or twelve (computer); «Show {n} more» adds the next page (Noah 24.11.2026 «1-5a»)
  const PAGE = $derived(phone.matches ? 10 : 12);
  let more = $state(0); // pages added by «Show more»; every change of the filters starts again with the first
  $effect(() => {
    JSON.stringify($state.snapshot(flt));
    doableDay;
    onlySaved;
    more = 0;
  });
  const limit = $derived(PAGE * (more + 1));
  const fitsShown = $derived(split.fits.slice(0, limit));
  const notNowShown = $derived(split.notNow.slice(0, Math.max(0, limit - split.fits.length)));
  const hiddenN = $derived(split.fits.length + split.notNow.length - fitsShown.length - notNowShown.length);
  // ---- phone: the filters are one line, «Change ›» opens the whole list in a sheet
  let fdialog = $state(null);
  let fopen = $state(false);
  const openFilters = () => {
    fopen = true;
  };
  $effect(() => {
    if (fopen && fdialog && !fdialog.open) fdialog.showModal();
  });
  const closeFilters = () => {
    fopen = false;
    if (fdialog?.open) fdialog.close();
  };
  $effect(() => {
    if (!phone.matches && fopen) closeFilters();
  });
  const filtersChanged = $derived(
    flt.regions.length > 0 || !onlyHard || flt.techs.length > 0 || flt.maxHours !== null || flt.arts.length > 0 || flt.maxAway !== null || flt.maxTravel !== null || flt.mode !== 'pt' || flt.wday !== null || flt.neu !== null || flt.stand !== null || doableDay !== null || massCount(flt.mass) > 0,
  );
  const filterLine = $derived.by(() => {
    const parts = [flt.regions.length ? flt.regions.map((k) => k.toUpperCase()).join(', ') : t('All cantons|vs')];
    if (flt.conds.length && flt.conds.length < LEVELS.length) parts.push(flt.conds.map(levelName).join(', '));
    if (flt.techs.length) parts.push(`${t('Skill|tour')}: ${flt.techs.map(levelName).join(', ')}`);
    if (flt.arts.length) parts.push(flt.arts.map((k) => t(ART_NAME[k])).join(', '));
    if (flt.maxAway !== null) parts.push(t('Up to {km} km from home', { km: flt.maxAway }));
    if (flt.maxTravel !== null) parts.push(t('Up to {h} h', { h: flt.maxTravel / 60 }));
    if (flt.maxHours !== null) parts.push(t('Up to {h} h', { h: flt.maxHours }));
    if (onlySaved) parts.push(t('Kept list|vs'));
    if (doableDay) parts.push(t(DOABLE[doableDay][0]));
    if (flt.wday) parts.push(t(WX_DAY[flt.wday]));
    if (flt.neu) parts.push(t(NEU_NAME[flt.neu]));
    if (flt.stand) parts.push(t(STAND_NAME[flt.stand]));
    for (const n of massNames(flt.mass)) parts.push(t(n));
    return parts.join(' · ');
  });
  const sourceOf = sourceUrl;
  async function gpx(tour) {
    await saveGpx(gpxOf(tour), tour.title);
  }
  /** «Uri · One way · 2 stages»: the day tours say how many stages they join. */
  const kindLine = (tour) => `${tour.src === 'own' ? t('Your route') : regionName(tour.region)} · ${t(tourClass(tour))}${tour.days > 1 ? ' · ' + t('{n} stages', { n: tour.days }) : ''}`;
  const tourClass = (tour) => (tour.kind === 'descent' ? 'Downhill|tour' : tour.kind === 'oneway' || tour.kind === 'line' ? 'One way|tour' : 'Round trip|tour');
</script>

{#snippet levels(tour, onTop = false)}
  <span class="lv">
    {#if tour.cond && !onTop}<span class="lvp" class:usual={usualHard(tour)} data-lv={tour.cond}>{t('Fitness|tour')}: {levelName(tour.cond)}{#if tour.est}{' '}<small data-vs-est>({t('estimated')})</small>{/if}</span>{/if}
    {#if tour.tech}<span class="lvp" data-lv={tour.tech}>{t('Skill|tour')}: {levelName(tour.tech)}</span>{/if}
    {#if tour.src === 'osm'}<span class="lvp" data-vs-osm>OpenStreetMap</span>{/if}
  </span>
{/snippet}

<div class="ich-page vs" class:wide={(skiMode ? true : !open) && !phone.matches} class:twide={!skiMode && !!open && !phone.matches} data-page="vorschlaege">
  {#if skiMode}
    {#await import('../lib/skivorschlaege/SkiVorschlaege.svelte') then m}<m.default sport="ski" onpick={pickSport} openId={openId === 'ski' ? null : openId} />{:catch}{/await}
  {:else if open}
    <VeloHead crumbs={isOwn ? [{ label: t('Trips|place'), href: '#/trips' }] : [{ label: t('Trips|place'), href: '#/trips' }, { label: t('Tour suggestions'), href: '#/trips/vorschlaege' }]} title={open.title} here={open.title} sub={[kindLine(open), standText(open)].filter(Boolean).join(' · ')} />
    {#if note && phone.matches}<p class="ok" role="status" data-vs-note><Check size={16} aria-hidden="true" />{note} <a href="#/trips/dreams">{t('Open Dreams')}</a></p>{/if}
    {#if sentence}<p class="vs-sentence" data-vs-sentence>{sentence}</p>{/if}
    <!-- 3a (Noah 29.12.2026): on a computer two columns: the map on the left, the numbers and «Does the tour fit me?» on the right (the order in the code stays the same, so a phone reads it top down) -->
    <div class="top" data-vs-top>
    <div class="tl">
    <div class="map" data-vs-map bind:this={vsMapEl}>
      {#await import('../lib/spur/TourMap.svelte') then m}<m.default lines={[{ id: open.id, pts: open.line, n: 1, src: 'gpx' }]} marker={mark} height={phone.matches ? 300 : 420} strong onmap={onMapTap} light={lit} {focus} old={oldRuns} spots={mapSpots} label={t('Map of «{name}»: drag to move, pinch or wheel to zoom', { name: open.title })} />{:catch}{/await}
    </div>
    {#if oldRuns?.length || mapSpots.length}<p class="src legend" data-vs-legend>{[oldRuns?.length ? t('Grey: you have ridden it before. In colour: new for you.') : null, along.length ? t('Diamond: pass. Triangle: peak. In colour: new for you.') : null, foodStops.some((s) => s.kind !== 'fountain') ? t('Square: a stop for a bite.') : null].filter(Boolean).join(' ')}</p>{/if}
    <p class="src" data-vs-source-line>{open.src === 'own' ? t('Map: © swisstopo. Ground and technique: © OpenStreetMap contributors. Check closures and snow on the spot.') : open.src === 'osm' ? t('Map: © swisstopo. Route: © OpenStreetMap contributors. Check closures and snow on the spot.') : t('Map and tour: © swisstopo, SchweizMobil. Check closures and snow on the spot.')}{#if original}{' '}<a href={original.url} target="_blank" rel="noopener noreferrer" data-vs-original-line>{originalText}</a>{/if}</p>

    </div>
    <div class="tr">
    <ul class="facts card" data-vs-facts>
      <li><b class="num">{num(open.km)} km</b><small>{t('Length|tour')}</small></li>
      <li><b class="num">+{num(open.up)} m</b><small>{t('Climb|tour')}</small></li>
      <li><b class="num">{hoursText(hoursOf(open, pace))}</b><small>{pace.mine ? t('At your pace') : t('Time|tour')}</small></li>
      {#if open.single != null}<li><b class="num">{num(open.single)} %</b><small>{t('Single trail|tour')}</small></li>{/if}
      <!-- «Tour-Blatt» (Noah 22.12.2026 «a Ja, wie bei den Skitouren»): the six figures on top: length, climb, time, ground, fitness, weather -->
      {#if open.cond}<li data-vs-fact="level"><b>{levelName(open.cond)}</b><small>{t('Fitness|tour')}{#if open.est}{' '}<span data-vs-est>({t('estimated')})</span>{/if}</small></li>{/if}
      {#if open.tech}<li data-vs-fact="tech"><b>{levelName(open.tech)}</b><small>{t('Skill|tour')}</small></li>{/if}
      {#if sheetWx}<li data-vs-fact="weather"><b class="wxp" data-wx-level={sheetWx.today.level}>{wxWord(sheetWx.today)}</b><small>{sheetWx.best && sheetWx.best.date !== today && sheetWx.today.level !== 'good' ? t('Best day: {day}', { day: dateText(sheetWx.best.date) }) : t(WX_DAY.today)}</small></li>{/if}
      {#if open.ele?.length > 2}<li class="fprof"><button type="button" class="fprofb" onclick={() => jump('#vs-prof')} data-vs-facts-profile aria-label={t('Show the height profile')}><Miniprofil ele={open.ele} label={t('Height profile of the tour')} /></button></li>{/if}
    </ul>
    <LinkRow class="jump" data-vs-jump aria-label={t('Jump to')}>
      <button type="button" class="btn btn-link" onclick={() => jump('[data-vs-einkehr]')} data-vs-jump-ek>{t('Stop on the way|jump')}</button>
      {#if sleepRelevant}<button type="button" class="btn btn-link" onclick={() => jump('[data-vs-stay]')} data-vs-jump-stay>{t('Where to sleep')}</button>{/if}
      <button type="button" class="btn btn-link" onclick={() => jump('[data-vs-fahrplan]')} data-vs-jump-fp>{t('Journey by train')}</button>
    </LinkRow>

    <!-- Noah «alle Befunde lösen» 29.12.2026 (F1): the box «Please check before you ride» only stands where the line of the same warning below is switched
         off («Choose the lines») or the tour is your own route (no lines): the warning of snow and level is never lost, and never said twice -->
    {#if warnsShown.length}
      <section class="warn" role="note" data-vs-warn>
        <TriangleAlert size={20} aria-hidden="true" />
        <div>
          <b>{t('Please check before you ride')}</b>
          {#each warnsShown as w (w.k)}
            <p>{w.k === 'level' ? t('This tour is hard for fitness or skill.') : w.state === 'likely' ? t('Snow is likely up high in this month.') : t('Snow is possible up high in this month.')}</p>
          {/each}
        </div>
      </section>
    {/if}

    <!-- «Does the tour fit me?» is the one card of the answer (Noah 29.12.2026): the verdict against your rides, then the lines against and for the tour -->
    <section class="ich-sec" aria-labelledby="vs-fit" data-vs-why data-vs-fit>
      {#if !isOwn}
      <details class="card pad whybox" open>
        <KlappZeile><h2 id="vs-fit" class="fith">{t('Does the tour fit me?')}</h2></KlappZeile>
        {#if dayOnly}<p class="ich-hs" data-vs-fit-day>{flt.wday ? t('Judged for {day}, the day you chose.', { day: dayName(tourDay) }) : t('Judged for {day}, the day with the best start.', { day: dayName(tourDay) })}</p>{/if}
        <PasstMir tour={open} rides={$fitRidesQ ?? []} {pace} {today} />
        <ul>
          {#each whySorted as r (r.k)}
            {@const Icon = toneIcon(r)}
            <li class:bad={r.tone === 'warn'}><Icon size={16} aria-hidden="true" /><span>{whyText(r)}</span></li>
          {/each}
        </ul>
        <details class="lines" data-vs-lines>
          <KlappZeile>{t('Choose the lines')}</KlappZeile>
          <div class="vslrow">
            {#each WHY_KEYS as k (k)}
              <label class="lchk"><input type="checkbox" checked={!whyOff.includes(k)} onchange={() => toggleWhy(k)} data-vs-line={k} />{t(WHY_NAME[k])}</label>
            {/each}
          </div>
        </details>
        {#if !home}<p class="hint"><Info size={14} aria-hidden="true" /><span>{t('Set your home place and the app says how far the start is.')} <button type="button" class="btn btn-link inl" onclick={() => (homeOpen = true)} data-vs-set-home>{t('Set your home place')}</button></span></p>{/if}
        <p class="hint"><Info size={14} aria-hidden="true" />{t('Only a help: you decide.')}</p>
      </details>
      {:else}
      <div class="ich-h"><div><h2 id="vs-fit">{t('Does the tour fit me?')}</h2></div></div>
      <div class="card pad"><PasstMir tour={open} rides={$fitRidesQ ?? []} {pace} {today} /></div>
      {/if}
    </section>
    </div>
    </div>
    {#if homeOpen}<HomePlaceSheet current={null} onclose={() => (homeOpen = false)} />{/if}

    <!-- «Einkehr unterwegs» direkt unter «Passt die Tour zu mir?» (Noah 07.12.2026: «Ich sehe die Einkehr-Funktion nicht» — sie stand vier Bildschirme tief) -->
    <Einkehr tour={open} {pace} {month} {hoursText} startMs={starts?.best?.start ?? null} bind:startAt={startPick} bind:changed={startChanged} bind:stops={foodStops} onplan={isOwn ? null : planTour} {planned} />

    {#if sleepRelevant}
    <CardFold id="vs:schlafen" label={t('Where to sleep')} hint={t('At the start, at the end and where the stages end')} keep keepMounted arrow>
      <Uebernachten tour={open} startAt={startPick} bind:kind={sleepKind} />
    </CardFold>
    {/if}

    <CardFold id="vs:rast" label={t('Water and rest stops')} hint={t('Fountains, shelters, toilets, picnic spots and bike workshops, with the km')} keep arrow>
      <!-- F7 (Noah 29.12.2026): the fountains were asked twice (here, and in «Fountains and bike workshops»); the workshops and pumps now stand at the end of this card -->
      <Rast tour={open}>
        {#snippet children()}
          <RoutePois waterOff trip={{ id: `vs-${open.id}`, title: open.title, route: { line: open.line, km: open.km } }} />
        {/snippet}
      </Rast>
    </CardFold>

    <CardFold id="vs:hoehe" label={t('Height and ground')} hint={t('{km} km · +{up} m · highest point {max} m|vs', { km: num(open.km), up: num(open.up), max: num(Math.round(open.max)) })} keep keepMounted arrow>
      <section class="ich-sec" aria-labelledby="vs-prof">
        <div class="ich-h"><div><h2 id="vs-prof">{t('Height and ground')}</h2><p class="ich-hs">{t('Tap the profile or the map: the dot shows the same place on both.')}</p></div></div>
        <div class="card pad prof">
            <ProfileStrip profile={coarse} {fine} bind:cursorKm bind:view={pview} stops={profStops} peek={open?.line?.length > 1 ? { line: open.line, km: open.km, el: vsMapEl } : null} />
            <Untergrund cls={open.cls} />
            <Technik tour={open} onrec={isOwn ? (rec) => { if (!(ownRec?.id === open.id && ownRec.rec.ground === rec.ground)) ownRec = { id: open.id, rec }; } : null} />
          </div>
        <div class="steep" data-vs-steep>
          <h3>{t('The steepest pieces')}</h3>
          {#if steep.length}
            <p class="ich-hs">{t('From {pct} % over about 250 m. Tap one: it is lit on the map and the profile zooms in.', { pct: STEEP_PCT })}</p>
            <ul>
              {#each steep as p, i (p.fromKm)}
                <li>
                  <button type="button" class="sp" class:on={picked === i} aria-pressed={picked === i} onclick={() => pickSteep(i)} data-vs-steep-item>
                    <b class="num">{t('km {a}–{b}', { a: num(p.fromKm), b: num(p.toKm) })}</b>
                    <span class="num">{t('on average {pct} %, up to {max} %', { pct: num(p.avg), max: num(p.max) })}</span>
                    <span class="num">{t('+{m} m in {l} m', { m: num(p.up), l: num(p.lenM) })}</span>
                  </button>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="ich-hs" data-vs-steep-none>{t('No piece is steeper than {pct} %. You can ride it all.', { pct: STEEP_PCT })}</p>
          {/if}
        </div>
      </section>
    </CardFold>

    <CardFold id="vs:anstiege" label={t('Climbs|race')} hint={climbs.length ? tn(climbs.length, '{n} climb · {m} m up in it', '{n} climbs · {m} m up in them', { m: num(climbs.reduce((a, c) => a + c.gain, 0)) }) : t('No climb of 50 m or more on this tour.')} keep keepMounted arrow>
      <Anstiege list={climbs} picked={pickedClimb} onpick={pickClimb} {minText} mine={pace.mine} upTotal={open.up ?? 0} />
    </CardFold>

    {#if wx && weekOf(open, wx, today).length}
      {@const wk = weekOf(open, wx, today)}
      {@const best = bestDay(open, wx, today)}
      {@const wishD = wishLine(open, wx, flt.wday, today)}
      <section class="ich-sec" aria-labelledby="vs-wx" data-vs-wx-week>
        <div class="ich-h"><div><h2 id="vs-wx">{t('Weather for this tour')}</h2><p class="ich-hs">{t('The forecast for the start of the tour, the temperature counted up to its highest point. Only a forecast: look at the sky before you go.')}</p></div></div>
        <div class="card pad">
          {#if wishD}<p class="wxbest" data-vs-wunsch-detail><span class="wxp" data-wx-level={wishD.level}>{wishText(wishD)}</span></p>{/if}
          {#if best}<p class="wxbest" data-vs-wx-best>{best.date === today ? t('Best day: today') : t('Best day: {day}', { day: dateText(best.date) })} ({wxWord(best)})</p>{:else}<p class="wxbest" data-vs-wx-best>{t('No good day in the next ten days.')}</p>{/if}
          <ul class="wxweek">
            {#each wk as d (d.date)}
              <li data-wx-level={d.level}><b>{dateText(d.date)}</b><span class="wxp" data-wx-level={d.level}>{wxWord(d)}</span><span class="num wxn">{d.tmin !== null ? `${num(Math.round(d.tmin))}–${num(Math.round(d.tmax))} °C` : ''} · {t('{mm} mm rain', { mm: num(Math.round((d.rain ?? 0) * 10) / 10) })} · {t('gusts {kmh} km/h', { kmh: num(Math.round(d.gust ?? 0)) })}</span></li>
            {/each}
          </ul>
          {#if startRows.length}
            <h3 class="wxh">{t('Start time')}</h3>
            <ul class="wxstarts" data-vs-wx-starts>
              {#each startRows as r (r.date)}
                <li class:best={r.best} data-vs-wx-start={r.best ? 'best' : undefined}><b>{dayName(r.date)}</b> {t('Start {from}, back about {to}', { from: hm(r.start), to: hm(r.end) })} · <span class="wxp" data-wx-level={costWord(r.cost) === 'good' ? 'good' : costWord(r.cost) === 'ok' ? 'fair' : 'bad'}>{t(COST_WORD[costWord(r.cost)])}</span>{#each r.warns as w (w.kind)}{' · '}<span class="wxp" data-wx-level="bad">{t(WARN_TEXT[w.kind], { at: hm(w.at), v: w.value ?? '' })}</span>{/each}{#if r.best}{' · '}<i>{t('best start|wx')}</i>{/if}</li>
              {/each}
            </ul>
          {/if}
          {#if wear.length}<p class="why" data-vs-wx-wear><Shirt size={14} aria-hidden="true" />{t('What to wear on {day}: {list}', { day: dayName(starts.best.date), list: wear.map((w) => t(PACK_TEXT[w.key])).join(', ') })} <a href="#/wardrobe">{t('Wardrobe|open')}<ChevronRight size={14} aria-hidden="true" /></a></p>{/if}
          {#if dusk}<p class="why" data-vs-wx-dusk><Sunset size={14} aria-hidden="true" />{t('Back about {to} ({day}), the sun sets at {set}: take a light.', { to: hm(dusk.back), day: dayName(dusk.date), set: hm(dusk.set) })}</p>{/if}
          {#if wk[0]?.snow}<p class="why bad" data-vs-wx-snow><Snowflake size={14} aria-hidden="true" />{snowText(wk[0].snow)}</p>{/if}
          {#if wk[0]?.trail}<p class="why" class:bad={wk[0].trail.state === 'slippery'} data-vs-wx-trail><Droplets size={14} aria-hidden="true" />{trailText(wk[0].trail, open)}</p>{/if}
        </div>
      </section>
    {/if}

    <CardFold id="vs:anreise" label={t('Journey by train')} hint={t('Real connections from the timetable')} keep keepMounted arrow>
      <Fahrplan tour={open} date={planDefaults(open, wx, today).start} rideH={hoursOf(open, pace)} bind:result={timetable} />
    </CardFold>

    <CardFold id="vs:neuland" label={t('New ground on this tour')} hint={openShare !== null ? t('About {n} % of the line is new for you.', { n: Math.round(openShare * 100) }) : t('What you have not ridden or reached yet.|vs')} keep keepMounted arrow>
      <section class="ich-sec" aria-labelledby="vs-neu" data-vs-neu-sec>
        <div class="ich-h"><div><h2 id="vs-neu">{t('New ground on this tour')}</h2><p class="ich-hs">{t('What you have not ridden or reached yet. Your rides and Neuland are only read.')}</p></div></div>
        <div class="card pad neu">
          {#if openShare !== null}<p data-vs-neu-share><MapPin size={14} aria-hidden="true" />{t('About {n} % of the line is new for you.', { n: Math.round(openShare * 100) })}</p>{:else}<p class="hint"><Info size={14} aria-hidden="true" /><span>{t('With your own rides (Strava, GPX or recordings) the app can say what is new for you.')} <a href="#/me/connections" data-vs-neu-connect>{t('Connect your rides')}</a></span></p>{/if}
          {#if openCanton !== null}<p data-vs-neu-canton={openCanton ? 'new' : 'known'}><MapPin size={14} aria-hidden="true" />{openCanton ? t('A new canton for you: {name}.', { name: regionName(open.region) }) : t('You have ridden in {name} before.', { name: regionName(open.region) })}</p>{/if}
          {#if nl && !along.length && !lakesOnWay.length && !sightsOnWay.length}
            <!-- F6 (Noah 29.12.2026): three empty headings said «none» three times; now one line -->
            <p class="ich-hs" data-vs-spots-none>{t('No pass, peak, lake or sight of Neuland lies on this tour.')}</p>
          {:else}
            <h3 class="neuh">{t('Passes and peaks on the way')}</h3>
            {#if along.length}
              <ul class="spots" data-vs-spots>
                {#each along as sp (sp.id)}
                  <li data-vs-spot={sp.id} data-fresh={reached.has(sp.id) ? 'no' : 'yes'}>
                    <Mountain size={14} aria-hidden="true" />
                    <span><b>{sp.name}</b>{sp.alt ? ` ${num(sp.alt)} m` : ''} <small>({t(KIND_NAME[sp.kind])}, {t('km {a}', { a: num(sp.km) })})</small></span>
                    <span class="sp-state" class:fresh={!reached.has(sp.id)}>{reached.has(sp.id) ? t('Already reached') : t('New for you')}</span>
                  </li>
                {/each}
              </ul>
              <p class="ich-hs">{t('Neuland counts a pass or a peak by itself once you have been there.')} <a href="#/neuland">{t('New ground')}</a> · <a href="#/flow/gipfelbuch">{t('Summit book')}</a></p>
            {:else if nl}
              <p class="ich-hs" data-vs-spots-none>{t('No pass and no peak of Neuland lies on this tour.')}</p>
            {:else}
              <p class="ich-hs">{t('Loading…')}</p>
            {/if}
            <h3 class="neuh">{t('Lakes on the way')}</h3>
            {#if lakesOnWay.length}
              <ul class="spots" data-vs-lakes>
                {#each lakesOnWay as lk (lk.id)}
                  <li data-vs-lake={lk.id} data-fresh={reachedLake.has(lk.id) ? 'no' : 'yes'}>
                    <Waves size={14} aria-hidden="true" />
                    <span><b>{lk.name}</b>{lk.alt ? ` ${num(lk.alt)} m` : ''} <small>({t(KIND_NAME.lake)}, {t('km {a}', { a: num(lk.km) })})</small></span>
                    <span class="sp-state" class:fresh={!reachedLake.has(lk.id)}>{reachedLake.has(lk.id) ? t('Already reached') : t('New for you')}</span>
                  </li>
                {/each}
              </ul>
              <p class="ich-hs">{t('A lake counts as passed by when the line comes within 300 m of its shore. Only you can say you were at the lake.')} <a href="#/neuland?c=lakes">{t('Lakes in Neuland')}</a></p>
            {:else if nl}
              <p class="ich-hs" data-vs-lakes-none>{t('No lake of Neuland lies on this tour.')}</p>
            {/if}
          {/if}
          {#if sightsOnWay.length}
            <h3 class="neuh">{t('Huts, towers, bridges and waterfalls on the way')}</h3>
            <ul class="spots" data-vs-sights>
              {#each sightsOnWay as sg (sg.id)}
                <li data-vs-sight={sg.id} data-fresh={reachedSight.has(sg.id) ? 'no' : 'yes'}>
                  <MapPin size={14} aria-hidden="true" />
                  <span><b>{sg.name}</b>{sg.alt ? ` ${num(sg.alt)} m` : ''} <small>({t(KIND_NAME[sg.kind])}, {t('km {a}', { a: num(sg.km) })})</small></span>
                  <span class="sp-state" class:fresh={!reachedSight.has(sg.id)}>{reachedSight.has(sg.id) ? t('Already reached') : t('New for you')}</span>
                </li>
              {/each}
            </ul>
            <p class="ich-hs">{t('Neuland counts them by itself when a ride comes close.')} <a href="#/neuland?c={SIGHT_COLL[sightsOnWay[0].kind]}">{t('Sights in Neuland')}</a></p>
          {/if}
          {#if goal.on}
            <div class="tick">
              <button type="button" class="btn" aria-pressed={ticked} data-vs-goal-tick onclick={() => saveGoal(tickTour(goal, thisMonth, open.id, !ticked))}><Check size={16} aria-hidden="true" />{ticked ? t('Ticked for the goal') : t('Tick for the goal')}</button>
              <span class="hint num" data-vs-goal-line>{t('Goal for {month}: {done} of {n} tours with over {pct} % new', { month: monthName, done: doneIn(goal, thisMonth), n: goal.n, pct: goal.pct })}</span>
            </div>
          {/if}
        </div>
      </section>
    </CardFold>

    <CardFold id="vs:stimmen" label={t('More voices')} hint={t('Komoot, Waymarked Trails and the map')} keep keepMounted arrow>
      <Stimmen tour={open} />
    </CardFold>


    {#if phone.matches && !isOwn}
      <!-- F3 (Noah 29.12.2026): on a phone «Keep on the list» is the second button next to the main button below, the rest is in «…» (it was five buttons, one per row) -->
      <ActionRow class="acts" data-vs-acts>
        <button type="button" class="btn" aria-pressed={isSaved(open)} data-vs-save onclick={() => toggleSave(open)}><Star size={16} aria-hidden="true" />{isSaved(open) ? t('Kept|vs') : t('Keep on the list')}</button>
        <MoreActions title={open.title} label={t('More for {name}', { name: open.title })} actions={moreActs} />
      </ActionRow>
    {:else}
    <div class="acts" data-vs-acts>
      {#if isOwn}
        {#if !phone.matches}<button type="button" class="btn hi" onclick={() => switchTrip(ownTrip.id, '#/pack')} data-vs-own-trip><CalendarPlus size={16} aria-hidden="true" />{t('Open the trip')}</button>{/if}
      {:else}
      {#if !phone.matches}<button type="button" class="btn hi" onclick={() => planTour(open)} data-vs-plan><CalendarPlus size={16} aria-hidden="true" />{planned(open) ? t('Open the trip') : t('Plan as a trip')}</button>{/if}
      <button type="button" class="btn" aria-pressed={isSaved(open)} data-vs-save onclick={() => toggleSave(open)}><Star size={16} aria-hidden="true" />{isSaved(open) ? t('Kept|vs') : t('Keep on the list')}</button>
      {#if isSaved(open)}<button type="button" class="btn" onclick={() => (chooseFor = open)} data-vs-coll-open><FolderOpen size={16} aria-hidden="true" />{groupOf[open.id] ? t('Collection: {name}', { name: groupOf[open.id] }) : t('Put in a collection')}</button>{/if}
      <button type="button" class="btn" onclick={() => keepDream(open)} data-vs-dream><Sparkles size={16} aria-hidden="true" />{t('Keep as a dream')}</button>
      {/if}
      <button type="button" class="btn" onclick={() => gpx(open)} data-vs-gpx><Download size={16} aria-hidden="true" />{t('Save GPX')}</button>
      {#if isOwn && open?.source}<a class="btn" href={open.source.url} target="_blank" rel="noopener noreferrer" data-vs-source><ExternalLink size={16} aria-hidden="true" />{t('Source: {name}', { name: open.source.name })}</a>{/if}
      {#if original}<a class="btn" href={original.url} target="_blank" rel="noopener noreferrer" data-vs-original><ExternalLink size={16} aria-hidden="true" />{t('View original')}</a>{/if}
      {#if !isOwn}<button type="button" class="btn" onclick={() => hideTour(open)} data-vs-hide><EyeOff size={16} aria-hidden="true" />{t('Not for me')}</button>{/if}
    </div>
    {/if}
    {#if !isOwn && isSaved(open)}<Notiz value={noteOf[open.id] ?? ''} onsave={(txt) => change(withNote($saveQ, open.id, txt), t('Note saved.'))} />{/if}
    {#if note && !phone.matches}<p class="ok" role="status"><Check size={16} aria-hidden="true" />{note} <a href="#/trips/dreams">{t('Open Dreams')}</a></p>{/if}
    {#if !phone.matches}<p class="next"><ChevronRight size={14} aria-hidden="true" />{isOwn ? t('Next: back to the trip, the packing list waits there.') : t('Next: plan it as a trip, the packing list is ready then. Or keep it as a dream for later.')}</p>{/if}
    {#if phone.matches}
      <MainBar>
        {#snippet children()}
          {#if isOwn}<button type="button" class="btn hi go" onclick={() => switchTrip(ownTrip.id, '#/pack')} data-vs-own-trip><CalendarPlus size={20} aria-hidden="true" />{t('Open the trip')}</button>
          {:else}<button type="button" class="btn hi go" onclick={() => planTour(open)} data-vs-plan><CalendarPlus size={20} aria-hidden="true" />{planned(open) ? t('Open the trip') : t('Plan as a trip')}</button>{/if}
        {/snippet}
      </MainBar>
    {/if}
  {:else}
    <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={t('Tour suggestions')} sub={t('Mountain bike tours from the official network of SchweizMobil')} />
    <SportWahl sport="mtb" onpick={pickSport} />
    <LinkRow data-vs-rund><button type="button" class="btn btn-link" onclick={() => (roundOpen = true)} data-vs-round><Trees size={16} aria-hidden="true" />{t('Round for me')}</button></LinkRow>

    {#snippet filtersBox()}
    <section class="card pad filters" aria-label={t('Filters|tour')} data-vs-filters>
      {#if tours}
        <div class="fhead" data-vs-fhead>
          <b class="num" data-vs-fcount>{tn(shown.length, '{n} tour fits', '{n} tours fit')}</b>
          <button type="button" class="btn sm" data-vs-reset onclick={resetFilters} disabled={!filtersChanged}>{t('Reset|vs')}</button>
        </div>
        {#if onlyHard}
          <p class="only" data-vs-only-hard title={t('You start with the tours that are hard for fitness.')}><span>{t('Only hard tours')}</span><button type="button" class="btn btn-link" data-vs-only-hard-off onclick={() => (flt.conds = [...LEVELS])}>{t('Show all fitness levels')}</button></p>
        {/if}
      {/if}
      <div class="grp" role="group" aria-label={t('Region|tour')}>
        <span class="gl">{t('Region|tour')}</span>
        {#each REGIONS.filter((r) => regionCount[r.key]) as r (r.key)}
          <button type="button" class="chip" aria-pressed={flt.regions.includes(r.key)} aria-label={regionName(r.key)} title={regionName(r.key)} data-vs-region={r.key} onclick={() => toggle('regions', r.key)}>{r.key.toUpperCase()}</button>
        {/each}
      </div>
      <Suchen value={$suchenQ} current={() => ({ flt: $state.snapshot(flt), sort: sortKey })} active={activeSearch($suchenQ, flt, sortKey, normalise)} onapply={applySearch} onput={putSuchen} />
      <div class="grp" role="group" aria-label={t('Kind of tour')} data-vs-arts>
        <span class="gl">{t('Kind of tour')}</span>
        {#each ARTS.filter((k) => artCount[k]) as k (k)}
          <button type="button" class="chip" aria-pressed={flt.arts.includes(k)} data-vs-art={k} onclick={() => toggle('arts', k)}>{t(ART_NAME[k])}</button>
        {/each}
      </div>
      <div class="grp" role="group" aria-label={t('Start|tour')} data-vs-start>
        <span class="gl">{t('Start|tour')}</span>
        {#if home}
          <button type="button" class="chip" aria-pressed={flt.maxAway === null} data-vs-away="any" onclick={() => (flt.maxAway = null)}>{t('Any|tour')}</button>
          {#each AWAYS as km (km)}
            <button type="button" class="chip" aria-pressed={flt.maxAway === km} data-vs-away={km} onclick={() => (flt.maxAway = km)}>{t('Up to {km} km from home', { km })}</button>
          {/each}
        {:else}
          <span class="hint">{t('Set your home place and you can choose how far the start may be.')}</span>
        {/if}
      </div>
      <div class="grp" role="group" aria-label={t('For you|tour')} data-vs-you>
        <span class="gl">{t('For you|tour')}</span>
        {#each ['today', 'tomorrow', 'weekend'] as d (d)}
          <button type="button" class="chip" aria-pressed={doableDay === d} data-vs-today={d === 'today' ? '' : undefined} data-vs-doable-day={d} onclick={() => (doableDay = doableDay === d ? null : d)}><User size={16} aria-hidden="true" />{t(DOABLE[d][0])}</button>
        {/each}
        {#if youLine.length}
          <span class="hint" data-vs-you-line>{youLine.join(' ')}</span>
        {:else}
          <span class="hint" data-vs-you-line>{t('Set your home place and fill in your form and the app says what fits you today.')}</span>
        {/if}
      </div>
      <div class="grp" role="group" aria-label={t('Weather|wx')} data-vs-wx-group>
        <span class="gl">{t('Weather|wx')}<Help label={t('Weather|wx')} text={wx ? t('Only a forecast. A day that fits shows first; a day with thunderstorms, a lot of rain, strong wind or frost up high is left out.') : t('The forecast for the tours is loading. Without a connection the tours stay as they are.')} /></span>
        <button type="button" class="chip" aria-pressed={flt.wday === null} data-vs-wday="any" onclick={() => (flt.wday = null)}>{t('Any|tour')}</button>
        {#each CHOICES as c (c)}
          <button type="button" class="chip" aria-pressed={flt.wday === c} data-vs-wday={c} onclick={() => (flt.wday = c)}>{t(WX_DAY[c])}</button>
        {/each}
      </div>
      <div class="grp" role="group" aria-label={t('With you|tour')} data-vs-stand-group>
        <span class="gl">{t('With you|tour')}<Help label={t('With you|tour')} text={t('Idea: on your kept list or a trip without a date. Planned: a trip with a date. Ridden: a trip that is completed. The app reads your trips, nothing more.')} /></span>
        <button type="button" class="chip" aria-pressed={flt.stand === null} data-vs-stand-any onclick={() => (flt.stand = null)}>{t('Any|tour')}</button>
        {#each STAND_MODES as m (m)}
          {#if standCount[m] || flt.stand === m}<button type="button" class="chip" aria-pressed={flt.stand === m} data-vs-stand-mode={m} onclick={() => (flt.stand = m)}>{t(STAND_NAME[m])} ({standCount[m]})</button>{/if}
        {/each}
      </div>
      <div class="grp" role="group" aria-label={t('New ground')} data-vs-neu-group>
        <span class="gl">{t('New ground')}<Help label={t('New ground')} text={grid ? t('New for you means: you have not ridden there or been there yet. Your rides and Neuland are only read.') : t('With your own rides (Strava, GPX or recordings) the app can say what is new for you.')} /></span>
        <button type="button" class="chip" aria-pressed={flt.neu === null} data-vs-neu="any" onclick={() => (flt.neu = null)}>{t('Any|tour')}</button>
        {#each NEU_MODES as m (m)}
          <button type="button" class="chip" aria-pressed={flt.neu === m} data-vs-neu={m} onclick={() => (flt.neu = m)}>{t(NEU_NAME[m])}</button>
        {/each}
        <span class="hint num" data-vs-goal>{goal.on ? t('Goal for {month}: {done} of {n} tours with over {pct} % new', { month: monthName, done: doneIn(goal, thisMonth), n: goal.n, pct: goal.pct }) : t('The goal of the month is off.')}</span>
        <details class="goalbox" data-vs-goal-edit>
          <KlappZeile>{t('Change goal')}</KlappZeile>
          <div class="grp" role="group" aria-label={t('Tours per month')}>
            <span class="gl">{t('Tours per month')}</span>
            {#each GOAL_NS as n (n)}<button type="button" class="chip" aria-pressed={goal.n === n} data-vs-goal-n={n} onclick={() => saveGoal({ ...goal, n })}>{n}</button>{/each}
          </div>
          <div class="grp" role="group" aria-label={t('Share of new line')}>
            <span class="gl">{t('Share of new line')}</span>
            {#each GOAL_PCTS as pc (pc)}<button type="button" class="chip" aria-pressed={goal.pct === pc} data-vs-goal-pct={pc} onclick={() => saveGoal({ ...goal, pct: pc })}>{t('Over {pct} %', { pct: pc })}</button>{/each}
          </div>
          <button type="button" class="btn" data-vs-goal-on onclick={() => saveGoal({ ...goal, on: !goal.on })}>{goal.on ? t('Switch the goal off') : t('Switch the goal on')}</button>
          <p class="hint"><Info size={14} aria-hidden="true" />{t('A quiet goal, ticked by hand on the tour. Nothing happens if you do not reach it.')}</p>
        </details>
      </div>
      <div class="grp" role="group" aria-label={t('Journey|tour')} data-vs-travel>
        <span class="gl">{t('Journey|tour')}</span>
        <button type="button" class="chip" aria-pressed={flt.mode === 'pt'} data-vs-mode="pt" onclick={() => (flt.mode = 'pt')}><TrainFront size={16} aria-hidden="true" />{t('Public transport with the bike')}</button>
        <button type="button" class="chip" aria-pressed={flt.mode === 'car'} data-vs-mode="car" onclick={() => (flt.mode = 'car')}><Car size={16} aria-hidden="true" />{t('By car')}</button>
        <button type="button" class="chip" aria-pressed={flt.maxTravel === null} data-vs-travel-max="any" onclick={() => (flt.maxTravel = null)}>{t('Any|tour')}</button>
        {#each TRAVELS as m (m)}
          <button type="button" class="chip" aria-pressed={flt.maxTravel === m} data-vs-travel-max={m} onclick={() => (flt.maxTravel = m)}>{t('Up to {h} h', { h: m / 60 })}</button>
        {/each}
      </div>
      <div class="grp" role="group" aria-label={t('Fitness|tour')} data-vs-cond-group>
        <span class="gl">{t('Fitness|tour')}<Help label={t('Fitness|tour')} text={t('Only tours that are hard for fitness are on at the start. Switch «Medium» or «Easy» on to see more. A tour is never left out because of its skill level: the filter only narrows it down.')} /></span>
        {#each LEVELS as l (l)}
          <button type="button" class="chip" aria-pressed={flt.conds.includes(l)} data-vs-cond={l} onclick={() => toggle('conds', l)}>{levelName(l)}</button>
        {/each}
      </div>
      <div class="grp" role="group" aria-label={t('Skill|tour')} data-vs-tech-group>
        <span class="gl">{t('Skill|tour')}</span>
        <button type="button" class="chip" aria-pressed={flt.techs.length === 0} data-vs-tech="any" onclick={() => (flt.techs = [])}>{t('Any|tour')}</button>
        {#each LEVELS as l (l)}
          <button type="button" class="chip" aria-pressed={flt.techs.includes(l)} data-vs-tech={l} onclick={() => toggle('techs', l)}>{levelName(l)}</button>
        {/each}
      </div>
      <div class="grp" role="group" aria-label={t('Time|tour')}>
        <span class="gl">{t('Time|tour')}</span>
        <button type="button" class="chip" aria-pressed={flt.maxHours === null} data-vs-hours="any" onclick={() => (flt.maxHours = null)}>{t('Any|tour')}</button>
        {#each HOURS as h (h)}
          <button type="button" class="chip" aria-pressed={flt.maxHours === h} data-vs-hours={h} onclick={() => (flt.maxHours = h)}>{t('Up to {h} h', { h })}</button>
        {/each}
      </div>
      <details class="goalbox" data-vs-mass open={massCount(flt.mass) > 0 || undefined}>
        <KlappZeile>{massCount(flt.mass) ? t('More filters · {n} chosen', { n: massCount(flt.mass) }) : t('More filters: length, climbs, ground')}</KlappZeile>
        {#each MASS as g (g.key)}
          <div class="grp" role="group" aria-label={t(g.name)} data-vs-mass-group={g.key}>
            <span class="gl">{t(g.name)}</span>
            {#each g.steps.filter((x) => massN[`${g.key}.${x.key}`] || flt.mass[g.key] === x.key) as x (x.key)}
              <button type="button" class="chip" aria-pressed={flt.mass[g.key] === x.key} data-vs-mass={`${g.key}.${x.key}`} onclick={() => (flt.mass = withStep(flt.mass, g.key, x.key))}>{t(x.name)}</button>
            {/each}
          </div>
        {/each}
      </details>
    </section>
    {/snippet}

    {#snippet results()}
    {#if !tours}
      <p class="hint" role="status">{t('Loading the tours…')}</p>
    {:else if onlySaved && !shown.length}
      <Empty icon={Star} text={t('Nothing kept yet. Tap «Keep on the list» on a tour and it waits here with its best weather window.')} action={{ label: t('Show all tours'), onclick: () => (onlySaved = false) }} />
    {:else if !shown.length}
      <Empty icon={Mountain} text={hidden.length && !filterTours(tours, { hidden: [], regions: flt.regions, conds: flt.conds, techs: flt.techs, maxHours: flt.maxHours, arts: flt.arts, maxAway: flt.maxAway, maxTravel: flt.maxTravel, mode: flt.mode, home, pace, ok: okFn }).length ? t('Nothing left: you hid all of them.') : t('No tour fits these filters.')} action={{ label: t('Reset filters'), onclick: resetFilters }} />
    {:else}
      {#if note && !open}<p class="ok" role="status" data-vs-note><Check size={16} aria-hidden="true" />{note} <a href="#/trips/dreams">{t('Open Dreams')}</a></p>{/if}
      {#if cmp.length}
        <div class="cmpbar" data-vs-cmp-bar>
          <Scale size={16} aria-hidden="true" /><span data-vs-cmp-count>{t('{n} of {max} for comparison|vgl', { n: cmp.length, max: MAX_COMPARE })}</span>
          {#if cmp.length >= 2}<button type="button" class="btn hi sm" data-vs-cmp-open onclick={() => (cmpOpen = true)}>{t('Compare|vgl')}</button>{:else}<span class="hint-s">{t('Choose one more tour in its ⋯.|vgl')}</span>{/if}
          <button type="button" class="btn btn-link" data-vs-cmp-clear onclick={() => (cmp = [])}>{t('Clear|vgl')}</button>
        </div>
      {/if}
      <div class="seg" role="group" aria-label={t('View|tour')}>
        <button type="button" class="chip" aria-pressed={view === 'list'} data-vs-view="list" onclick={() => setView('list')}>{t('List|tour')}</button>
        <button type="button" class="chip" aria-pressed={view === 'map'} data-vs-view="map" onclick={() => setView('map')}>{t('Map|tour')}</button>
        <button type="button" class="chip" aria-pressed={onlySaved} data-vs-saved-chip onclick={() => (onlySaved = !onlySaved)}><Star size={16} aria-hidden="true" />{t('Kept list|vs')}{saved.length ? ` (${saved.length})` : ''}</button>
        <span class="hint num" data-vs-count>{t('{n} tours', { n: shown.length })}</span>
        <label class="sortl"><span>{t('Sort by')}</span>
          <select class="vs-sortsel" data-vs-sort value={sortKey} onchange={(e) => setSort(e.currentTarget.value)}>
            {#each SORTS.filter((k) => k !== 'taste' || taste || sortKey === 'taste') as k (k)}<option value={k} selected={sortKey === k}>{t(SORT_NAME[k])}</option>{/each}
          </select>
        </label>
      </div>
      {#if onlySaved}<Sammlungen value={$saveQ} selected={collEff} onselect={(n) => (coll = n)} onput={putSave} />{/if}
      {#if onlySaved}<p class="hint" data-vs-saved-hint><Star size={14} aria-hidden="true" />{t('Your kept tours, the best weather window first. The filters do not apply here.')}</p>{/if}
      {#if view === 'map'}
        {#await import('../lib/vorschlaege/Karte.svelte') then m}<m.default tours={shown} grey={split.notNow.map((x) => x.id)} regions={flt.regions} onregion={(k) => toggle('regions', k)} region={regionName} {pace} light={lightMap} lightText={lightTexts} lightDay={t(WX_DAY[flt.wday ?? 'today'])} />{:catch}{/await}
      {:else}
      <section class="ich-sec" aria-labelledby="vs-fit" data-vs-fits>
        <div class="ich-h"><div><h2 id="vs-fit">{t('Fits now')} <small class="n num">{split.fits.length}</small></h2><p class="ich-hs">{t('Tours that suit this month.')}</p></div></div>
        {#if split.fits.length}
          <ul class="cards">
            {#each fitsShown as tour (tour.id)}
              {@render card(tour, false)}
            {/each}
          </ul>
        {:else}
          <p class="hint">{t('Nothing fits this month. See the grey group below.')}</p>
        {/if}
      </section>

      {#if notNowShown.length}
        <section class="ich-sec" aria-labelledby="vs-not" data-vs-notnow>
          <div class="ich-h"><div><h2 id="vs-not">{t('Not for today')} <small class="n num">{split.notNow.length}</small></h2><p class="ich-hs">{t('Snow is likely up high in this month. They come back when it melts.')}</p></div></div>
          <ul class="cards">
            {#each notNowShown as tour (tour.id)}
              {@render card(tour, true)}
            {/each}
          </ul>
        </section>
      {/if}
      {#if hiddenN > 0}<ShowMore n={hiddenN} data-vs-more onclick={() => more++} />{/if}
      {/if}
    {/if}
    {/snippet}

    <!-- Noah 24.11.2026 «1-5a» (impeccable): on a phone the filters are one line, «Change ›» opens all groups in a sheet; a computer keeps the chips -->
    {#snippet filtersArea()}
      {#if phone.matches}
        <section class="card pad fsum" aria-label={t('Filters|tour')} data-vs-filters-sum>
          <p class="fl"><b>{t('Filter|vs')}</b> · <span data-vs-filters-text>{filterLine}</span></p>
          <button type="button" class="btn sm" data-vs-filters-open onclick={openFilters}><SlidersHorizontal size={16} aria-hidden="true" />{t('Change|vs')} ›</button>
        </section>
        {#if fopen}
          <dialog class="fsheet" bind:this={fdialog} aria-label={t('Filters|tour')} data-backdrop="own" data-vs-filters-sheet use:backClose onclose={() => (fopen = false)}>
            <span class="fgrip" aria-hidden="true"></span>
            {@render filtersBox()}
            <div class="fdone"><button type="button" class="btn hi" data-vs-filters-done onclick={closeFilters}>{t('Show {n} tours|vs', { n: shown.length })}</button></div>
          </dialog>
        {/if}
      {:else}
        {@render filtersBox()}
      {/if}
    {/snippet}

    <!-- Noah 30.11.2026 «2b»: on a computer all filters stay in a narrow column on the left, the tours (list or map) next to it on the right, so
         the tours are on the first screen. On a phone the filters are one line, «Change ›» opens them (the map still comes first there). -->
    {#if phone.matches}
      {#if view === 'map'}
        {@render results()}
        {@render filtersArea()}
      {:else}
        {@render filtersArea()}
        {@render results()}
      {/if}
    {:else}
      <div class="cols" data-vs-cols>
        <aside class="fcol" aria-label={t('Filters|tour')}>{@render filtersArea()}</aside>
        <div class="rcol">{@render results()}</div>
      </div>
    {/if}

    {#if hidden.length}
      <p class="hint"><EyeOff size={14} aria-hidden="true" />{t('{n} hidden.', { n: hidden.length })} <button type="button" class="btn btn-link" data-vs-unhide onclick={() => setHidden([])}>{t('Show all again')}</button></p>
    {/if}
    <p class="src">{t('Tours: © swisstopo, SchweizMobil («Mountainbikeland Schweiz»). 200 tours in the cantons with official routes, nearest first. Check closures and snow on the spot.')}</p>
    <p class="src" data-vs-osm-src>{t('Tours marked with OpenStreetMap: © OpenStreetMap contributors. Their fitness level is estimated from length and climb.')}</p>
  {/if}
</div>

{#if cmpOpen && cmpCols.length >= 2}{#await import('../lib/vorschlaege/Vergleich.svelte') then m}<m.default cols={cmpCols} onremove={(id) => (cmp = cmp.filter((x) => x !== id))} onclose={() => (cmpOpen = false)} />{:catch}{/await}{/if}
{#if roundOpen}{#await import('../lib/ueberraschung/SurpriseSheet.svelte') then m}<m.default mode="round" onclose={() => (roundOpen = false)} />{:catch}{/await}{/if}
{#if plan}
  <PlanSheet title={t('Plan the tour')} sub={plan.why === 'good' ? t('The start is the best weather day of the next days. You can change it.') : t('A trip draft from this tour: the route comes with it.')} name={plan.name} start={plan.start} days={plan.days} bikes={bikesForTour(bikes)} nights night0={NIGHT_OF[sleepKind] ?? ''} places={plan.places ?? []} picks0={plan.picks ?? []} stateAt={plan.stateAt ?? null} onsave={makeTrip} onclose={() => (plan = null)} />
{/if}

{#if chooseFor}
  <SammlungWahl
    title={t('Put «{name}» in a collection', { name: chooseFor.title })}
    names={collNames}
    current={groupOf[chooseFor.id] ?? ''}
    onsave={(name) => change(withGroup($saveQ, chooseFor.id, name), name ? t('Put in «{name}».', { name }) : t('Taken out of its collection.'))}
    onclose={() => (chooseFor = null)}
  />
{/if}

{#snippet card(tour, grey)}
  {@const share = shareMap ? shareMap.get(tour.id) ?? null : null}
  {@const fresh = freshOf(tour)}
  {@const freshLakes = freshLakesOf(tour)}
  {@const freshSights = freshSightsOf(tour)}
  {@const newCanton = nl ? cantonNew(tour, nl) : false}
  {@const trip = anreiseOf(tour, home, flt.mode)}
  {@const todayOk = doableDay ? doableFn(tour) : level || win ? doableToday(tour, { level, win, pace, home, mode: flt.mode }) : null}
  <li class="tc card" class:grey data-vs-tour={tour.id}>
    <a class="tl" href={`#/trips/vorschlaege/${tour.id}`}>
      <span class="hd">
        <span class="th"><b>{tour.title}</b><small>{kindLine(tour)}{#if standText(tour)}<em class="stand" data-vs-stand={standOf(tour)}>{' · '}{standText(tour)}</em>{/if}</small></span>
        {#if tour.line?.length > 1}<span class="mini" aria-hidden="true" data-vs-mini><KartenVorschau line={tour.line} pad={8} stroke={2.4} r={3} label={false} /></span>{/if}
      </span>
      <span class="nums num"><span><Clock size={14} aria-hidden="true" />{hoursText(hoursOf(tour, pace))}</span><span>{num(tour.km)} km</span><span>+{num(tour.up)} m</span></span>
      <Miniprofil ele={tour.ele} label={t('Height profile of the tour')} />
      {@render levels(tour)}
      {#if artsOf(tour).length}<span class="lv">{#each artsOf(tour) as k (k)}<span class="lvp" data-vs-art-tag={k}>{t(ART_NAME[k])}{#if k === 'gravel' && gravelFirst && tour.unpaved != null}{' '}{num(tour.unpaved)} %{/if}</span>{/each}</span>{/if}
      {#if sortKey === 'road' && tour.paved != null}<span class="lv"><span class="lvp" data-vs-art-tag="road">{t('Asphalt {pct} %', { pct: num(tour.paved) })}</span></span>{/if}
      {#if grey}
        <span class="why"><Snowflake size={14} aria-hidden="true" />{t('Snow is likely at {m} m in this month.', { m: num(tour.max) })}</span>
      {:else if snowOf(tour, month) === 'possible'}
        <span class="why"><Snowflake size={14} aria-hidden="true" />{t('Snow is possible at {m} m in this month.', { m: num(tour.max) })}</span>
      {/if}
      {#if trip}<span class="why" data-vs-trip>{#if flt.mode === 'car'}<Car size={14} aria-hidden="true" />{:else}<TrainFront size={14} aria-hidden="true" />{/if}{t('Journey about {out} there', { out: minText(trip.out) })} {trip.back === trip.out ? t('and the same back') : t('and {back} back', { back: minText(trip.back) })} · {t('whole day about {h}', { h: hoursText(dayHours(hoursOf(tour, pace), trip)) })}</span>{/if}
      {#if wx}{@const w3 = ['today', 'tomorrow', 'dayafter'].map((c) => [c, verdictFor(tour, wx, c, today)])}
        {#if w3.some((x) => x[1])}
          <span class="why wxl" data-vs-wx><CloudRain size={14} aria-hidden="true" /><span class="wxs">{#each w3.filter((x) => x[1]) as [c, v] (c)}<span class="wxp" data-wx-level={v.level}>{t(WX_DAY[c])} {wxWord(v)}</span>{/each}</span></span>
          {@const wish = wishLine(tour, wx, flt.wday, today)}
          {#if wish}<span class="why wxl" data-vs-wunsch><span class="wxp" data-wx-level={wish.level}>{wishText(wish)}</span></span>{/if}
          {@const best = bestDay(tour, wx, today)}
          {#if best && !onlySaved && best.date !== today && w3[0][1]?.level !== 'good'}<span class="why" data-vs-wx-best>{t('Best day: {day}', { day: dateText(best.date) })} ({wxWord(best)})</span>{/if}
          {@const tr = w3[0][1]?.trail}
          {#if tr}<span class="why" class:bad={tr.state === 'slippery'} data-vs-wx-trail><Droplets size={14} aria-hidden="true" />{trailText(tr, tour)}</span>{/if}
          {@const sn = w3[0][1]?.snow}
          {#if sn}<span class="why bad" data-vs-wx-snow><Snowflake size={14} aria-hidden="true" />{snowText(sn)}</span>{/if}
        {/if}
      {/if}
      {#if onlySaved && groupOf[tour.id]}<span class="why" data-vs-card-coll><FolderOpen size={14} aria-hidden="true" />{groupOf[tour.id]}</span>{/if}
      {#if onlySaved && noteOf[tour.id]}<span class="why" data-vs-card-note><StickyNote size={14} aria-hidden="true" />{noteOf[tour.id]}</span>{/if}
      {#if onlySaved && wx}{@const win10 = windowOf(tour, wx, today)}<span class="why" class:bad={!win10} data-vs-saved-window><CalendarPlus size={14} aria-hidden="true" />{win10 ? t('Best window: {day} ({word})', { day: win10.date === today ? t('Today|tour') : dateText(win10.date), word: wxWord(win10) }) : t('No good day in the next ten days.')}</span>{:else if !onlySaved && isSaved(tour)}<span class="why" data-vs-saved-mark><Star size={14} aria-hidden="true" />{t('Kept|vs')}</span>{/if}
      {#if todayOk !== null}<span class="why" class:bad={!todayOk} data-vs-doable={todayOk ? 'yes' : 'no'}>{#if todayOk}<Check size={14} aria-hidden="true" />{t(DOABLE[doableDay ?? 'today'][0])}{:else}<TriangleAlert size={14} aria-hidden="true" />{#if !doableDay || doableDay === 'today'}{@const why = notDoableWhy(tour, { level, win, pace, home, mode: flt.mode })}{#if why?.key === 'rest'}{t('Not doable today: your form says rest')}{:else if why?.key === 'free'}{t('Not doable today: only {free} free, the day needs {day}', { free: why.free < 1 ? minText(Math.round(why.free * 60)) : hoursText(why.free), day: hoursText(why.day) })}{:else}{t(DOABLE.today[1])}{/if}{:else}{t(DOABLE[doableDay][1])}{/if}{/if}</span>{/if}
      {#if taste}{@const tm = tasteMatch(tour, taste)}{#if tm.score}<span class="why" data-vs-taste><Sparkles size={14} aria-hidden="true" />{tasteText(tm)}</span>{/if}{/if}
      {#if share !== null}<span class="why"><MapPin size={14} aria-hidden="true" />{t('About {n} % new for you', { n: Math.round(share * 100) })}</span>{/if}
      {#if fresh.length}<span class="why" data-vs-card-fresh><Mountain size={14} aria-hidden="true" />{t('New for you: {list}', { list: spotsText(fresh) })}</span>{/if}
      {#if freshSights.length}<span class="why" data-vs-card-sights><MapPin size={14} aria-hidden="true" />{tn(freshSights.length, 'New sight on the way: {list}', 'New sights on the way: {list}', { list: spotsText(freshSights) })}</span>{/if}
      {#if freshLakes.length}<span class="why" data-vs-card-lakes><Waves size={14} aria-hidden="true" />{tn(freshLakes.length, 'New lake on the way: {list}', 'New lakes on the way: {list}', { list: spotsText(freshLakes) })}</span>{/if}
      {#if newCanton}<span class="why" data-vs-card-canton><MapPin size={14} aria-hidden="true" />{t('A new canton for you: {name}.', { name: regionName(tour.region) })}</span>{/if}
    </a>
    <div class="cacts">
      <button type="button" class="btn hi grow" onclick={() => planTour(tour)} data-vs-plan-card><CalendarPlus size={16} aria-hidden="true" />{planned(tour) ? t('Open the trip') : t('Plan as a trip')}</button>
      <MoreActions title={tour.title} label={t('More for {what}', { what: tour.title })} actions={[{ name: cmp.includes(tour.id) ? t('Take out of the comparison|vgl') : t('Compare|vgl'), icon: Scale, run: () => (cmp = toggleCompare(cmp, tour.id)) }, { name: isSaved(tour) ? t('Take off the list') : t('Keep on the list'), icon: Star, run: () => toggleSave(tour) }, ...(isSaved(tour) ? [{ name: t('Put in a collection'), icon: FolderOpen, run: () => (chooseFor = tour) }] : []), isDream(tour) ? { name: t('In your dreams|vs'), icon: Check, run: () => (location.hash = '#/trips/dreams') } : { name: t('Keep as a dream'), icon: Sparkles, run: () => keepDream(tour) }, { name: t('Not for me'), icon: EyeOff, run: () => hideTour(tour) }, { name: t('Save GPX'), icon: Download, run: () => gpx(tour) }]} />
    </div>
  </li>
{/snippet}

<style>
  .vs { max-width: 900px; }
  .vs.wide { max-width: 1440px; }
  .vs.twide { max-width: 1440px; }
  /* 3a: map left, numbers and «Does the tour fit me?» right, from 1000 px; below that one column like on a phone */
  .top { display: block; }
  @media (min-width: 1000px) {
    .top { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
    .tl { position: sticky; top: var(--sp-4); }
  }
  .seg { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: var(--sp-3); }
  .sortl { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; min-width: 0; max-width: 100%; color: var(--ink-2); font-weight: 600; }
  .sortl > span { flex: none; }
  .vs-sortsel { min-width: 0; flex: 0 1 auto; max-width: 100%; text-overflow: ellipsis; min-height: var(--tap); padding: 0 var(--sp-3); border: 1px solid var(--line); border-radius: var(--r-2, 12px); background: var(--card); color: var(--ink); font: inherit; }
  .cmpbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 0 var(--sp-3); padding: 6px 10px; border: 1px solid var(--accent); border-radius: var(--r-2, 12px); background: var(--accent-soft); color: var(--accent-ink); font-weight: 600; }
  .cmpbar .hint-s { font-weight: 400; font-size: var(--fs-small); color: var(--ink-2); }
  .stand { font-style: normal; font-weight: 600; color: var(--accent-ink); }
  .cols { display: grid; grid-template-columns: minmax(250px, 300px) minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
  .fcol { position: sticky; top: var(--sp-3); max-height: calc(100vh - 2 * var(--sp-3)); overflow-y: auto; overflow-wrap: break-word; }
  .rcol { min-width: 0; }
  .fcol .filters { margin: 0; gap: var(--sp-2); }
  .fcol .grp { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .fcol .grp .chip { display: inline-flex; align-items: center; min-height: 36px; padding: 0 var(--sp-2); font-size: var(--fs-small); }
  .fcol .gl { flex-basis: 100%; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
  .fcol :global(.help) { flex-basis: 100%; }
  .only :global(.btn-link) { min-height: 0; padding: 2px 0; font-weight: 600; }
  .fhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .only { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 var(--sp-3); margin: 0; padding: 2px 10px; font-size: var(--fs-small); border: 1px solid var(--accent); border-radius: var(--r-2, 12px); background: var(--accent-soft); color: var(--accent-ink); font-weight: 600; }
  .pad { padding: var(--sp-3); }
  .filters { display: grid; gap: var(--sp-3); margin-bottom: var(--sp-4); }
  .vs.wide .filters { margin-top: var(--sp-4); }
  .grp { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
  .gl { font-weight: 700; min-width: 6.5em; color: var(--ink-2); }
  .chip { min-height: var(--tap); padding: 0 var(--sp-3); border: 1px solid var(--line); border-radius: 99px; background: var(--card); color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--accent-soft); color: var(--accent-ink); border-color: var(--accent); }
  .hint { display: flex; gap: 6px; align-items: flex-start; margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
  .hint :global(svg) { flex: none; margin-top: 3px; }
  .cards { display: grid; gap: var(--sp-3); list-style: none; margin: 0; padding: 0; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); }
  .tc { display: grid; gap: var(--sp-2); padding: var(--sp-3); min-width: 0; align-content: start; }
  .tc.grey { opacity: 0.78; background: var(--paper); }
  .tl { display: grid; gap: 6px; color: inherit; text-decoration: none; min-width: 0; }
  .hd { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--sp-3); align-items: start; }
  .mini { position: relative; display: block; width: 84px; height: 72px; border-radius: var(--r-3, 10px); overflow: hidden; background: var(--paper-2); }
  .th { display: grid; }
  .th b { overflow-wrap: break-word; }
  .th small { color: var(--ink-3); }
  .nums { display: flex; flex-wrap: wrap; gap: 4px 14px; color: var(--ink-2); }
  .nums span { display: inline-flex; gap: 4px; align-items: center; }
  .lv { display: flex; flex-wrap: wrap; gap: 6px; }
  .lvp { font-size: var(--fs-small); font-weight: 600; border-radius: 99px; padding: 1px var(--sp-2); background: var(--paper); border: 1px solid var(--line); color: var(--ink-2); }
  .lvp[data-lv='difficult'] { border-color: var(--bad); color: var(--bad); }
  .lvp.usual[data-lv='difficult'] { border-color: var(--line); color: var(--ink-2); }
  .why.bad { color: var(--bad); }
  .wxs { display: flex; flex-wrap: wrap; gap: 2px 14px; min-width: 0; }
  .wxp { font-weight: 600; overflow-wrap: break-word; }
  .wxp[data-wx-level='fair'] { color: var(--warn); }
  .wxp[data-wx-level='bad'] { color: var(--bad); }
  .wxweek { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  .wxweek li { display: grid; grid-template-columns: 6.5em 1fr; gap: 2px 12px; padding: 8px 0; border-bottom: 1px solid var(--line); overflow-wrap: break-word; }
  .wxweek li > .wxn { grid-column: 2; color: var(--ink-2); font-size: var(--fs-small); }
  .wxh { margin: var(--sp-3) 0 var(--sp-1); font-size: var(--fs-sub); }
  .wxstarts { list-style: none; margin: 0 0 var(--sp-2); padding: 0; display: grid; gap: 4px; overflow-wrap: break-word; }
  .wxstarts li.best { font-weight: 600; }
  .wxbest { margin: 0 0 var(--sp-2); font-weight: 600; }
  @media (min-width: 700px) { .wxweek li { grid-template-columns: 7em 9em 1fr; } .wxweek li > .wxn { grid-column: auto; } }
  .fsum { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); margin-bottom: var(--sp-3); }
  .fsum .fl { margin: 0; min-width: 0; overflow-wrap: break-word; }
  .fsum .btn { flex: none; }
  .fsheet { position: fixed; inset: auto 0 0 0; width: 100%; max-width: 100%; max-height: 90vh;
    max-height: 90dvh; margin: 0; padding: 12px 10px calc(16px + env(safe-area-inset-bottom)); box-sizing: border-box; border: 0; border-radius: 22px 22px 0 0; background: var(--paper); color: var(--ink); box-shadow: 0 -10px 40px var(--shadow); overflow-y: auto; }
  .fsheet::backdrop { background: var(--scrim); }
  .fgrip { display: block; width: 40px; height: 5px; margin: 0 auto 8px; border-radius: 9px; background: var(--line); }
  .fsheet .filters { margin-bottom: var(--sp-3); border: 0; box-shadow: none; padding: var(--sp-2); }
  .fdone { position: sticky; bottom: 0; padding-top: var(--sp-2); background: var(--paper); }
  .fdone .btn { width: 100%; justify-content: center; min-height: var(--row-m); }
  .cacts { display: flex; gap: var(--sp-2); align-items: center; }
  .cacts .grow { flex: 1; justify-content: center; min-height: var(--tap-m); }
  .goalbox { flex-basis: 100%; }
  .goalbox .grp { margin-bottom: var(--sp-2); }
  .neu { display: grid; gap: var(--sp-2); }
  .neu p { display: flex; gap: 6px; align-items: flex-start; margin: 0; }
  .neu p :global(svg) { flex: none; margin-top: 4px; }
  .neuh { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); }
  .spots { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .spots li { display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline; overflow-wrap: break-word; }
  .spots li :global(svg) { flex: none; align-self: center; color: var(--ink-3); }
  .sp-state { margin-left: auto; font-size: var(--fs-small); font-weight: 600; color: var(--ink-3); }
  .sp-state.fresh { color: var(--accent-ink); }
  .tick { display: flex; flex-wrap: wrap; gap: 8px var(--sp-3); align-items: center; margin-top: var(--sp-2); }
  .tick .btn[aria-pressed='true'] { background: var(--accent-soft); color: var(--accent-ink); border-color: var(--accent); }
  .why { display: flex; gap: 6px; align-items: center; font-size: var(--fs-small); color: var(--ink-2); }
  .map { border: 1px solid var(--line); border-radius: var(--radius-card); overflow: hidden; margin-bottom: var(--sp-2); }
  .prof { display: grid; gap: var(--sp-3); }
  .steep { margin-top: var(--sp-3); }
  .steep h3 { margin: 0 0 var(--sp-1); font-size: var(--fs-sub); }
  .steep ul { list-style: none; margin: var(--sp-2) 0 0; padding: 0; display: grid; gap: var(--sp-2); }
  .sp { display: flex; flex-wrap: wrap; gap: 4px var(--sp-3); align-items: baseline; width: 100%; text-align: left; padding: var(--sp-3); min-height: var(--tap); border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--card); color: var(--ink); font: inherit; cursor: pointer; overflow-wrap: break-word; }
  .sp span { color: var(--ink-2); font-size: var(--fs-small); }
  .sp.on { border-color: var(--bad); background: var(--bad-soft); }
  .src { margin: 0 0 var(--sp-3); color: var(--ink-3); font-size: var(--fs-small); }
  .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(7em, 1fr)); gap: var(--sp-2); list-style: none; margin: 0 0 var(--sp-3); padding: var(--sp-3); }
  .facts li { display: grid; }
  /* F2/F4 (Noah 29.12.2026): on a phone the numbers stand in three columns, so they fit under the lower map; the small profile runs under all of them */
  @media (max-width: 700px) { .facts { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-2) var(--sp-3); } }
  .facts .fprof { grid-column: 1 / -1; }
  .fprofb { display: block; width: 100%; min-height: 0; padding: 4px 0 0; border: 0; background: none; cursor: pointer; border-radius: var(--r-ctl); }
  .fprofb :global(.mp) { height: 44px; }
  .fprofb:focus-visible { outline: var(--focus-ring); outline-offset: 2px; }
  .vs-sentence { margin: 0 0 var(--sp-3); font-size: var(--fs-body); font-weight: 600; color: var(--ink); max-width: var(--w-text); }
  .fith { margin: 0; font: inherit; font-weight: 600; }
  .hint .inl { min-height: 0; padding: 0; font-weight: 600; }
  .vs :global(.jump) { margin: 0 0 var(--sp-2); }
  .facts b { font-size: var(--fs-body); }
  .facts small { color: var(--ink-3); }
  .warn { display: flex; gap: var(--sp-2); border: 1px solid var(--bad); border-radius: var(--radius-card); padding: var(--sp-3); margin: var(--sp-3) 0; color: var(--ink); }
  .warn :global(svg) { flex: none; color: var(--bad); margin-top: 2px; }
  .warn p { margin: 2px 0 0; }
  .whybox ul { list-style: none; margin: var(--sp-2) 0 0; padding: 0; display: grid; gap: 6px; }
  .whybox li { display: flex; gap: 8px; align-items: flex-start; }
  .whybox li :global(svg) { flex: none; margin-top: 3px; color: var(--ok, var(--accent)); }
  .whybox li.bad :global(svg) { color: var(--bad); }
  .lines { margin-top: var(--sp-2); }
  .vslrow { display: flex; flex-wrap: wrap; gap: 4px 16px; }
  .lchk { display: inline-flex; align-items: center; gap: 6px; min-height: var(--tap); }
  .acts { display: flex; flex-wrap: wrap; gap: 8px; margin: var(--sp-3) 0; }
  .next { display: flex; gap: 4px; align-items: center; color: var(--ink-3); font-size: var(--fs-small); }
</style>
