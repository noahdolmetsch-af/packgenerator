<script>
  import SkippedTour from '../lib/trip/SkippedTour.svelte'; // «Abgesagte Tour ruhig» (Noah 27.12.2026 «1a»)
  import { mergeDoubles } from '../lib/pack/doppelt.js';
  import AskClaude from '../lib/assistent/AskClaude.svelte';
  import { askDelete } from '../lib/ui/ask.js';
  import PinnedLists from '../lib/merken/PinnedLists.svelte';
  import LinkedTodos from '../lib/merken/LinkedTodos.svelte'; // N3: the to-dos that belong to this trip
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import { localDay } from '../lib/localday.js';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { isOver, tipsByItem, learningsFor } from '../lib/debrief.js';
  import { phone } from '../lib/media.svelte.js';
  import { SLOTS, bagsFor, sortBikes, bikesHash, placesOf, isWornBag, formatVolume, containerWeight } from '../lib/bikes.js';
  import { suggestPacks, suggestBack, choosePack, rankBags, wantFor } from '../lib/backpacks.js';
  import { CATEGORIES, catApplies, formatWeight, weightText, isInventory, matches, itemDraft, itemRecord } from '../lib/gear.js';
  import { weighQueue } from '../lib/weigh.js';
  import { tripStats, packSteps, emptySteps, togglePacked, packAll, tickReady, addEntries, readyDone, whenLabel, onTrip, zoneName, freshReady, bagItemIds, NIGHT_SETS, toggleSet, WX_PRESETS, RAIN, axleLoad, axleSplit, switchBike, setQty, touched, isDayTrip } from '../lib/trips.js';
  import { suggestPlaces, applyPlaces, dismissPlace } from '../lib/bagsuggest.js';
  import PlaceSuggest from '../lib/pack/PlaceSuggest.svelte';
  import { RIDES, layerSuggest, openRows, waterOn } from '../lib/layers.js';
  import { weatherByBag } from '../lib/pack/wetterbag.js'; // «Fürs Wetter noch in diese Tasche»
  import { applyContext, hasContext, carryHint, activeBlocks, OFFER_ONLY } from '../lib/context.js';
  import { ridesIntoDark } from '../lib/blockplan.js';
  import { aidLevel, aidChosen } from '../lib/firstaid.js';
  import Seg from '../lib/ui/Seg.svelte';
  import WeighMode from '../lib/gear/WeighMode.svelte';
  import CalmPack from '../lib/pack/CalmPack.svelte';
  import TripAlert from '../lib/clear/TripAlert.svelte';
  import OfflineSave from '../lib/clear/OfflineSave.svelte';
  import LiveStart from '../lib/live/LiveStart.svelte';
  import { todayTrip } from '../lib/live/start.js';
  import Onion from '../lib/pack/Onion.svelte';
  import { twiceOf, keepTwice } from '../lib/einzeln/material.js'; // Einzelidee 21
  import ClothesAt from '../lib/pack/ClothesAt.svelte';
  import { clothesAt, tempOf } from '../lib/touren/tourextra.js';
  import { leftOutPatch } from '../lib/pack/leftout.js';
  import { withRainPct, onionCheck, dayMoments, chooseKit, tempKits, kitPlan, pctOf, CLOTHING_OFFSET, waitChill, WEAR_RULE, wearRule } from '../lib/wardrobe.js';
  import { acceptReview } from '../lib/preparation.js';
  import { SWAP_MEMORY, swapEntries, rememberSwap, tripRange } from '../lib/swap.js';
  import { rowReasons, listDiff } from '../lib/reasons.js';
  import '../lib/pack/calm-pack.css';
  let review = $state(false);
  import TripDialog from '../lib/pack/TripDialog.svelte';
  import PackBlocks from '../lib/pack/PackBlocks.svelte';
  import RulesOver from '../lib/tourenb/RulesOver.svelte'; // Idee 50 (Touren b): a rule for one tour or season is over
  import ItemStories from '../lib/tourenb/ItemStories.svelte';
  import UsedHint from '../lib/tourenb/UsedHint.svelte'; // Idee 58: what was used last time // Idee 51 (Touren b): voice notes of the items while packing
  import NextTimeNotes from '../lib/notes/NextTimeNotes.svelte'; // «Fürs nächste Mal» (Noah «alle drei» 01.01.2027)
  import ForgotCard from '../lib/pack/ForgotCard.svelte'; // P3 «Meist vergessen» (decision 12.10.2026 2a): top 3 at the top of Pack
  import RepairSlim from '../lib/pack/RepairSlim.svelte';
  import { blockRows } from '../lib/packblocks.js';
  import { rulesOf, COUNTRIES, ARRIVALS, HOME_COUNTRY, BATHE } from '../lib/situation.js';
  import { remindersFor } from '../lib/review/ganz.js';
  import { countryName } from '../lib/situationtext.js';
  import OptionButton from '../lib/ui/OptionButton.svelte';
  import { needsSlim, repairItems, applySlim, undoSlim, REPAIR } from '../lib/repairslim.js';
  import NotPacked from '../lib/pack/NotPacked.svelte';
  import BlockPreview from '../lib/folgen/BlockPreview.svelte'; // Paket B «Folgen vorher sehen»
  import TemplateDialog from '../lib/pack/TemplateDialog.svelte';
  import NaechstesMal from '../lib/tpl/NaechstesMal.svelte';
  import PackDay from '../lib/pack/PackDay.svelte';
  import PackenLernt from '../lib/pack/PackenLernt.svelte';
  import ShopList from '../lib/pack/ShopList.svelte';
  import StarterList from '../lib/pack/StarterList.svelte'; // Paket H «1a»: the suggestion list per sport
  import AbroadCard from '../lib/alltag/AbroadCard.svelte'; // Paket V: emergency numbers, travel insurance, currency abroad
  import ItemDialog from '../lib/gear/ItemDialog.svelte';
  import TripRoute from '../lib/pack/TripRoute.svelte';
  import SkiSeasonStart from '../lib/pack/SkiSeasonStart.svelte';
  import PasstHier from '../lib/ui/PasstHier.svelte'; // Wegweiser 5: a ski tour → its backpack check
  import TourSky from '../lib/pack/TourSky.svelte';
  import ReichtKarte from '../lib/pack/ReichtKarte.svelte';
  import { LIGHTS_KEY, cleanLights } from '../lib/live/lichter.js';
  import BikeChoice from '../lib/pack/BikeChoice.svelte';
  import { bikeChoice } from '../lib/choice.js';
  import { sharePayload, shareLink, SHARE_LONG } from '../lib/share.js';
  import { TEMPLATES_KEY } from '../lib/templates.js';
  import { SETS_KEY, allSets, addSetEntries, tripSlot } from '../lib/sets.js';
  import { bikePhotos, packPhoto, bikePhotoDrawn } from '../lib/photo.js';
  import Lightbox from '../lib/ui/Lightbox.svelte';
  import { withVisits, overdueFor } from '../lib/workshop.js';
  import { prepFor, isEvent } from '../lib/care.js';
  import { bikeCare, bikeCareLine, bikeCareWords, eventPrep, eventPrepLine, isShortRide } from '../lib/readiness.js';
  import { undoSteps, keepUndoSteps } from '../lib/pack/undostack.js';
  import { Wrench, Package, ChevronRight, BatteryCharging, Undo2, Mountain, Bike as BikeIc, TrainFront, Car, Waves, Bath, Droplets, Hand } from '@lucide/svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import SoSiehts from '../lib/firststart/SoSiehts.svelte';
  import { stageCount } from '../lib/ride.js';
  import { forecastForTrip, toWx, fetchForecast, forecastFrom, tripDays } from '../lib/weather.js';
  import { routePlace, needsRoutePlace } from '../lib/pack/routeplace.js'; // Runde 7: a route without a place gets its start as the weather place
  import { wxDiff } from '../lib/wxdiff.js'; // idea C2: what the turned weather changes on the list
  import { take } from '../lib/nav.js';
  import { mainStep, afterPacking, endNeedsAsk, packedAll, goDayOf } from '../lib/phase.js';
  import { endTrip as endTripNow } from '../lib/trip/ending.js';
  import { tripStateInfo } from '../lib/tripstate.js';
  import { isFixed, waitsForAnswer } from '../lib/trip/fixed.js';
  import { askReopen } from '../lib/trip/reopen.svelte.js';
  import EndTripSheet from '../lib/trip/EndTripSheet.svelte';
  import ChargeSheet from '../lib/trip/ChargeSheet.svelte';
  import ChargeList from '../lib/trip/ChargeList.svelte';
  import { ampelShows, ampelRows } from '../lib/trip/ampel.js';
  import { wearRows, wearForTrip } from '../lib/wear.js'; // «Verschleiss» (Noah 06.12.2026 «1-4a»): parts that run out on the trip
  import { dazuRows, skipPatch } from '../lib/pack/dazu.js'; // «Dazu nötig» (Noah 23.11.2026 «G1»)
  import DazuSheet from '../lib/pack/DazuSheet.svelte';
  import { learnedBags, withOff, LEARN_OFF } from '../lib/pack/taschelernen.js'; // «Tasche lernen» (Noah 23.11.2026 «3a»)
  import TascheSheet from '../lib/pack/TascheSheet.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { griffRows, skipGriff } from '../lib/pack/griff.js'; // «Griffbereit» (Noah 23.11.2026 «G3»)
  import GriffSheet from '../lib/pack/GriffSheet.svelte';
  import { chargeList, chargeCount } from '../lib/charge.js';
  import { tickPrep, untickPrep } from '../lib/care/prep.js';
  import { dayRidePlan, buildBikeTrip, fetchHomeForecast, forecastPreset, rideDate, homeOf, noWx } from '../lib/dayride.js';
  import { SHORT_HOURS } from '../lib/pack/kurzstart.js'; // Klicktest 3.3: a short tour starts with the day-ride list
  import { monthWx } from '../lib/pack/monatswetter.js'; // Klicktest 3.5: the usual weather of the month until the forecast is there
  import { quickStart } from '../lib/quickstart.js';
  import { homeForecast } from '../lib/home-weather.js';
  import { packBadges, leaveAtHome, keepOnTrip } from '../lib/packhints.js';
  import { t, tn, num, locale, nameOf, bagName, dateOf } from '../lib/i18n.svelte.js';
  import { targetPressure, pressureText } from '../lib/bikespecs.js';
  import { comesOf } from '../lib/gear/comes.js';
  import { inStandard, isWorn, leaveHome, blockKeys } from '../lib/blocks2026.js';
  import AlsNaechstes from '../lib/ui/AlsNaechstes.svelte';
  import { hasBike, domainOf, domainName, inDomain, itemDomains, readyKey, READY_BY_DOMAIN, rememberDomain, BIKEPACKING } from '../lib/domains.js';

  const tripsQ = liveQuery(() => db.trips.toArray());
  const itemsQ = liveQuery(() => db.items.toArray());
  const bagsQ = liveQuery(() => db.containers.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const photosQ = liveQuery(() => db.photos.toArray());
  const visitsQ = liveQuery(() => db.visits.toArray());
  const tasksQ = liveQuery(() => db.maintenance.toArray());
  const kmQ = liveQuery(() => db.kmBook.toArray()); // «Verschleiss» in «Ready to go?»: the km of the parts come from the ride ledger
  const riderQ = liveQuery(() => db.settings.get('riderWeightG'));
  const rearQ = liveQuery(() => db.settings.get('rearLimitPct'));
  // Always an object, also before any template is saved (else "New → Packing list" never opens).
  const tplQ = liveQuery(async () => (await db.settings.get(TEMPLATES_KEY)) ?? { value: [] });
  const learnQ = liveQuery(() => db.learnings.toArray());
  // Answer 3a: one learning per item as a small hint while packing.
  const tips = $derived(tipsByItem($learnQ ?? []));
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  // v0.19.5 (F4, answer 3a): short badges per item, the sentence behind them on tap.
  const badges = $derived(trip ? packBadges(trip, $tripsQ ?? [], $debriefsQ ?? [], tips, items) : {});
  // N3 (answer 2a): what was not used the last times, with grams and "Leave at home".
  const leave = (ids) => change((t) => leaveAtHome(t, ids));
  const keep = (id) => change((t) => keepOnTrip(t, id));
  const templates = $derived($tplQ?.value ?? []);
  const skyPlace = $derived(trip?.route?.start ?? trip?.place ?? homeOf($homeQ?.value) ?? null);
  const hideSky = (k) => change((c) => ({ skyOff: [...new Set([...(c.skyOff ?? []), k])] }));
  // your lights (typed on the live page, kept in this browser) for the night-ride check of the tour
  const lights = (() => {
    try {
      return cleanLights(JSON.parse(localStorage.getItem(LIGHTS_KEY) || '[]'));
    } catch {
      return [];
    }
  })();
  let saveTpl = $state(takeFlag('pack.saveTemplate'));
  function takeFlag(key) {
    try {
      const on = localStorage.getItem(key) === '1';
      localStorage.removeItem(key);
      return on;
    } catch {
      return false;
    }
  }
  let tplNote = $state('');

  const trips = $derived([...($tripsQ ?? [])].sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? '')));
  const items = $derived($itemsQ ?? []);
  const bags = $derived($bagsQ ?? []);
  const bikes = $derived(sortBikes($bikesQ ?? []));
  const itemsById = $derived(Object.fromEntries(items.map((i) => [i.id, i])));

  // Which trip is open: the last one chosen on this device, else the next upcoming one.
  const KEY = 'pack.currentTrip';
  let chosen = $state(read());
  function read() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }
  function choose(id) {
    chosen = id;
    zoneKey = 'frame';
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* private mode: fine, only this visit remembers it */
    }
  }
  const today = localDay();
  const trip = $derived(
    trips.find((t) => t.id === chosen) ??
      // v0.30.1 (Noah C5): a trip ended early (finished) is past, not the next one.
      [...trips].filter((t) => !t.skipped && !t.finished && (t.startDate ?? '') >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ??
      trips[0],
  );
  // v0.21.0 (package 5): ski touring, weekend and world trip have no bike, only their own bags.
  const bikeTrip = $derived(trip ? hasBike(trip) : true);
  const domain = $derived(domainOf(trip));
  const bike = $derived(trip && bikeTrip ? bikes.find((b) => b.id === trip.bikeId) : null);
  // Setup photo behind the bags (answers 2a-4a): the trip's own photo, else the bike's main photo.
  const gallery = $derived(bikePhotos(bike, $photosQ ?? []));
  const shot = $derived(packPhoto(trip, bike, $photosQ ?? []));
  let shownPhoto = $state(null);
  // Paket NE 1146 (Noah 20.10.2026 «1b»): draw on the setup photo in the big view
  async function drawnPhoto(cur, args) {
    if (!bike) return;
    const d = bikePhotoDrawn(bike.id, gallery.find((x) => x.id === cur.id), args);
    await db.table(d.table).update(d.id, d.patch);
  }
  // Before the trip (v0.18.2, answer 3a): the same list as on Home and in Bike care: preparation
  // tasks, what the bike needs (workshop from 14 days before) and open repairs.
  const before = $derived.by(() => {
    // v0.21.0: the preparation tasks and the bike's needs are bike things; a trip without a bike skips them.
    if (!trip || over || trip.skipped || !bikeTrip) return null;
    const view = bike ? withVisits(bike, $visitsQ ?? []) : null;
    const tasks = $tasksQ ?? [];
    // v0.25.0 (Noah 10): a short ride (1 day, no event) shows no bike care list here (it stays in Bikes).
    // v0.45.1 (G013a): when something is due, a short ride shows ONE quiet line: the count and a link.
    const short = isShortRide(trip);
    const all = view ? bikeCare(view, { tasks, visits: $visitsQ ?? [], trip, today }) : null;
    const care = short ? null : all;
    const shortCare = short && all?.status === 'due' ? all : null;
    const prep = eventPrep(trip, tasks, today);
    const open = prepFor(trip, tasks, today).filter(r => !r.finished);
    // v0.22.1 (Noah 4b): shown on every bike trip, so the Event switch is always in reach.
    return { care, shortCare, prep, open, event: isEvent(trip) };
  });
  // v0.30.2 (L5): the event preparation is the trip's: ticked off right here, the same way as in
  // Bikes → Care (care/prep.js). Today's line "Tick off in the trip" opens this fold (nav.js openPrep).
  let beforeOpen = $state(false);
  let beforeEl = $state();
  let wantBefore = take('pack.before'); // once: a later change of the trip must not open it again
  $effect(() => {
    if (!wantBefore || !before || !beforeEl || trip?.id !== wantBefore) return;
    wantBefore = null;
    beforeOpen = true;
    queueMicrotask(() => beforeEl?.scrollIntoView({ block: 'start' }));
  });
  // Impeccable 18.10.2026 (Planen 1 + 2): «Aufgaben ↓» and the box «7 offen» open «Vor der Tour» and go there
  function openBefore() {
    beforeOpen = true;
    queueMicrotask(() => {
      beforeEl?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      beforeEl?.querySelector('summary')?.focus({ preventScroll: true });
    });
  }
  const prepBy = () => {
    try {
      return localStorage.getItem('care.by') ?? 'self';
    } catch {
      return 'self';
    }
  };
  let prepTicked = $state(null); // { tripId, row } while "Ticked off … Undo" shows
  async function tickRow(row) {
    const id = trip.id;
    await tickPrep(db, id, [$state.snapshot(row)], 'done', { today, by: prepBy(), note: t('Before {trip}', { trip: trip.title }) });
    prepTicked = { tripId: id, row: $state.snapshot(row) };
  }
  async function untickRow() {
    const x = prepTicked;
    prepTicked = null;
    if (x) await untickPrep(db, x.tripId, x.row);
  }
  // Design audit P4: after the trip, Pack leads to the debrief.
  const over = $derived(trip ? isOver(trip) : false);
  // TZ-2 «Fest nach der Fahrt» (spec tour-zustaende §4, Noah 5a): a completed or rated trip keeps its
  // packing list as ridden (fixed); «Wieder öffnen» makes it planned again, then everything is open,
  // the facts too (date, bike), also when its date has passed.
  const ridesQ = liveQuery(() => db.rides.toArray());
  const stInfo = $derived(trip && $debriefsQ ? tripStateInfo(trip, { debrief: $debriefsQ.find((d) => d.tripId === trip.id) ?? null, rides: $ridesQ ?? [], today }) : null);
  const fixed = $derived(isFixed(stInfo));
  // Noah 27.12.2026: a planned trip whose date passed without an answer («Datum vorbei. Bist du gefahren?») is still planned and counts as nothing:
  // its date (and the rest) stay changeable, otherwise «moved» was only possible in the question's «Anders …» window
  const locked = $derived(fixed || (over && !stInfo?.reopened && !waitsForAnswer(stInfo)));
  // Start page "Print list": #/pack?print opens the print dialog once the trip is there.
  let printed = false;
  $effect(() => {
    if (!printed && stats && location.hash.includes('print')) {
      printed = true;
      history.replaceState(null, '', '#/pack');
      setTimeout(() => window.print(), 300);
    }
  });
  const stats = $derived(trip ? tripStats(trip, items, bags, bike, $riderQ?.value) : null);

  // v0.29.0 (Noah 2a): Pack is a tab of the trip (#/pack?day, the old address of the packing day),
  // a normal page with the trip band; Plan is #/pack. Both are this page, so the hash decides.
  let hash = $state(location.hash);
  $effect(() => {
    const on = () => (hash = location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  });
  const packTab = $derived(/^#\/pack(\?day|\/day)/.test(hash));
  // v0.34.0 (L4): the charge list. #/pack?charge (Home's schedule, the ready check "Devices charged")
  // opens it as a sheet over Pack; the address goes back to #/pack, so Close leaves Pack as it was.
  let chargeOpen = $state(false);
  $effect(() => {
    if (!/^#\/pack\?charge/.test(hash)) return;
    chargeOpen = true;
    history.replaceState(null, '', '#/pack');
    hash = '#/pack';
  });
  // «Der Abend davor» (Noah «1a 2a 3a» 13.12.2026): #/pack?abend=<trip> (the evening message) opens this tour with «Bereit zur Abfahrt?» open;
  // the address goes back to #/pack. The group «Before and the evening before» opens too: «Ready for tomorrow?» there has the night's sleep (the sleep never goes through the server).
  let abendOpen = $state(false);
  $effect(() => {
    const m = /^#\/pack\?abend=([^&]+)/.exec(hash);
    if (!m) return;
    choose(decodeURIComponent(m[1]));
    abendOpen = true;
    history.replaceState(null, '', '#/pack');
    hash = '#/pack';
  });
  const charge = $derived(trip ? chargeList(trip, items) : []);
  const charged = $derived(trip ? chargeCount(trip, charge) : { done: 0, total: 0 });
  const daySteps = $derived(stats ? packSteps(stats, trip.purpose ?? {}) : []);
  const spareSteps = $derived(stats ? emptySteps(stats, trip.purpose ?? {}) : []); // empty bags to drag into
  // v0.18.1 (303 demo): the forecast says something else than what the trip is packed for.
  // The packing day says so first, so the layers get added before the bags are closed.
  const fcWx = $derived(trip ? toWx(forecastForTrip(trip)) : null);
  const wxGap = $derived.by(() => {
    if (!fcWx) return null;
    const have = trip.wx?.min != null ? trip.wx : { min: 15, max: 15, rain: 'none' };
    const colder = fcWx.min < have.min - 2;
    const wetter = (fcWx.rain !== 'none') !== ((have.rain ?? 'none') !== 'none') || (fcWx.rain === 'rain' && have.rain !== 'rain');
    return colder || wetter ? { fc: fcWx, have } : null;
  });
  const wxd = $derived(wxGap && trip ? wxDiff(wxGap, allSets($setsQ?.value), items, trip.entries, offset + chill) : null);
  // «Dazu nötig» (Noah 23.11.2026 «G1»): what belongs with something on the list and is not on it; the line of the card opens the window
  const dazu = $derived(trip && !over ? dazuRows({ trip, items, trips: $tripsQ ?? [], debriefs: $debriefsQ ?? [] }) : []);
  let dazuOpen = $state(false);
  // «Tasche lernen» (Noah 23.11.2026 «3a»): things you keep putting into another bag than their usual one; the line of the card opens the window
  const learnOffQ = liveQuery(() => db.settings.get(LEARN_OFF));
  const tasche = $derived(trip && !over ? learnedBags({ trip, items, trips: $tripsQ ?? [], debriefs: $debriefsQ ?? [], off: $learnOffQ?.value ?? [] }) : []);
  let tascheOpen = $state(false);
  async function learnApply(id, slot) {
    const before = (await db.items.get(id))?.defaultBag ?? null;
    const was = (await db.items.get(id))?.updatedAt;
    await db.items.update(id, { defaultBag: slot, updatedAt: new Date().toISOString() });
    offerDone(t('The usual bag is changed.'), () => db.items.update(id, { defaultBag: before, updatedAt: was ?? new Date().toISOString() }));
  }
  async function learnOff(id) {
    const rec = await db.settings.get(LEARN_OFF);
    const before = rec?.value ?? [];
    await db.settings.put({ key: LEARN_OFF, value: withOff(before, id) });
    offerDone(t('We will not ask about this item again.'), () => db.settings.put({ key: LEARN_OFF, value: before }));
  }
  // «Griffbereit» (Noah 23.11.2026 «G3»): food, rain gear and marked things that lie out of reach; the line of the card opens the window
  const griff = $derived(trip && bikeTrip && !over ? griffRows({ trip, items, bags }) : []);
  let griffOpen = $state(false);
  // «Verschleiss» (Noah 06.12.2026 «1-4a»): the parts that reach the end of their life before or on this trip (wear.js, the same rule as in Bike care › Before the trip)
  const wearTrip = $derived.by(() => {
    if (!trip || !bike || !before?.care) return null;
    const rows = wearForTrip(wearRows(withVisits(bike, $visitsQ ?? []), { entries: $kmQ ?? [], today }), trip, today);
    return rows.length ? { n: rows.length, name: rows[0].name, now: rows[0].when === 'now' } : null;
  });
  // «Tour-Ampel» (Noah 05.11.2026, Touren 3a): packed, weather, bike, devices; a tap leads to what fixes it
  const ampel = $derived.by(() => {
    if (!ampelShows(trip, stats, today)) return [];
    const c = before?.care ?? before?.shortCare ?? null;
    const care = before ? { due: c?.status === 'due' ? c.rows.length : 0, late: !!c?.late, nodata: before.care?.status === 'nodata' && !before.prep.total, open: before.open.length } : null;
    return ampelRows({ trip, stats, today, forecast: !!fcWx, wxGap: bikeTrip && !!wxGap, care, charged: charge.length ? charged : null, dazu: dazu.length ? { n: dazu.length, name: nameOf(dazu[0].item) } : null, griff: griff.length && itemsById[griff[0].itemId] ? { n: griff.length, name: nameOf(itemsById[griff[0].itemId]) } : null, tasche: tasche.length ? { n: tasche.length, name: nameOf(tasche[0].item) } : null, wear: wearTrip });
  });
  function ampelAct(act) {
    if (act === 'pack' || act === 'weather') location.hash = '#/pack?day';
    else if (act === 'place') dialog = { trip }; // no forecast: the trip window holds the start place the forecast comes for
    else if (act === 'bike') openBefore();
    else if (act === 'wear') location.hash = bikesHash({ tab: 'care', view: 'wear', bike: bike?.id });
    else if (act === 'power') chargeOpen = true;
    else if (act === 'dazu') dazuOpen = true;
    else if (act === 'griff') griffOpen = true;
    else if (act === 'tasche') tascheOpen = true;
  }
  function useForecast() {
    changeContext((t) => ({ wx: { ...(t.wx ?? {}), ...fcWx, ...pctOf(t) }, wxFrom: 'forecast' }));
    location.hash = '#/pack';
  }
  // «Tourenplanung» (Noah 30.11.2026 «3a»): once the forecast of the tour is there, the weather is set from it, as long as nobody chose it by hand
  // (wxTouched). The line «Changed: …» with Undo shows what moved, and the chips change it as before.
  let wxAutoId = '';
  $effect(() => {
    if (!trip || fixed || over || !bikeTrip || !fcWx || trip.wxTouched || !(noWx(trip.wx) || trip.wxFrom === 'month') || wxAutoId === trip.id) return;
    wxAutoId = trip.id;
    changeContext((t) => ({ wx: { ...(t.wx ?? {}), ...fcWx, ...pctOf(t) }, wxFrom: 'forecast' }));
  });
  // Runde 7 (Noah «a» 29.12.2026): a tour with a route but no place had no forecast, so Pack said «by the month» next to a forecast along
  // the route. Its start is the place now (like a route from a file), the forecast of that place is saved when the tour is in its reach.
  let wxRouteId = '';
  $effect(() => {
    if (!trip || fixed || over || wxRouteId === trip.id || !needsRoutePlace(trip) || trip.forecast?.days?.length) return;
    if (forecastFrom(trip) > today || tripDays(trip).at(-1) < today || (typeof navigator !== 'undefined' && !navigator.onLine)) return;
    wxRouteId = trip.id;
    const place = routePlace(trip.route);
    changeContext(() => ({ place, forecast: null }), { quiet: true });
    fetchForecast(place)
      .then((forecast) => changeContext((tr) => ({ forecast: withRainPct(forecast, tr) }), { quiet: true }))
      .catch(() => {});
  });
  // Klicktest Tour-Reise 3.5 (Noah «a» 21.12.2026): no forecast (too far ahead, no place, offline): the weather is the usual one of the month,
  // marked `wxFrom: 'month'`; the forecast replaces it above, a choice by hand (wxTouched) is never touched.
  let wxMonthId = '';
  $effect(() => {
    if (!trip || fixed || over || !bikeTrip || fcWx || trip.wxTouched || !noWx(trip.wx) || !trip.startDate || wxMonthId === trip.id) return;
    const w = monthWx(trip.startDate);
    if (!w) return;
    wxMonthId = trip.id;
    changeContext((t) => ({ wx: { ...(t.wx ?? {}), ...w, ...pctOf(t) }, wxFrom: 'month' }), { quiet: true });
  });
  // v0.21.0: a trip without a bike ends here (with a bike: on the way).
  // v0.67.0 «Übergänge 1» (U004, U013): before its last day it asks first (EndTripSheet); then the
  // interstitial «Tour beendet» (ending.js), never the debrief straight away.
  let endAsk = $state(false);
  async function endTrip() {
    if (!trip.startDate || trip.startDate > localDay()) return; // L7: before its start a trip does not end
    if (endNeedsAsk(trip, localDay(), new Date().toTimeString().slice(0, 5))) return (endAsk = true);
    await endTripNow($state.snapshot(trip));
  }
  // v0.67.0 (U001, U003): «Packen abschliessen»: the step is done (packedAt), then the interstitial
  // «Gepackt» (a day ride goes straight on, Ü5a). The Pack tab asks first when something is missing.
  // Regeln der App A a (mockup A1): nothing jumps on its own; a day trip without a bike stays here and
  // a note says so, with a link to Today (8 s).
  let packedNote = $state(null); // the trip id while «All packed» shows
  let packedTimer = null;
  async function finishPacking() {
    const cur = $state.snapshot(trip);
    await change(() => ({ packedAt: localDay() }));
    const to = afterPacking(cur, localDay());
    if (to) return void (location.hash = to);
    packedNote = cur.id;
    clearTimeout(packedTimer);
    packedTimer = setTimeout(() => (packedNote = null), 12000); // Wegweiser 9: 12 s, the line «As next» needs a moment
  }
  const debriefDone = $derived(!!trip && ($debriefsQ ?? []).some((d) => d.tripId === trip.id && d.status === 'done'));
  const phaseOpts = $derived({ debriefDone, asks: waitsForAnswer(stInfo) });
  // TZ-2: a fixed list does not change (the page shows no way to, this is the safety net)
  const toggleIn = (itemId) => !fixed && change((t) => ({ entries: togglePacked(t.entries, itemId) }));
  // v0.24.0: a whole bag (or, with null, the whole trip) in one tap.
  const packIn = (ids) => !fixed && change((t) => ({ entries: packAll(t.entries, ids) }));
  // Answer 14: the list as a link (the list travels inside the address, nothing is uploaded).
  let shareNote = $state('');
  async function shareList() {
    // v0.27.0 (Noah 1a, AP22): a link that cannot be made says so; a very long one gets a hint.
    let url;
    try {
      url = await shareLink(sharePayload($state.snapshot(trip), stats, itemsById));
    } catch {
      shareNote = t('The link could not be made in this browser. Use Print / PDF instead.');
      setTimeout(() => (shareNote = ''), 8000);
      return;
    }
    const long = url.length > SHARE_LONG ? ` ${t('The list is long ({n} characters); some apps cut long links. Print / PDF is safer.', { n: url.length })}` : '';
    try {
      if (navigator.share && phone.matches) {
        await navigator.share({ title: t('Packing list: {title}', { title: trip.title }), url });
        shareNote = long.trim();
      } else {
        await navigator.clipboard.writeText(url);
        shareNote = t('Link copied. Paste it into a message; it opens a read-only list.') + long;
      }
    } catch (err) {
      if (err?.name !== 'AbortError') shareNote = t('Copy this link: {url}', { url }) + long;
    }
    setTimeout(() => (shareNote = ''), 8000);
  }
  // «Alle Daten anpassbar» (21.10.2026): the app's window instead of the browser's; «Undo» on the page brings the ticks back
  const resetPacked = async () => (await askDelete({ title: t('Untick every item, to pack again from the start?'), label: t('Untick all') })) === 'delete' && change((t) => ({ entries: t.entries.map((e) => ({ ...e, packed: false })) }));

  let zoneKey = $state('frame'); // the bag that is open
  let reading = $state(false); // Paket H: «Read aloud» open
  let dialog = $state(null); // { trip } or { trip: null, startFrom?, back? }
  let madeNew = false; // the window made a trip: then it stays on the trip, otherwise «Discard» goes back to where the window was asked from
  function closeTripDialog() {
    const back = dialog?.back;
    dialog = null;
    if (back && !madeNew) location.hash = back;
    madeNew = false;
  }
  // "New trip from it" on the Templates page opens the new-trip dialog with that template.
  // v0.19.6: also "New → Packing list" from any page (nav.js newTrip), even when Pack is open.
  $effect(() => {
    if (!$tplQ) return; // wait until the templates are loaded, so the choice can be shown
    // v0.21.0 (found by the e2e test): also wait for bikes, items and trips. Opened before the bikes
    // were loaded, the dialog had no bike chosen ("Choose a bike." with the one bike shown), and
    // before the items it would make an empty standard set.
    if (!$bikesQ || !$itemsQ || !$tripsQ) return;
    const startNew = () => {
      const id = take('pack.startFrom');
      const area = take('pack.domain'); // v0.21.0: the area chosen in "New → Packing list"
      const back = take('pack.newBack'); // Impeccable Vorlagen 01.01.2027: «Discard» returns to the page the window was asked from (the templates)
      if (id) dialog = { trip: null, startFrom: id, domain: area, back: back || null };
    };
    startNew();
    window.addEventListener('pg:newtrip', startNew);
    return () => window.removeEventListener('pg:newtrip', startNew);
  });
  // v0.25.1 (Noah 1a): "Day ride" (nav.js dayRide, event 'pg:dayride'): the trip without a dialog,
  // like the last day ride (or 2 h, Chilly), weather from the home forecast when there is one.
  // A bar says what was made, with "Change" (Edit trip) and "Undo" (deletes the new trip).
  // v0.29.2 (Noah 4a, 5a): the same green card after "Create trip", and it says where the trip is.
  let dayMade = $state(null); // { id, before, day, hours?, wx?, wxFrom? }
  // v0.45.0 (acceptance follow-up 5): after "Create trip" the focus goes to the new trip's name
  // (once the window is closed and gave the focus back), so a screen reader says where you are.
  let focusNew = $state(null);
  $effect(() => {
    if (!focusNew || dialog || trip?.id !== focusNew) return;
    focusNew = null;
    setTimeout(() => document.querySelector('[data-trip-title]')?.focus(), 0);
  });
  let dayBusy = false;
  async function makeDayRide(wish = '1') {
    if (dayBusy) return;
    dayBusy = true;
    // WS2 (Noah 14.10.2026): «Quick start» from New, the search and the tips, by the rules of Today
    if (wish === 'quick' || wish?.startsWith('quick:')) {
      try {
        const forecast = navigator.onLine ? await homeForecast(db).catch(() => null) : null;
        const nt = await quickStart(db, { trips: $state.snapshot(trips), bikes: $state.snapshot(bikes), items: $state.snapshot(items), forecast, bikeId: wish.slice(6) || null });
        if (!nt) return (dialog = { trip: null }); // no bike yet: the dialog says why
        dayMade = { id: nt.id, before: chosen, day: true, quick: true, hours: nt.hours, wx: nt.wx, wxFrom: nt.wxFrom };
        choose(nt.id);
      } finally {
        dayBusy = false;
      }
      return;
    }
    // v0.46.0 (Noah 14a, 19a): a bike chosen on Today or in the search ("tagestour factor")
    const bikeId = wish && wish !== '1' ? wish : null;
    try {
      const plan0 = dayRidePlan(trips, bikes, { bikeId });
      // No bike yet: the dialog, so Noah sees why (it offers the areas without a bike too).
      if (!plan0) return (dialog = { trip: null });
      const home = (await db.settings.get('homePlace'))?.value;
      const forecastWx = forecastPreset(await fetchHomeForecast(home), rideDate());
      const plan = dayRidePlan(trips, bikes, { forecastWx, bikeId });
      const readyStandard = (await db.settings.get('readyStandard'))?.value ?? null;
      // v0.66.0 (Noah 7a): Light comes by itself when the ride goes into the dark.
      const dark = ridesIntoDark({ startDate: plan.startDate, days: 1, hours: plan.hours }, homeOf(home));
      const fields = { hours: plan.hours, overnight: 'none', cook: false, wx: plan.wx, event: false, dark, ...(plan.wxFrom ? { wxFrom: plan.wxFrom } : {}) };
      const nt = buildBikeTrip({ draft: { title: plan.title, startDate: plan.startDate, days: 1 }, bike: $state.snapshot(plan.bike), start: 'standard', templates, trips, items, readyStandard, fields });
      await db.trips.put($state.snapshot(nt));
      rememberDomain(BIKEPACKING);
      dayMade = { id: nt.id, before: chosen, day: true, hours: plan.hours, wx: plan.wx, wxFrom: plan.wxFrom };
      choose(nt.id);
    } finally {
      dayBusy = false;
    }
  }
  async function undoDayRide() {
    const made = dayMade;
    dayMade = null;
    await db.trips.delete(made.id);
    undo = undo.filter((u) => u.id !== made.id);
    if (made.before && made.before !== made.id) choose(made.before);
  }
  $effect(() => {
    if (!$tplQ || !$bikesQ || !$itemsQ || !$tripsQ) return; // as for "New trip": wait for the data
    const run = () => {
      const wish = take('pack.dayRide');
      if (wish) makeDayRide(wish);
    };
    const onEvent = () => makeDayRide(take('pack.dayRide') ?? '1');
    run();
    window.addEventListener('pg:dayride', onEvent);
    return () => window.removeEventListener('pg:dayride', onEvent);
  });
  let q = $state('');
  let newCheck = $state('');

  const zone = $derived(stats?.zones.find((z) => z.key === zoneKey) ?? stats?.zones.find((z) => z.key === (bikeTrip ? 'seat' : trip.packs[0]?.key)) ?? stats?.zones[0]);

  // Moving into a place: every zone of the trip.
  const targets = $derived((stats?.zones ?? []).filter((z) => !z.noBag));
  $effect(() => { if ($bagsQ && $itemsQ && $bikesQ && targets.length && !targets.some(z => z.key === zoneKey)) zoneKey = targets.find(z => z.key === 'frame')?.key ?? targets.find(z => z.key !== 'body' && z.key !== 'mounted')?.key ?? targets[0].key; });

  // Items that can still be added: owned or unclear, not on the trip yet.
  const candidates = $derived.by(() => {
    if (!trip) return [];
    const on = onTrip(trip);
    const asBag = bagItemIds(bags); // bags go on the bike (Bags for this trip), not into a bag
    const fixed = new Set(bike?.fixtures ?? []); // always mounted, part of the bike
    // v0.21.0: the items of the trip's area; a search finds every item you own.
    // LI3 «Gilt für»: a category set to other areas stays out too (a search still finds its items).
    const list = items.filter((i) => isInventory(i) && !on.has(i.id) && !asBag.has(i.id) && !fixed.has(i.id) && ((inDomain(i, domain) && catApplies(i.category, domain)) || q.trim()) && matches(i, { q }));
    const order = Object.fromEntries(CATEGORIES.map((c, n) => [c.key, n]));
    const rank = (i) => (isWorn(i) || inStandard(i) ? 0 : blockKeys(i).length ? 1 : leaveHome(i) ? 2 : 3);
    return list.sort((a, b) => rank(a) - rank(b) || Number(!!b.favorite) - Number(!!a.favorite) || (order[a.category] ?? 99) - (order[b.category] ?? 99) || a.name.localeCompare(b.name));
  });

  /**
   * Change the open trip: fn gets a plain copy and returns the changes to store.
   * The copy is read inside the write (v0.18.1): quick taps on the packing day came in before the
   * page had the last change back and overwrote it, so ticks got lost.
   */
  // v0.27.0 (Noah 1a, PF03): { ctx: true } marks a change of the trip's context (hours, days, weather):
  // the line next to Undo then says what it did to the list ("Gel: 1 → 2").
  async function change(fn, { ctx = false, quiet = false } = {}) {
    const id = trip.id;
    await db.transaction('rw', db.trips, async () => {
      const cur = await db.trips.get(id);
      if (!cur) return;
      // quiet: a default the app sets by itself (the weather of the month) is no change of the person: no Undo step, no line «Changed: …»
      if (!quiet) undo = [...undo.filter((u) => u.id === id).slice(-19), { id, before: structuredClone(cur), ...(ctx ? { ctx } : {}) }];
      if (ctx && !quiet) wxChange = { id, before: structuredClone(cur) };
      // Touren-Ideen 43: what leaves the list is remembered, the debrief asks if it was missing
      const next = fn(structuredClone(cur));
      await db.trips.update(id, touched({ ...next, ...leftOutPatch(cur, next) }));
    });
  }
  // N13: the bikes side by side for this trip.
  let choosing = $state(false);
  const choiceRows = $derived.by(() => {
    if (!choosing || !trip) return [];
    const visits = $visitsQ ?? [];
    return bikeChoice(trip, bikes.map((b) => withVisits(b, visits)), { containers: bags, items, visits, trips: $tripsQ ?? [], tasks: $tasksQ ?? [], today });
  });
  // Taschen-Setups TS5: the new bike's last used setup comes along.
  const useBike = (b) => change((t) => switchBike(t, b, $tripsQ ?? []));
  // v0.25.1 (Noah 3a): Today's "Choose a bike for the trip" opens the comparison (#/pack?choose).
  $effect(() => {
    if (trip && location.hash.includes('choose')) {
      history.replaceState(null, '', '#/pack');
      choosing = true;
    }
  });
  // Touren b (Idee 52): #/pack?new opens «New trip» with «What do you have in mind?» on top (a link from the catalogue)
  $effect(() => {
    if (!$tplQ || !$bikesQ || !$itemsQ || !$tripsQ) return;
    if (/[?&]new\b/.test(hash)) {
      history.replaceState(null, '', '#/pack');
      dialog = { trip: null, startFrom: 'standard' };
    }
  });
  // v0.22.1 (Noah 4b): the Excel preparation only for events.
  const setEvent = (on) => change((t) => ({ ...t, event: on }));
  // Answer 9a: every change is saved at once; "Undo" puts the trip back one step.
  // T2a: the steps stay until another trip is chosen (undostack.js keeps them while the page is closed)
  let undo = $state.raw(undoSteps()); // raw: plain copies, IndexedDB cannot store proxies
  $effect(() => keepUndoSteps(undo, trip?.id));
  const canUndo = $derived(undo.length > 0 && undo.at(-1).id === trip?.id);
  // v0.29.0 (Noah 4b): the last change of the trip's context (weather, hours, days) is applied by itself;
  // the rows it changed show it with an Undo of their own, and one Undo takes back the whole change.
  let wxChange = $state.raw(null); // { id, before: the trip before the change }
  const ctxDiff = $derived(wxChange && trip && wxChange.id === trip.id ? listDiff(wxChange.before.entries, trip.entries) : null);
  const ctxRows = $derived(ctxDiff ? Object.fromEntries([...ctxDiff.added.map((id) => [id, { kind: 'added' }]), ...ctxDiff.amounts.map((a) => [a.id, { kind: 'amount', from: a.from, to: a.to }])]) : {});
  /** One row back to how it was before the weather change (added: out again; amount: the old amount). */
  const undoRow = (itemId) => change((cur) => {
    const was = wxChange?.before.entries.find((e) => e.itemId === itemId);
    return { entries: was ? cur.entries.map((e) => (e.itemId === itemId ? { ...e, qty: was.qty, slot: was.slot } : e)) : cur.entries.filter((e) => e.itemId !== itemId) };
  });
  /** The whole weather change back: the trip as it was (its weather too). */
  async function undoWx() {
    const was = wxChange;
    if (!was) return;
    wxChange = null;
    await change(() => structuredClone(was.before));
  }
  // v0.27.0 (Noah 1a, PF03): "Gel: 1 → 2 · + Rain jacket · − Down jacket" after a context change, up to 4 changes.
  const changeNote = $derived.by(() => {
    if (!ctxDiff) return '';
    const d = ctxDiff;
    const label = (id) => (itemsById[id] ? nameOf(itemsById[id]) : id);
    const parts = [...d.amounts.map((a) => `${label(a.id)}: ${a.from} → ${a.to}`), ...d.added.map((id) => `+ ${label(id)}`), ...d.removed.map((id) => `− ${label(id)}`)];
    if (!parts.length) return '';
    return parts.length > 4 ? `${parts.slice(0, 4).join(' · ')} · ${t('{n} more', { n: parts.length - 4 })}` : parts.join(' · ');
  });
  async function undoLast() {
    const last = undo.at(-1);
    if (!last) return;
    undo = undo.slice(0, -1);
    if (last.ctx) wxChange = null;
    await db.trips.put(touched(last.before));
  }
  // Klicktest Tour-Reise 3.3 (Noah «c» 21.12.2026): a short tour with the long list of the last trip: the list of a day ride instead
  // (standard set plus the weather, the one «Day ride in 1 tap» builds). Undo takes it back; no «left out» is remembered, the swap is on purpose.
  async function shortStart() {
    const cur = await db.trips.get(trip.id);
    const bk = ($bikesQ ?? []).find((b) => b.id === cur?.bikeId);
    if (!cur || !bk) return;
    const readyStandard = (await db.settings.get('readyStandard'))?.value ?? null;
    const fields = { hours: Math.min(Number(cur.hours) || SHORT_HOURS, SHORT_HOURS), overnight: 'none', cook: false, wx: cur.wx ?? null, event: !!cur.event, ...(cur.wxFrom ? { wxFrom: cur.wxFrom } : {}) };
    const nt = buildBikeTrip({ draft: { title: cur.title, startDate: cur.startDate, days: 1 }, bike: $state.snapshot(bk), start: 'standard', templates, trips: [], items, readyStandard, fields });
    undo = [...undo.filter((u) => u.id === cur.id).slice(-19), { id: cur.id, before: structuredClone(cur) }];
    await db.trips.update(cur.id, touched({ entries: $state.snapshot(nt.entries), copiedFrom: null }));
  }
  // Klicktest 3.3: merge pieces with the same name on the list: the others leave the LIST (not the wardrobe), one Undo
  async function mergeTwice(groups) {
    if (fixed) return;
    const cur = await db.trips.get(trip.id);
    if (!cur) return;
    undo = [...undo.filter((u) => u.id === cur.id).slice(-19), { id: cur.id, before: structuredClone(cur) }];
    await db.trips.update(cur.id, touched({ entries: mergeDoubles($state.snapshot(cur.entries), groups) }));
  }
  const setEntries = (fn) => (fixed ? Promise.resolve() : change((t) => ({ entries: fn(t.entries) })));
  // v0.26.1 (AP17, Noah 14a): better places for sleep and cook items on an outdoor trip; one change() each (Undo).
  const placeRows = $derived(trip && bikeTrip && !over ? suggestPlaces(trip, items, bags, bike) : []);
  const applyRows = (rows) => change((t) => applyPlaces(t, rows));
  const dismissRow = (itemId) => change((t) => dismissPlace(t, itemId));

  const moveTo = (itemId, slot) => setEntries((es) => es.map((e) => (e.itemId === itemId ? { ...e, slot, packed: false } : e)));
  const removeEntry = (itemId) => setEntries((es) => es.filter((e) => e.itemId !== itemId));
  // «Packen lernt Mengen» (Noah 05.12.2026 «5a»): the amount of one entry, as confirmed or taken back; manual = counts as set by hand.
  const setAmount = (itemId, qty, manual = true) => setEntries((es) => es.map((e) => { if (e.itemId !== itemId) return e; const { qtyManual, ...rest } = e; return manual ? { ...rest, qty, qtyManual: true } : { ...rest, qty }; }));
  /** v0.77.0 (answer 4a): «Hinzufügen» from «Liste prüfen»: into the item's usual bag (other areas: their first bag), with Undo. */
  function helperAdd(itemId) {
    const it = itemsById[itemId];
    if (!it || onTrip(trip).has(itemId)) return;
    const slot = bikeTrip ? tripSlot(it, trip.setup) : trip.packs?.[0]?.key ?? 'body';
    return setEntries((es) => [...es, { itemId, slot, qty: 1, packed: false, src: 'helper' }]);
  }
  /** Put an item into a bag (key of the place); a place without a bag puts it on me. */
  function addTo(key, itemId) {
    const z = stats.zones.find((x) => x.key === key);
    if (!z || !itemsById[itemId]) return;
    const slot = z.noBag ? 'body' : z.key;
    // Design answer 4b: a tile dragged onto another bag moves there.
    if (onTrip(trip).has(itemId)) return moveTo(itemId, slot);
    return setEntries((es) => [...es, { itemId, slot, qty: 1, packed: false }]);
  }
  // v0.24.1 (Noah 6a): the ticked items of "Add material" into one place, in one write (one Undo).
  function addMany(key, itemIds) {
    const z = stats.zones.find((x) => x.key === key);
    const ids = itemIds.filter((id) => itemsById[id]);
    if (!z || !ids.length) return;
    return setEntries((es) => addEntries(es, ids, z.noBag ? 'body' : z.key, { packed: false }));
  }
  // v0.24.0 (Noah): "Add … as a new item and pack it" from the search in "Add material". An item
  // you already own under that name is packed instead of making a second one.
  let newItem = $state(null); // { name, key }
  function createAndPack(name) {
    const have = name ? items.find((i) => isInventory(i) && i.name.toLowerCase() === name.toLowerCase()) : null;
    if (have) return addTo(zone?.key, have.id);
    newItem = { name, key: zone?.key };
  }
  // «Ski von Anfang an» (Klicktest A1, Noah 18.12.2026): in the suggestion list one tap takes along what you
  // have and makes what is missing as your own item (not yet owned: «unclear»); one Undo takes both back.
  async function fillStarter({ take = [], make = [] }) {
    if (fixed || !trip) return;
    const pool = [...items];
    const made = [];
    for (const line of make) {
      const rec = itemRecord(itemDraft(null, { name: t(line.name), category: line.cat, domains: [domain], ownership: 'unclear' }), { items: pool });
      pool.push(rec);
      made.push(rec);
    }
    if (made.length) await db.items.bulkPut(made);
    const ids = [...take, ...made.map((r) => r.id)];
    const z = zone && !zone.noBag ? zone.key : 'body';
    await setEntries((es) => addEntries(es, ids, z, { packed: false }));
    offerDone(tn(ids.length, '{n} thing is on the list now.', '{n} things are on the list now.'), async () => {
      await undoLast();
      if (made.length) await db.items.bulkDelete(made.map((r) => r.id));
    });
  }
  function packNew(record) {
    const z = stats.zones.find((x) => x.key === newItem.key);
    const slot = !z || z.noBag ? 'body' : z.key;
    q = '';
    return setEntries((es) => (es.some((e) => e.itemId === record.id) ? es : [...es, { itemId: record.id, slot, qty: 1, packed: false }]));
  }
  // v0.26.0 (Noah 3a): "+ {block}" chips in "Add material": one tap adds every owned item of a
  // building block that is not on the trip yet, into its usual bag (a trip without a bike: the
  // chosen bag), with the block's amount, src 'set'. Entries already on the trip stay as they are.
  const setsQ = liveQuery(() => db.settings.get(SETS_KEY));
  const blockSkip = $derived(new Set([...bagItemIds(bags), ...(bike?.fixtures ?? [])]));
  const blockSlot = (cur) => (i) => (bikeTrip ? tripSlot(i, cur.setup) : zone?.noBag || !zone ? 'body' : zone.key);
  const chips = $derived.by(() => {
    if (!trip) return [];
    return allSets($setsQ?.value)
      .map((s) => ({ ...s, label: s.builtIn ? s.name.replace(/^(Night|Nacht): /, '') : s.name, n: addSetEntries(trip, items, s, { skip: blockSkip, slotOf: () => 'body' }).added.length, has: items.some((i) => isInventory(i) && i.sets?.includes(s.key)) }))
      .filter((s) => s.has && !OFFER_ONLY.includes(s.key)); // v0.66.0: Comfort only item by item
  });
  // v0.27.0 (Noah 1a, PF02/PF05/PF10): why each row is on the list (reasons.js), shown small under its name.
  const reasons = $derived(trip ? rowReasons(trip, items, $setsQ?.value) : {});
  // v0.27.0 (Noah 1a, PF02): "Swap for light gilet" in the row's menu; the pick is kept for the slot (layerPick), one Undo.
  const swapAlt = (slot, from, to) => change((cur) => {
    const has = cur.entries.some((e) => e.itemId === to);
    const entries = has ? cur.entries.filter((e) => e.itemId !== from) : cur.entries.map((e) => (e.itemId === from ? { ...e, itemId: to, packed: false } : e));
    return { entries, layerPick: { ...(cur.layerPick ?? {}), [slot]: to } }; // «back to the usual one» is kept as a pick too, so a favourite does not take over again
  });
  let blockNote = $state('');
  async function addBlock(block) {
    let n = 0;
    await change((cur) => {
      const r = addSetEntries(cur, items, block, { skip: blockSkip, slotOf: blockSlot(cur) });
      n = r.added.length;
      return { entries: r.entries };
    });
    blockNote = tn(n, '{n} item of {block} added.', '{n} items of {block} added.', { block: block.label });
  }
  // v0.42.0 (Noah 2-5): the onion check and the temperature kit for the coldest riding hour.
  const offsetQ = liveQuery(() => db.settings.get(CLOTHING_OFFSET));
  // «Was ziehe ich an?» step 3: your own rule (borders, «you get cold», lighter or warmer first), as on Today
  const ruleQ = liveQuery(() => db.settings.get(WEAR_RULE));
  const wrule = $derived(wearRule($ruleQ?.value));
  const offset = $derived((Number($offsetQ?.value) || 0) + wrule.shift);
  // Touren-Ideen 42: waiting on the way (platform, photos, breaks) counts a few degrees colder
  const chill = $derived(waitChill(trip));
  // Kleiderschrank (Noah 21.11.2026 «1-5a 4b»): look at the onion for the morning or the midday, not only the coldest hour
  let onionAt = $state('cold');
  const moments = $derived(trip && !over ? dayMoments(trip) : []);
  const atMoment = $derived(moments.find((m) => m.key === onionAt) ?? null);
  const onionCk = $derived(trip && !over ? onionCheck(trip, items, offset + chill, wrule, atMoment) : null);
  // Tour-Seite (Noah 24.11.2026 «1-5a»): the onion in one short phrase for the line before the list (the same words as the onion's own line)
  const onionLine = $derived(onionCk ? (onionCk.gaps ? tn(onionCk.gaps, 'Onion: {n} gap', 'Onion: {n} gaps') : t('Onion: fits')) : '');
  const kit = $derived(onionCk ? chooseKit(tempKits($setsQ?.value ?? []), onionCk.real, offset + chill) : null);
  const setWait = (m) => change(() => ({ waitMin: m }));
  const kitP = $derived(kit && trip ? kitPlan(kit, trip, items) : null);
  // Einzelidee 21 «Zu viel an derselben Stelle»: pieces with the same task; the onion asks what for
  const twice = $derived(onionCk ? twiceOf(trip, items) : []);
  async function twiceOk(key) {
    await change((cur) => keepTwice(cur, key));
    onionDone([], t('Both stay on the list.'), 'twice');
  }
  async function twiceHome(id, name) {
    await change((cur) => ({ entries: cur.entries.filter((e) => e.itemId !== id) }));
    onionDone([], t('{name} stays home.', { name }), 'twice');
  }
  // Kleidung nach Wetter (Noah 20.10.2026 «5a»): what you wore on earlier tours at a similar temperature
  const clothes = $derived(trip && !over ? clothesAt(tempOf(trip), { trips: $tripsQ ?? [], debriefs: $debriefsQ ?? [], items, exceptTrip: trip.id }) : null);
  // What the onion added last (the "new" marks and the toast with Undo).
  let onionAdd = $state.raw(null); // { tripId, ids, label, key? }
  let onionTimer;
  function onionDone(ids, label, key = null) {
    onionAdd = { tripId: trip.id, ids, label, key };
    clearTimeout(onionTimer);
    onionTimer = setTimeout(() => (onionAdd = onionAdd ? { ...onionAdd, label: '' } : null), 10000);
  }
  async function onionItems(ids, label) {
    let got = [];
    await change((cur) => {
      const slot = blockSlot(cur);
      const have = new Set(cur.entries.map((e) => e.itemId));
      const add = ids.filter((id) => itemsById[id] && !have.has(id));
      got = add;
      return { entries: [...cur.entries, ...add.map((id) => ({ itemId: id, slot: slot(itemsById[id]), qty: 1, packed: false }))] };
    });
    if (got.length) onionDone(got, t('{name} added', { name: label }));
  }
  async function onionKit(k) {
    let got = [];
    await change((cur) => {
      const r = addSetEntries(cur, items, k, { skip: blockSkip, slotOf: blockSlot(cur) });
      got = r.added;
      return { entries: r.entries };
    });
    if (got.length) onionDone(got, tn(got.length, 'Kit {range} added: {n} item', 'Kit {range} added: {n} items', { range: kitRange(k) }), k.key);
  }
  const kitRange = (k) => (k.minC != null && k.maxC != null ? `${k.minC}–${k.maxC} °C` : k.maxC != null ? t('below {n} °C', { n: k.maxC }) : t('above {n} °C', { n: k.minC }));
  async function onionUndo() {
    const was = onionAdd;
    onionAdd = null;
    clearTimeout(onionTimer);
    await undoLast();
    // v0.59.0: an undone swap is no pick: the memory goes back as it was.
    if (was?.key === 'swap') await (was.memory ? db.settings.put(was.memory) : db.settings.delete(SWAP_MEMORY));
  }
  // v0.59.0 «Tauschen» (OP2a, Noah a): one tap in «Swap» puts the other piece in the same place (one
  // change, so one Undo), remembers the pick (it ranks higher next time) and says so with Undo.
  const swapQ = liveQuery(() => db.settings.get(SWAP_MEMORY));
  async function swapWear(from, to) {
    if (fixed) return;
    const prev = (await db.settings.get(SWAP_MEMORY)) ?? null;
    await change((cur) => ({ entries: swapEntries(cur.entries, from, to) }));
    await db.settings.put({ key: SWAP_MEMORY, value: rememberSwap(prev?.value, to, tripRange(trip)?.min ?? null) });
    const name = (id) => (itemsById[id] ? nameOf(itemsById[id]) : id);
    onionDone([], t('{new} instead of {old}', { new: name(to), old: name(from) }), 'swap');
    onionAdd = { ...onionAdd, memory: prev };
  }
  // «Gewichtsziel» (Noah 06.12.2026 «1.1»): the target weight of the tour (grams, null takes it away) and the swap for a
  // lighter piece of the person's gear; each is one change, so one Undo.
  const setGoal = (g) => change(() => ({ weightGoalG: g }));
  async function swapLighter(from, to) {
    await change((cur) => ({ entries: swapEntries(cur.entries, from, to) }));
    const name = (id) => (itemsById[id] ? nameOf(itemsById[id]) : id);
    onionDone([], t('{new} instead of {old}', { new: name(to), old: name(from) }), 'lighter');
  }
  async function takeOff(id) {
    if (fixed) return; // a ridden list stays as it was ridden: no message for a change that does not happen
    await removeEntry(id);
    onionDone([], t('{name} left off. It stays in the wardrobe.', { name: itemsById[id] ? nameOf(itemsById[id]) : id }));
  }
  async function undoBlock() {
    blockNote = '';
    await undoLast();
  }
  const targetName = $derived(zone ? (zone.noBag ? t('On me') : zone.bag ? bagName(zone.bag.name) : t(zone.zone.name)) : t('the trip'));

  // Answer 4a: a bag can get a name for what it is for ("Quick access"); stored on the trip.
  function savePurpose(key, value) {
    const name = String(value ?? '').trim().slice(0, 40);
    change((t) => ({ purpose: { ...(t.purpose ?? {}), [key]: name || null } }));
  }

  const setBag = (slotKey, bagId) => change((t) => ({ setup: { ...t.setup, [slotKey]: bagId || null } }));
  // v0.37.0 (Noah 3a): real backpacks. A pack of a trip without a bike points to a bag of the bag list
  // (or back to the general one); a suggestion is only shown, taking it is one tap (Undo).
  const setPack = (key, bagId) => change((t) => choosePack(t, key, bagId || null));
  const packTips = $derived(trip && !bikeTrip ? suggestPacks({ ...trip, packs: trip.packs.map(({ bagId, ...p }) => p) }, bags, itemsById).map((r) => r.bagId) : []);
  const backTip = $derived(trip && bikeTrip ? suggestBack(trip, bags, itemsById) : null);
  const bagLabel = (b) => [bagName(b.name), b.volumeL ? formatVolume(b.volumeL) : '', containerWeight(b, itemsById) != null ? formatWeight(containerWeight(b, itemsById)) : ''].filter(Boolean).join(' · ');

  // Ready check (decision 7, mockup 6a, cleanup 4.10.2026): one short list, edits change only this trip.
  // v0.21.0: every area keeps its own standard list (settings readyStandard, readyStandard.ski …).
  const standardQ = liveQuery(() => db.settings.where('key').startsWith('readyStandard').toArray());
  const standard = $derived(($standardQ ?? []).find((r) => r.key === readyKey(domain))?.value ?? null);
  const readyFallback = $derived(bikeTrip ? undefined : READY_BY_DOMAIN[domain] ?? []);
  const ready = $derived(trip?.ready ?? []);
  const readyCount = $derived(ready.filter((r) => trip && readyDone(r, trip)).length);
  const readyTotal = $derived(ready.length);
  // v0.20.2: where the trip stands. 0 pack list, 1 packing day, 2 ride day, 3 debrief.
  // v0.21.0: a trip without a bike has no ride day; after the packing day comes the debrief.
  const STEPS = $derived(bikeTrip ? ['Packing list', 'Packing day', 'Ride day', 'Debrief'] : ['Packing list', 'Packing day', 'Debrief']);
  // v0.45.2: on a day ride the base check waits on the ride page, so packed is enough here.
  const allIn = $derived(!!stats?.count && stats.packed >= stats.count && (isDayTrip(trip) || readyCount >= readyTotal));
  const step = $derived(!trip || !stats ? 0 : bikeTrip ? (over ? 3 : allIn ? 2 : 1) : over || allIn ? 2 : 1);
  const DEBRIEF = $derived(STEPS.length - 1);
  function toggleReady(row) {
    if (row.itemId) {
      // Older trips: an "always with me" row adds its missing item to its usual place.
      if (!readyDone(row, trip) && itemsById[row.itemId]) {
        const slot = row.slot === 'body' || row.slot === 'mounted' || trip.setup?.[row.slot] ? row.slot : 'body';
        return setEntries((es) => [...es, { itemId: row.itemId, slot, qty: 1, packed: false }]);
      }
      return;
    }
    change((t) => ({ ready: t.ready.map((r) => (r.id === row.id ? { ...r, done: !r.done } : r)) }));
  }
  // Answer 4: accept everything with one click.
  const tickAllReady = () => change((t) => ({ ready: tickReady(t.ready) }));
  // Klicktest Tour-Reise 3.4: «Everything in one tap» ticks the whole list but stays here; the band says how many and offers Undo
  // in its own line (a toast would cover the big button on a phone). → how many were ticked.
  async function packAllHere() {
    const n = (trip.entries ?? []).filter((e) => !e.packed).length;
    if (n) await change((t) => ({ entries: packAll(t.entries ?? []) }));
    return n;
  }
  function goRide() {
    choose(trip.id);
    location.hash = '#/ride';
  }
  const goPack = () => (location.hash = '#/pack?day');
  const removeReady = (id) => change((t) => ({ ready: t.ready.filter((r) => r.id !== id) }));
  function addReady(event) {
    event.preventDefault();
    const label = newCheck.trim();
    if (!label) return;
    newCheck = '';
    change((t) => ({ ready: [...t.ready, { id: `own-${Date.now().toString(36)}`, label, done: false }] }));
  }
  const resetReady = async () => (await askDelete({ title: t('Use your standard ready check again for this trip?'), label: t('Use the standard') })) === 'delete' && change(() => ({ ready: freshReady(standard, readyFallback) }));
  const readyChanged = $derived(ready.map((r) => r.label).join('|') !== freshReady(standard, readyFallback).map((r) => r.label).join('|'));
  // Answer 4: save this trip's list as the standard for every new trip.
  let savedNote = $state('');
  async function saveStandard() {
    const list = ready.filter((r) => !r.itemId).map((r, n) => ({ id: r.id.startsWith('own-') ? `std-${n}-${Date.now().toString(36)}` : r.id, label: r.label }));
    await db.settings.put({ key: readyKey(domain), value: list });
    savedNote = t('Saved. New trips start with this list.');
    setTimeout(() => (savedNote = ''), 4000);
  }

  // Answer 7: weigh what is on this trip, right here.
  let weighing = $state(false);
  const tripItems = $derived(trip ? items.filter((i) => onTrip(trip).has(i.id)) : []);
  const toWeigh = $derived(weighQueue({ items: tripItems }).length);

  // Answer 4: overnight sets as switches. v0.66.0 «Bausteine neu»: the blocks of the ride (Light,
  // Repair, Charging, Race) and Cook; on = what the trip's context brings or switched on by hand.
  const setOn = (key) => (trip ? activeBlocks(trip).includes(key) : false);
  const switchSet = (key) => change((t) => {
    const active = activeBlocks(t);
    return toggleSet(t, items, key, !active.includes(key), { active });
  });
  const setCount = (key) => items.filter((i) => isInventory(i) && i.sets?.includes(key)).length;

  // v0.124.0 B4 «Bausteine beim Packen» (mockup B4, Noah «b2 b4 b5 ok»): the blocks as big buttons in Packen;
  // one tap switches the whole block (switchSet: one change, so Undo works). Only a bike trip that is not over.
  const packRows = $derived(trip && bikeTrip && !over ? blockRows(trip, items, $setsQ?.value) : null);
  let packNote = $state(''); // what the last tap on a block did
  let packUndo = $state.raw(null); // { tripId, workshop? }: the Undo of that line
  async function packToggle(row) {
    const on = !row.on;
    await switchSet(row.key);
    packNote = on ? t('{block} added to this trip.', { block: row.name }) : t('{block} taken off this trip.', { block: row.name });
    packUndo = { tripId: trip.id };
  }
  // v0.124.0 B5 «Reparatur unterwegs» (answer 6a): at most 8 parts of Repair for the ride; the rest leaves the
  // block (the items stay in Gear). The trip gets the slim Repair at once (one change, so Undo works).
  let slimOpen = $state(false);
  const slimN = $derived(packRows?.on.some((r) => r.key === REPAIR) && needsSlim(items) ? repairItems(items).length : 0);
  async function slimApply(keep) {
    const before = items;
    const r = applySlim(before, keep);
    const changed = new Map(r.items.map((i) => [i.id, i]));
    const after = before.map((i) => changed.get(i.id) ?? i);
    if (r.items.length) await db.items.bulkPut(r.items);
    await change((cur) => {
      const active = activeBlocks(cur);
      const off = toggleSet(cur, before, REPAIR, false, { active });
      return toggleSet({ ...cur, ...off }, after, REPAIR, true, { active });
    });
    packNote = tn(keep.length, 'Repair is slim now: {n} part for the ride.', 'Repair is slim now: {n} parts for the ride.');
    packUndo = { tripId: trip.id, workshop: r.workshop };
  }
  async function packUndoNow() {
    const u = packUndo;
    packUndo = null;
    packNote = '';
    if (u?.workshop?.length) {
      const back = undoSlim(items, u.workshop);
      if (back.length) await db.items.bulkPut(back);
    }
    await undoLast();
  }

  // Answer 5 and round C answer 2: weather range, kind of ride and the layers they add.
  const wx = $derived(trip?.wx ?? null);
  const wxSet = $derived(wx?.min != null && wx?.max != null);
  const suggestion = $derived(trip ? layerSuggest(trip, items) : []);
  // v0.25.0 (M3, Noah 9b): on a trip with its context a change of weather or hours applies at once (Undo).
  // v0.66.0 (Noah 7a): the dark follows date, days and hours (Light comes or goes with it).
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  // SN2x U6 «Für nächstes Mal» (answer 7 «immer nur wenn relevant»): the points of earlier debriefs that fit this trip
  const reminders = $derived(trip && !over && trip.status !== 'done' ? remindersFor(trip, { debriefs: $debriefsQ ?? [], trips: $tripsQ ?? [], sets: $setsQ?.value ?? null, place: trip.place ?? homeOf($homeQ?.value) ?? null }) : []);
  const changeContext = (fn, opts = {}) => change((cur) => {
    const patch0 = fn(cur);
    const dark = ridesIntoDark({ ...cur, ...patch0 }, cur.place ?? homeOf($homeQ?.value) ?? null);
    const patch = !!cur.dark === dark ? patch0 : { ...patch0, dark };
    const next = { ...cur, ...patch };
    return hasContext(next) ? { ...patch, ...applyContext(next, items, cur) } : patch;
  }, { ctx: true, ...opts });
  // v0.47.1 (Noah d): a range set by hand is no longer "from the forecast" (or "like the last day ride").
  const setWx = (patch) => changeContext((t) => ({ wx: { min: t.wx?.min ?? null, max: t.wx?.max ?? null, rain: t.wx?.rain ?? 'none', ...patch }, wxFrom: null, wxTouched: true }));
  // v0.47.1 (Noah a): the chips of the trip band change one fact in place, through the same change logic
  // as the trip dialog (context change: the amounts follow, Undo takes it back).
  const factEdit = $derived({
    date: (iso) => changeContext(() => ({ startDate: iso })),
    // «Best day» (Noah 30.11.2026 «3a»): the day and the start time of the best window, in one step so Undo takes both back
    day: (iso, hhmm) => changeContext((cur) => ({ startDate: iso, ...(cur.idea ? { idea: false } : {}), rideStart: { ...(cur.rideStart ?? {}), 0: hhmm } })),
    hours: (n) => changeContext(() => ({ hours: n })),
    days: (n) => changeContext(() => ({ days: Math.max(1, n) })),
    wx: setWx,
    bike: (b) => b.id !== trip?.bikeId && changeContext((cur) => switchBike(cur, $state.snapshot(b), $tripsQ ?? [])),
    more: () => (dialog = { trip }),
    shortStart,
    compare: () => (choosing = true),
    undo: undoLast,
    canUndo,
  });
  // v0.27.0 (Noah 1a): sets <details open> once when it is shown; later changes of the weather leave it as Noah has it.
  const openOnce = (node, open) => { node.open = open; };
  function typedTemp(field, value) {
    const n = value.trim() === '' ? null : Math.round(Number(value));
    if (n === null || (n >= -30 && n <= 45)) setWx({ [field]: n });
  }
  function typedHours(value) {
    const n = value.trim() === '' ? null : Number(value.replace(',', '.'));
    if (n === null || (n > 0 && n <= 24)) changeContext(() => ({ hours: n }));
  }
  // v0.25.0 (M3, Noah 8a): "Buy … on the way?" for amounts over more days or above what you can carry.
  const carry = $derived(new Set(trip && bikeTrip ? carryHint(trip, items).map((i) => i.id) : []));
  const openLayers = $derived(trip ? openRows(suggestion, trip) : []);
  // Packvorschläge nach Wetter und Lieblingsteilen (Noah 24.11.2026 «1-5»): per open bag the weather pieces still missing (a tap adds, with Undo)
  const weatherBags = $derived(trip && bikeTrip && !fixed && trip.status !== 'done' ? weatherByBag({ trip, rows: suggestion, itemsById, slotOf: (i) => tripSlot(i, trip.setup) }) : {});
  async function weatherAdd(key, id) {
    const row = openLayers.find((r) => r.id === id);
    const item = itemsById[id];
    if (!row || !item || onTrip(trip).has(id)) return;
    await setEntries((es) => [...es, { itemId: id, slot: key, qty: row.qty || 1, packed: false }]);
    offerDone(t('«{name}» is on the list now.', { name: nameOf(item) }), undoLast);
  }
  async function weatherSkip(slotKey) {
    await change((cur) => ({ layerPick: { ...(cur.layerPick ?? {}), [slotKey]: 'none' } }));
    offerDone(t('Not suggested again on this trip.'), undoLast);
  }
  // What a kind of ride adds, in words (Noah did not understand the drop-down, 4.10.2026).
  // Every ride < Daily < Training: each kind also brings what the ones before it bring.
  const rideHint = $derived.by(() => {
    if (!trip?.ride) return t('Choose one: it adds what you take on that kind of ride.');
    const upTo = RIDES.slice(0, RIDES.findIndex((r) => r.key === trip.ride) + 1).map((r) => r.key);
    const names = items.filter((i) => isInventory(i) && upTo.includes(i.ride)).map((i) => nameOf(i));
    return names.length ? t('Adds: {names}.', { names: names.join(', ') }) : t('No items set for this kind of ride yet (Gear → Edit → Layers).');
  });
  // Mockup answer 3a: a small label in "Not packed" says why an item is suggested.
  // v0.21.0: an item of another area (found by the search) is labelled with its area.
  const tagOf = (i) => (!inDomain(i, domain) ? t(domainName(itemDomains(i)[0])) : '') || (suggestion.find((r) => r.id === i.id && !r.skipped)?.why ?? (comesOf(i).standard ? t('Standard|block') : ''));
  // Answer 9: luggage on the front and rear wheel.
  const axle = $derived(stats ? axleLoad(stats, itemsById) : null);
  const split = $derived(axleSplit(axle));
  const rearLimit = $derived($rearQ?.value ?? 60);

  // Answer 8: litres of water, already part of the system weight through the full bottles.
  const water = $derived(trip ? waterOn(trip, itemsById) : 0);

  const kg = (g) => (g ? `${(g / 1000).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg` : '–');
</script>

{#if !trips.length && $tripsQ}
  <h1 class="title big">{t('Pack')}</h1>
  <!-- v0.127.0 A-U2: the one empty building block -->
  <Empty icon={Package} title={t('No trips yet')} text={t('A trip is the packing list for one ride or journey.')} action={{ label: t('Create a trip'), onclick: () => (dialog = { trip: null }) }}>
    <SoSiehts area="pack" />
    {t('Or bring your data along from a backup:')} <a href="#/me/data">{t('Me › Data and backup')}</a>.
  </Empty>
<!-- v0.59.0: the list waits for the gear too. Without it a worn jersey is not known as clothing for a
     moment: the bag «On me» flashed up and went again when the card «On me» took the clothes (CI abnahme044). -->
{:else if trip?.skipped}
  <SkippedTour {trip} />
{:else if trip && stats && $itemsQ}
    {#snippet layers()}
      <p class="hint">{t('Review suggestions before adding them to your packing list.')}</p>
      <div class="ride" role="group" aria-label={t('Kind of ride')}>
        <span class="lbl">{t('Kind of ride')}</span>
        <div class="presets">
          {#each RIDES as r (r.key)}
            <button type="button" class="toggle" aria-pressed={trip.ride === r.key} onclick={() => change(() => ({ ride: trip.ride === r.key ? null : r.key }))}>{t(r.name.replace(' ride', ''))}</button>
          {/each}
        </div>
        <p class="hint">{rideHint}</p>
      </div>
      <TripRoute {trip} onchange={changeContext} />
      <label class="hours"><span class="lbl">{stageCount(trip) > 1 ? t('Riding hours a day') : t('Riding hours')}</span><input class="inp num" type="text" inputmode="decimal" value={trip.hours ?? ''} onchange={(e) => typedHours(e.currentTarget.value)} placeholder={t('e.g. 6')} /></label>
      <p class="hint hrs">{t('Bottles and food come in amounts per hour (e.g. 1 bottle per 3 h).')}</p>
      {@render lage()}
      <!-- Design answer 6a: the weather folds away once it is set. v0.27.0 (Noah 1a): decided once when
           the sheet opens (an action without update), so it does not fold shut while Min °C, Max °C and rain are typed. -->
      <details class="wxbox" use:openOnce={!wxSet}>
        <summary>{wxSet ? t('Weather: {min}–{max} °C, {rain}', { min: wx.min, max: wx.max, rain: t(RAIN[wx.rain ?? 'none']) }) : t('Weather')}<span class="chg">{wxSet ? t('Change') : ''}</span></summary>
        <div class="presets" role="group" aria-label={t('Weather presets')}>
          {#each WX_PRESETS as p (p.name)}
            <button type="button" class="toggle" aria-pressed={wx?.min === p.min && wx?.max === p.max} onclick={() => setWx({ min: p.min, max: p.max })}>{t(p.name)} <small>{p.min}–{p.max}°</small></button>
          {/each}
        </div>
        <div class="wxin">
          <label><span class="lbl">Min °C</span><input class="inp num" type="text" inputmode="numeric" value={wx?.min ?? ''} onchange={(e) => typedTemp('min', e.currentTarget.value)} /></label>
          <label><span class="lbl">Max °C</span><input class="inp num" type="text" inputmode="numeric" value={wx?.max ?? ''} onchange={(e) => typedTemp('max', e.currentTarget.value)} /></label>
          <label><span class="lbl">{t('Rain')}</span>
            <select class="sel" value={wx?.rain ?? 'none'} onchange={(e) => setWx({ rain: e.currentTarget.value })}>
              {#each Object.entries(RAIN) as [k, v] (k)}<option value={k}>{t(v)}</option>{/each}
            </select>
          </label>
        </div>
      </details>
    {/snippet}

    {#snippet lage()}
      <!-- SN3+ «Bausteine je nach Lage» (answers 3b, 4b): a pass by hand, the country and how you get there.
           Only facts of the trip; the blocks Pass, Ausland and Zug come as a suggestion in Packen, never by themselves. -->
      <div class="lage" role="group" aria-labelledby="lage-h">
        <span class="lbl" id="lage-h">{t('Pass, country, getting there and bathing')}</span>
        <div class="lgrow">
          <OptionButton pressed={trip.pass === true} icon={Mountain} label={t('Pass|trip')} explain={t('A pass on the route')} onclick={() => change((cur) => ({ pass: cur.pass !== true }))} />
          <label class="lcountry"><span class="sub">{t('Country')}</span>
            <select class="sel" value={COUNTRIES.includes(trip.country) ? trip.country : HOME_COUNTRY} onchange={(e) => { const v = e.currentTarget.value; change(() => ({ country: v === HOME_COUNTRY ? null : v })); }}>
              {#each COUNTRIES as c (c)}<option value={c}>{countryName(c)}</option>{/each}
            </select>
          </label>
        </div>
        <div class="lgrow" role="group" aria-label={t('Getting there')}>
          <span class="sub">{t('Getting there')}</span>
          {#each ARRIVALS as a (a)}<OptionButton pressed={trip.arrival === a} icon={a === 'bike' ? BikeIc : a === 'train' ? TrainFront : Car} label={a === 'bike' ? t('Bike|arrival') : a === 'train' ? t('Train|arrival') : t('Car|arrival')} onclick={() => change((cur) => ({ arrival: cur.arrival === a ? null : a }))} />{/each}
        </div>
        <!-- v0.154.0 «Bausteine mehr» (mockup SN3i-b): «Baden» by hand (trip.bathe), the same kind as «Pass» -->
        <div class="lgrow" role="group" aria-label={t('Bathing|trip')}>
          <span class="sub">{t('Bathing|trip')}</span>
          {#each BATHE as b (b)}<OptionButton pressed={(trip.bathe ?? []).includes(b)} icon={b === 'lake' ? Waves : b === 'sauna' ? Bath : Droplets} label={b === 'lake' ? t('Lake or river') : b === 'sauna' ? t('Sauna or bath') : t('Cold water|trip')} onclick={() => change((cur) => { const have = Array.isArray(cur.bathe) ? cur.bathe : []; const next = have.includes(b) ? have.filter((x) => x !== b) : [...have, b]; return { bathe: next.length ? next : null }; })} />{/each}
        </div>
        <p class="hint byhand"><span class="hchip"><Hand size={14} aria-hidden="true" />{t('still by hand')}</span> {t('Lakes and rivers along the route are not known to the app yet. The water of Lake Zurich is in Aktiv.')}</p>
        <p class="hint">{t('Brings suggestions in Pack: Pass & climbing, Abroad, Train, Quick swim, Sauna and bath, Cold water. Tap again to take it off.')}</p>
        {#if trip.country && trip.country !== HOME_COUNTRY}<AbroadCard country={trip.country} />{/if}
      </div>
    {/snippet}

    {#snippet night()}
      <div class="sets" role="group" aria-label={t('Building blocks of this trip')}>
        {#each NIGHT_SETS as ns (ns.key)}
          <button type="button" class="toggle" aria-pressed={setOn(ns.key)} onclick={() => switchSet(ns.key)} disabled={!setCount(ns.key)} title={setCount(ns.key) ? '' : t('No items in this building block yet. Add them in Gear.')}>
            {t(ns.name)} <small>{setCount(ns.key)}</small>
          </button>
        {/each}
      </div>
      <!-- v0.72.0 (Noah 10a): first aid on every trip; the app picks small (day trip) or full (a night), changeable here. -->
      {#if trip && hasContext(trip) && setOn('firstaid') && setCount('firstaid')}
        <div class="aidset">
          <span class="lbl" id="aid-h">{t('First aid')}</span>
          <Seg labelledby="aid-h" full={false} options={[{ key: 'small', name: t('Small · day trip') }, { key: 'full', name: t('Full · with a night') }]} value={aidLevel(trip)} onchange={(k) => changeContext(() => ({ aid: k }))} />
          <small class="hint">{aidChosen(trip) ? t('Chosen for this trip.') : t('Chosen by the app from the night.')}</small>
        </div>
      {/if}
      <!-- v0.66.0 (Noah 6a): Warm is no block any more; warm clothes come with the weather (temperature rule). -->
    {/snippet}

    {#snippet bagChoice()}
      {#if bikeTrip}
        {@const all = bike ? placesOf(bike) : SLOTS}
        <ul class="slots">
          {#each all.filter((s) => !s.worn) as s (s.key)}{@render slotPick(s)}{/each}
        </ul>
        <!-- v0.37.0 (Noah 2a): the worn places; what sits there counts to On me, not to the bike. -->
        <h3 class="worn-h">{t('On me')}<small>{t('not part of the bike weight')}</small></h3>
        <ul class="slots">
          {#each all.filter((s) => s.worn) as s (s.key)}{@render slotPick(s)}{/each}
        </ul>
        {#if backTip}<p class="tip">{t('Suggested for an ultra race: {name}', { name: bagName(backTip.name) })}<button type="button" class="tp-link" onclick={() => setBag('carry', backTip.id)}>{t('Use')}</button></p>{/if}
        <p class="hint">{t('Starts with the bags set on {bike} (Bikes page). Changes here only count for this trip.', { bike: bike?.name ?? t('the bike') })}</p>
      {:else}
        <!-- v0.37.0 (Noah 3a): a trip without a bike takes real backpacks from the bag list. -->
        <ul class="slots">
          {#each trip.packs as p, n (p.key)}
            {@const tip = packTips[n]}
            {@const ranked = rankBags(bags, wantFor(trip.domain, n, p), trip.domain, { itemsById })}
            {@const rest = bags.filter((b) => isWornBag(b) && !ranked.some((r) => r.bag.id === b.id))}
            <li>
              <label for="tp-{p.key}">{t(p.name)}</label>
              <select id="tp-{p.key}" class="sel" value={p.bagId ?? ''} onchange={(ev) => setPack(p.key, ev.currentTarget.value)}>
                <option value="">{t('{name} (general)', { name: t(p.name) })}</option>
                {#each ranked as r (r.bag.id)}<option value={r.bag.id}>{bagLabel(r.bag)}{r.bag.id === tip ? ` · ${t('suggested')}` : ''}</option>{/each}
                {#each rest as b (b.id)}<option value={b.id}>{bagLabel(b)}</option>{/each}
              </select>
            </li>
          {/each}
        </ul>
        {#if !bags.some(isWornBag)}<p class="hint">{t('No backpack in your bags yet. Add one under Bikes → Your bags (place Back or Hip).')}</p>
        {:else}<p class="hint">{t('Suggestions by litres and areas. Changes here only count for this trip.')}</p>{/if}
      {/if}
    {/snippet}
    {#snippet slotPick(s)}
      <li>
        <label for="ts-{s.key}">{t(s.name)}</label>
        <select id="ts-{s.key}" class="sel" value={trip.setup?.[s.key] ?? ''} onchange={(ev) => setBag(s.key, ev.currentTarget.value)}>
          <option value="">{t('No bag')}</option>
          {#each bagsFor(s.key, bags) as o (o.id)}<option value={o.id}>{s.worn ? bagLabel(o) : o.name}</option>{/each}
        </select>
      </li>
    {/snippet}

    {#snippet readyFull()}
      <ul>
        {#each ready as r (r.id)}
          {@const done = readyDone(r, trip)}
          <li class:done>
            <label class="ck">
              <input type="checkbox" checked={done} disabled={!!r.itemId && done} onchange={() => toggleReady(r)} />
              <span>{t(r.label)}{#if r.id === 'tyres' && targetPressure(bike)}<small> · {t('Target')} {pressureText(targetPressure(bike), num)}</small>{/if}{#if r.itemId && !done}<small class="warn"> {t('not on this trip, tick to add it')}</small>{/if}</span>
            </label>
            {#if r.id === 'charged' && charge.length}<button type="button" class="tp-link" onclick={() => (chargeOpen = true)}>{t('Charge list {done}/{n}', { done: charged.done, n: charged.total })}</button>{/if}
            <button type="button" class="x" aria-label={t("Remove {name} from this trip's check", { name: t(r.label) })} onclick={() => removeReady(r.id)}>×</button>
          </li>
        {/each}
      </ul>
      <form class="addcheck" onsubmit={addReady}>
        <input class="inp" bind:value={newCheck} placeholder={t('Add a check for this trip')} aria-label={t('Add a check for this trip')} />
        <button type="submit" class="btn">{t('Add')}</button>
      </form>
      <p class="ready-acts">
        {#if readyCount < readyTotal}<button type="button" class="btn hi" onclick={tickAllReady} data-explain={t('Tick all checks')}>{t('Tick all')}</button>{/if}
        {#if readyChanged}
          <button type="button" class="btn" onclick={saveStandard} data-explain={t('Save as my standard')}>{t('As standard')}</button>
          <button type="button" class="link" onclick={resetReady}>{t('Back to my standard list')}</button>
        {/if}
      </p>
      {#if savedNote}<p class="ok" role="status">{savedNote}</p>{/if}
    {/snippet}

  {#snippet notice()}{#if dayMade && dayMade.id === trip.id}
    <!-- v0.47.1 (Noah b): bike, date, hours and weather are in the top card; the card only says what was made. -->
    {@const what = tn(trip.entries.length, '{n} item', '{n} items')}
    <div class="made-card" role="status">
      <p class="made-t"><b>{dayMade.quick ? t('Quick start created') : dayMade.day ? t('Day ride created') : t('Trip created')}</b> · {what}</p>
      <p class="made-s">{t('You find it under Trips and at the top of Today.')}</p>
      <div class="dayride-acts">
        <button type="button" class="btn sm" onclick={() => (dialog = { trip })}>{t('Change')}</button>
        <!-- not the page's Undo (that one undoes the last change in the list): this one deletes the new trip -->
        <button type="button" class="btn sm" aria-label={t('Undo: delete this new trip')} onclick={undoDayRide}>{t('Undo')}</button>
        <button type="button" class="x" aria-label={t('Close')} onclick={() => (dayMade = null)}>×</button>
      </div>
    </div>
  {/if}{#if domain === 'ski'}<SkiSeasonStart /><PasstHier place="ski" />{/if}{/snippet}
  {#snippet blocksCard()}<ForgotCard {trip} trips={$tripsQ ?? []} debriefs={$debriefsQ ?? []} {items} onadd={helperAdd} onswap={fixed ? null : swapLighter} /><RulesOver /><ItemStories {trip} {itemsById} hint /><UsedHint {trip} trips={$tripsQ ?? []} {itemsById} /><NextTimeNotes {trip} />{#if packRows}<PackBlocks rows={packRows} rules={rulesOf($setsQ?.value)} {itemsById} ontoggle={packToggle} onslim={() => (slimOpen = true)} {slimN} note={packUndo?.tripId === trip.id ? packNote : ''} onundo={canUndo ? packUndoNow : null} />{/if}{/snippet}
  <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the tip line sits under the trip band (CalmPack, PackDay); at the end the fold and the example -->
  <!-- Paket H «4a und b»: read the packing list aloud (the window loads only when it opens) -->
  {#if reading}
    {#await import('../lib/pack/ReadAloud.svelte') then m}
      <m.default groups={stats.zones.map((z) => ({ key: z.key, name: z.key === 'body' ? t('On me') : trip.purpose?.[z.key] || zoneName(z), entries: z.entries }))} {itemsById} ontick={(id) => change((x) => ({ entries: x.entries.map((e) => (e.itemId === id ? { ...e, packed: true } : e)) }))} onclose={() => (reading = false)} />
    {/await}
  {/if}
  <!-- Paket Q Zusatz 1: a weather or avalanche warning for this trip's days and place (only then) -->
  <TripAlert {trip} />
  <!-- Paket U3 «Live-Karte» (Noah 19.10.2026 «5a»: start on every tour): on the trip's days one small line -->
  <!-- Klick-Rundgang 22.10.2026 H04/H34: only once everything is packed; before that the main button leads on -->
  <!-- H04: before setting off only once everything is packed; under way (set off or day 2+) always -->
  {#if todayTrip([trip], today) && trip.entries?.length && (packedAll(trip) || trip.goDays?.[0] || goDayOf(trip, today) > 0)}<LiveStart {trip} />{/if}
  {#if packTab}
    <PackDay top={fixed ? null : blocksCard} onread={!fixed && trip.entries.some((e) => !e.packed) ? () => (reading = true) : null} {trip} {fixed} bike={bikeTrip} pressure={pressureText(targetPressure(bike), num)} wxGap={bikeTrip && !fixed ? wxGap : null} wxd={bikeTrip && !fixed ? wxd : null} onwx={() => { useForecast(); review = true; }} steps={daySteps} {itemsById} {badges} {ready} onmove={moveTo} spare={spareSteps} ontoggle={toggleIn} onhome={fixed ? null : removeEntry} onready={toggleReady} onpack={packIn} onreadyall={tickAllReady} onnext={finishPacking} onend={endTrip} main={mainStep(trip, today, 'pack', phaseOpts)} onundo={undoLast} {canUndo} lessons={learningsFor(trip, $learnQ ?? [], 2)} {reminders} oncharge={charge.length ? () => (chargeOpen = true) : null} {stats} charge={charge.length ? { ...charged, names: charge.map((r) => r.name) } : null} />
  {:else}
  <CalmPack jumpBefore={beforeOpen || abendOpen} {trip} {stats} {carry} {bike} {bikeTrip} domainLabel={t(domainName(domain))} {items} {itemsById} {trips} {candidates} {targets} {templates} hasPhoto={!!shot} photo={shot?.src ?? null} {openLayers} {weatherBags} {canUndo} {changeNote} ctxChanged={!!ctxDiff} {ctxRows} {reasons} {notice} edit={locked ? null : factEdit} {fixed} {readyCount} {readyTotal} {over} {phaseOpts} made={!!(dayMade && dayMade.id === trip.id)} swapMemory={$swapQ?.value ?? {}} onroute={changeContext} onstages={(fn) => change(fn)} onlist={(fn) => change(fn)} prep={before} onprep={before ? openBefore : null} lessons={learningsFor(trip, $learnQ ?? [], 3)} {reminders} power={charge.length > 0 && !over} place={skyPlace} {ampel} onampel={ampelAct} ampelOpen={abendOpen} {onionLine} bind:q bind:zoneKey bind:review
    actions={{
      // v0.25.0 (M3): an amount set by hand stays when the trip's context changes (qtyManual).
      // v0.26.1 (Noah 18b): a packed item stays packed when its amount changes (setQty).
      choose, addTo, addMany, qty: (id, qty) => setEntries(es => setQty(es, id, qty)),
      move: moveTo, remove: removeEntry, mergeDoubles: mergeTwice, helperAdd, weatherAdd, weatherSkip, undo: undoLast, swap: swapAlt, undoRow, undoWx, swapWear, takeOff, goal: setGoal, lighter: swapLighter,
      apply: choices => change(cur => acceptReview(cur, items, choices)),
      edit: () => dialog = { trip }, newTrip: () => dialog = { trip: null },
      pack: goPack, ride: goRide, packAllHere, end: endTrip,
      photo: () => shownPhoto = Math.max(0, gallery.findIndex(p => p.id === shot?.id)), compare: () => choosing = true, template: () => saveTpl = true, share: shareList, resetPacked,
      skip: () => change(() => ({ skipped: !trip.skipped })),
      // 0.161.0 (Noah H3a): only this switch hides a trip as a test, also a finished one (with Undo)
      testTrip: () => change(() => ({ testTrip: trip.testTrip !== true })),
      reopen: () => askReopen(trip),
      // «Nicht gemacht» (Noah 23.12.2026 «2a»): a ridden or rated tour becomes «not ridden», with Undo (trip/nichtgefahren.js)
      notRidden: async () => (await import('../lib/trip/nichtgefahren.js')).notRidden(trip, trip.title || ''),
    }}>
    {#snippet onion(onswap)}{#if onionCk}<Onion check={onionCk} {moments} moment={atMoment?.key ?? 'cold'} onmoment={(k) => (onionAt = k)} onswap={locked ? null : onswap} {kit} plan={kitP} {offset} wait={Number(trip.waitMin) || 0} {chill} onwait={setWait} {itemsById} added={onionAdd?.tripId === trip.id ? onionAdd.ids : []} kitAdded={onionAdd?.tripId === trip.id ? onionAdd : null} onadd={onionItems} onkit={onionKit} {twice} ontwiceok={locked ? null : twiceOk} onremove={locked ? null : twiceHome} />{/if}{#if clothes}<ClothesAt info={clothes} {itemsById} have={new Set(trip.entries.map((e) => e.itemId))} onadd={onionItems} />{/if}{/snippet}
    {#snippet suggest()}{#if placeRows.length}<PlaceSuggest rows={placeRows} {itemsById} {bags} onapply={applyRows} ondismiss={dismissRow} />{/if}{#if trip.status !== 'done'}<TourSky {trip} {items} {lights} parts={['sun', 'wind']} place={skyPlace} onadd={helperAdd} oncreate={createAndPack} onhide={hideSky} />{/if}{/snippet}
    <!-- Tourenplanung (Noah 30.11.2026 «5a»): food, light and power in one card with the answer first; the sun and the wind stay with the conditions -->
    {#snippet reicht()}{#if trip.status !== 'done'}<ReichtKarte {trip} {items} {lights} place={skyPlace} power={charge.length > 0 && !over} bikeTrip={!!bikeTrip} onadd={helperAdd} oncreate={createAndPack} onhide={hideSky} />{/if}{/snippet}
    {#snippet settings(mode)}
      {#if mode === 'conditions'}
        {#if bikeTrip}{@render layers()}<h3>{t('Building blocks')}</h3>{@render night()}{:else}<TripRoute {trip} onchange={changeContext} />{/if}
      {:else if mode === 'bags'}{@render bagChoice()}
      {:else if mode === 'purposes'}{#each stats.zones as z}<label class="bag-purpose">{zoneName(z)}<input class="inp" value={trip.purpose?.[z.key] ?? ''} placeholder={t('What it is for, e.g. Quick access')} onchange={e => savePurpose(z.key, e.currentTarget.value)} /></label>{/each}
      {:else if mode === 'ready'}{@render readyFull()}{/if}
    {/snippet}
    {#snippet picker(addItem, addItems)}<NotPacked items={candidates} {tagOf} target={targetName} onadd={addItem} onaddmany={addItems} drag={false} bind:q oncreate={createAndPack} empty={items.some(isInventory) ? '' : t('No gear yet. Type the name of your first item in the search above.')}>
      {#if chips.length}
        <div class="blockchips" role="group" aria-labelledby="blockchips-h">
          <span class="lbl" id="blockchips-h">{t('Building blocks')}</span>
          <div class="chips">
            {#each chips as c (c.key)}<button type="button" class="chip" disabled={!c.n} aria-label={c.n ? tn(c.n, 'Add {block}: {n} item', 'Add {block}: {n} items', { block: c.label }) : t('{block}: everything is on the trip', { block: c.label })} onclick={() => addBlock(c)}>+ {c.label} ({c.n})</button>{/each}
          </div>
          <BlockPreview {trip} {items} blocks={chips} skip={blockSkip} slotOf={blockSlot} zones={stats.zones} onadd={addBlock} {change} />
          {#if blockNote}<p class="blocknote" role="status"><span>{blockNote}</span> {#if canUndo}<button type="button" class="text-button" onclick={undoBlock}>{t('Undo')}</button>{/if}</p>{/if}
        </div>
      {/if}
      <!-- Paket P1 NP1 (Noah 13.10.2026 «NP1 freigeben»): a visible way to make a new item and pack it at once -->
      <button type="button" class="btn newpack" onclick={() => createAndPack(q.trim())} data-new-item>+ {t('Add a new item and pack it')}</button>
    </NotPacked>{/snippet}
    {#snippet moreWeights()}
      <div class="extra-inner">
        <p>{bikeTrip ? t('System') : t('Total')}: {bikeTrip ? `${stats.bikeKind === 'estimate' ? '~' : ''}${weightText(stats.systemG, stats.systemMissing, kg)}` : weightText(stats.gearG + stats.onMeG, stats.unweighed, kg)} · {t('Bags')}: {weightText(stats.bagsG, stats.bagsMissing)}{#if bikeTrip}{' · '}{t('Bike')}: {stats.missing.bike ? t('not weighed') : `${stats.bikeKind === 'estimate' ? '~' : ''}${formatWeight(stats.bikeG)} · ${stats.bikeKind === 'estimate' ? t('estimate') : t('measured')}`} · {t('Rider')}: {stats.missing.rider ? t('not set') : formatWeight(stats.riderG)}{/if}</p>
        {#if water}<p>{t('Water')}: {num(water)} L</p>{/if}
        {#if bikeTrip && split}<p>{t('Front / rear')}: {split.estimate ? '~' : ''}{split.front} / {split.rear} % {#if split.estimate}· {t('estimate, {n} not weighed', { n: axle.missing })}{/if}{#if split.rear > rearLimit}{' · '}{split.estimate ? t('About {pct} % of the luggage is on the rear wheel (hint above {limit} %, estimate: not everything is weighed).', { pct: split.rear, limit: rearLimit }) : t('{pct} % of the luggage is on the rear wheel (hint above {limit} %).', { pct: split.rear, limit: rearLimit })}{/if}</p>{/if}
        {#if toWeigh}<button class="text-button" onclick={() => weighing = true}>{t('Weigh {n}', { n: toWeigh })}</button>{/if}
      </div>
    {/snippet}
    {#snippet preparation()}
      <!-- Paket K #280 «Bereit für heute?» (Noah 12.10.2026 «immer, nicht nur am Tourmorgen»): on every planned trip -->
      {#if trip && !trip.finished && trip.startDate && trip.startDate >= today}{#await import('../lib/unterwegs/Bereit.svelte') then m}<m.default {trip} title={trip.startDate === today ? '' : t('Ready for the tour?')} />{:catch}{/await}{/if}
      {#if before}
        <details class="tp-fold calm-extra" bind:open={beforeOpen} bind:this={beforeEl}>
          <!-- v0.25.0 (Noah 10): a short ride has no bike care line; then the ready check says where it stands.
               v0.29.0 (Noah 1a): one row with badges; the sentences inside. -->
          <summary><Wrench size={20} aria-hidden="true" /><span>{t('Before the trip')}</span><span class="r">{#if before.care}{@const w = bikeCareWords(before.care)}<i class="tp-badge" class:warn={w.tone === 'due' || w.tone === 'late'}>{t('Bike care {state}', { state: w.tag })}</i>{/if}{#if before.prep.total}<i class="tp-badge" class:warn={before.prep.open > 0}>{eventPrepLine(before.prep)}</i>{/if}{#if before.shortCare}<i class="tp-badge">{t('Bike care {state}', { state: bikeCareWords(before.shortCare).tag })}</i>{/if}{#if !before.care && !before.prep.total}<i class="tp-badge">{t('Ready check {done} / {n}', { done: readyCount, n: readyTotal })}</i>{/if}<ChevronRight class="chev" size={20} aria-hidden="true" /></span></summary>
          <div class="in extra-inner">
            {#if before.shortCare}<p><a class="care-more" href={before.shortCare.href}>{bikeCareLine({ ...before.shortCare, soon: [] })}</a></p>{/if}
            {#if before.care}
              <p><a href={before.care.href}>{bikeCareLine(before.care)}</a></p>
              {#if before.care.rows.length || before.care.soon.length}<ul>{#each [...before.care.rows, ...before.care.soon] as row (row.key)}<li><b>{row.name}</b> {row.detail}</li>{/each}</ul>
              {:else if before.care.status === 'nodata'}<p>{t('No data: enter km and record a check or service, then the app can tell.')}</p>{/if}
            {/if}
            <label class="ev"><input type="checkbox" checked={before.event} onchange={(e) => setEvent(e.currentTarget.checked)} /> {t('Event (race or organised ride): show the event preparation')}</label>
            {#if before.prep.total}
              <p>{eventPrepLine(before.prep)}</p>
              <!-- v0.30.2 (L5): each task is ticked off here; "Checked, all OK" and "Work needed" stay in Bike care. -->
              <ul class="prep-rows">{#each before.open as row (row.task.id)}<li><span><b>{row.task.task}</b> {row.needed ? t('work needed') : row.overdue ? overdueFor(row.due, today) : t('by {date}', { date: row.due ?? '–' })}</span><button type="button" class="btn sm" onclick={() => tickRow(row)} aria-label={t('Done: {task}', { task: row.task.task })}>{t('Done|task')}</button></li>{/each}</ul>
              {#if prepTicked?.tripId === trip.id}<p class="prep-note" role="status"><span>{t('Ticked off: {task}', { task: prepTicked.row.task.task })}</span> <button type="button" class="text-button" onclick={untickRow}>{t('Undo')}</button></p>{/if}
              <a class="care-more" href={before.prep.href}>{t('More options in Bike care')}</a>
            {/if}
          </div>
        </details>
      {/if}
      {#if charge.length && !over}
        <details class="tp-fold calm-extra charge-fold">
          <summary><BatteryCharging size={20} aria-hidden="true" /><span>{t('Charge the evening before')}</span><span class="r"><i class="tp-badge num" class:ok={charged.done === charged.total}>{charged.done}/{charged.total}</i><ChevronRight class="chev" size={20} aria-hidden="true" /></span></summary>
          <div class="in extra-inner"><ChargeList {trip} {items} /></div>
        </details>
      {/if}
    {/snippet}
    <!-- v0.34.0 A (L3): the shopping list, a row in the folds and its sheet (#/pack?shop opens it). -->
    {#snippet shop()}<ShopList {trip} {itemsById} />{/snippet}
    {#snippet starters()}<StarterList {trip} {items} {fixed} onadd={(id) => addTo(zone?.key, id)} onremove={removeEntry} onfill={fillStarter} />{/snippet}
    {#snippet lernt()}{#if trip && !over && !fixed}<PackenLernt {trip} trips={$tripsQ ?? []} debriefs={$debriefsQ ?? []} {items} {itemsById} {fixed} onleave={leave} onkeep={keep} onadd={helperAdd} onremove={removeEntry} onqty={setAmount} onrestore={(gone) => setEntries((es) => [...es, ...gone.filter((g) => !es.some((e) => e.itemId === g.itemId))])} />{/if}{/snippet}
  </CalmPack>
  {/if}
  <!-- Paket Q Zusatz 3: from 3 days before the trip, «Für unterwegs offline speichern».
       Impeccable 20.10.2026 P5: under the packing list, so the page starts with the trip's title -->
  <OfflineSave {trip} />
  <!-- Eigene Listen (Noah 14.10.2026 «5 ok»): a list pinned to this trip, as an extra block -->
  {#if trip}<PinnedLists place="trips" tripId={trip.id} />{/if}
  {#if trip}<LinkedTodos kind="trip" ref={trip.id} />{/if}
  <!-- «Mit Claude besprechen» (Noah 19.10.2026 «1a»): the list, only with the tick -->
  {#if trip}<AskClaude name="pack" ask={t('This is my packing list for «{trip}» ({days} days). What is missing, what is too much?', { trip: trip.title, days: trip.days ?? 1 })} lines={(trip.entries ?? []).slice(0, 80).map((e) => `${itemsById[e.itemId] ? nameOf(itemsById[e.itemId]) : e.name ?? e.itemId}${e.qty > 1 ? ` × ${e.qty}` : ''}`)} />{/if}
  <PageMore page="pack" name={t('Pack')} />
  {#if onionAdd?.label && onionAdd.tripId === trip?.id}
    <div class="onion-toast" role="status"><span>{onionAdd.label}</span>{#if canUndo}<button type="button" class="btn sm" onclick={onionUndo}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button>{/if}</div>
  {/if}
  {#if packedNote && packedNote === trip?.id}
    <div class="onion-toast packed-toast" role="status"><span>{t('All packed. Have a good trip!')}</span><a class="btn sm" href="#/">{t('To Today')}</a><AlsNaechstes moment="packed" ontap={() => (packedNote = null)} /></div>
  {/if}
  <!-- «Für nächstes Mal merken» (Noah «alles verbessern» 01.01.2027): an item added to a running trip that is not in its template -->
  <NaechstesMal {trip} {templates} {items} setsValue={$setsQ?.value ?? []} />
  {#if tplNote}<p role="status">{tplNote}{' '}<a href="#/pack/templates" data-tpl-next>{t('To the templates')}</a></p>{/if}{#if shareNote}<p role="status">{shareNote}</p>{/if}
  {#if tascheOpen}<TascheSheet rows={tasche} onapply={learnApply} onoff={learnOff} onclose={() => (tascheOpen = false)} />{/if}
  {#if dazuOpen}<DazuSheet rows={dazu} {itemsById} onadd={helperAdd} onskip={(id) => change((c) => skipPatch(c, id))} onclose={() => (dazuOpen = false)} />{/if}
  {#if griffOpen}<GriffSheet rows={griff} {itemsById} {bags} onapply={applyRows} onskip={(id) => change((c) => skipGriff(c, id))} onclose={() => (griffOpen = false)} />{/if}
  {#if chargeOpen}<ChargeSheet {trip} {items} onclose={() => (chargeOpen = false)} />{/if}
  {#if choosing && choiceRows.length}<BikeChoice rows={choiceRows} {trip} onpick={useBike} onclose={() => choosing = false} />{/if}
  {#if newItem}<ItemDialog item={null} {items} preset={{ name: newItem.name, ...(trip?.domain && trip.domain !== 'bikepacking' ? { domains: [trip.domain] } : {}) }} onsaved={packNew} onkept={packNew} onclose={() => (newItem = null)} />{/if}
  {#if shownPhoto != null && gallery.length}<Lightbox list={gallery.map(p => ({ id: p.id, src: p.src, inks: p.inks, name: p.name, sub: bike?.name ?? '' }))} start={shownPhoto} onclose={() => shownPhoto = null} ondraw={drawnPhoto} />{/if}
  {#if weighing}<WeighMode items={tripItems} onclose={() => weighing = false} />{/if}
    <section class="print" aria-hidden="true">
      <h1>{trip.title}</h1>
      {#if bikeTrip}<p>{dateOf(trip.startDate)} · {tn(trip.days, '{n} day', '{n} days')} · {bike?.name ?? ''} · {t('system weight {kg}', { kg: weightText(stats.systemG, stats.systemMissing, kg) })}</p>
      {:else}<p>{dateOf(trip.startDate)} · {tn(trip.days, '{n} day', '{n} days')} · {t(domainName(domain))} · {t('total {kg}', { kg: weightText(stats.gearG + stats.onMeG, stats.unweighed, kg) })}</p>{/if}
      {#each stats.zones.filter((z) => z.entries.length) as z (z.key)}
        <h2>{zoneName(z)} <small>{tn(z.entries.length, '{n} item', '{n} items')} · {weightText(z.grams, z.unweighed)}</small></h2>
        <ul>
          {#each z.entries as e (e.itemId)}<li>☐ {itemsById[e.itemId] ? nameOf(itemsById[e.itemId]) : e.itemId}{(e.qty || 1) > 1 ? ` × ${e.qty}` : ''}</li>{/each}
        </ul>
      {/each}
      <h2>{t('Ready check')}</h2>
      <ul>{#each ready as r (r.id)}<li>☐ {t(r.label)}</li>{/each}</ul>
    </section>{/if}
{#if endAsk && trip}<EndTripSheet {trip} day={Math.max(1, Math.min(trip.days || 1, Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${trip.startDate}T12:00:00Z`)) / 864e5) + 1))} days={Math.max(1, Number(trip.days) || 1)} onclose={() => (endAsk = false)} />{/if}
{#if slimOpen}<RepairSlim {items} onapply={slimApply} onclose={() => (slimOpen = false)} />{/if}
{#if dialog}
  <TripDialog trip={dialog.trip} {trips} {bikes} {items} {bags} {templates} startFrom={dialog.startFrom ?? 'standard'} domain={dialog.domain ?? null} defaultBikeId={trip?.bikeId} onchange={dialog.trip ? (fn) => change(fn, { ctx: true }) : null} onclose={() => closeTripDialog()} oncreated={(id, opts) => { madeNew = true; dayMade = { id, before: chosen, day: false }; focusNew = id; choose(id); if (opts?.suggest) location.hash = '#/pack/vorschlag'; }} />
{/if}
{#if saveTpl && trip}
  <TemplateDialog {trip} {templates} onclose={() => (saveTpl = false)} onsaved={(name) => ((tplNote = t('Saved as template "{name}".', { name })), setTimeout(() => (tplNote = ''), 8000))} />
{/if}

<style>
  .print { display: none; }
  /* v0.42.0 (Noah 3, 4): what the onion added, with Undo, above the bottom bar. */
  .onion-toast { position: fixed; left: 50%; bottom: calc(96px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 50; display: flex; align-items: center; gap: 12px; width: max-content; max-width: calc(100vw - 32px); padding: 6px 8px 6px 16px; border-radius: 10px; background: var(--ink); color: var(--paper); box-shadow: 0 8px 24px var(--shadow); font-weight: 600; overflow-wrap: break-word; }
  .packed-toast { flex-wrap: wrap; padding-bottom: 8px; }
  .onion-toast .btn { display: inline-flex; align-items: center; flex: none; min-height: var(--tap); background: none; border-color: transparent; color: var(--paper); text-decoration: underline; }
  @media (max-width: 719px) { .onion-toast { bottom: calc(150px + env(safe-area-inset-bottom)); } }
  /* v0.30.2 (L5): event preparation ticked off in the trip; the button a full 44 px target. */
  .prep-rows { list-style: none; padding: 0; }
  .prep-rows li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; padding: 4px 0; border-bottom: 1px solid var(--line); }
  /* v0.44.1 (AP21): the link to Bike care is a 44 px target, also when it wraps at 320 px */
  .care-more { display: inline-flex; align-items: center; min-height: var(--tap); }
  .prep-rows li > span { flex: 1 1 12em; min-width: 0; overflow-wrap: break-word; }
  .prep-rows .btn { min-height: var(--tap); }
  .prep-note { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
  .prep-note .text-button { min-height: var(--tap); }
  /* v0.26.0 (Noah 3a): building block chips in "Add material". */
  .blockchips { display: grid; gap: 6px; }
  .newpack { justify-self: start; min-height: var(--tap); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { min-height: 40px; padding: 6px 12px; border: 1.5px solid var(--line-strong); border-radius: 999px; background: var(--paper); color: var(--ink); font: 500 var(--fs-body) var(--font-body); cursor: pointer; overflow-wrap: break-word; text-align: left; }
  .chip:disabled { opacity: 0.5; cursor: default; }
  .blocknote { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: var(--fs-small); }
  /* v0.25.1 (Noah 1a): what the day ride was made with, and the way back. */
  .made-card { margin: 0 0 12px; padding: 10px 10px 10px 14px; border: 2px solid var(--ok); border-radius: 10px; background: color-mix(in srgb, var(--ok) 10%, var(--paper)); }
  .made-card p { margin: 0 0 4px; min-width: 0; overflow-wrap: break-word; }
  .made-s { color: var(--ink-2, var(--ink)); font-size: var(--fs-small); }
  .dayride-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 6px; }
  .bag-purpose { display: block; margin-bottom: 16px; font-size: var(--fs-small); }
  .bag-purpose input { margin-top: 8px; }
  .sets, .presets, .ready-acts { display: flex; gap: 8px; flex-wrap: wrap; }
  /* v0.27.0 (AP21): the kind of ride, weather presets and overnight sets lost their look with the calm
     Pack (PR #32): browser-grey 22 px buttons and no visible "chosen". Again 40 px pills, the chosen one dark. */
  .toggle { min-height: 40px; padding: 5px 14px; border: 1.5px solid var(--ink-3); border-radius: 999px; background: var(--paper); color: var(--ink); font: 600 var(--fs-body) var(--font-body); cursor: pointer; }
  .toggle[aria-pressed='true'] { background: var(--hi); border-color: var(--hi); color: var(--hi-ink); }
  .toggle:disabled { opacity: 0.5; cursor: default; }
  .aidset { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-top: 12px; }
  .aidset .hint { flex-basis: 100%; }
  .wxbox > summary { padding: 10px 0; cursor: pointer; }
  .wxin { display: grid; grid-template-columns: 1fr 1fr 1.3fr; gap: 12px; margin-top: 16px; }
  .hours { display: block; margin-top: 20px; }
  .hours input { max-width: 120px; }
  /* SN3+: pass, country and getting there in the trip conditions */
  .lage { display: grid; gap: 10px; margin-top: 20px; }
  .lgrow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
  .lgrow .sub { font-size: var(--fs-small); color: var(--ink-2); }
  .hchip { display: inline-flex; align-items: center; gap: 3px; padding: 1px 8px; border: 1px dashed var(--line-strong); border-radius: 999px; color: var(--ink-2); font-size: var(--fs-small); }
  .lcountry { display: flex; align-items: center; gap: 8px; }
  .lcountry .sel { max-width: 220px; }
  .hint { font-size: var(--fs-small); color: var(--ink-3); }
  .slots { list-style: none; padding: 0; }
  .slots li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 16px; align-items: center; padding: 8px 0; }
  .slots .sel { width: 100%; min-width: 0; min-height: var(--tap); }
  /* v0.37.0: a light header for the worn places, and the quiet ultra suggestion. */
  .worn-h { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin: 12px 0 0; font-size: var(--fs-body); font-weight: 600; color: var(--ink-2); }
  .worn-h small { font-size: var(--fs-small); font-weight: 400; color: var(--ink-3); }
  .tip { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin: 4px 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .addcheck { display: flex; gap: 10px; }
  .ck { display: inline-flex; gap: 10px; }
  .x { background: none; border: 0; padding: 8px; min-width: 44px; min-height: var(--tap); font-size: var(--fs-section); line-height: 1; cursor: pointer; } /* v0.30.2 (N2.10): a full tap target */
  @media print { .print { display: block; } }
</style>
