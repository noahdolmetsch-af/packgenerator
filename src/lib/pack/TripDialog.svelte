<script>
  import { offerTrip } from '../remind/ask.svelte.js';
  import { isShortTour } from './kurzstart.js'; // Klicktest 3.3
  import DateInput from '../ui/DateInput.svelte';
  import Field from '../ui/Field.svelte'; // Paket «Reste» 1041: the fields like every other form
  import { backClose } from '../ui/backclose.js';
  import '../trip/trip.css';
  import { tick } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Check, ChevronRight, ChevronDown, Bike as BikeIcon, Plus, MapPin, Sun, Star, Flag, Info, MountainSnow, Footprints, Briefcase, Hotel, Snowflake, History, Route, Mountain, TrendingDown, Tent, Zap } from '@lucide/svelte';
  import { db } from '../db.js';
  import { isOnMe } from '../swap.js';
  import { newTrip, switchBike, WX_PRESETS, bagItemIds, touched, riddenTrips, lastTripOn } from '../trips.js';
  import { historyTrip } from '../startlists.js'; // Paket H «1b»: the start list from earlier trips of the sport
  import { newBikeRecord } from '../bikes.js';
  import { contextSummary, startEntries, applyContext, hasContext, contextSets, dropNightOnly, NIGHT_CHOICES, nightFields, OFFER_ONLY, hasTent } from '../context.js';
  import { ridesIntoDark } from '../blockplan.js';
  import { isEvent } from '../care.js';
  import { tripFromTemplate, templateDefaults, tplDomain, templateParts, bestTemplate } from '../templates.js';
  import { t, tn, num, nameOf, locale } from '../i18n.svelte.js';
  import Help from '../ui/Help.svelte'; // FE14
  import { FIELD_HELP, weiter } from '../daumen.js'; // FE14, FE16
  import { TRIP_DOMAINS, DOMAIN, BIKEPACKING, domainName, rememberDomain, newPackTrip, readyKey, inDomain, hasBike } from '../domains.js';
  import { groupEntries, examplesFor, EXAMPLES_HIDDEN } from '../packgroups.js';
  import { coldLayer } from '../layers.js';
  import { searchPlace } from '../weather.js';
  import { catIcon } from '../gear/caticon.js';
  import { isInventory, knownWeight, formatWeight, STD_CATEGORIES } from '../gear.js';
  import { SETS_KEY, allSets, addSetEntries, tripSlot, entriesWeight, isBlockTip, templateBlocks, blocksLine, blockLabel } from '../sets.js';
  import { localDay } from '../localday.js';
  import { autoKeep, leaveWindow } from '../drafts.js';
  import { chooseBike } from '../lastchoice.js';
  import { selectAll } from '../ui/selectall.js';
  import { rideName, rideDate, freeTitle, buildBikeTrip, fetchHomeForecast, forecastPreset, homeOf, pickWxChip, noWx } from '../dayride.js';
  import { X } from '@lucide/svelte';
  import { take } from '../nav.js';
  import EatEvery from '../unterwegs/EatEvery.svelte';
  import { tripEat } from '../unterwegs/essen.js';
  import { PLAN_KEY, readPlan } from '../assistent/plan.js';
  import OptionButton from '../ui/OptionButton.svelte';
  import KomootRow from '../komoot/KomootRow.svelte'; // SN1b (answer 4a): «Tour aus komoot» next to the templates
  import { komootSport } from '../komoot.js';
  import { newTripOff } from '../repairslim.js';
  import { similarHours, nameClash } from '../formprefill.js';
  import '../ui/daumen.css'; // FE1: Save stays at the bottom edge of the window on a phone
  import { tourBike, tourBikeId, standardBike, setTourBike, TOUR_BIKE } from '../tourbike.svelte.js';
  import { routeFields } from '../routen/sportroutes.js';
  import { tripFromRoute } from '../skivorschlaege/regeln.js'; // «Welcher Berg?» (Noah 05.12.2026 «1-5a»): the ski route becomes the trip's route
  import TourBikeAsk from '../bikes/TourBikeAsk.svelte';
  import BikeOrderSheet from '../bikes/BikeOrderSheet.svelte';
  import '../bikes/standardvelo.css';
  import { SPORT, CYCLING, areaOf, sportForArea, sportOf, sportLabel, orderSports, isSport, isBikeSport, sportBikeId, ownSportBike, wantsBikepacking, SPORT_BIKES } from '../sports.js';
  import '../sports.css';
  import { saveFailed, once } from '../ui/ask.js'; // «Rückmeldungen» 19.10.2026
  import { offerDone } from '../ui/rename.svelte.js';
  import IntentStep from '../tourenb/IntentStep.svelte'; // Idee 52 (Touren b): Tour aus einer Absicht
  import { intentRecord } from '../tourenb/absicht.js';

  /**
   * trip: the trip to edit, or null for "New trip".
   * A new trip is a copy of the last trip with the same bike (decision 5a),
   * or starts from a template (4.10.2026) or from the standard set.
   * v0.21.0 (package 5): a new trip asks the area first (domain; default the last one used on this
   * device). Areas without a bike skip the bike and templates; their bags come with the area.
   * v0.25.0 (M3, Noah 1a–10): for a bike trip the dialog asks what kind of trip it is (hours per day,
   * overnight stay, cooking, weather, event) and shows live what the packing list will be
   * (context.js). Editing a trip applies a changed context at once through onchange (Pack's
   * change(), so Undo works, 9b).
   * v0.30.0 (Noah, finding 2): one window for a new bike trip, top to bottom: bike chips, when and
   * how long (the night from 2 days on), the standard set as a card, what the weather brings by
   * itself, building blocks to add (Rain, Light, own blocks …), template or last trip folded away,
   * and "Create trip · n items". Standard + Rain = 4 clicks (+, Plan a trip, Rain, Create).
   * bags: the containers (Pack's), so a block skips the bags themselves like Pack's block chips.
   * v0.102.0 Design-Refresh P4 «Touren» (T2, approved 12.10.2026 «Touren T1–T6 freigegeben»): a light
   * window: title with one sentence, the kind of trip as chips (the area), the name right under it, the
   * bike chips with a bike, when and how long, «Packliste startet mit» as a gallery (standard, the last
   * trip, the templates), the helper's notice at the end and «Abbrechen · Tour anlegen» on the right.
   * v0.114.0 «Rahmenbedingungen» (Noah 12.10.2026, B1–B3 approved «b1 ok», «b3 ok», «b2 b4 b5 ok»): the title
   * «Rahmenbedingungen» without the hint line; «Sportart» Fahrrad (default) · Skitour · Wandern · + Andere;
   * the weather from a start postcode (Open-Meteo, free); the event with its hint and the block «Rennen»;
   * «Vorlage wählen» folded, as buttons: Standard, own templates and two examples, never a past trip
   * (the bug: «Letzte Tour» showed test and future trips); the whole list in four groups with a picture
   * per item, worn items apart; building blocks only in Packen (Repair and Charging no longer by
   * themselves: switch them on in Packen). The helper only comes with a question from the search.
   */
  let { trip, trips: allTrips, bikes, items, bags = [], templates = [], startFrom = 'standard', domain = null, defaultBikeId = null, onclose, oncreated, onchange = null } = $props();

  // svelte-ignore state_referenced_locally
  const isNew = !trip;
  /*
   * v0.35.0 (AP29, Noah 4b + 5a): nothing typed is lost. As soon as a name is typed, the new trip is
   * saved (autoId) and every further choice here updates it; closing the window keeps it (Pack then
   * opens it, with Undo). Only "Discard" takes back the trip this window made (it has nothing else yet).
   * The dialog's own trip is left out of `trips`, so "Copy the last trip" never copies itself.
   */
  let autoId = $state(null);
  let autoNow = null; // the trip's id and creation time, fixed at the first save
  let ended = false; // "Create trip" or "Discard": closing does nothing more
  const trips = $derived(allTrips.filter((x) => x.id !== autoId));
  // VS1 (Noah 14.10.2026): «always the standard bike» wins over the bike of the open trip; with «the one
  // ridden last» the open trip's bike comes first, as before
  // svelte-ignore state_referenced_locally
  const openBike = tourBike.mode === 'last' && bikes.some((b) => b.id === defaultBikeId);
  // svelte-ignore state_referenced_locally
  let draft = $state(
    trip
      ? { title: trip.title, startDate: trip.startDate ?? '', days: trip.days ?? 1, bikeId: trip.bikeId ?? bikes[0]?.id, testTrip: trip.testTrip === true }
      : // v0.25.1 (Noah 2a): a new trip starts filled in: start date (today, after 14:00 tomorrow) and
        // the bike of the open or last trip; the name follows below. "Create trip" works untouched.
        { title: '', startDate: rideDate(), days: 1, bikeId: openBike ? defaultBikeId : tourBikeId(trips, bikes) ?? bikes[0]?.id },
  );
  // P3b 4a: a bike chosen here stays chosen everywhere (lastchoice.js)
  // svelte-ignore state_referenced_locally
  const openedBike = draft.bikeId;
  $effect(() => {
    if (draft.bikeId && draft.bikeId !== openedBike) chooseBike(draft.bikeId);
  });
  // v0.25.1 (Noah 2a): the name is made from bike, date and days until Noah types in it.
  let autoName = $state(isNew);
  // v0.25.0 (M3): the trip's context. An older trip without an overnight value shows none chosen.
  // svelte-ignore state_referenced_locally
  const was = {
    hours: trip?.hours != null ? String(trip.hours) : '',
    overnight: trip?.overnight ?? null,
    cook: !!trip?.cook,
    min: trip?.wx?.min ?? null,
    max: trip?.wx?.max ?? null,
    rain: trip?.wx?.rain ?? 'none',
    event: trip ? isEvent(trip) : false,
    // v0.66.0 (Noah 8a): Bivouac + tent; a new trip starts with the tent (as the old "Outdoor (tent, bivvy)").
    tent: trip?.tent !== false, // an older outdoor trip (no field) had the tent
    // Noah 21.10.2026: the eat reminder on the way, on or off for this tour and how often (essen.js tripEat)
    eatOn: tripEat(trip).on,
    eatEvery: tripEat(trip).every,
  };
  let ctx = $state({ ...was });
  const days = $derived(Math.max(1, Number(draft.days) || 1));
  // Noah 1a: None for 1 day, Outdoor from 2 days on, until one is chosen.
  // v0.30.0 (Noah, finding 2): a new trip asks for the night only from 2 days on; one day has none.
  const night = $derived(isNew && days === 1 ? 'none' : ctx.overnight ?? (isNew ? (days > 1 ? 'outdoor' : 'none') : null));
  const hoursNum = $derived(ctx.hours.trim() === '' ? null : Number(ctx.hours.replace(',', '.')));
  const hoursOk = $derived(hoursNum === null || (hoursNum >= 0.5 && hoursNum <= 24));
  const wet = $derived(ctx.rain === 'showers' || ctx.rain === 'rain');
  const wxOut = $derived(ctx.min != null || ctx.max != null || ctx.rain !== 'none' ? { min: ctx.min, max: ctx.max, rain: ctx.rain } : null);
  // v0.47.3 (Noah: «Kühl + Regen» brought nothing): a chip sets, it never takes off (dayride.js pickWxChip).
  function pickWx(choice) {
    wxTouched = true; // v0.25.1: Noah's own choice; the forecast leaves it alone
    Object.assign(ctx, pickWxChip(ctx, choice));
  }
  /** The context fields to store (only for bike trips). */
  // v0.66.0 (Noah 7a, 9a): dark: the ride goes into the dark (Light comes); sets: the ride blocks taken off here.
  // Idee 52 (Touren b): the intent the new tour was made from (its questions come back in the Rückblick)
  let intent = $state(null);
  const ctxFields = () => ({ ...(isNew && intent ? { intent: $state.snapshot(intent) } : {}), eat: { on: ctx.eatOn, every: ctx.eatEvery }, hours: hoursOk ? hoursNum : null, overnight: night, cook: night === 'outdoor' && ctx.cook, tent: night === 'outdoor' && ctx.tent, wx: wxOut, event: ctx.event, dark, ...(isNew && off.length ? { sets: Object.fromEntries(off.map((k) => [k, false])) } : {}), ...(isNew && wxPlace ? { place: wxPlace } : {}), ...(isNew && pickedRoute ? routeFields(pickedRoute, (n) => (n ? t('Start of {name}', { name: n }) : t('Route start'))) : {}) });
  // v0.66.0 (Noah 8a): the night as one choice: none, Bivouac, Bivouac + tent, Hotel/hut.
  const choice = $derived(night === 'outdoor' ? (ctx.tent ? 'tent' : 'bivy') : night === 'lodging' ? 'hotel' : night);
  function pickNight(key) {
    const f = nightFields(key);
    ctx.overnight = f.overnight;
    ctx.tent = f.tent;
  }
  // v0.66.0 (Noah 7a): Light comes by itself when the ride goes into the dark (sunset at the trip's or the home place).
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  const darkPlace = $derived(trip?.place ?? wxPlace ?? homeOf($homeQ?.value) ?? null);
  const dark = $derived(ridesIntoDark({ ...(trip ?? {}), startDate: draft.startDate, days, hours: hoursOk ? hoursNum : null }, darkPlace));
  // v0.66.0 (Noah 9a): the ride blocks the window suggests, taken off with a tap (a visible suggestion, never forced).
  // v0.114.0 (Noah: «92 Teile … nur 10-20»): Repair (36 tools) and Charging no longer come by themselves
  // with a new trip; they stay one switch away in Packen (answer 1a: building blocks only when packing).
  // v0.124.0 B5 (Noah «a ★ Ja, schlank dabei»): a slim Repair (at most 8 parts) comes again by itself,
  // a suggestion that Packen takes off with one tap; a Repair that is not slim yet stays off (repairslim.js).
  // svelte-ignore state_referenced_locally
  let off = $state(isNew ? newTripOff(items) : []);
  // v0.114.0 (bug «Letzte Tour»): a new trip never started from a past trip here, only Standard or a template.
  // v0.143.0 WS3 (Release-Analyse F5, Noah 14.10.2026 «1a»): «Like the last trip» is back, but only from a
  // trip really ridden with the chosen bike (riddenTrips: never a trip planned for later, never skipped).
  // svelte-ignore state_referenced_locally
  let routeOpen = $state(false); // «Find a route» (Noah 30.11.2026 «1a»)
  // Neue Tour (Noah 05.12.2026 «3a»): «Take this route» fills the window, «Create trip» then builds the trip with the route.
  let pickedRoute = $state.raw(null);
  // Skitouren: the route that «Suggestion in a minute» takes when no mountain was chosen (SkiRouten.svelte tells the first row)
  let firstSki = $state.raw(null);
  function takeRoute(c) {
    pickedRoute = c;
    if (c.name) (draft.title = c.name.slice(0, 80)), (autoName = false);
    if (c.start) draft.startDate = c.start;
    if (c.days) draft.days = c.days;
    if (c.hours != null) ctx.hours = String(c.hours);
  }
  let start = $state(startFrom);
  // v0.26.1 (AP18, Noah 17b): a template brings its days, riding hours, overnight stay (+ cooking) and
  // bike as the dialog's defaults; everything stays changeable here.
  function useTemplate(id) {
    const d = templateDefaults(templates.find((x) => x.id === id), bikes);
    if (d.days) draft.days = d.days;
    if (d.bikeId) draft.bikeId = d.bikeId;
    if (d.hours != null) ctx.hours = String(d.hours);
    if (d.overnight) (ctx.overnight = d.overnight), (ctx.cook = d.cook);
  }
  // svelte-ignore state_referenced_locally
  if (isNew) useTemplate(startFrom);
  // v0.39.0 (AP28): a template makes a trip of its own area (older templates: bikepacking).
  // svelte-ignore state_referenced_locally
  const startTpl = templates.find((x) => x.id === startFrom);
  // svelte-ignore state_referenced_locally
  // v0.114.0 (Noah): a new trip starts as Fahrrad, unless it comes from a template or an area's page.
  // svelte-ignore state_referenced_locally
  let area = $state(startTpl ? tplDomain(startTpl) : DOMAIN[domain] && DOMAIN[domain].trip !== false ? domain : BIKEPACKING);
  // v0.114.0 (answer 2a): «Sportart» Fahrrad · Skitour · Wandern in sight, the other areas behind «+ Andere».
  // Data cleanup 14.10.2026: which areas are in sight, their names and icons come from domains.js (DOMAINS[].sport).
  // v0.124.0: the examples' icons (also the sports) for the shared option button (ui/OptionButton.svelte).
  const EX_ICON = { bag: Briefcase, hut: Hotel, ski: MountainSnow, walk: Footprints, bike: BikeIcon, route: Route, mountain: Mountain, downhill: TrendingDown, tent: Tent };
  // SA1–SA3 (Noah 14.10.2026 «SA1–SA3 freigegeben», «1a 2a 3a 4b 5b»): one sports list (sports.js). The bike
  // sports pack from the bike area; Fahrrad is chosen (1a); the sports used most come first (5b).
  // svelte-ignore state_referenced_locally
  const SPORTS = orderSports(allTrips ?? [], trip ? sportOf(trip) : null).map((s) => ({ key: s.key, name: s.name, raw: !!s.raw, icon: EX_ICON[s.icon] ?? BikeIcon }));
  const otherAreas = TRIP_DOMAINS.filter((d) => d.key !== BIKEPACKING && !isSport(d.key));
  // svelte-ignore state_referenced_locally
  let sport = $state(isSport(sportForArea(area)) ? sportForArea(area) : null);
  /** A sport chip: its area follows; a bike sport brings its own standard bike (2a, below). */
  function pickSport(key) {
    if ((key === 'ski') !== (sport === 'ski')) pickedRoute = null; // a mountain is no route for a bike, a bike route none for a mountain
    sport = key;
    area = areaOf(key);
  }
  function pickArea(key) {
    if (sport === 'ski') pickedRoute = null;
    sport = null;
    area = key;
  }
  // svelte-ignore state_referenced_locally
  let othersOpen = $state(otherAreas.some((d) => d.key === area));
  // v0.114.0 (answer 3b, B2): two example templates per kind of trip; they can be hidden.
  let example = $state(null);
  // Neue Tour (Noah «1a» 02.01.2027): route, intent and template stand behind one closed line «Quick start»; the blocks stay in
  // the window (hidden), so «Suggestion in a minute» still finds the first ski route.
  let fastOpen = $state(false);
  let packOpen = $state(false); // «5a»: the packing list preview is one closed line
  const hiddenQ = liveQuery(() => db.settings.get(EXAMPLES_HIDDEN));
  const examples = $derived($hiddenQ?.value ? [] : examplesFor(area));
  const chosenEx = $derived(examples.find((x) => x.id === example) ?? null);
  function pickExample(ex) {
    start = 'standard';
    example = ex.id;
    draft.days = ex.days;
    moreWanted = ex.days >= 3;
    if (ex.hours != null) ctx.hours = String(ex.hours);
    if (ex.overnight) (ctx.overnight = ex.overnight), (ctx.cook = false);
  }
  async function hideExamples() {
    example = null;
    await db.settings.put({ key: EXAMPLES_HIDDEN, value: true });
  }
  // v0.39.0 (Noah 6a): archived templates are not offered; only the ones of the chosen area.
  const areaTemplates = $derived(templates.filter((x) => !x.archivedAt && tplDomain(x) === area));
  const chosenTpl = $derived(templates.find((x) => x.id === start) ?? null);
  const byBike = $derived(isNew ? !!DOMAIN[area]?.bike : hasBike(trip));
  // the closed line «Quick start» says what is chosen in it
  const fastLine = $derived.by(() => {
    const parts = [];
    if (pickedRoute?.name) parts.push(t('Route: {name}', { name: pickedRoute.name }));
    if (chosenTpl) parts.push(chosenTpl.name);
    else if (start === 'last') parts.push(t('Like last time'));
    else if (start === 'history') parts.push(t('From your trips'));
    else if (chosenEx) parts.push(t(chosenEx.name));
    return parts.length ? parts.join(' · ') : sport === 'ski' ? t('Template or mountain · all optional') : t('Template, route or intent · all optional');
  });
  // v0.143.0 WS3: the trips a copy may come from, and the last one ridden with the bike chosen above
  // (the bike chips decide the bike; «Like the last trip» follows them).
  const ridden = $derived(riddenTrips(trips));
  const lastRidden = $derived(isNew && byBike && draft.bikeId ? lastTripOn(draft.bikeId, ridden) : null);
  // Paket H (Noah 19.10.2026 «1b»): «From your trips»: what was along on at least half of your earlier
  // trips of this sport (startlists.js). newTrip / newPackTrip copy it like «the last trip».
  const hist = $derived(isNew ? historyTrip({ domain: area, bikeId: byBike ? draft.bikeId : null, trips, items }) : null);
  const source = $derived(start === 'history' && hist ? [hist] : ridden);
  function pickHistory() {
    start = 'history';
    example = null;
  }
  const lastWhen = $derived(lastRidden?.startDate ? new Date(`${lastRidden.startDate}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const lastLine = $derived(lastRidden ? [lastWhen, lastRidden.bike ?? bikes.find((b) => b.id === lastRidden.bikeId)?.name ?? ''].filter(Boolean).join(' · ') : '');
  function pickLast() {
    start = 'last';
    example = null;
  }
  const areaItems = $derived(items.filter((i) => isInventory(i) && inDomain(i, area)).length);
  // A template of another area does not fit: back to the standard (the area's items).
  // v0.28.0 (Noah 8.10.2026): a new trip starts with the standard set; templates are optional.
  $effect(() => {
    const tp = templates.find((x) => x.id === start);
    if (tp && tplDomain(tp) !== area) start = 'standard';
    // v0.143.0 WS3: no ridden trip with this bike (or not a bike trip): back to the standard
    if (start === 'last' && !lastRidden) start = 'standard';
    if (start === 'history' && !hist) start = 'standard';
    if (example && !examplesFor(area).some((x) => x.id === example)) example = null;
  });
  let error = $state('');
  // Paket «Reste» 1041 (Einheitliche Formulare 4b): after «Create trip»/«Save» the wrong fields show their
  // message at the field, the line above the buttons counts them, and the cursor goes to the first one.
  let errors = $state({});
  let tried = $state(false);
  let sumOn = false; // the line above the buttons is the count of wrong fields (not another message)
  function checkTrip() {
    const out = {};
    if (!draft.title.trim()) out.title = t('Give the trip a name.');
    if (byBike && !bike) out.bike = bikes.length ? t('Choose a bike.') : t('Add a bike first.');
    if (byBike && !hoursOk) out.hours = t('Riding hours per day: between 0.5 and 24, or leave it empty.');
    return out;
  }
  const missingLine = (n) => tn(n, '{n} entry is missing or wrong. It is marked in red.', '{n} entries are missing or wrong. They are marked in red.');
  $effect(() => {
    if (!tried) return;
    const found = checkTrip();
    errors = found;
    const n = Object.keys(found).length;
    if (n) (error = missingLine(n)), (sumOn = true);
    else if (sumOn) (error = ''), (sumOn = false);
  });
  let dialog;
  const bike = $derived(bikes.find((b) => b.id === draft.bikeId));
  $effect(() => {
    // v0.127.0 A-U5: the made name is one no other trip has («… (2)»), like the day ride's
    if (autoName) draft.title = freeTitle(rideName({ bike: byBike ? bike?.name : '', label: byBike ? '' : t(domainName(area)), date: draft.startDate, days }), trips);
  });

  /* ---------- v0.127.0 A-U5 «Formulare nutzen vorhandene Daten» (formprefill.js) ---------- */
  // The riding hours of the last similar trips (same days), on a green field with where they come from;
  // typing replaces them, a template or an example sets its own. Nothing is locked.
  const simHours = $derived(isNew && byBike ? similarHours(trips, days) : null);
  let hoursOwn = $state(false);
  let hoursSet = ''; // the value the suggestion put in last
  $effect(() => {
    if (!isNew || hoursOwn) return;
    const v = simHours ? String(simHours.hours) : '';
    if (ctx.hours === '' || ctx.hours === hoursSet) {
      ctx.hours = v;
      hoursSet = v;
    }
  });
  const hoursPre = $derived(isNew && !hoursOwn && !!simHours && ctx.hours === String(simHours.hours));
  const hoursFrom = $derived(
    !simHours ? '' : days === 1 ? tn(simHours.n, 'like your last day ride · you can change it', 'like your last {n} day rides · you can change it') : days === 2 ? tn(simHours.n, 'like your last two-day trip · you can change it', 'like your last {n} two-day trips · you can change it') : tn(simHours.n, 'like your last trip of {d} days · you can change it', 'like your last {n} trips of {d} days · you can change it', { d: days }),
  );
  // the bike of the last trip (chosen above), said once below the chips until another one is tapped
  // svelte-ignore state_referenced_locally
  const bikeAtStart = isNew && trips.some((x) => hasBike(x) && !x.skipped && x.bikeId === draft.bikeId) ? draft.bikeId : null;
  // svelte-ignore state_referenced_locally
  const bikeFromOpen = openBike;
  let bikeOwn = $state(false);
  const bikePre = $derived(!!bikeAtStart && !bikeOwn && draft.bikeId === bikeAtStart && bikes.length > 1);
  // VS1–VS4 (Noah 14.10.2026 «VS1–VS4 freigegeben», «1a 2b 3a»): the standard bike (first in the order)
  // has a star and is chosen unless «the one ridden last» was picked; the app asks that once, here,
  // at the first new trip with more than one bike. «Change standard» opens the order window.
  const stdBike = $derived(standardBike(bikes));
  const stdPre = $derived(!bikeFromOpen && !bikeOwn && tourBike.mode !== 'last' && draft.bikeId === stdBike?.id && bikes.length > 1);
  let askTourBike = $state(false);
  let orderOpen = $state(false);
  $effect(() => {
    // «bei der allerersten Tour, nur einmalig» (Noah 13.10.2026 21:33): only while no trip exists yet
    if (!isNew || bikes.length < 2 || bikeFromOpen || (allTrips ?? []).length) return;
    db.settings.get(TOUR_BIKE).then((row) => (askTourBike = !row));
  });
  // a new standard chosen in the order window comes along while no bike was tapped
  let prevStd = null;
  $effect(() => {
    const id = stdBike?.id ?? null;
    if (isNew && !bikeOwn && !bikeFromOpen && tourBike.mode !== 'last' && prevStd && id && id !== prevStd && draft.bikeId === prevStd) draft.bikeId = id;
    prevStd = id;
  });
  async function answerTourBike(mode) {
    askTourBike = false;
    await setTourBike(db, mode);
    if (!bikeOwn) draft.bikeId = tourBikeId(trips, bikes, mode) ?? draft.bikeId;
  }
  // SA1 (2a): every bike sport brings its own standard bike (sports.js sportBikeId: the one set with
  // «Als Standard für …», else one whose type fits, else the bike above). A tapped bike stays.
  const sportBikesQ = liveQuery(() => db.settings.get(SPORT_BIKES));
  const savedSportBikes = $derived($sportBikesQ?.value ?? {});
  const baseBikeId = $derived(tourBike.mode === 'last' ? tourBikeId(trips, bikes, 'last') : stdBike?.id ?? bikes[0]?.id);
  $effect(() => {
    if (!isNew || bikeOwn || bikeFromOpen || !isBikeSport(sport)) return;
    const id = sportBikeId(sport, bikes, savedSportBikes, baseBikeId);
    if (id && draft.bikeId !== id) draft.bikeId = id;
  });
  /** The chosen bike is the sport's own standard (not only the general one). */
  const sportStd = $derived(isNew && isBikeSport(sport) && sport !== CYCLING && bikes.length > 1 && ownSportBike(sport, bikes, savedSportBikes, draft.bikeId));
  /** A tapped bike that is not the sport's standard: «Als Standard für Gravel» saves it for the sport. */
  const canSetSportBike = $derived(isNew && bikeOwn && isBikeSport(sport) && sport !== CYCLING && bikes.length > 1 && sportBikeId(sport, bikes, savedSportBikes, null) !== draft.bikeId);
  async function setSportBike() {
    await db.settings.put({ key: SPORT_BIKES, value: { ...$state.snapshot(savedSportBikes), [sport]: draft.bikeId } });
  }
  // the check at the name field: another trip has this name → a free one to take with one tap
  const clash = $derived(nameClash(draft.title, trips, trip?.id ?? null));
  const clashWhen = $derived(clash?.trip.startDate ? new Date(`${clash.trip.startDate}T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' }) : '');
  const takeFree = () => ((draft.title = clash.suggestion), (autoName = false));

  // v0.25.1 (Noah 3a): with a home place and the internet, the weather preset comes from the
  // forecast for the start date (short timeout; offline or failed: nothing happens). Once Noah
  // picks a weather himself, the forecast no longer changes it.
  let forecast = $state.raw(null);
  let wxTouched = $state(false);
  const fcWx = $derived(isNew && byBike ? forecastPreset(forecast, draft.startDate) : null);
  const fromForecast = $derived(!!fcWx && ctx.min === fcWx.min && ctx.max === fcWx.max && ctx.rain === fcWx.rain);
  // v0.114.0 (Noah: «Wettervorschlag … mit PLZ, kostenlos»): the start place, from the settings' home place,
  // changeable here by postcode or name (Open-Meteo's free place search). Kept on the trip (trip.place).
  let wxPlace = $state.raw(null);
  let placeText = $state('');
  let placeTyped = $state(false);
  let placeBusy = $state(false);
  let placeErr = $state('');
  $effect(() => {
    const home = homeOf($homeQ?.value);
    if (isNew && !placeTyped && !wxPlace && home) placeText = home.name ?? '';
  });
  // v0.127.0 A-U5: the home place as the start, green with where it comes from, until changed
  const placePre = $derived(isNew && !placeTyped && !wxPlace && !!homeOf($homeQ?.value)?.name && placeText === homeOf($homeQ?.value)?.name);
  async function findPlace() {
    const q = placeText.trim();
    if (!q || placeBusy) return;
    placeBusy = true;
    placeErr = '';
    try {
      const [p] = await searchPlace(q);
      if (p) {
        wxPlace = { name: p.name, lat: p.lat, lon: p.lon };
        placeText = p.name;
        wxTouched = false; // a new place: its forecast may set the weather again
      } else placeErr = t('No place found for «{q}».', { q });
    } catch {
      placeErr = t('No connection: the weather stays as chosen.');
    } finally {
      placeBusy = false;
    }
  }
  $effect(() => {
    if (!isNew) return;
    const p = wxPlace;
    let gone = false;
    (p ? Promise.resolve(p) : db.settings.get('homePlace').then((r) => homeOf(r?.value)))
      .then((pl) => (pl ? fetchHomeForecast(pl) : null))
      .then((fc) => !gone && fc && (forecast = fc))
      .catch(() => {});
    return () => (gone = true);
  });
  $effect(() => {
    if (!fcWx || wxTouched) return;
    ctx.min = fcWx.min;
    ctx.max = fcWx.max;
    ctx.rain = fcWx.rain;
  });

  $effect(() => {
    dialog.showModal();
  });

  /** The start of a new bike trip (template, last trip or standard set), before its context. */
  function startTrip() {
    const tpl = templates.find((x) => x.id === start);
    const base = tpl ? tripFromTemplate({ ...draft, bike }, tpl, items, Date.now(), setsValue) : newTrip({ ...draft, bike, overnight: night }, start === 'standard' ? [] : source, items);
    return { base, tpl, fromCopy: !tpl && !!base.copiedFrom };
  }
  // v0.25.0 (M3): "Your packing list", live from the same pure functions as "Create trip".
  // v0.30.0 (Noah, finding 2): the start as a card (count, weight, names) and what comes by itself.
  const preview = $derived.by(() => {
    if (!isNew || !byBike || !bike) return null;
    const { base, tpl, fromCopy } = startTrip();
    const fields = ctxFields();
    const trip = { ...base, ...fields, hours: fields.hours ?? base.hours ?? null };
    const start = fromCopy ? startEntries(trip, items) : base.entries;
    const sum = contextSummary(start, trip, items);
    const list = dropNightOnly(start, trip, items).filter((e) => byId.has(e.itemId));
    return { tpl, ...sum, w: entriesWeight(list, items), n: list.length };
  });
  const byId = $derived(new Map(items.map((i) => [i.id, i])));

  // v0.30.0 (Noah, finding 2): the new trip as "Create trip" will make it, live (count on the button).
  const built = $derived(isNew && byBike && bike ? buildBikeTrip({ draft: { ...draft }, bike, start, templates, trips: source, items, fields: ctxFields(), sets: setsValue }, 0) : null);
  // Building blocks that do not come by themselves (contextSets), with what each would add. The
  // same function as Pack's "Add material → Building blocks" (addSetEntries), same bags skipped.
  const setsQ = liveQuery(() => db.settings.get(SETS_KEY));
  const setsValue = $derived($setsQ?.value ?? []);
  const sets = $derived(allSets($setsQ?.value).map((s) => ({ ...s, label: s.builtIn ? s.name.replace(/^(Night|Nacht): /, '') : s.name })));
  const skip = $derived(new Set([...bagItemIds(bags), ...(bike?.fixtures ?? [])]));
  let picked = $state([]);
  const blocks = $derived.by(() => {
    if (!built) return [];
    const comes = contextSets({ overnight: night, cook: night === 'outdoor' && ctx.cook, tent: night === 'outdoor' && ctx.tent, dark, event: ctx.event });
    return sets
      .filter((s) => !comes.includes(s.key) && !OFFER_ONLY.includes(s.key))
      .map((s) => {
        const add = addSetEntries(built, items, s, { skip, slotOf: () => 'body' }).entries.slice(built.entries.length);
        const w = entriesWeight(add, items);
        return { ...s, n: add.length, weight: w.missing && !w.g ? formatWeight(null) : knownWeight(w.g, w.missing), names: add.map((e) => `${nameOf(byId.get(e.itemId))}${e.qty > 1 ? ` ${e.qty}×` : ''}`), tip: isBlockTip(s, { wet, max: ctx.max, night }) };
      })
      .filter((s) => s.n > 0 || picked.includes(s.key))
      .sort((a, b) => b.tip - a.tip); // the tips first
  });
  const chosen = $derived(blocks.filter((s) => picked.includes(s.key)));
  const pick = (key) => (picked = picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key]);
  /** The trip with the chosen blocks, each into its usual bag (Pack: tripSlot with the trip's setup). */
  const withBlocksOnly = (nt) => {
    const out = chosen.reduce((cur, s) => ({ ...cur, entries: addSetEntries(cur, items, s, { skip, slotOf: (i) => tripSlot(i, cur.setup) }).entries }), nt);
    return out;
  };
  const withBlocks = withBlocksOnly;
  // SA1: the trip keeps its sport (sports.js); trips of other areas (Weekend, World trip) have none.
  const withSport = (nt) => (sport ? { ...nt, sport } : nt);
  // v0.114.0 (answers 4b, 7a): the list in four groups; the button counts what goes into the bags.
  const warmIds = $derived(new Set((preview?.weather ?? []).filter((i) => coldLayer(i)).map((i) => i.id)));
  const builtEntries = $derived(built ? withBlocks(built).entries : []);
  const packList = $derived(built ? groupEntries(builtEntries, items, warmIds) : null);
  // 0.161.0 (Bugfixes 0.132.2 B1, Noah 5b + 4a): the button counts what the trip will hold, as Pack does:
  // «x in the bags · y on me»; on me = the body and the worn places (swap.js isOnMe), as on the trip.
  const known = $derived(new Set(items.map((i) => i.id)));
  const meN = $derived(builtEntries.filter((e) => known.has(e.itemId) && isOnMe(e)).length);
  const bagN = $derived(builtEntries.filter((e) => known.has(e.itemId)).length - meN);
  const total = $derived(bagN + meN);
  // v0.114.0 (answer 5b, B3): the event brings the block «Rennen»; its items named in the hint.
  const raceItems = $derived(items.filter((i) => isInventory(i) && inDomain(i, BIKEPACKING) && i.sets?.includes('race') && !skip.has(i.id)));
  const RACE_COLOR = STD_CATEGORIES.find((c) => c.key === 'cook').color;
  const raceW = $derived(entriesWeight(raceItems.map((i) => ({ itemId: i.id, qty: 1 })), items));

  /** Idee 52: the proposal of the intent step fills the window; «Create trip» then saves it at once. */
  async function fromIntent(p, key, answers, create) {
    intent = intentRecord(key, answers, p);
    if (autoName) (draft.title = t(p.title)), (autoName = false);
    if (p.startDate) draft.startDate = p.startDate;
    draft.days = p.days;
    moreWanted = p.days >= 3;
    ctx.overnight = p.overnight;
    ctx.cook = p.cook;
    ctx.tent = p.tent;
    if (p.hours) ctx.hours = String(p.hours);
    chose = true;
    if (create) {
      await tick();
      dialog?.querySelector('form')?.requestSubmit();
    }
  }

  // v0.30.0 (Noah, finding 2): when and how long as chips; the date field stays for any other day.
  const today = localDay();
  const tomorrow = localDay(new Date(Date.now() + 864e5));
  let daysInput = $state();
  const LENGTHS = [{ n: 1, name: 'Day ride' }, { n: 2, name: '2 days' }, { n: 3, name: 'More' }];
  // "More" chosen (the field stays while typing 2 or 1), or 3 and more days (also from a template).
  let moreWanted = $state(false);
  // «Hilf mir planen» (Assistent, Noah 15.10.2026 «1 beides»): the plan's answers come into a new trip once.
  // svelte-ignore state_referenced_locally
  const planPrefill = isNew ? readPlan(take(PLAN_KEY)) : null;
  if (planPrefill) {
    draft.startDate = planPrefill.startDate;
    draft.days = Math.max(1, Number(planPrefill.days) || 1);
    moreWanted = draft.days >= 3;
    if (planPrefill.bikeId && bikes.some((b) => b.id === planPrefill.bikeId)) draft.bikeId = planPrefill.bikeId;
    if (DOMAIN[planPrefill.area]) area = planPrefill.area;
    if (draft.days > 1 && planPrefill.night) pickNight(planPrefill.night);
    if (planPrefill.rain === 'rain') pickWx({ rain: 'rain' }); // said in the search («… Regen angesagt»): it stays, the forecast leaves it alone
    if (typeof planPrefill.title === 'string' && planPrefill.title.trim()) (draft.title = planPrefill.title.trim().slice(0, 80)), (autoName = false); // said in the search
  }
  const moreDays = $derived(moreWanted || days >= 3);
  async function pickLength(n) {
    draft.days = n < 3 ? n : Math.max(3, days);
    moreWanted = n === 3;
    if (n === 3) {
      await tick();
      daysInput?.focus();
    }
  }
  // Templates in words: "1 day · 2 h · Standard + Rain", else their item count.
  const stdIds = $derived(bike ? newTrip({ title: '', startDate: '', days: 1, bike, overnight: 'none' }, [], items, 0).entries.map((e) => e.itemId) : []);
  function tplLine(tp) {
    const d = templateDefaults(tp, bikes);
    const parts = [tn(d.days ?? 1, '{n} day', '{n} days')];
    if (d.hours != null) parts.push(t('{n} h', { n: num(d.hours) }));
    // v0.30.1 (Noah N10): always in blocks ("Standard + Rain + Light"), the rest as "+ 3 extra".
    // v0.32.0 (finding 5): "Standard + Rain + 2 extra" (blocksLine, the same words as the Templates page).
    // v0.39.0 (AP28): a linked template says its blocks itself.
    const linked = templateParts(tp, setsValue);
    parts.push(linked ? blocksLine(linked, blockLabel) : blocksLine(templateBlocks((tp.entries ?? []).map((e) => e.itemId), stdIds, sets, items), (s) => s.label));
    return parts.join(' · ');
  }
  function pickStart(id) {
    start = id;
    example = null;
    useTemplate(id);
  }
  // «Packvorlagen auffindbar» (Noah «2a» 18.12.2026): your own templates stand in a row right under the sport; the one that fits
  // the trip (same length, then bike and night, then the most used) is named under the row with one tap «Take it». It is not
  // chosen behind your back: a chosen template swaps the whole packing list, and the Standard list stays the quiet default.
  let tplOwn = $state(false); // true once you tapped a template (or Standard)
  const fit = $derived(isNew ? bestTemplate(areaTemplates, { bikeId: draft.bikeId, days, overnight: night, sport }, trips, localDay()) : null);
  // At most TPL_SHOWN chips stand in the row (the chosen one and the one that fits first); «+ n more» opens the rest.
  const TPL_SHOWN = 8;
  let tplAll = $state(false);
  const tplChips = $derived.by(() => {
    if (tplAll || areaTemplates.length <= TPL_SHOWN) return areaTemplates;
    const first = [areaTemplates.find((x) => x.id === start), fit].filter(Boolean);
    const ids = new Set(first.map((x) => x.id));
    return [...first.filter((x, i) => first.findIndex((y) => y.id === x.id) === i), ...areaTemplates.filter((x) => !ids.has(x.id))].slice(0, TPL_SHOWN);
  });
  function chooseTemplate(id) {
    tplOwn = true;
    if (id) pickStart(id);
    else (start = 'standard'), (example = null);
  }

  // L9: "+ Add a bike" inside the dialog when there is no bike (it was a dead end: "Choose a bike." without a choice).
  let addingBike = $state(false);
  let bikeName = $state('');
  let bikeBusy = $state(false);
  let bikeInput = $state();
  $effect(() => {
    if (addingBike && bikeInput) bikeInput.focus();
  });
  // Noah 22.11.2026 «1b»: «Suggestion in a minute» makes the trip like «Create trip» and then shows «Your suggestion» (the page #/pack/vorschlag)
  let wantSuggest = $state(false);
  async function saveBike() {
    const name = bikeName.trim();
    if (!name) return (error = t('Give the bike a name.'));
    if (bikeBusy) return;
    bikeBusy = true;
    try {
      const rec = newBikeRecord(name, bikes, $state.snapshot(bags));
      await db.bikes.put(rec);
      draft.bikeId = rec.id;
      addingBike = false;
      bikeName = '';
      error = '';
    } catch {
      error = t('Could not save. Please try again.');
    } finally {
      bikeBusy = false;
    }
  }

  /** v0.39.0 (AP28): a new trip without a bike: from a template of this area, a copy of the last one, or the area's items. */
  function packTrip(readyStandard, now) {
    const snap = $state.snapshot(draft);
    if (chosenTpl) return withSkiRoute(withSport(tripFromTemplate(snap, $state.snapshot(chosenTpl), items, now ?? Date.now(), $state.snapshot(setsValue))));
    return withSkiRoute(withSport(newPackTrip({ ...snap, domain: area, readyStandard }, start === 'standard' ? [] : start === 'history' && hist ? [hist] : trips, items, now ?? Date.now())));
  }
  // Skitouren (Noah 05.12.2026 «1-5a»): the chosen mountain brings its route and the ski fields (peak, climb, heights) into the trip, as «Plan as a
  // ski tour» does; «Suggestion in a minute» without a choice takes the first route of the block.
  function withSkiRoute(nt) {
    const r = sport === 'ski' ? (pickedRoute?.skiRoute ?? (wantSuggest && !pickedRoute ? firstSki : null)) : null;
    return r ? tripFromRoute($state.snapshot(r), nt, nt.startDate || null) : nt;
  }

  // «Rückmeldungen» (Noah 19.10.2026 «2a»): «Save», ✕, back and Escape say what was saved; a second tap
  // while it saves does nothing; a failed save keeps the window and what was typed, with one line why.
  const save = once(async (event) => {
    event.preventDefault();
    error = '';
    try {
      if ((await store()) === false) return;
    } catch (err) {
      ended = false;
      return (error = saveFailed(err));
    }
    dialog.close();
  });
  /** The changes of an existing trip as they stand now, as one function of the stored trip (for «Save» and for «Undo» after «Discard»). */
  function editFn() {
    const changes = { title: draft.title.trim(), startDate: draft.startDate, days: Math.max(1, Number(draft.days) || 1) };
    if (draft.testTrip !== (trip.testTrip === true)) changes.testTrip = draft.testTrip; // 0.161.0 (Noah H3a)
    if (byBike) {
      // v0.25.0 (M3): only what was changed here is stored (an older trip keeps its values).
      const f = ctxFields();
      if (ctx.hours !== was.hours) changes.hours = f.hours;
      if (night && (night !== was.overnight || ctx.cook !== was.cook || f.tent !== hasTent({ overnight: was.overnight, tent: was.tent }))) Object.assign(changes, { overnight: night, cook: f.cook, tent: f.tent });
      if (f.dark !== !!trip.dark) changes.dark = f.dark; // v0.66.0: Light follows the dark
      // v0.25.1: weather chosen here is no longer "from the forecast".
      if (ctx.min !== was.min || ctx.max !== was.max || ctx.rain !== was.rain) Object.assign(changes, { wx: f.wx, wxFrom: null, wxTouched: true });
      if (ctx.event !== was.event) changes.event = ctx.event;
      if (ctx.eatOn !== was.eatOn || ctx.eatEvery !== was.eatEvery) changes.eat = f.eat;
    }
    const switching = byBike && draft.bikeId !== trip.bikeId;
    const toBike = switching ? $state.snapshot(bike) : null;
    const its = $state.snapshot(items);
    // Another bike brings its own bags; items in a place it has no bag for go to the seat pack.
    // 9b: a changed context (duration, overnight stay, weather) applies at once, with Undo in Pack.
    return (cur) => {
      const next = { ...cur, ...changes, ...(switching ? switchBike(cur, toBike) : {}) };
      const out = { ...changes, ...(switching ? switchBike(cur, toBike) : {}) };
      return hasContext(next) ? { ...out, ...applyContext(next, its, cur) } : out;
    };
  }
  const applyEdit = async (fn) => (onchange ? onchange(fn) : db.trips.update(trip.id, touched(fn(await db.trips.get(trip.id)))));
  const edited = () => !isNew && JSON.stringify([$state.snapshot(draft), $state.snapshot(ctx)]) !== openedAs;
  async function store() {
    tried = true;
    const found = checkTrip();
    errors = found;
    if (Object.keys(found).length) {
      if (found.bike && !bikes.length) addingBike = true;
      error = missingLine(Object.keys(found).length);
      sumOn = true;
      await tick();
      const el = dialog?.querySelector('[aria-invalid="true"], [data-bad]');
      (el?.matches('input, select, textarea, button') ? el : el?.querySelector('button, input, select'))?.focus();
      return false;
    }
    if (isNew && !byBike) {
      const readyStandard = (await db.settings.get(readyKey(area)))?.value ?? null;
      const nt = packTrip(readyStandard, autoNow ?? Date.now());
      ended = true;
      clearTimeout(autoTimer);
      await db.trips.put(touched(nt));
      rememberDomain(area);
      oncreated?.(nt.id, { suggest: wantSuggest });
      // UI-Grundlagen (idea 3): one confirmation per action. Pack shows «Trip created · Change · Undo» itself.
      if (!oncreated) offerDone(t('"{name}" saved.', { name: nt.title }));
      offerTrip(nt); // ER2 (Noah 14.10.2026 «er1-er3 freigabe»): «Soll ich dich vor der Tour erinnern?»
    } else if (isNew) {
      const readyStandard = (await db.settings.get('readyStandard'))?.value ?? null;
      // v0.25.1: the same path as the day ride (dayride.js buildBikeTrip); wxFrom says the weather came from the forecast.
      const fields = { ...ctxFields(), ...(fromForecast ? { wxFrom: 'forecast' } : {}), ...(wxTouched ? { wxTouched: true } : {}) }; // a weather chosen by hand (also «No weather») is never replaced by the month or the forecast
      const nt = buildBikeTrip({ draft: $state.snapshot(draft), bike: $state.snapshot(bike), start, templates, trips: source, items, readyStandard, fields, sets: $state.snapshot(setsValue) }, autoNow ?? Date.now());
      ended = true;
      clearTimeout(autoTimer);
      // v0.30.0 (Noah, finding 2): the building blocks chosen in the window, like Pack's block chips.
      await db.trips.put(touched($state.snapshot(withSport(withBlocks(nt)))));
      rememberDomain(BIKEPACKING);
      oncreated?.(nt.id, { suggest: wantSuggest });
      // UI-Grundlagen (idea 3): one confirmation per action. Pack shows «Trip created · Change · Undo» itself.
      if (!oncreated) offerDone(t('"{name}" saved.', { name: nt.title }));
      offerTrip(nt); // ER2: «Soll ich dich vor der Tour erinnern?»
    } else {
      const didChange = edited();
      await applyEdit(editFn());
      if (didChange) offerDone(t('Changes to "{name}" saved.', { name: draft.title.trim() }));
    }
  }

  /*
   * P3b «Bedienregeln», T1a (Noah 15.10.2026 «4a»): a new trip is saved as soon as something is chosen
   * here (date, days, bike, kind of ride, weather, a template …), not only after a typed name; the name
   * the app made counts then. Only what a tap or a key changes counts (not the forecast filling in).
   */
  let chose = $state(false);
  const madeOf = () => JSON.stringify($state.snapshot([draft.startDate, draft.days, draft.bikeId, ctx, start, picked, area, off, dark, wxPlace]));
  function watchChoice(e) {
    if (!isNew || chose || ended || !e.isTrusted) return;
    const before = madeOf();
    setTimeout(() => {
      if (!chose && !ended && madeOf() !== before) chose = true;
    }, 0);
  }
  /* ---------- v0.35.0 (AP29): the new trip is saved while it is typed ---------- */
  /** The new trip as the window would make it now, or null while it cannot be made (no name typed, no bike, hours wrong). */
  async function autoRecord() {
    if (!autoKeep({ isNew, name: draft.title, changed: !autoName || chose })) return null;
    if (!byBike) {
      const readyStandard = (await db.settings.get(readyKey(area)))?.value ?? null;
      return packTrip(readyStandard, autoNow);
    }
    if (!bike || !hoursOk) return null;
    const readyStandard = (await db.settings.get('readyStandard'))?.value ?? null;
    const fields = { ...ctxFields(), ...(fromForecast ? { wxFrom: 'forecast' } : {}), ...(wxTouched ? { wxTouched: true } : {}) }; // a weather chosen by hand (also «No weather») is never replaced by the month or the forecast
    return $state.snapshot(withSport(withBlocks(buildBikeTrip({ draft: $state.snapshot(draft), bike: $state.snapshot(bike), start, templates, trips: source, items, readyStandard, fields, sets: $state.snapshot(setsValue) }, autoNow))));
  }
  let autoTimer;
  let autoBusy = Promise.resolve();
  function autoSave() {
    autoBusy = autoBusy.then(async () => {
      if (ended) return;
      autoNow ??= Date.now();
      const nt = await autoRecord();
      if (!nt || ended) return;
      await db.trips.put(touched(nt));
      autoId = nt.id;
    });
    return autoBusy;
  }
  // Every change of a field (after a name was typed) saves again, a moment after the last key.
  $effect(() => {
    if (!isNew) return;
    JSON.stringify([draft, ctx, start, picked, area, sport, autoName, chose, off, dark, wxPlace]); // what the trip is made of
    if (!autoKeep({ isNew, name: draft.title, changed: !autoName || chose })) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(autoSave, 300);
    return () => clearTimeout(autoTimer);
  });
  /** Closing (Escape, outside, Close) keeps what was typed: the last change is saved, Pack opens the trip. */
  async function closed() {
    if (isNew && !ended && leaveWindow('close', { made: !!autoId, typed: autoKeep({ isNew, name: draft.title, changed: !autoName || chose }) }) === 'keep') {
      clearTimeout(autoTimer);
      await autoSave();
      if (autoId && !ended) {
        ended = true;
        rememberDomain(area);
        oncreated?.(autoId, { suggest: wantSuggest });
      }
    }
    onclose?.();
  }
  // v0.72.0 «Feinschliff» (Umbenennen 4a, back rule in every window): Android back and Escape keep
  // what was typed. A new trip keeps it as before (closed()); an existing trip saves its changes like
  // «Save» (nothing changed: it only closes).
  // svelte-ignore state_referenced_locally
  const openedAs = JSON.stringify([draft, ctx]);
  const keepOnBack = () => (isNew || JSON.stringify([$state.snapshot(draft), $state.snapshot(ctx)]) === openedAs ? dialog.close() : save({ preventDefault() {} }));
  /** "Discard": the trip this window made goes again (it was made here and has nothing else). */
  // «Discard» (Noah 19.10.2026 «3a»): goes at once, with 8 s «Undo» (the new trip comes back, or the
  // changes go onto the trip again).
  async function discard() {
    ended = true;
    clearTimeout(autoTimer);
    await autoBusy;
    if (autoId) {
      const made = await db.trips.get(autoId);
      await db.trips.delete(autoId);
      if (made) offerDone(t('"{name}" discarded.', { name: made.title }), () => db.trips.put(made));
    } else if (edited() && draft.title.trim() && (!byBike || (bike && hoursOk))) {
      const fn = editFn();
      offerDone(t('Changes to "{name}" discarded.', { name: trip.title }), () => applyEdit(fn));
    }
    dialog.close();
  }

  // «Touren und Fahrten löschen» (Noah 01.12.2026): the same question and delete as in every list (loeschenfluss.js): the Rückblick, the race entry
  // and the dream link go with the tour, its rides stay or go (asked), then 8 s «Undo» and «Zuletzt gelöscht».
  const remove = once(async () => {
    const { deleteFlow } = await import('../touren/loeschenfluss.js');
    if (await deleteFlow({ kind: 'trip', id: trip.id, name: trip.title })) dialog.close();
  });
</script>

{#snippet overnight()}
  <fieldset class="ctx">
    <legend class="lbl">{t('Overnight')}</legend>
    <div class="chips">
      {#each NIGHT_CHOICES as o (o.key)}<button type="button" class="toggle" aria-pressed={choice === o.key} onclick={() => pickNight(o.key)}>{t(o.name)}</button>{/each}
    </div>
    {#if !night}<p class="note">{t('Not set for this trip: its list stays as it is until you choose.')}</p>{/if}
    {#if days > 1 && night === 'none'}<p class="note">{t('More than one day without a night? Choose where you sleep.')}</p>{/if}
    <!-- Noah 3a: cooking only for a night outdoors. -->
    {#if night === 'outdoor'}<label class="ck"><input type="checkbox" bind:checked={ctx.cook} /> {t('Cooking')}</label>{/if}
    <!-- SA2 (3a): a night with a day sport: a quiet hint, nothing changes without a tap. -->
    {#if isNew && wantsBikepacking(sport, night)}
      <div class="sa-hint" role="note">
        <Tent size={20} aria-hidden="true" />
        <span class="sa-ht"><b>{t('A night out? Bikepacking may fit better.')}</b><small>{t('Only a suggestion. {sport} stays until you tap.', { sport: sportLabel(SPORT[sport], t) })}</small></span>
        <button type="button" class="btn sm sa-hb" onclick={() => pickSport('bikepacking')}>{t('Switch to Bikepacking')}</button>
      </div>
    {/if}
  </fieldset>
{/snippet}
{#snippet weather()}
  <fieldset class="ctx">
    <legend class="lbl">{t('Weather')}</legend>
    {#if isNew}
      <!-- v0.114.0 (B1): the start place by postcode or name; the forecast for it as a suggestion (Open-Meteo, free). -->
      <div class="plz">
        <label class="plzin" class:pre={placePre}><MapPin size={20} aria-hidden="true" /><input class="inp" class:pre={placePre} aria-describedby={placePre ? 'tn-placefrom' : undefined} bind:value={placeText} oninput={() => (placeTyped = true)} onblur={() => placeTyped && findPlace()} onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), findPlace())} placeholder={t('e.g. 3011 Bern')} aria-label={t('Start postcode or place')} enterkeyhint="search" /></label>
        {#if placePre && !placeBusy && !placeErr}<small class="prefrom" id="tn-placefrom">{t('from your home place · you can change it')}</small>
        {:else}<p class="note small">{placeBusy ? t('Looking up the place …') : placeErr || (wxPlace ? t('Start place for this trip') : t('Start postcode, from your settings. Changeable here.'))}</p>{/if}
      </div>
      {#if fcWx}
        <div class="fcard" aria-live="polite">
          <Sun size={24} aria-hidden="true" />
          <div class="fct">
            <b>{t('Forecast suggestion: {min}–{max}°, {rain}', { min: fcWx.min, max: fcWx.max, rain: fcWx.rain === 'rain' ? t('Rain') : fcWx.rain === 'showers' ? t('showers') : t('dry') })}</b>
            <small>{t('{place} · free from Open-Meteo', { place: forecast?.place?.name ?? '' })}</small>
          </div>
          {#if !fromForecast}<button type="button" class="btn sm" onclick={() => ((wxTouched = false), Object.assign(ctx, { min: fcWx.min, max: fcWx.max, rain: fcWx.rain }))}>{t('Use|forecast')}</button>{/if}
        </div>
      {/if}
    {/if}
    <div class="chips">
      <!-- v0.47.1 (Noah d): the forecast's own range, when it is not one of the presets (it used to be rounded to one). -->
      {#if fcWx && !WX_PRESETS.some((p) => p.min === fcWx.min && p.max === fcWx.max)}<button type="button" class="toggle" aria-pressed={ctx.min === fcWx.min && ctx.max === fcWx.max} onclick={() => pickWx({ min: fcWx.min, max: fcWx.max })}>{fcWx.min}–{fcWx.max}° <small class="fcmark">{t('from forecast')}</small></button>{/if}
      {#each WX_PRESETS as p (p.name)}<button type="button" class="toggle" aria-pressed={ctx.min === p.min && ctx.max === p.max} onclick={() => pickWx(p)}>{t(p.name)} <small>{p.min}–{p.max}°</small>{#if fromForecast && ctx.min === p.min && ctx.max === p.max}<small class="fcmark">{t('from forecast')}</small>{/if}</button>{/each}
    </div>
    <!-- v0.47.3: dry or rain as two chips, the same as on the trip page (it was a «+ Rain» toggle). -->
    <div class="chips" role="group" aria-label={t('Rain')}>
      <button type="button" class="toggle" aria-pressed={!wet && !noWx(ctx)} onclick={() => pickWx({ rain: 'none' })}>{t('Dry|weather')}</button>
      <button type="button" class="toggle" aria-pressed={wet} onclick={() => pickWx({ rain: 'rain' })}>{t('Rain')}</button>
      <!-- v0.47.3 (Noah: never binding, always removable): the whole weather off, also the forecast's. -->
      <button type="button" class="toggle" aria-pressed={noWx(ctx)} onclick={() => pickWx({ none: true })}>{t('No weather|chip')}</button>
    </div>
    {#if fromForecast}<p class="note small fc">{t('From the forecast for {place}', { place: forecast.place?.name ?? '' })}</p>
    {:else if !isNew}<p class="note small">{t('or get the forecast later in Pack (Edit trip conditions)')}</p>{/if}
  </fieldset>
{/snippet}

{#snippet clashMsg()}
  <!-- v0.127.0 A-U5: the check at the field, before saving; a free name to take with one tap (never forced) -->
  {#if clash}<p class="fieldmsg" id="tn-clash">{clashWhen ? t('This name already exists ({when}).', { when: clashWhen }) : t('This name already exists.')} <button type="button" class="tp-link" onclick={takeFree}>{t('Suggestion: «{name}»', { name: clash.suggestion })}</button></p>{/if}
{/snippet}



{#snippet tplRow()}
  <!-- «Packvorlagen auffindbar» (Noah «2a» 18.12.2026) and «Vorlage wählen» (v0.114.0) as ONE place (Noah «4a» 02.01.2027, Impeccable-Test
       «Neue Tour»): Standard, your templates, like last time, from your trips and the examples, all as chips in one row. -->
  {#if isNew}
    <div class="ctx tplrow" data-tpl-row>
      <p class="lbl" id="tpl-lbl">{t('Your templates')}</p>
      <!-- one flowing row of chips; the groups keep their names for screen readers (display: contents) -->
      <div class="tp-chips">
      <div class="grp" role="group" aria-labelledby="tpl-lbl">
        <button type="button" class="tp-chip" aria-pressed={start === 'standard' && !example} onclick={() => chooseTemplate(null)}>{t('Standard')}</button>
        {#each tplChips as tp (tp.id)}<button type="button" class="tp-chip" aria-pressed={start === tp.id} title={tplLine(tp)} onclick={() => chooseTemplate(tp.id)}><Star size={16} aria-hidden="true" />{tp.name}</button>{/each}
        {#if tplChips.length < areaTemplates.length}<button type="button" class="tp-chip more" onclick={() => (tplAll = true)}>{tn(areaTemplates.length - tplChips.length, '+ {n} more template', '+ {n} more templates')}</button>{/if}
      </div>
      {#if lastRidden}<div class="grp" role="group" aria-label={t('Like the last trip')}>
        <button type="button" class="tp-chip" aria-pressed={start === 'last'} title={lastLine} data-start="last" data-like-last onclick={pickLast}><History size={16} aria-hidden="true" />{t('Like last time: {name}', { name: lastRidden.title || t('Last trip') })}</button>
      </div>{/if}
      {#if hist}<div class="grp" role="group" aria-label={t('From your trips')}>
        <button type="button" class="tp-chip" aria-pressed={start === 'history'} data-start="history" title={tn(hist.entries.length, '{n} item that was along at least every second time', '{n} items that were along at least every second time')} onclick={pickHistory}><History size={16} aria-hidden="true" />{tn(hist.from, 'From your {n} trip', 'From your {n} trips')}</button>
      </div>{/if}
      {#if examples.length}<div class="grp" role="group" aria-label={t('Examples')}>
        {#each examples as ex (ex.id)}{@const EIcon = EX_ICON[ex.icon] ?? BikeIcon}<button type="button" class="tp-chip" aria-pressed={example === ex.id} onclick={() => pickExample(ex)}><EIcon size={16} aria-hidden="true" />{t(ex.name)}</button>{/each}
      </div>{/if}
      </div>
      {#if fit && fit.id !== start && !tplOwn}
        <p class="tplfit" data-tpl-fit><span>{t('Fits this trip: {name}', { name: fit.name })}</span> <button type="button" class="btn sm" onclick={() => chooseTemplate(fit.id)}>{t('Take it')}</button></p>
      {/if}
      <!-- Klicktest Tour-Reise 3.3 (Noah «c» 21.12.2026): a short tour that would copy the long last trip: the list of a day ride is offered -->
      {#if byBike && start === 'last' && isShortTour(draft.days, hoursNum)}
        <p class="shortnote" data-short-hint>{t('Short tour: the day-ride list fits better than the last trip.')} <button type="button" class="tp-link" onclick={() => ((start = 'standard'), (example = null))}>{t('Start with the day-ride list')}</button></p>
      {/if}
      <p class="tplinfo"><Info size={16} aria-hidden="true" /><span>
        {#if chosenTpl}<b>{chosenTpl.name}</b> · {tplLine(chosenTpl)}
        {:else if start === 'history' && hist}<b>{t('From your trips')}</b> · {tn(hist.entries.length, '{n} item that was along at least every second time', '{n} items that were along at least every second time')} · {t('nothing ticked off')}
        {:else if start === 'last' && lastRidden}<b>{lastRidden.title || t('Last trip')}</b> · {lastLine}{#if preview}{' · '}{tn(preview.n, '{n} item', '{n} items')}{/if}{' · '}{t('copied, nothing ticked off')}
        {:else if chosenEx}<b>{t(chosenEx.name)}</b> · {tn(chosenEx.days, '{n} day', '{n} days')}{#if chosenEx.hours != null}{' · '}{t('{n} h', { n: num(chosenEx.hours) })}{/if} · {t('from Standard')}
        {:else}<b>{t('Standard')}</b>{#if preview}{' · '}{tn(preview.n, '{n} item', '{n} items')} · {knownWeight(preview.w.g, preview.w.missing)}{/if} · {t('always with you')}{/if}
      </span></p>
      <p class="note small">{t('Save your own templates from a trip with «Save as template».')}{#if examples.length}{' '}<button type="button" class="tp-link" onclick={hideExamples}>{t('Hide examples')}</button>{/if}</p>
    </div>
  {/if}
{/snippet}

{#snippet komootRow()}
  <!-- SN1b (answer 4a): «Tour aus komoot», a quiet row; it only opens komoot. With a route block it stands in that block (Noah «4a» 02.01.2027). -->
  {#if komootSport(area, bike?.type)}<div class="kmbox"><KomootRow framed sport={komootSport(area, bike?.type)} /></div>{/if}
{/snippet}

{#snippet fastStart()}
  <!-- Noah «1a» 02.01.2027 (Impeccable-Test «Neue Tour»): name, day and length come right after the sport; route, intent and template
       wait behind this closed line. Replaces the order of 05.12.2026 (sport, route, intention, then the form). -->
  <section class="fastbox" class:open={fastOpen} data-fast-start>
    <button type="button" class="tplhead" aria-expanded={fastOpen} aria-controls="fast-body" onclick={() => (fastOpen = !fastOpen)} data-fast-head>
      <span class="tplic" aria-hidden="true"><Zap size={20} /></span>
      <span class="tplt"><b>{t('Start faster')}</b><small>{fastOpen ? t('Template, route or intent. It fills the window below, everything stays changeable.') : fastLine}</small></span>
      {#if fastOpen}<ChevronDown size={20} aria-hidden="true" />{:else}<ChevronRight size={20} aria-hidden="true" />{/if}
    </button>
    <div id="fast-body" class="fastbody" hidden={!fastOpen}>
      {@render tplRow()}
      {#if byBike}
        {#await import('../routen/VeloRouten.svelte') then m}<m.default trips={allTrips} sport={sport ?? 'cycling'} picked={pickedRoute} onpick={takeRoute} onclear={() => (pickedRoute = null)} onfull={() => (routeOpen = true)} onleave={() => dialog?.close()} komootLink={false} />{:catch}{/await}
        {@render komootRow()}
        <IntentStep onapply={fromIntent} />
      {/if}
      {#if sport === 'ski'}
        {#await import('../skivorschlaege/SkiRouten.svelte') then m}<m.default day={draft.startDate} picked={pickedRoute} onpick={takeRoute} onclear={() => (pickedRoute = null)} onfirst={(r) => (firstSki = r)} onleave={() => dialog?.close()} />{:catch}{/await}
      {/if}
    </div>
  </section>
{/snippet}

{#snippet eatBox()}
  <!-- Noah 21.10.2026 «beim erstellen einer tour kann die einstellung ess-erinnerung ein und ausgeschaltet werden
       und eigene dauer kann eingerichtet werden» -->
  <fieldset class="ctx" data-trip-eat>
    <legend class="lbl">{t('Eat reminder')}</legend>
    <label class="ck"><input type="checkbox" bind:checked={ctx.eatOn} data-trip-eat-on /> {t('Show the eat reminder on the way')}</label>
    {#if ctx.eatOn}<EatEvery value={ctx.eatEvery} onpick={(n) => (ctx.eatEvery = n)} />{/if}
    <p class="note small">{t('It only starts when you tap «Start eat reminder» on the way.')}</p>
  </fieldset>
{/snippet}
{#snippet eventBox()}
  <!-- v0.114.0 (answer 5b, B3): the event as a box with its hint; ticked, the block «Rennen» with its items. -->
  <section class="evbox" class:on={ctx.event}>
    <label class="ck ev"><input type="checkbox" bind:checked={ctx.event} /> {t('Event: a race or organised ride')}</label>
    <p class="note small evn">{ctx.event ? t('For a race or an organised ride the block «Race» comes along. You can take it off again when packing.') : raceItems.length ? t('Ticked, the block «Race» comes along ({names}).', { names: raceItems.slice(0, 3).map((i) => nameOf(i)).join(', ') }) : t('Ticked, the block «Race» comes along.')}</p>
    {#if ctx.event && raceItems.length}
      <div class="grp race">
        <h4><span class="gic" style:--c={RACE_COLOR} aria-hidden="true"><Flag size={16} /></span><span>{t('Block «Race»')}</span><small class="num">{tn(raceItems.length, '{n} item', '{n} items')} · {knownWeight(raceW.g, raceW.missing)}</small></h4>
        <ul>
          {#each raceItems as i (i.id)}{@const Icon = catIcon(i.category)}<li><span class="pic" aria-hidden="true"><Icon size={16} /></span><span class="nm">{nameOf(i)}</span><span class="wt num">{formatWeight(i.weightG == null ? null : i.weightG * (i.qty || 1))}</span></li>{/each}
        </ul>
      </div>
    {/if}
  </section>
{/snippet}

{#snippet packListView()}
  <!-- v0.114.0 (answers 4b, 7a, B1): the whole list in four groups, a picture per item, long names wrap, weight on the right.
       Noah «5a» 02.01.2027 (Impeccable-Test «Neue Tour»): closed to one line with the number and the weight; open shows the groups. -->
  <section class="plist" aria-labelledby="plist-h" aria-live="polite">
    <h3 class="plh" id="plist-h">
      <button type="button" class="plhbtn" aria-expanded={packOpen} aria-controls="plist-body" onclick={() => (packOpen = !packOpen)} data-plist-head>
        <span class="plt">{t('Your packing list')}</span>
        <span class="num">{tn(packList.bag, '{n} item to pack', '{n} items to pack')} · {knownWeight(packList.w.g, packList.w.missing)}</span>
        {#if packOpen}<ChevronDown size={20} aria-hidden="true" />{:else}<ChevronRight size={20} aria-hidden="true" />{/if}
      </button>
    </h3>
    <div id="plist-body" hidden={!packOpen}>
    <!-- 0.181.2: every name on the body: since H01 counts by slot, the cold layers worn from the start (arm and leg warmers) sit here, not in a group -->
    <p class="note small">{t('From Standard, weather and duration. Everything can be changed.')}{#if packList.worn.length}{' '}{tn(packList.worn.length, 'Plus {n} item on the body ({names}), counted apart.', 'Plus {n} items on the body ({names}), counted apart.', { names: packList.worn.map((i) => nameOf(i)).join(', ') })}{/if}</p>
    {#each packList.groups as g (g.key)}
      <div class="grp" style:--c={g.color}>
        <h4><span class="gic" aria-hidden="true">{#if g.key === 'warm'}<Snowflake size={16} />{:else if g.key === 'elec'}{@const E = catIcon('elec')}<E size={16} />{:else if g.key === 'clothes'}{@const C = catIcon('onbike')}<C size={16} />{:else}{@const G = catIcon('tools')}<G size={16} />{/if}</span><span>{t(g.name)}</span><small class="num">{tn(g.n, '{n} item', '{n} items')} · {knownWeight(g.w.g, g.w.missing)}</small></h4>
        {#if g.key === 'warm' && ctx.min != null}<p class="warmn">{t('Comes along: down to {n}°', { n: ctx.min })}</p>{/if}
        <ul>
          {#each g.rows as r (r.entry.itemId + r.entry.slot)}{@const Icon = catIcon(r.item.category)}<li><span class="pic" aria-hidden="true"><Icon size={16} /></span><span class="nm">{nameOf(r.item)}{#if r.entry.qty > 1}{' '}{r.entry.qty}×{/if}</span><span class="wt num">{knownWeight(r.w.g, r.w.missing)}</span></li>{/each}
        </ul>
      </div>
    {/each}
    </div>
  </section>
{/snippet}

<dialog class="sheet trip-dlg" bind:this={dialog} use:backClose={keepOnBack} onclose={closed} onclickcapture={watchChoice} oninputcapture={watchChoice} onchangecapture={watchChoice} aria-labelledby="trip-h">
  <form onsubmit={save} novalidate use:weiter>
    <!-- v0.114.0 (Noah): «Rahmenbedingungen», no hint line under it. -->
    <header class="dh">
      <h2 id="trip-h">{isNew ? t('Conditions|newtrip') : t('Trip details')}</h2>
      {#if isNew}<button type="submit" class="btn sm sugg" onclick={() => (wantSuggest = true)} data-suggest-start>{t('Suggestion in a minute')}</button>{/if}
    </header>
    {#if isNew}
      <!-- v0.114.0 (answer 2a): «Sportart», Fahrrad first; the other areas behind «+ Andere». -->
      <fieldset class="ctx area">
        <legend class="lbl">{t('Sport')}</legend>
        <div class="tp-chips areas">
          {#each SPORTS as d (d.key)}{@const Icon = d.icon}<button type="button" class="tp-chip" aria-pressed={sport === d.key} onclick={() => pickSport(d.key)}><Icon size={16} aria-hidden="true" />{d.raw ? d.name : t(d.name)}</button>{/each}
          {#if othersOpen}
            {#each otherAreas as d (d.key)}<button type="button" class="tp-chip" aria-pressed={!sport && area === d.key} onclick={() => pickArea(d.key)}>{d.raw ? d.name : t(d.name)}</button>{/each}
          {:else if otherAreas.length}
            <button type="button" class="tp-chip more" onclick={() => (othersOpen = true)}><Plus size={16} aria-hidden="true" />{t('Other|sport')}</button>
          {/if}
        </div>
      </fieldset>
    {/if}
    <!-- Neue Tour (Noah «1a» 02.01.2027): the sport, then name, day and length; «Quick start» (template, route, intent) is one closed line. -->
    {#if isNew && (byBike || sport === 'ski')}{@render fastStart()}{:else if isNew}{@render tplRow()}{@render komootRow()}{/if}
    {#if isNew && byBike}
      <Field id="tn-name" class="name" label={t('Name')} error={errors.title}>
        {#snippet children(f)}<input class="inp" {...f.attrs} use:selectAll bind:value={draft.title} oninput={() => (autoName = false)} placeholder={t('e.g. Jura weekend')} required aria-invalid={f.invalid || !!clash ? 'true' : undefined} aria-describedby={[f.attrs['aria-describedby'], clash ? 'tn-clash' : ''].filter(Boolean).join(' ') || undefined} />{/snippet}
      </Field>
      {@render clashMsg()}
      <!-- v0.30.0 (Noah, finding 2): the whole new bike trip in one window. -->
      {#if bikes.length}
        <fieldset class="ctx" data-bad={errors.bike ? '' : undefined} aria-describedby={errors.bike ? 'tn-bike-err' : undefined}>
          <legend class="lbl">{t('Bike')}</legend>
          {#if errors.bike}<p class="fieldmsg" id="tn-bike-err">{errors.bike}</p>{/if}
          <div class="tp-chips">
            {#each bikes as b (b.id)}<button type="button" class="tp-chip" aria-pressed={draft.bikeId === b.id} onclick={() => ((draft.bikeId = b.id), (bikeOwn = true))}><BikeIcon size={16} aria-hidden="true" />{b.name}{#if bikes.length > 1 && sport !== CYCLING && isBikeSport(sport) && ownSportBike(sport, bikes, savedSportBikes, b.id)}<span class="sv-pill sa-std" aria-hidden="true"><Star size={14} class="sv-star" />{t('Standard for {sport}', { sport: sportLabel(SPORT[sport], t) })}</span>{:else if b.id === stdBike?.id && bikes.length > 1}<span class="sv-pill" aria-hidden="true"><Star size={14} class="sv-star" />{t('Standard')}</span>{/if}</button>{/each}
          </div>
          {#if sportStd && !bikeOwn}
            <small class="prefrom sa-pre">{t('standard bike for {sport} · you can change it', { sport: sportLabel(SPORT[sport], t) })}</small>
          {:else if canSetSportBike}
            <p class="sv-hint sa-set"><span>{t('Bring {name} every time for {sport}?', { name: bike?.name ?? '', sport: sportLabel(SPORT[sport], t) })} <button type="button" class="std-link" onclick={setSportBike}>{t('Make standard for {sport}', { sport: sportLabel(SPORT[sport], t) })}</button></span></p>
          {:else if stdPre}
            <p class="sv-hint std-pre"><Star size={14} class="sv-star" aria-hidden="true" /><span><b>{t('Standard bike')}</b> {t('is chosen. A tap on another bike counts only for this trip.')} <button type="button" class="std-link" onclick={() => (orderOpen = true)}>{t('Change standard')}</button></span></p>
          {:else if bikePre}<small class="prefrom">{bikeFromOpen ? t('the bike of the open trip · you can change it') : t('the bike of your last trip · you can change it')}</small>{/if}
        </fieldset>
      {:else}
        <!-- L9: no bike yet: add one right here (only its name), it is chosen at once. -->
        <fieldset class="ctx nobike" data-bad={errors.bike ? '' : undefined} aria-describedby={errors.bike ? 'tn-bike-err' : undefined}>
          <legend class="lbl">{t('Bike')}</legend>
          {#if errors.bike}<p class="fieldmsg" id="tn-bike-err">{errors.bike}</p>{/if}
          {#if addingBike}
            <div class="bikeadd">
              <input class="inp" bind:this={bikeInput} bind:value={bikeName} onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), saveBike())} placeholder={t('e.g. Gravel bike')} aria-label={t('Name of the bike')} enterkeyhint="done" />
              <button type="button" class="btn" disabled={bikeBusy} onclick={saveBike}>{t('Save')}</button>
            </div>
          {:else}
            <p class="note">{t('No bike added yet.')}</p>
            <button type="button" class="btn" onclick={() => ((addingBike = true), (error = ''))}>+ {t('Add a bike')}</button>
          {/if}
        </fieldset>
      {/if}
      <fieldset class="ctx">
        <legend class="lbl">{t('When?')}</legend>
        <div class="tp-chips">
          <button type="button" class="tp-chip" aria-pressed={draft.startDate === today} onclick={() => (draft.startDate = today)}>{t('Today')}</button>
          <button type="button" class="tp-chip" aria-pressed={draft.startDate === tomorrow} onclick={() => (draft.startDate = tomorrow)}>{t('Tomorrow')}</button>
          <DateInput class="inp date" bind:value={draft.startDate} aria-label={t('Start date')} />
        </div>
      </fieldset>
      <fieldset class="ctx">
        <legend class="lbl">{t('How long?')}</legend>
        <div class="tp-chips">
          {#each LENGTHS as l (l.n)}<button type="button" class="tp-chip" aria-pressed={l.n < 3 ? days === l.n && !moreDays : moreDays} onclick={() => pickLength(l.n)}>{t(l.name)}</button>{/each}
        </div>
        <div class="grid two">
          <!-- v0.40.0 (design check): the field for the days only with "More"; 1 and 2 days are the chips. -->
          {#if moreDays}<label><input class="inp num" type="number" inputmode="numeric" min="1" max="60" bind:value={draft.days} bind:this={daysInput} aria-label={t('Days')} /><span class="sub">{t('Days')}</span></label>{/if}
          <label><input id="tn-hours" class="inp num" class:pre={hoursPre} type="text" inputmode="decimal" bind:value={ctx.hours} oninput={() => (hoursOwn = true)} placeholder={t('e.g. 2')} aria-label={t('Riding hours per day')} aria-invalid={!hoursOk} aria-describedby={hoursPre ? 'tn-hoursfrom' : undefined} /><span class="sub">{t('Riding hours per day')} <Help field="tn-hours" text={t(FIELD_HELP.hours)} /></span></label>
        </div>
        {#if hoursPre}<small class="prefrom" id="tn-hoursfrom">{hoursFrom}</small>{/if}
        {#if !hoursOk}<p class="warn">{t('Riding hours per day: between 0.5 and 24, or leave it empty.')}</p>{/if}
      </fieldset>
      {#if days > 1}{@render overnight()}{/if}
      {@render weather()}
      {@render eatBox()}
      {@render eventBox()}
      {#if packList}{@render packListView()}{/if}
    {:else}
      <div class="grid">
        <Field id="te-name" class="wide" label={t('Name')} error={errors.title}>
          {#snippet children(f)}<input class="inp" {...f.attrs} use:selectAll bind:value={draft.title} oninput={() => (autoName = false)} placeholder={t('e.g. Jura weekend')} required aria-invalid={f.invalid || !!clash ? 'true' : undefined} aria-describedby={[f.attrs['aria-describedby'], clash ? 'tn-clash' : ''].filter(Boolean).join(' ') || undefined} />{/snippet}
        </Field>
        {#if clash}<div class="wide">{@render clashMsg()}</div>{/if}
        <Field id="te-start" label={t('Start date')}>
          {#snippet children(f)}<DateInput {...f.attrs} bind:value={draft.startDate} />{/snippet}
        </Field>
        {#if byBike}
          <Field id="te-bike" label={t('Bike')} error={errors.bike}>
            {#snippet children(f)}<select class="sel" {...f.attrs} bind:value={draft.bikeId}>
              {#each bikes as b (b.id)}<option value={b.id}>{b.name}</option>{/each}
            </select>{/snippet}
          </Field>
        {:else}
          <Field id="te-days" label={t('Days')} example={t('1 to 60')}>
            {#snippet children(f)}<input class="inp num" {...f.attrs} type="number" inputmode="numeric" min="1" max="60" bind:value={draft.days} />{/snippet}
          </Field>
        {/if}
      </div>
      {#if byBike}
        <!-- v0.25.0 (M3, Noah 1a): what kind of trip it is, all on one page. -->
        <fieldset class="ctx">
          <legend class="lbl">{t('How long?')}</legend>
          <div class="grid">
            <label><input class="inp num" type="number" inputmode="numeric" min="1" max="60" bind:value={draft.days} aria-label={t('Days')} /><span class="sub">{t('Days')}</span></label>
            <label><input id="te-hours" class="inp num" type="text" inputmode="decimal" bind:value={ctx.hours} placeholder={t('e.g. 2')} aria-label={t('Riding hours per day')} aria-invalid={!hoursOk} /><span class="sub">{t('Riding hours per day')} <Help field="te-hours" text={t(FIELD_HELP.hours)} /></span></label>
          </div>
          {#if !hoursOk}<p class="warn">{t('Riding hours per day: between 0.5 and 24, or leave it empty.')}</p>{/if}
        </fieldset>
        {@render overnight()}
        {@render weather()}
        {@render eatBox()}
        <label class="ck ev"><input type="checkbox" bind:checked={ctx.event} /> {t('Event (race or organised ride)')}</label>
      {/if}
      {#if !isNew}
        <!-- 0.161.0 (Noah H3a): only this switch hides a trip as a test; its name never does. -->
        <label class="ck"><input type="checkbox" bind:checked={draft.testTrip} data-test-trip /> {t('Test trip (counts nowhere)')}</label>
      {/if}
      {#if isNew}
        <!-- v0.114.0 (bug «Letzte Tour»): no past trip as a start; templates and examples as buttons. -->
        <p class="note">
          {#if chosenTpl}{t('From the template {name}. Bags: {bags}.', { name: chosenTpl.name, bags: DOMAIN[area].packs.map((p) => t(p.name)).join(', ') })}
          {:else if areaItems}{t('Starts with the {area} items in Standard. Bags: {bags}.', { area: t(domainName(area)), bags: DOMAIN[area].packs.map((p) => t(p.name)).join(', ') })}
          {:else}{t('No items for {area} yet, so the list starts empty. Add items in Pack (search finds all your gear), or in Gear: open an item and tick {area} under Areas.', { area: t(domainName(area)) })}{/if}
        </p>
      {:else if byBike && draft.bikeId !== trip.bikeId}
        <p class="note">{t('The trip takes the bags of the new bike. Items in a place without a bag move to the seat pack.')}</p>
      {/if}
    {/if}
    <p class="err" role="alert">{error}</p>
    <div class="foot daumen-foot" class:fnew={isNew}>
      {#if !isNew}<button type="button" class="btn del" onclick={remove}>{t('Delete trip')}</button>{/if}
      {#if isNew && autoId}<span class="kept" role="status"><Check size={14} aria-hidden="true" />{t('Draft saved')}</span><button type="button" class="btn" onclick={discard}>{t('Discard')}</button>
      {:else}<button type="button" class="btn" onclick={discard}>{t('Discard')}</button>{/if}
      <!-- v0.30.0 (Noah, finding 2): the live item count on the one orange button; v0.114.0 (7a): bag items only. -->
      <!-- UI-Grundlagen (Noah 20.10.2026, idea 3): the main button says only what it does; the live count stands
           as a quiet line above the buttons, so the button never runs over «Discard» on a phone. -->
      {#if total}<span class="cnt" data-count-split><span>{t('{n} in the bags', { n: bagN })}</span>{#if meN}<span class="dot" aria-hidden="true"> · </span><span>{t('{n} on me', { n: meN })}</span>{/if}</span>{/if}
      <button type="submit" class="btn hi" onclick={() => (wantSuggest = false)}>{isNew ? t('Create trip') : t('Save')}</button>
    </div>
  </form>
</dialog>

{#if routeOpen}
  {#await import('../routen/RouteFinden.svelte') then m}<m.default trips={allTrips} {bikes} onmade={() => ((ended = true), dialog?.close())} onclose={() => (routeOpen = false)} />{:catch}{/await}
{/if}
{#if askTourBike}
  <TourBikeAsk standard={stdBike} onanswer={answerTourBike} />
{/if}
{#if orderOpen}
  <BikeOrderSheet {bikes} onclose={() => (orderOpen = false)} />
{/if}

<style>
  .std-pre {
    margin-top: 8px;
  }
  .std-pre b {
    color: var(--ink-2);
    font-weight: 600;
  }
  .std-link {
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .area {
    border: 0;
    margin: 0;
    padding: 0;
  }
  .areas {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .toggle {
    min-height: var(--tap);
    border: 1px solid var(--line-strong);
    background: var(--paper);
    border-radius: 999px;
    padding: 5px 14px;
    font: 500 var(--fs-small) var(--font-body);
    color: var(--ink);
    cursor: pointer;
  }
  /* v0.25.1 (Noah 3a): the preset the forecast chose. */
  .fcmark {
    margin-left: 6px;
    font-weight: 500;
    opacity: 0.85;
  }
  .toggle[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  /* v0.25.0 (M3): the context of a bike trip and the live "Your packing list". */
  .ctx {
    border: 0;
    margin: 14px 0 0;
    padding: 0;
    min-width: 0;
  }
  .ctx .grid label,
  .ctx label {
    display: grid;
    gap: 2px;
  }
  .sub {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  /* v0.47.3: dry or rain on a row of its own under the ranges. */
  .chips + .chips {
    margin-top: 6px;
  }
  .ck {
    display: flex !important;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
    min-height: var(--tap);
  }
  .ck input {
    width: 20px;
    height: 20px;
  }
  .ev {
    margin-top: 12px;
    font-weight: 600;
  }
  .warn {
    color: var(--bad);
    font-size: var(--fs-small);
    margin: 6px 0 0;
  }
  .small {
    font-size: var(--fs-small);
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 0;
  }
  /* v0.30.0 (Noah, finding 2): the window of a new trip. The dark band like the trip pages,
     chips and one card style from trip.css, 44 px taps. */
  .trip-dlg {
    width: min(600px, calc(100vw - 24px));
  }
  /* v0.102.0 P4 (T2): the light head of the window */
  .trip-dlg {
    padding: 22px 22px 18px;
    border-radius: var(--radius-card);
  }
  .dh {
    margin: 0 0 4px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .area .areas {
    gap: 6px;
  }

  .tp-chips .grp {
    display: contents;
  }
  .ctx .tp-chips {
    align-items: center;
  }
  /* «Packvorlagen auffindbar»: the offer of a better fitting template, one quiet line under the row */
  .tplfit {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin: 6px 0 0;
    font-size: var(--fs-small);
  }
  /* v0.67.1: the date field is ui/DateInput.svelte (its own box around the input) */
  .tp-chips :global(.date-in) {
    flex: 1 1 170px;
    max-width: 220px;
  }
  .tp-chips :global(.inp.date) {
    min-height: var(--tap);
  }
  .grid.two {
    margin-top: 8px;
  }
  .blocks {
    margin-top: 16px;
  }
  .blocks h3 {
    margin: 0 0 8px;
    font: 600 var(--fs-sub)/1.25 var(--font-body);
  }
  .name {
    display: grid;
    gap: 4px;
    margin-top: 8px;
  }
  .cnt {
    flex-basis: 100%;
    text-align: right;
    font-size: var(--fs-small);
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .wide,
  .grid :global(.fld-u.wide) {
    grid-column: 1 / -1;
  }
  .grid :global(.fld-u) {
    margin: 0;
  }
  .trip-dlg :global(.fld-u.name) {
    margin: 8px 0 0;
  }
  .ctx[data-bad] :global(.tp-chip) {
    border-color: var(--bad);
  }
  /* v0.25.0: at 320 px the bike name needs the whole width. */
  @media (max-width: 360px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
  .note {
    font-size: var(--fs-small);
    color: var(--ink-2);
    margin: 12px 0 0;
  }
  /* L9: a bike added inside the dialog. */
  .nobike .note {
    margin: 0 0 8px;
  }
  .bikeadd {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .bikeadd .inp {
    flex: 1;
    min-width: 0;
    min-height: var(--tap);
  }
  .err {
    color: var(--bad);
    min-height: 1.2em;
    font-size: var(--fs-small);
  }
  .foot {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
  }
  .kept {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .del {
    margin-right: auto;
    border-color: var(--bad);
    color: var(--bad);
  }
  /* v0.114.0 «Rahmenbedingungen» (B1–B3): the sport chips with their icon, «+ Andere» dashed. */
  .areas .tp-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .areas .more {
    border-style: dashed;
    color: var(--ink-2);
  }
  /* the start place and the forecast suggestion */
  .plz {
    display: grid;
    grid-template-columns: minmax(0, 220px) minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    margin-bottom: 10px;
  }
  .plz .note {
    margin: 0;
  }
  .plzin {
    display: flex !important;
    align-items: center;
    gap: 8px;
    padding-left: 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--r-ctl);
    background: var(--paper);
  }
  /* v0.127.0 A-U5: the home place as the start, the whole field green */
  .plzin.pre {
    background: var(--ok-soft);
    border-color: var(--ok);
  }
  .plzin .inp.pre {
    background: transparent;
  }
  .plzin .inp {
    flex: 1;
    min-width: 0;
    min-height: var(--tap);
    border: 0;
    padding-left: 0;
  }
  .fcard {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin: 0 0 10px;
    padding: 12px 14px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .fcard > :global(svg) {
    flex: none;
    color: var(--warn);
  }
  .fct {
    display: grid;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }
  .fct small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* the event box */
  .evbox {
    margin-top: 16px;
    padding: 4px 14px 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .evbox.on {
    border-color: var(--bad);
  }
  .evbox .ev {
    margin-top: 4px;
  }
  .evn {
    margin: 0 0 0 28px;
  }
  .evbox .grp {
    margin: 10px 0 0 28px;
  }
  /* SN1b: «Tour aus komoot» under the templates */
  .kmbox {
    margin: 12px 0 0;
  }
  /* «Quick start» (Noah «1a» 02.01.2027): template, route and intent behind one closed line */
  .fastbox {
    margin-top: 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .fastbox.open {
    border-color: var(--ink);
  }
  .fastbody {
    padding: 0 14px 12px;
  }
  .fastbody .tplrow {
    border: 0;
    margin: 0;
    padding: 0;
  }
  .tplhead {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: var(--row);
    padding: 10px 14px;
    border: 0;
    background: none;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .tplic {
    display: grid;
    place-items: center;
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: var(--paper-2);
  }
  .tplt {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .tplt small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .tplinfo {
    display: flex;
    gap: 8px;
    margin: 10px 0 0;
    padding: 10px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .tplinfo :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  /* «Deine Packliste» in four groups: a picture per item, long names wrap, the weight stays right */
  .plist {
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid var(--line);
  }
  .plh {
    margin: 0;
    font: 600 var(--fs-sub)/1.25 var(--font-body);
  }
  .plhbtn {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    width: 100%;
    min-height: var(--row);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .plhbtn .plt {
    flex: 1 1 auto;
  }
  .plhbtn .num {
    font-weight: 600;
  }
  .plist > .note {
    margin-top: 4px;
  }
  .grp {
    margin-top: 12px;
    padding: 10px 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .grp h4 {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 4px;
    font: 600 var(--fs-body)/1.25 var(--font-body);
  }
  .grp h4 small {
    margin-left: auto;
    font-weight: 400;
    font-size: var(--fs-small);
    color: var(--ink-2);
    white-space: nowrap;
  }
  .gic,
  .pic {
    display: grid;
    place-items: center;
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    color: var(--c, var(--ink-2));
    background: color-mix(in srgb, var(--c, var(--ink-3)) 14%, var(--paper));
  }
  .grp ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .grp li {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--tap);
    padding: 4px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-body);
  }
  .grp li:first-child {
    border-top: 0;
  }
  .grp .nm {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .grp .wt {
    flex: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .warmn {
    margin: 4px 0;
    padding: 4px 10px;
    border-radius: 6px;
    background: var(--warn-soft);
    font-size: var(--fs-small);
  }
  /* Noah «2a» 02.01.2027 (Impeccable-Test «Neue Tour»): the footer of a new trip is one row: Discard, the count, Create trip
     (it stood in three rows and took a fifth of the window). «Draft saved» is a line above only when there is one. */
  .foot.fnew {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 6px 10px;
  }
  .foot.fnew .kept {
    grid-column: 1 / -1;
    justify-self: end;
  }
  .foot.fnew .btn.hi {
    grid-column: 3;
  }
  .foot.fnew .cnt {
    flex-basis: auto;
    min-width: 0;
    line-height: 1.25;
  }
  @media (max-width: 600px) {
    .foot.fnew .cnt {
      font-size: var(--fs-tiny);
    }
    .foot.fnew .cnt > span {
      display: block;
    }
    .foot.fnew .cnt .dot {
      display: none;
    }
    .foot.fnew {
      column-gap: 6px;
    }
    .foot.fnew .btn {
      white-space: nowrap;
      padding-inline: 12px;
    }
    .plz {
      grid-template-columns: 1fr;
    }
  }
  /* very narrow phones (330 px): the count goes on its own line above the two buttons, on one line */
  @media (max-width: 360px) {
    .foot.fnew .cnt {
      grid-column: 1 / -1;
      grid-row: 1;
      text-align: right;
    }
    .foot.fnew .cnt > span {
      display: inline;
    }
    .foot.fnew .cnt .dot {
      display: inline;
    }
  }
  .shortnote { margin: 0; padding: 4px 14px 10px; font-size: var(--fs-small); color: var(--ink-2); }
</style>
