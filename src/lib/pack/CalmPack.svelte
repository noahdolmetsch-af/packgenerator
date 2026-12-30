<script module>
  import { doublesOf } from './doppelt.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import ItemThumb from '../ui/ItemThumb.svelte'; // «Teil per Foto»: the small photo before the name
  import { backClose } from '../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  // L2: the trips whose open suggestions were already asked about on "Next: Pack" (once per visit of the app).
  const asked = new Set();
</script>

<script>
  /**
   * Plan (v0.29.0, Noah 1a, 4b, 5a): "Is my list right for this trip?"
   * The trip band with the four steps, the trip conditions as four fields, what the weather changed
   * (applied by itself, each row with its reason and Undo, one Undo for the whole change), and the
   * packing list by bags: each bag shows the names of its items in one line, a tap opens it.
   * Rarely needed things (weight in detail, before the trip, ballast, weather suggestions) fold into rows with ›.
   */
  import HintCard from '../pageinfo/HintCard.svelte';
  import TipLine from '../pageinfo/TipLine.svelte';
  import { Bike, Backpack, Clock3, CloudSun, UserRound, Briefcase, ChevronRight, ChevronDown, Plus, Minus, MoreHorizontal, Camera, Mountain, Layers, Weight, ArrowRight, Undo2, GripVertical, Wrench, Package, Tag } from '@lucide/svelte';
  import Empty from '../ui/Empty.svelte';
  import PasstHier from '../ui/PasstHier.svelte';
  import { toolsOfTrip } from '../passthier.js';
  import DecisionReview from './DecisionReview.svelte';
  import WornCard from './WornCard.svelte';
  import SwapSheet from './SwapSheet.svelte';
  import { wornClothes, tripRange, tripRain } from '../swap.js';
  import TripBike from './TripBike.svelte';
  import RouteCard from './RouteCard.svelte';
  import WeightCard from './WeightCard.svelte';
  import { fillOf } from './auslastung.js'; // «Wie voll?»: the fill of a bag from known litres
  import StagesCard from './StagesCard.svelte';
  import EtappenFenster from '../route/EtappenFenster.svelte'; // «Plan the stages» (Noah 18.12.2026): one window for the card of the route and the card of the stages
  import DoorCard from '../haustuer/DoorCard.svelte';
  import TourPrep from '../tourplan/TourPrep.svelte';
  import ProbeRow from '../probe/ProbeRow.svelte'; // Paket B: «Generalprobe» from 7 days before the start
  import PlanHints from '../tourlernen/PlanHints.svelte'; // Paket Z: spare parts after a breakdown, sleep spots nearby
  import PackExtras from '../schnellpacken/PackExtras.svelte'; // Paket SP «Schneller packen»
  import PackMore from './PackMore.svelte'; // «Vereinfachen ohne Verlust» step 2: five closed groups under «More about this trip»
  import EventStart from './EventStart.svelte';
  import TripWeather from './TripWeather.svelte';
  import LessonsCard from './LessonsCard.svelte';
  import PlanNotesCard from './PlanNotesCard.svelte';
  import ExpectPick from './ExpectPick.svelte';
  import RecipePick from './RecipePick.svelte';
  import ReasonPick from './ReasonPick.svelte';
  import DocChecks from './DocChecks.svelte';
  import WhySheet from './WhySheet.svelte'; // P3 «Warum? und Regeln» (RG1): why a row is on the list
  import { hasStages } from '../stages.js';
  import { isEvent } from '../care.js';
  import TripBand from '../trip/TripBand.svelte';
  import PowerLine from './PowerLine.svelte';
  import FoodLine from './FoodLine.svelte';
  import PlanungLine from './PlanungLine.svelte';
  import LackedLine from './LackedLine.svelte';
  import TourAmpel from '../trip/TourAmpel.svelte';
  import BesterTag from './BesterTag.svelte';
  import Sum from '../ui/Sum.svelte';
  import { planningGroups } from '../preparation.js';
  import { t, tn, nameOf, num, locale, bagName } from '../i18n.svelte.js';
  import { formatWeight } from '../gear.js';
  import { RAIN, heavyHigh, isDayTrip, daysUntil, WX_PRESETS } from '../trips.js';
  import { wxSource, noWx } from '../dayride.js';
  import { bagVolumes } from '../bagsuggest.js';
  import { litreWarning } from '../backpacks.js';
  import { phone } from '../media.svelte.js';
  import { hasContext, nightName } from '../context.js';
  import { longListOnShortTour } from './kurzstart.js';
  import { rainOf } from '../layers.js';
  import { inView } from '../ui/inview.js';
  import { away } from '../ui/away.js';
  import { rainChance, isClothing } from '../wardrobe.js';
  import { pastTrips } from '../hubs.js';
  import { localDay } from '../localday.js';
  import { mainStep, packedAll } from '../phase.js';
  import { showQuestion } from '../trip/fixed.js';
  import '../trip/trip.css';
  import { onMount, untrack } from 'svelte';
  import { ArrowDown, ArrowUp, CloudRain, Star, X, Check } from '@lucide/svelte';
  import { UNDO_MS } from '../ui/undo.js';
  // «Packen in Schritten» (Warteliste 4; Noah 22.11.2026 «2a», «3a»): the list one step after the other, the view and the order are kept
  import { SETTING as STEPS_KEY, cleanChoice, viewOf, stepGroups, moveStep, nextGroup } from './schritte.js';
  import { packSteps } from '../trips.js';
  import { missingOf, missingText } from '../touren/tourstep.js';
  // Klick-Rundgang H33 (parked until Noah's OK): an empty list offers a template's list in one tap
  import { tripFromTemplate, tplDomain, templateEntries } from '../templates.js';
  import { tplChanges } from '../tpl/abweichung.js';
  import { domainOf } from '../domains.js';
  import { startersFor } from '../startlists.js';
  import { askStarters } from './starteroffen.svelte.js';
  import { SETS_KEY } from '../sets.js';
  import { db } from '../db.js';
  import { liveQuery } from 'dexie';
  import { RACES_KEY, racesOf, isRaceTrip } from '../race/race.js';
  import BagShot from './BagShot.svelte'; // K1 «Taschen-Fotos»: one photo per bag
  import { weighedOf } from './bagweigh.js';
  import BagWeigh from './BagWeigh.svelte'; // K3 «Wiegen am Starttag»: the packed bag on the scale
  import { containerWeight } from '../bikes.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { tourNext } from '../tourpfad/naechstes.js';
  import SkiSchritte from './SkiSchritte.svelte'; // Skitour-Weg Frage 3a (Noah 19.12.2026 «1-5a»): the four ski steps on the tour page
  import Abschnitte from '../ui/Abschnitte.svelte'; // «Navigation verbessern» 5: «Abschnitte»-Knopf nach dem Scrollen
  import { loadTourExtra } from '../tourpfad/kontext.js';
  let { trip, stats, bike, bikeTrip, domainLabel, items, itemsById, trips, candidates, targets, templates, hasPhoto = false, power = false, openLayers, weatherBags = {}, canUndo, changeNote = '', ctxChanged = false, ctxRows = {}, reasons = {}, readyCount, readyTotal, over, fixed = false, phaseOpts = {}, carry = new Set(), q = $bindable(''), zoneKey = $bindable('seat'), review = $bindable(false), actions, settings, picker, moreWeights, preparation, lernt = null, shop = null, starters = null, jumpBefore = false, suggest = null, notice = null, made = false, onion = null, photo = null, edit = null, swapMemory = {}, onroute = null, onstages = null, prep = null, onprep = null, lessons = [], reminders = [], onlist = null, ampel = [], onampel = null, ampelOpen = false, onionLine = '', reicht = null, place = null } = $props();
  let grouping = $state('bags');
  let stepChoice = $state({ view: null, order: [] });
  // the remembered view and order come with the first read of the settings; a list with nothing packed opens in Steps. A browser test may ask for the bags (__pgPackView).
  onMount(() => {
    let live = true;
    db.settings.get(STEPS_KEY).then((r) => {
      if (!live) return;
      stepChoice = cleanChoice(r?.value);
      grouping = stepChoice.view ?? globalThis.__pgPackView ?? viewOf(null, trip.entries ?? []);
      // a card on «Trips» («Continue with Clothes») sends us to that step once: the list opens in Steps with the step open
      try {
        const step = sessionStorage.getItem('pg.packStep');
        if (step) {
          sessionStorage.removeItem('pg.packStep');
          grouping = 'steps';
          opened = { ...opened, [`step-${step}`]: true };
          setTimeout(() => document.querySelector(`[aria-controls="calm-bag-step-${step}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        }
      } catch {
        /* private window: the list opens as it was */
      }
    }).catch(() => {});
    return () => { live = false; };
  });
  const keepChoice = (next) => {
    stepChoice = { ...stepChoice, ...next };
    db.settings.put({ key: STEPS_KEY, value: $state.snapshot(stepChoice) }).catch(() => {});
  };
  let opened = $state({});
  let itemMenu = $state(null);
  let sheet = $state(null);
  let etappenOpen = $state(false); // «Plan the stages» (the days of the tour by riding time, beds at the end of each day)
  let etappenFocus = $state(null); // the night a tap on the big map came from: the window shows its day
  const openEtappen = (n) => ((etappenFocus = typeof n === 'number' ? n : null), (etappenOpen = true));
  let sheetEl = $state();
  let menuEl = $state();
  let note = $state('');
  let whyId = $state(null); // P3 (RG1): the row whose «Why?» window is open
  // v0.59.0 «Tauschen» (OP2a, Noah a): the worn clothing is the first card «On me» (a tap swaps); the
  // groups below leave it out, so a piece stands in one place. «On me» without other things goes away.
  const photoSlot = $derived(Object.values(itemsById ?? {}).some((i) => i?.photo)); // «Teil per Foto»: a list with photos keeps one place per row
  const worn = $derived(wornClothes(trip, itemsById));
  const groups = $derived((grouping === 'steps' ? stepGroups(stats.zones, items, stepChoice.order, trip) : planningGroups(stats, items, grouping)).map((g) => (worn.n ? { ...g, entries: g.entries.filter((e) => !worn.ids.has(e.itemId)) } : g)).filter((g) => !worn.n || g.entries.length || (grouping === 'bags' && g.key !== 'body')));
  const swapRange = $derived(tripRange(trip));
  const swapRain = $derived(tripRain(trip));
  const wardrobeHref = $derived(`#/wardrobe/trip/${encodeURIComponent(trip.id)}`);
  let swapping = $state(null); // { entry, item } while «Swap» is open
  let labelFor = $state(null); // K2: the group whose label picture is open
  // v0.26.1 (Noah 15b): litres only when every bag in use and every item in them has litres; else nothing.
  const volumes = $derived(bagVolumes(stats, itemsById));
  const kg = (g) => `${(g / 1000).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;
  // v0.42.0 (Noah 12): the rain chance over the riding hours, when the forecast knows it.
  const pct = $derived(rainChance(trip));
  const wxText = $derived(trip.wx?.min != null && trip.wx?.max != null ? `${trip.wx.min}–${trip.wx.max} °C · ${t(RAIN[trip.wx.rain ?? 'none'])}${pct != null ? ` ${pct} %` : ''}` : t('No weather set'));
  // v0.25.0 (M3): days and the night for a trip with its context; older trips their hours.
  const days = $derived(Math.max(1, Number(trip.days) || 1));
  const durationText = $derived(hasContext(trip) ? `${tn(days, '{n} day', '{n} days')} · ${t(trip.overnight === 'none' ? 'no overnight stay' : nightName(trip))}` : tn(days, '{n} day', '{n} days'));
  // v0.47.1 (Noah b): one day without a night (99 % of rides): no «1 day · no overnight stay» field; the
  // hours are in the top card. A route still shows its km here.
  const oneDay = $derived(days === 1 && (trip.overnight == null || trip.overnight === 'none'));
  const routeText = $derived(trip.route?.km ? [`${num(Math.round(trip.route.km))} km`, trip.route.gainM ? `${num(Math.round(trip.route.gainM))} ${t('m up|short')}` : null].filter(Boolean).join(' · ') : '');
  // v0.47.1 (Noah c, d): the quick ranges in «Fitted to the weather», and where the range comes from.
  const wet = $derived(trip.wx?.rain === 'rain' || trip.wx?.rain === 'showers');
  const source = $derived(wxSource(trip));
  const perDay = $derived.by(() => {
    const r = trip.route;
    if (r?.km) return [`${num(Math.round(r.km / days))} km`, r.gainM ? `${num(Math.round(r.gainM / days))} ${t('m up|short')}` : null, trip.hours ? t('planned {n} h', { n: num(trip.hours) }) : null].filter(Boolean).join(' · ');
    return trip.hours ? t('{n} h per day', { n: num(trip.hours) }) : t('Duration not set');
  });
  const tpl = $derived(templates.find((x) => x.id === trip.templateId) ?? null);
  // Klicktest 3.3: a short tour that took the long list of the last trip: the list of a day ride is offered (Undo)
  const shortLong = $derived(!fixed && !over && bikeTrip && longListOnShortTour(trip));
  // H33: the template of this area that an empty list can take over (the trip's own template first).
  // Klicktest A1: an example that gives nothing from your gear is no example; a sport with a suggestion list shows that instead.
  const example = $derived(fixed || trip.entries.length || !onlist ? null : [tpl, ...templates].find((x) => x && !x.archivedAt && tplDomain(x) === domainOf(trip) && (!startersFor(domainOf(trip)).length || templateEntries(x, items, []).length)) ?? null);
  async function useExample() {
    const from = $state.snapshot(example);
    if (!from) return;
    const sets = (await db.settings.get(SETS_KEY))?.value ?? [];
    const made = tripFromTemplate({ title: trip.title || from.name, startDate: trip.startDate, days: trip.days, bike: bike ? $state.snapshot(bike) : null }, from, $state.snapshot(items), Date.now(), sets);
    const keys = bikeTrip ? ['entries', 'setup', 'setupId'] : ['entries'];
    const before = Object.fromEntries(keys.map((k) => [k, $state.snapshot(trip[k]) ?? null]));
    await onlist((cur) => ({ ...cur, ...Object.fromEntries(keys.map((k) => [k, made[k] ?? cur[k]])) }));
    offerDone(t('List of «{name}» taken over.', { name: from.name }), () => onlist((cur) => ({ ...cur, ...before })));
  }
  const startText = $derived(tpl ? tpl.name : trip.copiedFrom ? t('Last trip') : t('Standard|block'));
  // «Aus Vorlage» (Noah 19.12.2026): the trip says which template it came from, and what was changed against it can go back
  // Klicktest 3.3: the same piece twice on a copied list: one line offers to merge them (the wardrobe keeps both pieces)
  const doubles = $derived(!fixed && !over && bikeTrip ? doublesOf(trip, itemsById, nameOf) : []);
  const tplDiff = $derived(tpl && !fixed && !over && bikeTrip ? tplChanges(trip, tpl, items) : { n: 0 });
  const until = $derived(trip.startDate ? daysUntil(trip.startDate) : null);
  const whenText = $derived(until == null ? '' : until > 1 ? tn(until, 'in {n} day', 'in {n} days') : until === 1 ? t('tomorrow') : until === 0 ? t('today') : '');
  const kicker = $derived([bikeTrip ? t('Trip') : domainLabel, whenText, startText].filter(Boolean).join(' · '));
  const zoneTitle = (g) => grouping !== 'bags' ? t(g.zone.name) : (trip.purpose?.[g.key] || t(g.key === 'mounted' ? 'On the bike|zone' : g.zone.name));
  const icon = (g) => g.key === 'body' ? UserRound : g.key === 'mounted' ? Bike : g.worn || g.bag?.pack ? Backpack : Briefcase;
  // v0.37.0 (Noah 5a): a quiet litre note, only from known litres (litreWarning never guesses).
  const litresOver = (g) => (grouping === 'bags' ? litreWarning(g, itemsById) : null);
  // «Wie voll?» (Noah 06.12.2026 «1-4a»): a bag over its limit says so at its heading, closed too; from known litres only, «at least» when some have none
  const nearFull = (g) => {
    const f = grouping === 'bags' ? fillOf(g, itemsById) : null;
    return f?.level === 'tight' ? f : null;
  };
  const flip = (key) => opened = { ...opened, [key]: !opened[key] };
  // «Next: Food and water»: this step closes, the next one opens and comes into view
  function goNext(from, to) {
    opened = { ...opened, [from]: false, [to]: true };
    setTimeout(() => document.querySelector(`[aria-controls="calm-bag-${to}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }
  // v0.47.0 (Noah 8): a tap on a bag of the drawing opens that bag in the list.
  function openBag(key) {
    grouping = 'bags';
    opened = { ...opened, [key]: true };
    setTimeout(() => document.querySelector(`[aria-controls="calm-bag-${key}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
  }
  // «Wiegen» (Noah 23.11.2026 «5a»): the button in the weight card and #/pack?weigh open the first bag you have not weighed
  // yet (else the first bag) with its box «Packed bag on the scale», and put the cursor in the field.
  function weighNow() {
    const bagGroups = groups.filter((g) => g.key !== 'body' && g.key !== 'mounted');
    const first = bagGroups.find((g) => !weighedOf(trip)[g.key]) ?? bagGroups[0];
    if (!first) return;
    grouping = 'bags';
    opened = { ...opened, [first.key]: true };
    setTimeout(() => {
      const box = document.querySelector(`[data-bag-weigh="${first.key}"]`);
      box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      box?.querySelector('input')?.focus({ preventScroll: true });
    }, 60);
  }
  $effect(() => {
    if (!/^#\/pack\?(?:.*&)?weigh\b/.test(location.hash)) return;
    history.replaceState(null, '', '#/pack');
    if (!fixed) weighNow();
  });
  const groupG = (g) => g.entries.reduce((s, e) => s + (itemsById[e.itemId]?.weightG ?? 0) * (e.qty || 1), 0);
  const groupMissing = (g) => g.entries.filter((e) => itemsById[e.itemId]?.weightG == null).length;
  const preview = (g) => g.entries.map((e) => `${itemsById[e.itemId] ? nameOf(itemsById[e.itemId]) : e.itemId}${(e.qty || 1) > 1 ? ` × ${e.qty}` : ''}`).join(' · ');
  function show(mode) { sheet = mode; itemMenu = null; }
  $effect(() => { if (sheet && sheetEl && !sheetEl.open) sheetEl.showModal(); });
  async function add(id) { try { await actions.addTo(zoneKey, id); note = t('Added to this trip.'); } catch { note = t('Could not save. Please try again.'); } }
  // v0.24.1 (Noah 6a): the ticked items in one write; NotPacked clears its ticks when this succeeds.
  async function addMany(ids) { try { await actions.addMany(zoneKey, ids); note = tn(ids.length, '{n} item added to this trip.', '{n} items added to this trip.'); } catch (err) { note = t('Could not save. Please try again.'); throw err; } }
  // v0.24.1 (Noah 2a): a bike day ride packs everything in one tap and goes to On the way.
  const dayRide = $derived(bikeTrip && isDayTrip(trip));
  let tickedN = $state(0); // how many «Tick everything off in one tap» ticked; the line with Undo stays UNDO_MS
  let tickedTimer;
  async function tickAll() {
    const n = await actions.packAllHere();
    if (!n) return;
    tickedN = n;
    clearTimeout(tickedTimer);
    tickedTimer = setTimeout(() => (tickedN = 0), UNDO_MS);
  }
  async function untickAll() {
    clearTimeout(tickedTimer);
    tickedN = 0;
    await actions.undo();
  }
  async function apply(choices) { await actions.apply(choices); review = false; note = t('Selection saved. Your packing list is up to date.'); window.scrollTo({ top: 0 }); }
  function changeTrip(id) { review = false; opened = {}; actions.choose(id); }
  function closeMenu(event) { event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); }
  const menu = (fn) => () => { menuEl.open = false; fn(); };
  // v0.29.0 (Noah 4b): the rows the weather (the trip's context) brings, with their reason.
  const wxRows = $derived(bikeTrip ? trip.entries.filter((e) => { const i = itemsById[e.itemId]; return i && (typeof i.coldBelow === 'number' || rainOf(i)) && reasons[e.itemId]?.line; }) : []);
  const pastN = $derived(pastTrips(trips, [], localDay()).length);
  const ctxIds = $derived(Object.keys(ctxRows));
  const changedText = (id) => { const c = ctxRows[id]; return !c ? '' : c.kind === 'added' ? t('new for this trip') : t('{from} → {to}', { from: c.from, to: c.to }); };
  // L2: "Next: Pack" with weather suggestions still open asks once, in the page (no confirm()):
  // "Decide now" opens Still to decide, "Pack without them" goes on to Pack. The Pack tab itself never asks.
  let openAsk = $state(false);
  let askEl = $state();
  const openNames = $derived(openLayers.slice(0, 3).map((r) => { const i = itemsById[r.slot] ?? itemsById[r.id]; return i ? nameOf(i) : r.id; }).join(', ') + (openLayers.length > 3 ? ' …' : ''));
  function toPack() {
    if (bikeTrip && openLayers.length && !asked.has(trip.id)) {
      asked.add(trip.id);
      openAsk = true;
      return;
    }
    actions.pack();
  }
  $effect(() => { if (openAsk && askEl && !askEl.open) askEl.showModal(); });
  function decideNow() { askEl.close(); review = true; window.scrollTo({ top: 0 }); }
  function packWithout() { askEl.close(); actions.pack(); }
  // v0.34.0 A (L1): Today's schedule step "Weather": #/pack?weather opens the trip conditions (the
  // forecast loads there), #/pack?decide the open weather suggestions; once, then plain #/pack again.
  $effect(() => {
    const m = /^#\/pack\?(?:.*&)?(weather|decide)\b/.exec(location.hash);
    if (!m) return;
    history.replaceState(null, '', '#/pack');
    if (fixed) return; // TZ-2: a fixed trip's conditions do not change
    if (m[1] === 'decide' && bikeTrip) review = true;
    else show('conditions');
  });
  // v0.67.0 «Übergänge 1» (U008, U014): the main button follows the PHASE of the trip (phase.js),
  // not the next tab: an empty list adds gear, a packed trip goes on to Pack (Gesamttest 20.10.2026 B5, was «Zur Startseite»), under way it is
  // On the way, after the trip the debrief.
  const main = $derived(mainStep(trip, localDay(), 'plan', phaseOpts));
  // «Als Nächstes» in ONE place (Noah 30.11.2026 «1a»): the plain «Continue to Pack» is the next open row of the Tour-Pfad (the same word as «Meine Tour» on
  // Heute and the cards of Touren): «Go on with Route», «… Weather», … «… Packing». The facts the rule needs are read once per tour.
  let tourFacts = $state(null);
  $effect(() => {
    const id = trip.id;
    let live = true;
    untrack(() => loadTourExtra($state.snapshot(trip), localDay())).then((x) => live && id === trip.id && (tourFacts = x));
    return () => (live = false);
  });
  const nx = $derived(tourFacts ? tourNext(trip, { today: localDay(), ...tourFacts }) : null);
  const nextHere = $derived(!!nx && main.kind === 'go' && main.label === 'Continue to Pack');
  const NEXT_JUMP = { route: 'route', etappen: 'route', wetter: 'weather' };
  function goTourNext() {
    if (nx.key === 'packen') return toPack();
    if (NEXT_JUMP[nx.key]) return jump(NEXT_JUMP[nx.key]);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // the goal and the date stand at the top of the page
  }
  // v0.67.0: #/pack?add (the Pack tab of an empty list) opens «Add material» here.
  $effect(() => {
    if (!/^#\/pack\?add\b/.test(location.hash)) return;
    history.replaceState(null, '', '#/pack');
    if (!fixed) show('add');
  });
  // v0.102.0 Design-Refresh P4 «Touren» (T3–T5, approved 12.10.2026): the top of Plan in two columns:
  // the route with map and height profile, the bike with its bags, the weather at the campsites (left);
  // the weight, the stages, the learnings (right). An event starts with «Bis zum Start» and its weather.
  const ev = $derived(bikeTrip && isEvent(trip));
  // a race is also a trip with an entry in «races» (La Gloria has no `event`): it has its date, «Best day» and «Take as the start day» never apply (La-Gloria-Klicktest 29.12.2026, B1)
  const racesQ = liveQuery(() => db.settings.get(RACES_KEY));
  const isRace = $derived(bikeTrip && isRaceTrip(trip, racesOf($racesQ?.value)));
  const showRoute = $derived(bikeTrip || !!trip.route);
  const camps = $derived(!over && hasStages(trip) && trip.route?.line?.length > 1);
  const planTop = $derived(showRoute || (bikeTrip && bike) || hasStages(trip) || ev);
  // TZ-2 «Fest nach der Fahrt» (mockup TZ2 Tour-Kopf, Noah 5a): a completed or rated trip (fixed) shows its
  // list as ridden: no adding, moving or taking out, the conditions only to read; «Wieder öffnen» (band,
  // menu «…») makes it planned again. A template comes from a planned or a rated trip (spec §4).
  const tplHere = $derived(bikeTrip && (!fixed || !!phaseOpts.debriefDone));
  const cellAct = (fn) => (fixed ? {} : { type: 'button', onclick: fn });
  // Impeccable 18.10.2026 (Planen 1, Noah «alle a-d umsetzen»): one core line under the step bar
  // («30 Teile in 6 Taschen · 4.5 kg mit Essen und Wasser · 7 Aufgaben offen») and quiet jump marks to the
  // packing list, the tasks, the route and the weather. The order of the sections stays; nothing goes away.
  let rootEl = $state();
  const bagSteps = $derived(stats ? packSteps(stats, trip.purpose ?? {}) : []);
  const coreN = $derived(bagSteps.reduce((n, s) => n + s.entries.length, 0));
  const tasksOpen = $derived(prep?.prep?.open ?? 0);
  const coreLine = $derived([
    // Noah 29.12.2026: Packen counts only the contents; bags and bottle cages are counted on the bike's side («Velo und Taschen»)
    coreN ? tn(coreN, '{n} item', '{n} items') : t('The list is still empty.'),
    stats?.packG ? t('{kg} with food and water', { kg: `${stats.packMissing ? '~' : ''}${kg(stats.packG)}` }) : '',
    tasksOpen ? tn(tasksOpen, '{n} task open', '{n} tasks open') : '',
  ].filter(Boolean).join(' · '));
  // «Eine Tour, eine Seite» (UI-Ziele #5, 0.174): Planen starts with what is still missing, calmly
  // («Fehlt noch: Wetter und Strecke. Beides geht auch später.»); a ridden trip (fixed) asks nothing
  const missing = $derived.by(() => {
    const keys = fixed || over ? [] : missingOf(trip, { unweighed: stats?.unweighed ?? 0, bike: bikeTrip });
    const m = missingText(keys, { unweighed: stats?.unweighed ?? 0 });
    if (!m) return '';
    const list = new Intl.ListFormat(locale(), { type: 'conjunction' }).format(m.parts.map((p) => t(p.key, p.vars)));
    return `${t('Still missing:')} ${list}. ${t(m.close)}`;
  });
  // «Packen sichtbar» (Noah 25.10.2026 «bitte fortfahren»): the cards further down get a jump mark too:
  // «Von der Haustür bis zurück», «Generalprobe» and «Schneller packen», each only while its card is on the page
  const EXTRA_JUMPS = [
    { key: 'door', label: 'From the door and back', sel: '[data-door]' },
    { key: 'probe', label: 'Dress rehearsal', sel: '[data-probe-row="probe"]' },
    { key: 'faster', label: 'Pack faster', sel: '[data-pack-extras]' },
    // «Packen sichtbar 2» (Noah 26.10.2026 «was kannst du als nächstes tun»): four rows inside those cards, 3 to 7
    // screens down, by their own name; a jump opens the row
    { key: 'planb', label: 'Plan B for bad weather', sel: '[data-door-planb]' },
    { key: 'two', label: 'Packing for two', sel: '[data-two]' },
    { key: 'packtime', label: 'Packing time', sel: '[data-packtime]' },
    { key: 'offline', label: 'Save for the way', sel: '[data-offline-save-btn]', page: true }, // under the page, outside this part
    // «332 Use Cases» (Noah 26.10.2026: «ballast-karte, einkaufs- und ladeliste, neues teil beim packen, tasche für tasche,
    // zwiebel check» sichtbar): by their catalogue names; «href» goes to another view, the rest jump and open their fold
    { key: 'onion', label: 'Layer check', sel: '.onion', page: true },
    { key: 'shop', label: 'Shopping and charging list', sel: '.shop-row', page: true },
    { key: 'ballast', label: 'Ballast card', sel: '.calm-extra', page: true },
    { key: 'newpack', label: 'New item while packing', act: () => { zoneKey = targets[0]?.key ?? zoneKey; show('add'); } }, // opens «Add material», where the new item is made
    { key: 'bags', label: 'Pack bag by bag', href: '#/pack?day' },
    // Touren a, part 2 (bundle 26.10.2026): the three folds of «Prepare the tour», by their catalogue names
    { key: 'daysports', label: 'Sport per day', sel: '[data-prep-sports]' },
    { key: 'unclear', label: 'Unclear spots', sel: '[data-prep-unclear]' },
    { key: 'border', label: 'Crossing a border', sel: '[data-prep-border]' },
    // Tour-Seite: Hauptsache zuerst (Noah 24.11.2026 «1-5a»): the power line and the guess of the effort sit under the packing list now,
    // so they get a jump mark in the window «All n» (by their catalogue names)
    // «Tourenplanung» (Noah 30.11.2026 «4a», «5a»): the two new steps of the row; «Enough for the tour?» holds food, light and power, «Ready?» is the card at the end
    { key: 'reicht', label: 'Enough for the tour?', sel: '[data-reicht]' },
    { key: 'ready', label: 'Ready to go?', sel: 'details.ampel' },
    { key: 'power', label: 'Power budget', sel: '[data-power-line]', page: true },
    { key: 'expect', label: 'How hard will it be?', sel: '[data-expect]', page: true },
  ];
  let extraHere = $state([]);
  $effect(() => {
    if (!rootEl) return;
    const look = () => {
      const keys = EXTRA_JUMPS.filter((x) => x.href || (x.act ? !fixed : (x.page ? document : rootEl).querySelector(x.sel))).map((x) => x.key);
      if (keys.join() !== extraHere.join()) extraHere = keys;
    };
    look();
    let raf = 0;
    const obs = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(look);
    });
    obs.observe(rootEl.parentElement ?? rootEl, { childList: true, subtree: true });
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  });
  const jumps = $derived([
    { key: 'list', label: t('Packing list|jump') },
    onprep ? { key: 'tasks', label: t('Tasks|jump') } : null,
    showRoute ? { key: 'route', label: t('Route|jump') } : null,
    { key: 'weather', label: t('Weather|jump') },
    ...EXTRA_JUMPS.filter((x) => extraHere.includes(x.key)).map((x) => ({ key: x.key, label: t(x.label) })),
  ].filter(Boolean));
  // the chips of the row: what is open on the way to the start; the packing list is right below, the rest is behind «All n»
  // «Tourenplanung» (Noah 30.11.2026 «4a»): the row is the five questions of a tour in the order of the page:
  // route, time and weather, packing, food and light, ready. «Tasks» and the rest stay behind «All n».
  const STEPS = [
    ['route', 'Route|step'],
    ['weather', 'Time and weather|step'],
    ['list', 'Packing|step'],
    ['reicht', 'Food and light|step'],
    ['ready', 'Ready?|step'],
  ];
  const mainJumps = $derived(STEPS.map(([key, label]) => (jumps.some((j) => j.key === key) ? { key, label: t(label) } : null)).filter(Boolean));
  let jumpSheet = $state(false);
  let missingOpen = $state(false); // «What is still missing» is the first chip of the jump row and opens its sentence below the row (Impeccable 24.12.2026)
  let jumpEl = $state();
  $effect(() => {
    if (jumpSheet && jumpEl && !jumpEl.open) jumpEl.showModal();
  });
  function jumpFrom(key) {
    jumpEl?.close();
    // after the window has closed, so the scroll is not cut by it
    setTimeout(() => jump(key), 60);
  }
  // one line before the list: the weather, the onion; a tap goes to the conditions card below the list
  const weatherLine = $derived(!fixed && !over && (trip.wx?.min != null || onionLine) ? [trip.wx?.min != null ? wxText : '', onionLine].filter(Boolean).join(' · ') : '');
  function jump(key) {
    if (key === 'tasks') return onprep?.();
    const q = (sel) => rootEl?.querySelector(sel);
    const extra = EXTRA_JUMPS.find((x) => x.key === key);
    if (extra?.href) return void (location.hash = extra.href);
    if (extra?.act) return extra.act();
    const el = extra ? (extra.page ? document.querySelector(extra.sel) : q(extra.sel)) : key === 'list' ? q('.list-head') : key === 'route' ? q('.plan-top section.rc') : (ev ? q('.plan-top section.tw') : null) ?? q('.wxcard') ?? q('.cond');
    if (!el) return;
    for (let e = el; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; // the fold and the folds around it
    el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // the keyboard goes along: the heading of the section takes the focus without a second jump
    const h = el.querySelector('h2') ?? el.querySelector(':scope > summary') ?? el;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  }
</script>

{#snippet core(alone = false)}
  <div class="core" class:alone data-core-line={alone ? undefined : ''} data-core-alone={alone ? '' : undefined}>
    <p class="core-l num">{coreLine}</p>
    {#if jumps.length > 1 || (missing && !alone)}
      <!-- Tourenplanung (Noah 30.11.2026 «4a»): one row of chips with the five questions (route, time and weather, packing, food and light, ready) and «All n ›»,
           which opens every jump mark of the page. Impeccable Touren 24.12.2026 (Noah «1-5a», point 3): «What is still missing» is the first chip of the same row
           (it was a line of its own), its sentence opens under the row; the tick-all link and the weather line stand after the first section (coreTail) -->
      <nav class="core-j" aria-label={t('Jump to')}>
        <ArrowDown class="core-a" size={16} aria-hidden="true" />
        {#if missing && !alone}<button type="button" class="tp-chip core-c core-miss" aria-expanded={missingOpen} aria-controls="core-missing" data-plan-missing-chip onclick={() => (missingOpen = !missingOpen)}>{t('What is still missing')}<ChevronRight class="core-miss-a" size={14} aria-hidden="true" /></button>{/if}
        {#each mainJumps as j (j.key)}<button type="button" class="tp-chip core-c" data-jump={j.key} onclick={() => jump(j.key)}>{j.label}{#if j.key === 'ready' && readyTotal && readyCount < readyTotal}<small class="core-n num"> {readyCount}/{readyTotal}</small>{/if}</button>{/each}
        {#if jumps.length > mainJumps.length}<button type="button" class="tp-chip core-c core-all" data-jump-all onclick={() => (jumpSheet = true)}>{t('All {n}', { n: jumps.length })}<ChevronRight size={14} aria-hidden="true" /></button>{/if}
      </nav>
    {/if}
    {#if missing && !alone}<p class="core-m" id="core-missing" data-plan-missing hidden={!missingOpen}>{missing}</p>{/if}
  </div>
{/snippet}

<!-- Impeccable Touren 24.12.2026 (Noah «1-5a», point 3): what used to stand in the head under the jump chips now follows the first section (route, bike), so the first screen shows content -->
{#snippet coreTail()}
  <div class="core-tail">
    <!-- Klicktest Tour-Reise 3.4: a day ride ticks everything off in one tap only on purpose (small link, then a line with Undo); the big button leads to Pack -->
    {#if tickedN}<p class="core-pack" role="status" data-pack-all-done><Check size={16} aria-hidden="true" /><span>{tn(tickedN, '{n} thing ticked off.', '{n} things ticked off.')}</span><button type="button" class="btn btn-link" onclick={untickAll} data-pack-all-undo>{t('Undo')}</button></p>
    {:else if dayRide && !fixed && trip.entries?.some((e) => !e.packed)}<button type="button" class="btn btn-link core-pack" onclick={tickAll} data-pack-all>{t('Tick everything off in one tap')}</button>{/if}
    {#if weatherLine}<button type="button" class="core-w" data-weather-line onclick={() => jump('weather')}><CloudSun size={16} aria-hidden="true" /><span>{weatherLine}</span><ChevronRight size={16} aria-hidden="true" /></button>{/if}
  </div>
{/snippet}

{#snippet go()}
  {#if main.kind === 'add'}<button class="btn hi go" onclick={() => show('add')}>{t(main.label)}<Plus size={20} aria-hidden="true" /></button>
  {:else if nextHere && (nx.key === 'packen' || nx.onPage)}<button class="btn hi go" onclick={goTourNext} data-next-key={nx.key}>{nx.button}<ArrowRight size={20} aria-hidden="true" /></button>
  {:else if nextHere}<a class="btn hi go" href={nx.href} onclick={() => actions.choose(trip.id)} data-next-key={nx.key}>{nx.button}<ArrowRight size={20} aria-hidden="true" /></a>
  {:else if main.href === '#/pack?day'}<button class="btn hi go" onclick={toPack}>{t(main.label)}<ArrowRight size={20} aria-hidden="true" /></button>
  {:else if main.kind === 'ask'}<button type="button" class="btn hi go" onclick={showQuestion} data-ask-go>{t(main.label)}<ArrowRight size={20} aria-hidden="true" /></button>
  {:else if main.kind === 'go'}<a class="btn hi go" href={main.href} onclick={() => actions.choose(trip.id)}>{t(main.label)}<ArrowRight size={20} aria-hidden="true" /></a>{/if}
{/snippet}
{#snippet plus()}<button type="button" class="tp-icon-btn" aria-label={t('Add material')} onclick={() => show('add')} data-add-mat><Plus size={24} aria-hidden="true" /></button>{/snippet}

<!-- «Vereinfachen ohne Verlust» step 2 (Noah 07.11.2026): the planning cards that used to stand beside and under the list, sorted into five groups -->
{#snippet gWeather()}<DoorCard {trip} only={['planb']} />{/snippet}
{#snippet gBefore()}
  {@render preparation?.()}
  <!-- P3b «Daten sicher» (D3/D4): «ID and cash with you?» and the other papers marked for the packing list -->
  <DocChecks {trip} />
  <ProbeRow {trip} {items} card />
  <!-- Touren-Ideen 45, 47, 49 (Noah 26.10.2026 «2b 3a 4b 5b»): sport per day, unclear spots, border -->
  <TourPrep {trip} />
  <PackExtras {trip} {trips} {itemsById} only={['wash', 'morning']} />
  <DoorCard {trip} only={['checkin', 'arrived']} />
  {@render shop?.()}
  <!-- Freie Zeit 3b (Noah 22.11.2026): a night outdoors → «Fits here» points to «First night» (the group, not the top of the page: Content first) -->
  {#if trip.overnight === 'outdoor'}<PasstHier place="night" />{/if}
  <!-- «Werkzeuge hier» (Noah «2b» 13.12.2026, Vorschlag 8): trip costs, and for a trip abroad time zones, phrases and currency -->
  <PasstHier place="tourtools" only={toolsOfTrip(trip)} />
{/snippet}
{#snippet gOthers()}<PackExtras {trip} {trips} {itemsById} only={['two']} />{/snippet}
{#snippet gEasier()}{@render starters?.()}{/snippet}
{#snippet gLearn()}
  {#if planTop}<LessonsCard {lessons} {reminders} />{/if}
  <PlanHints {trip} {trips} {items} />
  <PackExtras {trip} {trips} {itemsById} only={['time']} />
{/snippet}

<div class="calm-pack trip-page" class:review-mode={review} bind:this={rootEl}>
  {#if review}
    <TripBand {trip} tab="plan" {kicker} action={null} />
    {#key trip.id}<DecisionReview {trip} {items} onapply={apply} oncancel={() => review = false} onconditions={() => show('conditions')} />{/key}
  {:else}
    <TripBand {trip} tab="plan" {kicker} {edit} action={go} second={main.href === '#/trips' ? null : undefined} below={core} aside={fixed ? null : plus} weighHint={!made} note quietPlan ontemplate={tplHere ? actions.template : null} hint={main.href === '#/pack?day' ? (packedAll(trip) ? t('Everything is packed.') : t('List ready? Then pack bag by bag.')) : main.kind === 'add' ? t('The list is still empty.') : main.href === '#/' ? t('Everything is packed.') : ''} />
    <!-- Paket H (Noah 19.10.2026 «1a aber bitte in zukunft lösen»): on a phone held sideways the core line and its
         jump marks stand right under the band instead of in it, so the band stays compact (D6) -->
    {@render core(true)}
    <!-- Skitour-Weg Frage 3a: the red thread of a ski tour comes first, before the sections and the rest of the page -->
    {#if domainOf(trip) === 'ski' && !over}<SkiSchritte {trip} />{/if}
    <!-- «Abschnitte» (Noah «d» 08.12.2026): the same parts as the jump chips, a calm line right under the head; it scrolls away with the page -->
    <Abschnitte sections={jumps.map((j) => ({ key: j.key, label: j.label }))} onpick={(s) => jump(s.key)} />
    {@render notice?.()}
    <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the card feeds the «?» of the page; its row of jump chips «On this page» is gone (the row «All n» replaces it) -->
    <HintCard page="pack" only="line" />
    {#if trip.skipped}<p class="tp-status">{bikeTrip ? t('Not riding') : t('Not going')}</p>{/if}
    <!-- Persönliches Lernen Idee 4 (Noah 04.11.2026 «2a»): one tap says why -->
    {#if trip.skipped}<ReasonPick {trip} kind="skipped" />{/if}
    <div class="flow">
    <!-- Tourenplanung (Noah 30.11.2026 «4a»): 1 Route. The event, the route with its climbs and the weather of the camps come first -->
    {#if planTop && (ev || showRoute || (camps && !ev) || (bikeTrip && bike))}
      <div class="plan-top plan-first">
        <div class="pcol">
          {#if ev}<EventStart {trip} prep={prep?.prep} open={prep?.open ?? []} onopen={onprep} />{/if}
          {#if showRoute}<RouteCard {trip} onchange={edit ? onroute : null} onplan={edit && !trip.nonstop ? openEtappen : null} />{/if}
          {#if camps && !ev}<TripWeather {trip} kind="camps" />{/if}
        </div>
        <div class="pcol">
          {#if ev}<TripWeather {trip} kind="event" />{/if}
          <!-- the bike with its bags: on a phone it comes after the conditions, right before the list (Noah 30.11.2026 «4a», step 3) -->
          {#if bikeTrip && bike}<TripBike {trip} {stats} {bike} {photo} {trips} {items} readonly={!!over} onbag={openBag} onphoto={actions.photo} onbags={fixed ? null : () => show('bags')} />{/if}
        </div>
      </div>
    {/if}
    {@render coreTail()}
    <!-- Tour-Seite: Hauptsache zuerst (Noah 24.11.2026 «1-5a»): the packing list comes right after the head; the cards below it
         (power, the guess for the effort, a recipe, the tip) follow the list instead of standing in front of it -->
    <div class="tp-grid2">
      <div class="left">
        <!-- Tourenplanung (Noah 30.11.2026 «3a»): 2 Time and weather: the best day of the week with one tap to take it -->
        {#if bikeTrip && !fixed && !over && !ev && !isRace}<BesterTag {trip} {place} onpick={edit?.day ?? null} />{/if}
        <!-- Noah: the conditions as four fields; a tap changes them. A template is one way to start, not a must. -->
        <section class="tp-card cond" aria-label={t('Trip conditions')}>
          <div class="cgrid" class:odd={oneDay && !routeText} class:three={oneDay && !!routeText}>
            <!-- TZ-2: a fixed trip shows its conditions to read only (a div, no tap) -->
            {#if !oneDay}<svelte:element this={fixed ? 'div' : 'button'} class="cell" class:ro={fixed} {...cellAct(actions.edit)}><Clock3 size={20} aria-hidden="true" /><span><small>{t('Duration')}</small>{durationText}</span></svelte:element>
            <svelte:element this={fixed ? 'div' : 'button'} class="cell" class:ro={fixed} {...cellAct(() => show('conditions'))}><Mountain size={20} aria-hidden="true" /><span><small>{t('Per day')}</small>{perDay}</span></svelte:element>
            {:else if routeText}<svelte:element this={fixed ? 'div' : 'button'} class="cell" class:ro={fixed} {...cellAct(() => show('conditions'))}><Mountain size={20} aria-hidden="true" /><span><small>{t('Route')}</small>{routeText}</span></svelte:element>{/if}
            <svelte:element this={fixed ? 'div' : 'button'} class="cell" class:ro={fixed} {...cellAct(() => show('conditions'))}><CloudSun size={20} aria-hidden="true" /><span><small>{t('Weather')}</small>{wxText}</span></svelte:element>
            <a class="cell" href={tpl ? `#/pack/templates/${tpl.id}` : '#/pack/templates'} data-tpl-from={tpl?.id ?? null}><Layers size={20} aria-hidden="true" /><span><small>{tpl ? t('From template') : t('Start with')}</small>{startText}</span><span class="sr"> · {tpl ? t('Open the template') : t('Templates')}</span></a>
          </div>
          {#if shortLong && edit?.shortStart}
            <button type="button" class="tplsync" data-short-start onclick={edit.shortStart}><span>{tn(trip.entries.length, 'Short tour: {n} item', 'Short tour: {n} items')}</span><span class="r">{t('Use the day-ride list')}<ChevronRight size={16} aria-hidden="true" /></span></button>
          {/if}
          {#if doubles.length && actions.mergeDoubles}
            <button type="button" class="tplsync" data-merge-doubles onclick={() => actions.mergeDoubles(doubles)}><span>{tn(doubles.length, '{n} piece twice on the list: {names}', '{n} pieces twice on the list: {names}', { names: doubles.slice(0, 3).map((d) => d.name).join(', ') })}</span><span class="r">{t('Merge')}<ChevronRight size={16} aria-hidden="true" /></span></button>
          {/if}
          {#if tplDiff.n && actions.template}
            <button type="button" class="tplsync" data-tpl-sync onclick={actions.template}><span>{tn(tplDiff.n, '{n} change against «{name}»', '{n} changes against «{name}»', { name: tpl.name })}</span><span class="r">{t('Save in the template')}<ChevronRight size={16} aria-hidden="true" /></span></button>
          {/if}
          <!-- v0.42.0 (Noah 2): the onion check, one quiet line under the weather -->
          {@render onion?.((item) => (swapping = { entry: null, item }))}
        </section>
        <!-- L2: the open suggestions on top, marked as open work (below the whole list they got lost). -->
        <!-- v0.40.0 (design check): the weather in ONE place: the open suggestions are the first row
             of the card that shows what the weather brought (alone when it brought nothing yet). -->
        {#snippet reviewRow()}<button type="button" class="tp-fold fold-btn detail-link" class:open-work={openLayers.length > 0} onclick={() => { review = true; window.scrollTo({ top: 0 }); }}><CloudSun size={20} aria-hidden="true" /><span>{t('Review weather suggestions')}</span><span class="r">{#if openLayers.length}<i class="tp-badge hi">{tn(openLayers.length, '{n} open', '{n} open')}</i>{/if}<ChevronRight class="chev" size={20} aria-hidden="true" /></span></button>{/snippet}
        {#if bikeTrip && !edit && !fixed && !(wxRows.length || changeNote || ctxChanged)}{@render reviewRow()}{/if}
        <!-- Noah 4b: the weather changes the list by itself; here is what it brought, each with its reason. -->
        {#if wxRows.length || changeNote || ctxChanged || (bikeTrip && edit)}
          <section class="tp-card wxcard" aria-labelledby="wx-h">
            <h2 id="wx-h"><CloudSun size={20} aria-hidden="true" />{t('Fitted to the weather')}<span class="r">{wxText}</span></h2>
            {#if source}<p class="wxsrc tp-muted tp-small" data-wx-source>{source}</p>{/if}
            {#if bikeTrip && edit}
              <!-- v0.47.1 (Noah c): one tap switches the range (the weather presets) or dry/rain; Undo as for every change. -->
              <div class="tp-chips wxq" role="group" aria-label={t('Quick weather')}>
                {#each WX_PRESETS as p (p.name)}<button type="button" class="tp-chip" aria-pressed={trip.wx?.min === p.min && trip.wx?.max === p.max} onclick={() => edit.wx({ min: p.min, max: p.max })}>{t(p.name)} <small class="num">{p.min}–{p.max}°</small></button>{/each}
                <button type="button" class="tp-chip" aria-pressed={!wet && !noWx(trip.wx)} onclick={() => edit.wx({ rain: 'none' })}>{t('Dry|weather')}</button>
                <button type="button" class="tp-chip" aria-pressed={wet} onclick={() => edit.wx({ rain: 'rain' })}>{t('Rain')}</button>
                <button type="button" class="tp-chip" aria-pressed={noWx(trip.wx)} onclick={() => edit.wx({ min: null, max: null, rain: 'none' })}>{t('No weather|chip')}</button>
              </div>
            {/if}
            {#if bikeTrip && !fixed}{@render reviewRow()}{/if}
            {#if wxRows.length}
              <ul class="wxrows">
                {#each wxRows as e (e.itemId)}
                  <li><span class="nm"><b>{nameOf(itemsById[e.itemId])}{(e.qty || 1) > 1 ? ` × ${e.qty}` : ''}</b><small>{reasons[e.itemId].line}</small></span>{#if ctxRows[e.itemId] && !fixed}<button type="button" class="tp-link" aria-label={t('Undo for {name}', { name: nameOf(itemsById[e.itemId]) })} onclick={() => actions.undoRow(e.itemId)}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button>{/if}</li>
                {/each}
              </ul>
            {/if}
            {#if changeNote}
              <!-- v0.27.0 (PF03): what the last change of the trip did to the list, one Undo for all of it. -->
              <div class="wxfoot"><p class="change-note tp-small" role="status">{t('Changed: {list}', { list: changeNote })}</p><button type="button" class="btn sm" onclick={actions.undoWx} data-explain={t('Undo the whole change')}><Undo2 size={16} aria-hidden="true" />{t('Undo all')}</button></div>
            {:else if ctxChanged}
              <!-- v0.30.1 (Noah A2): a change that brings nothing says so (it used to look like a dead button). -->
              <p class="tp-muted tp-small wxnote" role="status">{trip.wx?.rain === 'rain' || trip.wx?.rain === 'showers' ? t('Nothing on the list changes. Rain gear comes along by itself when it is set to "When it rains" in Gear, or is in a building block named Rain.') : t('Nothing on the list changes with this.')}</p>
            {/if}
          </section>
        {/if}
        {@render suggest?.()}
      </div>
      <div class="right">
        <section class="tp-sec list-head">
          <h2>{t('Packing list')}</h2>
          <div class="list-toolbar">
            <label class="group-control"><select aria-label={t('Group packing list')} bind:value={grouping} onchange={(e) => keepChoice({ view: e.currentTarget.value })} data-pack-view><option value="steps">{t('Steps')}</option><option value="bags">{t('By bags')}</option><option value="category">{t('By category')}</option></select><ChevronDown size={16} aria-hidden="true" /></label>
            <!-- «Packliste per Foto verbessern» F3 (Noah 29.12.2026): the photo tool is visible where the list is, as long as something is still open -->
            {#if !fixed && trip.entries.some((e) => !e.packed)}<a class="tp-link photo-chip" href={`#/me/tools/packphoto?trip=${encodeURIComponent(trip.id)}`} data-pack-photo-chip><Camera size={20} aria-hidden="true" />{t('Tick off by photo')}</a>{/if}
            {#if !fixed}<button class="tp-link add-mat" onclick={() => show('add')} data-add-mat><Plus size={20} aria-hidden="true" />{t('Add material')}</button>{/if}
            <!-- v0.27.0 (Noah 1a): Undo is announced when it appears (a live region). -->
            <span class="undo-live" role="status" aria-live="polite">{#if canUndo}<button class="tp-link undo" onclick={actions.undo}><Undo2 size={20} aria-hidden="true" />{t('Undo')}</button>{/if}</span>
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <details class="list-menu" bind:this={menuEl} use:away onkeydown={(e) => e.key === 'Escape' && closeMenu(e)}><summary aria-label={t('More: other trip, edit trip, templates, print')}><MoreHorizontal size={24} aria-hidden="true" /></summary>
              <div class="list-menu-content" use:inView>
                <label>{t('Open another trip')}<select class="sel" value={trip.id} onchange={(e) => { changeTrip(e.currentTarget.value); menuEl.open = false; }}>{#each trips as tr}<option value={tr.id}>{tr.title}</option>{/each}</select></label>
                <!-- v0.30.1 (Noah N9): the past trips, easy to find next to the trip chooser. -->
                {#if pastN}<a href="#/pack/past">{t('Past trips ({n})', { n: pastN })}</a>{/if}
                <button onclick={menu(actions.newTrip)}>{t('New trip')}</button>
                <!-- TZ-2: a fixed trip: «Wieder öffnen» first; what changes the list or the facts waits for it -->
                {#if fixed}<button class="tz2-reopen" onclick={menu(actions.reopen)}>{t('Reopen')}</button>{/if}{#if fixed && !trip.skipped}<button onclick={menu(actions.notRidden)} data-not-ridden>{t('Not done|item')}</button>{/if}
                <!-- 0.161.0 (Noah H3a): the «Test trip» switch, for every trip (a finished one too) -->
                <button onclick={menu(actions.testTrip)} data-test-trip-toggle>{trip.testTrip === true ? t('Not a test trip') : t('Mark as test trip')}</button>
                {#if !fixed}<button onclick={menu(actions.edit)}>{t('Edit trip')}</button>
                <button onclick={menu(() => show('conditions'))}>{t('Edit trip conditions')}</button>
                <button onclick={menu(() => show('bags'))}>{t('Bags for this trip')}</button>{/if}{#if bikeTrip}{#if !fixed}<button onclick={menu(actions.compare)}>{t('Compare bikes')}</button>{/if}{#if tplHere}<button onclick={menu(actions.template)}>{t('Save as template')}</button>{/if}{/if}
                {#if !fixed}<button onclick={menu(() => show('purposes'))}>{t('Name your bags')}</button>{/if}
                {#if hasPhoto}<button onclick={menu(actions.photo)}>{t('Setup photo')}</button>{/if}
                <a href="#/pack/templates">{t('Templates')}</a>
                <button onclick={() => window.print()}>{t('Print / PDF')}</button><button onclick={actions.share}>{t('Share link')}</button><a href="#/me/ruhig/teilen?open=preview" data-share-preview>{t('Preview as the receiver sees it')}</a>
                {#if !fixed}<button onclick={menu(() => show('ready'))}>{t('Ready check')} {readyCount}/{readyTotal}</button>
                <!-- Paket L2 «Packliste per Foto»: tick the list from one photo of the laid-out gear -->
                <a href={`#/me/tools/packphoto?trip=${encodeURIComponent(trip.id)}`} data-pack-photo>{t('Tick off by photo')}</a>
                {#if stats.packed}<button onclick={actions.resetPacked}>{t('Untick packed items')}</button>{/if}
                <button onclick={actions.skip}>{bikeTrip ? trip.skipped ? t('Riding it after all') : t('Not riding') : trip.skipped ? t('Going after all') : t('Not going')}</button>{/if}
              </div>
            </details>
          </div>
        </section>
        <!-- «Packen lernt» (Noah 30.11.2026 «1a»): suggestions from the last trips of this kind, open, only when there are some -->
        {@render lernt?.()}
        <!-- L9: a trip made without any gear lands here: say so kindly and lead to adding the first item. -->
        {#if !trip.entries.length}
          <!-- v0.127.0 A-U2: the one empty building block -->
          <section class="empty-list" aria-labelledby="empty-list-h">
            {#if fixed}<Empty level={3} headId="empty-list-h" title={t('No packing list for this trip.')} text={t('It was ridden without a list from the app. Reopen it to add one.')} action={{ label: t('Reopen'), onclick: actions.reopen }} />
            {:else}<Empty level={3} headId="empty-list-h" title={t('Your packing list is still empty.')} text={items.length ? t('Pick what you take along from your gear.') : t('Add your first item here; it goes into your gear for every next trip.')} action={{ label: t('Add gear'), onclick: () => show('add') }} action2={example ? { label: t('Use example list'), onclick: useExample } : startersFor(domainOf(trip)).length ? { label: t('See the suggestion list'), onclick: askStarters } : null} />{/if}
          </section>
        {/if}
        <div class="bag-groups blist" class:cols={!phone.matches}>
          {#if worn.n}<WornCard {worn} {itemsById} {reasons} totalG={stats?.onMeG ?? null} range={swapRange} {wardrobeHref} readonly={fixed} onreopen={actions.reopen} onswap={(entry, item) => (swapping = { entry, item })} />{/if}
          {#each groups as group (group.key)}
            {@const Icon = icon(group)}
            {@const full = litresOver(group)}
            {@const near = full ? null : nearFull(group)}
            {@const isOpen = !!opened[group.key]}
            {@const g = groupG(group)}
            {@const miss = groupMissing(group)}
            {@const next = grouping === 'steps' ? nextGroup(groups, group.key) : null}
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <section class="bag-group" class:open={isOpen} aria-label={zoneTitle(group)} ondragover={(e) => { if (grouping === 'bags' && !fixed) e.preventDefault(); }} ondrop={(e) => { if (grouping !== 'bags' || fixed) return; e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) actions.addTo(group.key, id); }}>
              <div class="bag-head-row">
              <button class="bag-heading" aria-expanded={isOpen} aria-controls={`calm-bag-${group.key}`} onclick={() => flip(group.key)}>
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" /><strong>{zoneTitle(group)}</strong>
                <small class="num">{#if full}<i class="tp-badge">{t('over {cap} L', { cap: num(full.cap) })}</i> {/if}{tn(group.entries.length, '{n} item', '{n} items')}{group.entries.length ? ` · ${miss === group.entries.length ? t('not weighed') : (miss ? '~' : '') + formatWeight(g)}` : ''}</small>
                {#if isOpen}<ChevronDown size={20} aria-hidden="true" />{:else}<ChevronRight size={20} aria-hidden="true" />{/if}
              </button>
              <!-- Noah 24.11.2026 «a»: the two arrows move the whole step, so they stand at its heading, not under the items. -->
              {#if grouping === 'steps' && !fixed && stepChoice}
                <span class="step-move" data-step-move>
                  <button type="button" class="tp-icon" onclick={() => keepChoice({ order: moveStep(stepChoice.order, group.step, -1, groups.map((x) => x.step)) })} aria-label={t('Move step up: {name}', { name: zoneTitle(group) })} data-step-up={group.step}><ArrowUp size={16} aria-hidden="true" /></button>
                  <button type="button" class="tp-icon" onclick={() => keepChoice({ order: moveStep(stepChoice.order, group.step, 1, groups.map((x) => x.step)) })} aria-label={t('Move step down: {name}', { name: zoneTitle(group) })} data-step-down={group.step}><ArrowDown size={16} aria-hidden="true" /></button>
                </span>
              {/if}
              </div>
              {#if near}<p class="fill-line"><i class="tp-badge" data-bag-near={group.key}>{near.exact ? t('{pct} % full', { pct: near.pct }) : t('at least {pct} % full', { pct: near.pct })}</i></p>{/if}
              {#if !isOpen && group.entries.length}<p class="preview">{preview(group)}</p>{/if}
              <!-- Packvorschläge nach Wetter und Lieblingsteilen (Noah 24.11.2026 «1-5»): what the weather asks for in this bag and is not packed yet; a tap adds it (Undo), × stops suggesting it -->
              {#if grouping === 'bags' && !fixed && weatherBags[group.key]?.length}
                <p class="wx-bag" data-wx-bag={group.key}>
                  <span class="wx-t"><CloudRain size={16} aria-hidden="true" />{t('For the weather, still to pack here:')}</span>
                  {#each weatherBags[group.key] as w (w.id)}
                    <span class="wx-pick"><button type="button" class="tp-link" data-wx-add={w.id} onclick={() => actions.weatherAdd(group.key, w.id)} aria-label={t('Add {name} for the weather', { name: nameOf(itemsById[w.id]) })}><Plus size={14} aria-hidden="true" />{nameOf(itemsById[w.id])}{#if w.favorite}{' '}<Star size={12} fill="currentColor" aria-hidden="true" />{/if}<small>{w.why}</small></button><button type="button" class="tp-link wx-x" data-wx-skip={w.id} onclick={() => actions.weatherSkip(w.slot)} aria-label={t('Do not suggest {name} again', { name: nameOf(itemsById[w.id]) })}><X size={14} aria-hidden="true" /></button></span>
                  {/each}
                </p>
              {/if}
              <!-- v0.37.0 (Noah 3a): a trip without a bike still on a general bag: a quiet way to the real one. -->
              {#if grouping === 'bags' && group.bag?.pack && !group.bag.real && !fixed}<p class="real-pack"><button type="button" class="tp-link quiet-link" onclick={() => show('bags')}>{t('Choose a real backpack')}</button></p>{/if}
              {#if isOpen}
                <div id={`calm-bag-${group.key}`}>
                  {#if grouping === 'bags' && group.noBag}<p class="calm-error">{t('This trip has no bag here. Move these items or choose a bag in "Bags for this trip".')}</p>{/if}
                  {#if full}<p class="calm-muted">{t('The items with known litres need {need} L; the bag holds {cap} L.', { need: num(full.need), cap: num(full.cap) })}</p>{/if}
                  {#if grouping === 'bags' && volumes?.[group.key]}<p class="calm-muted">{t('{used} of {cap} L', { used: num(volumes[group.key].used), cap: num(volumes[group.key].cap) })}</p>{/if}
                  {#if grouping === 'bags' && heavyHigh(group, itemsById).length}<p class="calm-muted">{t('Heavy item high or far back: move to the frame bag?')}</p>{/if}
                  <ul class="planning-rows">
                    {#each group.entries as entry (entry.itemId)}
                      {@const item = itemsById[entry.itemId]}
                      {@const name = item ? nameOf(item) : entry.itemId}
                      {@const qty = entry.qty || 1}
                      {@const open = itemMenu === entry.itemId}
                      {@const why = reasons[entry.itemId]}
                      {@const ctx = ctxRows[entry.itemId]}
                      <!-- v0.24.1 (Noah 1a): a calm row, name (× n above 1) and weight; a tap opens amount, move and take out.
                           v0.44.1 (AP21): Escape closes the open row and the focus goes back to its button. -->
                      <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
                      <li class="planning-row" class:open class:changed={!!ctx} class:has-why={!!why?.line} draggable={grouping === 'bags' && !phone.matches && !fixed} ondragstart={(e) => { e.dataTransfer.setData('text/plain', entry.itemId); e.dataTransfer.effectAllowed = 'copyMove'; }} onkeydown={(e) => { if (e.key === 'Escape' && open) { e.preventDefault(); itemMenu = null; e.currentTarget.querySelector('.row-main')?.focus(); } }}>
                        <GripVertical class="drag-handle" size={20} aria-hidden="true" />
                        <!-- TZ-2: a fixed list: the row only to read (no amount, move or take out) -->
                        <svelte:element this={fixed ? 'div' : 'button'} class="row-main" class:ro={fixed} {...(fixed ? {} : { 'aria-label': t('Amount, move or take out: {name}', { name }), 'aria-describedby': why?.line || why?.note ? `calm-r-${entry.itemId} calm-w-${entry.itemId}` : `calm-w-${entry.itemId}`, 'aria-expanded': open, 'aria-controls': `calm-act-${entry.itemId}`, onclick: () => (itemMenu = open ? null : entry.itemId) })}>
                          <span class="item-name"><ItemThumb {item} size={28} slot={photoSlot} /><span>{name}</span>{#if qty > 1}{' '}<span class="item-qty">× {qty}</span>{/if}{#if why?.line || why?.note}<small class="carry-hint row-reason" id={`calm-r-${entry.itemId}`}>{why.line}{#if why.note}{#if why.line}<br />{/if}{t('Note: {text}', { text: why.note })}{/if}</small>{/if}{#if carry.has(entry.itemId)}<small class="carry-hint">{t('Buy {name} on the way?', { name })}</small>{/if}</span>
                          <span class="item-weight" id={`calm-w-${entry.itemId}`}>{#if item?.weightG == null}<i class="tp-badge">{t('not weighed')}</i>{:else}{formatWeight(item.weightG * qty)}{/if}</span>
                          {#if !fixed}<ChevronDown class="row-chevron" size={20} aria-hidden="true" />{/if}
                        </svelte:element>
                        <!-- P3 «Warum? und Regeln» (RG1, 2a: always visible): the rule behind the reason line -->
                        {#if why?.line}<button type="button" class="tp-link why-btn" aria-label={t('Why is {name} on the list?', { name })} aria-haspopup="dialog" onclick={() => (whyId = entry.itemId)} data-why={entry.itemId}>{t('Why?')}</button>{/if}
                        {#if ctx && !fixed}<p class="row-ctx"><i class="tp-badge">{changedText(entry.itemId)}</i><button type="button" class="tp-link" aria-label={t('Undo for {name}', { name })} onclick={() => actions.undoRow(entry.itemId)}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button></p>{/if}
                        {#if open && !fixed}<div class="item-actions" id={`calm-act-${entry.itemId}`}>
                          <div class="amount" role="group" aria-label={t('Amount for {name}', { name })}><button aria-label={t('One less {name}', { name })} disabled={qty <= 1} onclick={() => actions.qty(entry.itemId, qty - 1)}><Minus size={16} /></button><span>{qty}</span><button aria-label={t('One more {name}', { name })} disabled={qty >= 20} onclick={() => actions.qty(entry.itemId, qty + 1)}><Plus size={16} /></button></div>
                          <label>{t('Move to')}<select class="sel" aria-label={t('Move {name} to', { name })} value={entry.slot} onchange={(e) => actions.move(entry.itemId, e.currentTarget.value)}>{#each targets as tg}<option value={tg.key}>{trip.purpose?.[tg.key] || t(tg.zone.name)}</option>{/each}{#if !targets.some(t => t.key === entry.slot)}<option value={entry.slot}>{entry.slot}</option>{/if}</select></label>
                          <button class="text-button" onclick={() => { actions.remove(entry.itemId); itemMenu = null; }}>{t('Take out')}</button>
                          <!-- Impeccable Kleider 29.12.2026 F6: a piece of clothing in a bag swaps here as it does under «On me» -->
                          {#if isClothing(item)}<button class="text-button" data-row-swap={entry.itemId} onclick={() => { swapping = { entry, item }; itemMenu = null; }}>{t('Swap {name}', { name })}</button>{/if}
                          <!-- v0.27.0 (Noah 1a, PF02): the alternative stays reachable after the automatic apply. -->
                          {#each why?.alts ?? [] as alt (alt)}<button class="text-button" onclick={() => { actions.swap(why.slot, entry.itemId, alt); itemMenu = null; note = t('{old} swapped for {new}. Undo is at the top of the list.', { old: name, new: nameOf(itemsById[alt]) }); }}>{t('Swap for {name}', { name: nameOf(itemsById[alt]) })}</button>{/each}
                          {#if item?.note && !why?.note}<p>{item.note}</p>{/if}
                        </div>{/if}
                      </li>
                    {:else}<li class="empty-bag"><p>{t('This bag is still empty.')}</p></li>{/each}
                  </ul>
                  {#if grouping === 'steps'}
                    <p class="step-nav" data-step-nav>
                      {#if next}<button type="button" class="tp-link next-step" onclick={() => goNext(group.key, next.key)} data-step-next>{t('Next: {step}', { step: zoneTitle(next) })} ›</button>{/if}
                    </p>
                  {/if}
                  {#if !fixed}<p class="addrow"><button class="tp-link" onclick={() => { zoneKey = grouping === 'bags' && targets.some((x) => x.key === group.key) ? group.key : targets[0]?.key; show('add'); }}><Plus size={16} aria-hidden="true" />{t('Add an item')}</button></p>{/if}
                  {#if grouping === 'bags' && group.key !== 'body' && group.key !== 'mounted'}{#if !fixed}<BagWeigh {trip} slot={group.key} calcG={groupG(group)} missing={groupMissing(group)} bagG={group.bag ? containerWeight(group.bag, itemsById) : null} onsave={onlist ? (weighed) => onlist((cur) => ({ ...cur, weighed })) : null} />{/if}<BagShot {trip} slot={group.key} name={zoneTitle(group)} />{#if group.entries.length}<p class="addrow"><button type="button" class="tp-link" onclick={() => (labelFor = group)} data-bag-label-open><Tag size={16} aria-hidden="true" />{t('Label of the bag')}</button></p>{/if}{/if}
                </div>
              {/if}
            </section>
          {/each}
        </div>
        <div class="folds">
          <details class="tp-fold weight-details"><summary><Weight size={20} aria-hidden="true" /><span>{t('Weight')}</span><span class="r num">{t('Base')} {stats.baseMissing ? '~' : ''}{kg(stats.baseG)}{#if stats.unweighed}<i class="tp-badge">{t('{n} not weighed', { n: stats.unweighed })}</i>{/if}<ChevronRight class="chev" size={20} aria-hidden="true" /></span></summary>
            <div class="in"><div class="weight-grid"><div><span>{t('Base')}</span><Sum g={stats.baseG} missing={stats.baseMissing} /></div><div><span>{t('On you')}</span><Sum g={stats.wornG} missing={stats.wornMissing} /></div><div><span>{t('Food and water')}</span><Sum g={stats.consumablesG} missing={stats.consumablesMissing} /></div><div><span>{t('Items')}</span><b>{stats.count}</b></div></div>{@render moreWeights?.()}{#if bikeTrip && stats.zones.some((z) => z.worn)}<p class="tp-muted tp-small">{t('Back and Hip count to On you, not to the bike or the wheels.')}</p>{/if}<p class="tp-muted tp-small">{stats.unweighed ? t('{n} weights missing · displayed weights are known values.', { n: stats.unweighed }) : t('All material weights are recorded.')}</p></div>
          </details>
        </div>
      </div>
    </div>
    <!-- Tourenplanung (Noah 30.11.2026 «4a»): the page follows the five questions: route (here), time and weather (conditions), packing
         (the bike with its bags, the list, the weight), food and light, ready. Weight, stages and notes of the plan follow the list -->
    {#if planTop}
      <div class="plan-top plan-rest">
        <div class="pcol">
          {#if trip.entries.length}<WeightCard {trip} {stats} {itemsById} onweigh={fixed ? null : weighNow} ongoal={fixed ? null : actions.goal} onlighter={fixed ? null : actions.lighter} />{/if}
          {#if hasStages(trip)}<StagesCard {trip} onchange={edit ? onstages : null} onplan={edit && !trip.nonstop ? openEtappen : null} />{/if}
          <!-- the rest of the planning cards sit in the groups of «More about this trip» below the packing list (PackMore) -->
          <!-- Planungs-Notizen (IS 246–249): what comes to mind while planning; «Daraus wird …» -->
          <PlanNotesCard {trip} {bike} {fixed} />
        </div>
      </div>
    {:else}
      <PlanNotesCard {trip} {bike} {fixed} />
    {/if}
    </div>
    <!-- Tourenplanung (Noah 30.11.2026 «5a»): food, light and power in one card, the answer first; without the snippet the two lines stand as before -->
    {#if reicht}{@render reicht()}{:else}
      {#if power}<PowerLine {trip} {items} />{/if}
      {#if bikeTrip}<FoodLine {trip} {items} />{/if}
    {/if}
    <!-- Rennplanung (Noah 10.12.2026 «3»): the lists of the race planning, also when the card above has nothing to say -->
    {#if bikeTrip}<PlanungLine {trip} />{/if}
    {#if bikeTrip}<LackedLine {trip} /><LackedLine {trip} kind="excess" />{/if}
    <!-- v0.47.0 (Noah 8 a+b): the focal point of a bike trip: the drawing with the bag weights, or the setup photo -->
    <!-- Persönliches Lernen Idee 1 (Noah 04.11.2026 «1a»): the guess for a bike tour -->
    {#if bikeTrip}<ExpectPick {trip} {fixed} />{/if}
    <!-- Persönliches Lernen Idee 5 (Noah 04.11.2026 «5a»): a recipe that worked, next to this tour -->
    {#if bikeTrip}<RecipePick {trip} {fixed} />{/if}
    <!-- Tourenplanung (Noah 30.11.2026 «4a»): «Ready to go?» (Tour-Ampel, Noah 05.11.2026 Touren 3a) is the last of the five questions, at the end of the page;
         how far it is stands as a mark in the row of chips at the top. The sentence «Alles bleibt änderbar» stays inside it (Noah 24.11.2026 «1-5a») -->
    {#if ampel.length && !fixed && !over}<TourAmpel rows={ampel} onact={onampel} open={ampelOpen} ontemplate={bikeTrip ? actions.template : null} stays={bikeTrip ? t('Everything stays changeable until you set off.') : t('Everything stays changeable until you leave.')} />{/if}
    <!-- Gesamttest 20.10 Design / UI-Grundlagen (idea 1): the tip of the day -->
    <TipLine page="pack" name={t('Pack')} />
    <PackMore {trip} {jumpBefore} weather={gWeather} before={gBefore} others={gOthers} easier={gEasier} learn={gLearn} />
  {/if}
  {#if note && sheet !== 'add'}<p class="calm-status" role="status">{note}</p>{/if}
</div>

{#if jumpSheet}
  <!-- Tour-Seite: Hauptsache zuerst: every jump mark of the page, in the order the page shows them -->
  <dialog use:backClose class="calm-sheet jump-sheet" bind:this={jumpEl} onclose={() => (jumpSheet = false)} aria-labelledby="jump-sheet-h" data-jump-sheet>
    <header><h2 id="jump-sheet-h">{t('On this page')}</h2><button class="text-button" onclick={() => jumpEl.close()}>{t('Close')}</button></header>
    <ul class="jump-all">
      {#each jumps as j (j.key)}<li><button type="button" data-jump-all-to={j.key} onclick={() => jumpFrom(j.key)}>{j.label}<ChevronRight size={16} aria-hidden="true" /></button></li>{/each}
    </ul>
  </dialog>
{/if}

{#if labelFor}{#await import('./BagLabel.svelte') then m}<m.default {trip} title={zoneTitle(labelFor)} entries={labelFor.entries} {itemsById} onclose={() => (labelFor = null)} />{:catch}{/await}{/if}

{#if swapping}
  {@const from = swapping.item}
  <SwapSheet {trip} item={from} {items} memory={swapMemory} range={swapRange} rain={swapRain} {wardrobeHref} places={targets.filter((x) => x.key !== 'body').map((x) => ({ key: x.key, name: trip.purpose?.[x.key] || (x.bag ? bagName(x.bag.name) : t(x.zone.name)) }))} onmove={(slot) => actions.move(from.id, slot)} onpick={(to) => actions.swapWear(from.id, to)} ontakeoff={() => actions.takeOff(from.id)} onclose={() => (swapping = null)} />
{/if}

{#if whyId && itemsById[whyId]}
  <WhySheet item={itemsById[whyId]} reason={reasons[whyId]} onclose={() => (whyId = null)} />
{/if}

{#if openAsk}
  <dialog use:backClose class="calm-sheet ask-sheet" bind:this={askEl} onclose={() => (openAsk = false)} aria-labelledby="calm-ask-h">
    <header><h2 id="calm-ask-h">{tn(openLayers.length, '{n} suggestion still open', '{n} suggestions still open')}</h2></header>
    <p>{tn(openLayers.length, '{names} is not on the list yet.', '{names} are not on the list yet.', { names: openNames })}</p>
    <footer><button class="primary" onclick={decideNow}>{t('Decide now')}</button><button class="text-button" onclick={packWithout}>{tn(openLayers.length, 'Pack without it', 'Pack without them')}</button></footer>
  </dialog>
{/if}

{#if sheet}
  <dialog use:backClose class="calm-sheet" bind:this={sheetEl} onclose={() => { sheet = null; note = ''; }} aria-labelledby="calm-sheet-h">
    <header><h2 id="calm-sheet-h">{sheet === 'add' ? t('Add material') : sheet === 'conditions' ? t('Edit trip conditions') : sheet === 'bags' ? t('Bags for this trip') : sheet === 'purposes' ? t('Name your bags') : t('Ready check')}</h2><button class="text-button" onclick={() => sheetEl.close()}>{t('Close')}</button></header>
    {#if sheet === 'add'}
      <label class="add-target">{t('Adding to')}<select class="sel" aria-label={t('Adding to')} bind:value={zoneKey}>{#each targets as tg}<option value={tg.key}>{trip.purpose?.[tg.key] || (tg.bag ? bagName(tg.bag.name) : t(tg.zone.name))}</option>{/each}</select></label>
      {@render picker(add, addMany)}
      <!-- v0.24.1 (Noah 6a): what was added is said inside the sheet (the page behind it is inert). -->
      {#if note}<p class="calm-status" role="status">{note}</p>{/if}
    {:else}{@render settings(sheet)}{/if}
    <footer><button class="primary" onclick={() => sheetEl.close()}>{t('Done')}</button>{#if sheet === 'conditions' && bikeTrip}<button class="text-button" onclick={() => { sheetEl.close(); review = true; }}>{t('Review weather suggestions')}</button>{/if}</footer>
  </dialog>
{/if}

{#if etappenOpen && trip.route?.km}<EtappenFenster {trip} onchange={onroute} focus={etappenFocus} onclose={() => (etappenOpen = false)} />{/if}

<style>
  .left, .right { min-width: 0; }
  .plan-top { display: grid; gap: var(--sp-5); margin: 0 0 var(--sp-5); }
  .pcol { display: grid; gap: var(--sp-5); align-content: start; min-width: 0; }
  /* Impeccable Planen 1: the core line and the jump marks under the step bar; they wrap, never scroll sideways */
  .core { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; margin: 0 0 16px; min-width: 0; }
  .core-l { flex: 1 1 280px; min-width: 0; margin: 0; color: var(--ink); font-weight: 500; overflow-wrap: break-word; }
  .core-tail { display: grid; gap: 0; margin: 0 0 var(--sp-3); }
  .core-tail:not(:has(*)) { display: none; }
  .core-pack { justify-self: start; padding-inline: 0; }
  p.core-pack { display: flex; align-items: center; gap: var(--sp-2); margin: 0; color: var(--ink-2); font-size: var(--fs-small); }
  .core-m { flex: 1 1 100%; margin: 0; color: var(--ink-2); font-size: var(--fs-small); }
  .core-miss[aria-expanded='true'] { border-color: var(--line-strong); color: var(--ink); }
  .core-miss[aria-expanded='true'] :global(.core-miss-a) { transform: rotate(90deg); }
  .core-all { display: inline-flex; align-items: center; gap: 2px; color: var(--ink); }
  /* one quiet line before the list: the weather and the onion; a tap goes to the conditions below the list */
  .core-w { display: flex; width: 100%; align-items: center; gap: 8px; min-height: var(--tap); padding: 0; border: 0; background: none; color: var(--ink-2); font: inherit; font-size: var(--fs-small); text-align: left; cursor: pointer; }
  .core-w span { flex: 1; min-width: 0; overflow-wrap: break-word; }
  .core-w :global(svg) { flex: none; color: var(--ink-3); }
  @media (hover: hover) { .core-w:hover { color: var(--ink); } }
  .jump-sheet { max-width: 460px; }
  .jump-all { list-style: none; margin: 0; padding: 0; display: grid; }
  .jump-all li + li { border-top: 1px solid var(--line); }
  .jump-all button { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: var(--tap-m); padding: 6px 2px; border: 0; background: none; color: var(--ink); font: 500 var(--fs-body) var(--font-body); text-align: left; cursor: pointer; }
  .core-j { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
  .core-j :global(.core-a) { flex: none; color: var(--ink-3); }
  /* the line «Abschnitte» follows right under the chip row on a phone: no extra gap between them (Handy-Dichte-Wächter #/pack@330) */
  @media (max-width: 899px) { .core:not(.alone) { margin-bottom: 4px; } }
  /* Noah 27.12.2026 «4a» (replaces 24.12.2026 point 3, the swiped line): on a phone the chips break into a second row, so none is cut off at the edge («Essen und Lic…») */
  @media (max-width: 899px) {
    .core-j { flex: 1 1 100%; max-width: 100%; flex-wrap: wrap; }
    .core-j :global(.tp-chip) { flex: 1 1 auto; justify-content: center; white-space: nowrap; } /* the chips fill their rows, so no row stays half empty (Handy-Dichte-Wächter) */
  }
  .core-c { padding: 6px 11px; border-color: var(--line); color: var(--ink-2); font-size: var(--fs-small); }
  @media (hover: hover) { .core-c:hover { border-color: var(--line-strong); color: var(--ink); } }
  /* Paket E CI (D6 «Handy quer»): a phone turned sideways keeps the band compact, as with the crumb and the kicker;
     the core line and its jump marks show again upright and on a computer (the same numbers stand at the list and the weight) */
  .core.alone { display: none; }
  @media (max-height: 500px) {
    .core:not(.alone) { display: none; }
    .core.alone { display: flex; margin: 0 0 8px; }
    .core.alone .core-c { min-height: var(--tap); }
  }
  @media (min-width: 900px) { .plan-top { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); } }
  .cond { padding: 6px; }
  .cgrid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 4px; }
  .cell { display: flex; gap: 10px; align-items: center; min-height: var(--row); padding: 8px 10px; border: 0; border-radius: 8px; background: none; color: var(--ink); font: 500 var(--fs-body)/1.25 var(--font-body); text-align: left; text-decoration: none; cursor: pointer; min-width: 0; overflow-wrap: break-word; }
  .cell:nth-child(-n + 2) { border-bottom: 1px solid var(--line); border-radius: 8px 8px 0 0; }
  .cell :global(svg) { color: var(--ink-3); flex: none; }
  /* TZ-2: a fixed trip's conditions and rows are to read: no hover, no hand */
  .cell.ro, .calm-pack :global(.row-main.ro) { cursor: default; }
  @media (hover: hover) { .cell.ro:hover, .calm-pack :global(.row-main.ro:hover) { background: none; } }
  .cell small { display: block; font-size: var(--fs-tiny); font-weight: 400; color: var(--ink-3); }
  @media (hover: hover) { .cell:hover { background: var(--paper-2); } }
  .cfoot { margin: 4px 10px 6px; }
  /* «Aus Vorlage»: one quiet row under the conditions when the list differs from its template */
  .tplsync { display: flex; width: 100%; align-items: center; gap: 10px; min-height: var(--row); margin-top: 4px; padding: 8px 10px; border: 0; border-top: 1px solid var(--line); border-radius: 0 0 8px 8px; background: none; color: var(--ink-2); font: 400 var(--fs-small)/1.3 var(--font-body); text-align: left; cursor: pointer; }
  .tplsync > span:first-child { flex: 1; min-width: 0; overflow-wrap: break-word; }
  .tplsync .r { display: inline-flex; align-items: center; gap: 2px; color: var(--hi); font-weight: 600; }
  @media (hover: hover) { .tplsync:hover { background: var(--paper-2); } }
  /* v0.47.1 (Noah b): a day ride shows two or three cells; a lone last cell takes the whole row. */
  .cgrid.three .cell:nth-child(-n + 2) { border-bottom: 1px solid var(--line); }
  .cgrid.three .cell:nth-child(3) { grid-column: 1 / -1; border-bottom: 0; }
  .cgrid.odd .cell { border-bottom: 0; border-radius: 8px; }
  .wxsrc { margin: 2px 0 0 26px; }
  .wxq { margin: 10px 0 0; gap: 6px; }
  .wxq small { color: inherit; opacity: 0.8; }
  .wxrows { list-style: none; margin: 8px 0 0; padding: 0; }
  .wxrows li { display: flex; align-items: center; gap: 12px; min-height: var(--tap-m); padding: 6px 0; border-top: 1px solid var(--paper-2); }
  .wxrows li:first-child { border-top: 0; }
  .wxrows .nm { flex: 1; min-width: 0; overflow-wrap: break-word; }
  .wxrows b { font-weight: 600; }
  .wxrows small { display: block; color: var(--ink-3); font-size: var(--fs-small); }
  .wxfoot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--paper-2); }
  .wxfoot p { margin: 0; flex: 1 1 200px; overflow-wrap: break-word; }
  .wxnote { margin: 8px 0 0; }
  .list-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
  .list-head h2 { flex: 1 1 auto; }
  .list-toolbar { display: flex; margin-left: auto; justify-content: flex-end; align-items: center; gap: 4px 16px; flex-wrap: wrap; }
  .group-control { position: relative; display: inline-flex; align-items: center; }
  .group-control select { appearance: none; background: none; border: 0; font: 400 var(--fs-small) var(--font-body); color: var(--ink-3); min-height: var(--tap); padding: 10px 22px 10px 0; cursor: pointer; }
  .group-control :global(svg) { position: absolute; right: 0; pointer-events: none; color: var(--ink-3); }
  .undo-live { display: contents; }
  .blist { display: grid; gap: 10px; }
  .blist.cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bag-group { background: var(--paper); border: 1px solid var(--card-line); border-radius: var(--radius-card); box-shadow: var(--card-shadow); padding: 4px 14px 8px; min-width: 0; }
  .blist.cols .bag-group.open { grid-column: 1 / -1; }
  .bag-heading { display: flex; align-items: center; gap: 12px; width: 100%; min-height: var(--tap-m); padding: 4px 0; border: 0; background: none; color: var(--ink); text-align: left; font: 600 var(--fs-body) var(--font-body); cursor: pointer; }
  .bag-heading :global(svg) { color: var(--ink-3); flex: none; }
  .bag-heading strong { font-weight: 600; min-width: 0; overflow-wrap: break-word; }
  .bag-heading small { margin-left: auto; font-size: var(--fs-small); font-weight: 400; color: var(--ink-3); white-space: nowrap; }
  /* v0.45.1 (G004): "14 items · 1.87 kg" goes under the bag's name when both do not fit; v0.76.0: on
     every width, since two bag columns next to the sidebar can be as narrow as a small phone */
  .bag-heading { flex-wrap: wrap; row-gap: 0; }
  .bag-heading strong { flex: 1 1 auto; }
  .preview { margin: 0 0 4px 32px; font-size: var(--fs-small); line-height: 1.5; color: var(--ink-2); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: break-word; }
  .fill-line { margin: 0 0 4px 32px; }
  .addrow { margin: 4px 0 0 32px; }
  .bag-head-row { display: flex; align-items: center; gap: 4px; }
  .bag-head-row .bag-heading { flex: 1 1 auto; width: auto; min-width: 0; }
  .step-move { display: inline-flex; flex: none; }
  .step-move .tp-icon { display: inline-flex; align-items: center; justify-content: center; min-width: 40px; min-height: var(--tap); border: 0; background: none; color: var(--ink-2); cursor: pointer; border-radius: var(--r-s, 8px); }
  .step-move .tp-icon :global(svg) { color: inherit; }
  .step-nav { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 4px 0 0 32px; }
  .step-nav .tp-link { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); }
  .real-pack { margin: 0 0 4px 32px; }
  /* «Fürs Wetter noch in diese Tasche»: one calm line under the bag title; every tap target 44 px */
  .wx-bag { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; margin: 0 0 6px 32px; color: var(--ink-2); font-size: var(--fs-small); }
  .wx-t { flex: 1 0 100%; display: inline-flex; align-items: center; gap: 6px; }
  .wx-pick { display: inline-flex; align-items: center; }
  .wx-pick .tp-link { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); padding: 0 6px; }
  .wx-pick small { color: var(--ink-3); }
  .wx-pick .wx-x { padding: 0 8px; color: var(--ink-3); }
  .quiet-link { font-size: var(--fs-small); color: var(--ink-2); min-height: var(--tap); }
  /* P3 (RG1): «Why?» sits right of the row; amount, move and the change line take the whole width below */
  .planning-row.has-why { display: flex; flex-wrap: wrap; align-items: flex-start; }
  .planning-row.has-why > .row-main { flex: 1 1 0; width: auto; min-width: 0; }
  .planning-row.has-why > .row-ctx, .planning-row.has-why > .item-actions { flex: 1 1 100%; }
  .why-btn { flex: none; align-self: center; min-width: 44px; min-height: var(--tap); padding: 0 4px; font-size: var(--fs-small); color: var(--ink-2); }
  .row-ctx { display: flex; align-items: center; gap: 10px; margin: -6px 0 6px 8px; }
  .folds { margin-top: 10px; }
  .fold-btn { display: flex; align-items: center; gap: 12px; width: 100%; min-height: var(--row); padding: 6px 16px; color: var(--ink); font: 500 var(--fs-body) var(--font-body); text-align: left; cursor: pointer; }
  .fold-btn :global(svg:first-child) { color: var(--ink-3); flex: none; }
  .fold-btn .r { margin-left: auto; display: flex; align-items: center; gap: 8px; color: var(--ink-3); }
  .left > .fold-btn { margin-top: 10px; }
  /* v0.40.0 (Noah 6a): open work shows as the badge's small dot, not an orange frame. */
  .wxcard .fold-btn { margin: 10px 0 2px; border-radius: 8px; min-height: var(--tap-m); padding: 4px 12px; }
  .empty-list { margin: 0 0 10px; }
  .ask-sheet { max-width: 520px; }
  .ask-sheet > header { margin-bottom: 12px; }
  .ask-sheet > p { margin: 0; overflow-wrap: break-word; }
  @media (max-width: 719px) {
    .cell { font-size: var(--fs-small); padding: 8px 6px; gap: 8px; }
    .list-toolbar .add-mat { display: none; }
  }
  /* Tour-Seite: Hauptsache zuerst (Noah 24.11.2026 «1-5a»): on every screen the packing list comes first; a phone shows the conditions
     under it, a computer beside it (Impeccable 20.10.2026 P4: the wide column on the left, the conditions on the right) */
  @media (min-width: 900px) {
    .tp-grid2 > .right {
      order: -1;
    }
  }
  /* Tourenplanung (Noah 30.11.2026 «4a»): below 900 px the cards stand in one column in the order of the five questions:
     route, the conditions (time and weather), the bike with its bags, the packing list, then weight, stages and notes */
  @media (max-width: 899px) {
    .flow { display: flex; flex-direction: column; }
    .flow .plan-top, .flow .tp-grid2, .flow .pcol { display: contents; }
    .flow :global(.es) { order: 0; }
    .flow :global(.rc) { order: 1; }
    .flow .core-tail { order: 1; } /* after the route (same order, later in the page), before the conditions */
    .flow :global(.tw) { order: 2; }
    .flow .left { order: 3; }
    .flow :global(.tbike) { order: 4; }
    .flow .right { order: 5; }
    .flow :global(.wc) { order: 6; }
    .flow :global(.sc) { order: 7; }
    .flow :global(.pn) { order: 8; }
    .flow :global(.es), .flow :global(.rc), .flow :global(.tw), .flow :global(.tbike), .flow :global(.wc), .flow :global(.sc), .flow :global(.pn) { margin-bottom: var(--sp-5); }
  }
  @media (min-width: 900px) {
    .tp-grid2 {
      grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    }
    .tp-grid2 > .left {
      position: sticky;
      top: var(--sp-4);
    }
  }
</style>
