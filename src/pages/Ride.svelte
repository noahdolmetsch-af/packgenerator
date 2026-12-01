<script>
  import PasstHier from '../lib/ui/PasstHier.svelte'; // «Wegweiser statt Katalog» PR 2
  import SpeakButton from '../lib/ui/SpeakButton.svelte'; // «Diktat» (Noah 19.10.2026 «5a»)
  import InputBar from '../lib/eingabe/InputBar.svelte'; // «Eingaben überall» (Noah 26.10.2026): voice note, photo, place, templates
  import InputsView from '../lib/eingabe/InputsView.svelte';
  import { cleanInputs, hasInputs } from '../lib/eingabe/inputs.js';
  import { appendSpoken } from '../lib/speak.js';
  import { askDelete, deleteWithUndo } from '../lib/ui/ask.js'; // «Rückmeldungen» 19.10.2026: the app's own question, then 4 s «Undo»
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import { localDay } from '../lib/localday.js';
  import Skeleton from '../lib/ui/Skeleton.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import PageHead from '../lib/ui/PageHead.svelte';
  import ZukunftHinweis from '../lib/lernen/ZukunftHinweis.svelte'; // Paket M #258
  /**
   * On the way (v0.29.0, Noah 1a, 7a, 8a; was "Ride day", v0.18.0): what do I need NOW? The block of
   * the hour on top ("Now"): what to wear, eat, drink, and light. Quick notes for the debrief in two taps
   * ("Was missing", "Not needed", "Broken" go straight into it). The whole day in blocks, the weather hour
   * by hour, the route and "What is where" fold into rows.
   * (v0.18.0, answers 1a-8a): the screen for the day on the bike. Big text, readable in
   * the sun. What is in which bag (answer 2b: the list of all bags, no search), the day's stage with
   * its elevation profile (4a and 4b), the weather hour by hour at the start and the finish,
   * and notes that go into the debrief. Works offline with what was saved last.
   */
  import { liveQuery } from 'dexie';
  import { t, tn, num, locale, nameOf, lang } from '../lib/i18n.svelte.js';
  import { wetHour } from '../lib/rainlimit.svelte.js';
  import { db } from '../lib/db.js';
  import { tripEat } from '../lib/unterwegs/essen.js';
  import { nextTrip } from '../lib/debrief.js';
  import { tripStats, touched } from '../lib/trips.js';
  import { tripSlot } from '../lib/sets.js';
  import { ageText, FORECAST_DAYS } from '../lib/weather.js';
  import Profile from '../lib/ui/Profile.svelte';
  import { paceOf, PACE_KEY } from '../lib/pace.js';
  import { loadWerte } from '../lib/review/actdata.js';
  import { paceFor, usualSurface } from '../lib/review/werte.js';
  import { blockPlan, eveningPlan } from '../lib/blockplan.js';
  import { abendShows } from '../lib/unterwegs/abendblick.js'; // «Abendblick» (Noah 23.11.2026 «G2»)
  import { FUEL_KEY, fuelForTrip } from '../lib/fuel.js';
  import { chargeList, chargeCount } from '../lib/charge.js';
  import ChargeList from '../lib/trip/ChargeList.svelte';
  import { dayIndex, addTime, planHours, stage, stageCount, isNonstop, blocks, blockHours, dayProfile, placeName, fetchHourly, rideHours, wxSummary, DEFAULT_START, onTripDay, startNow, openRideOf } from '../lib/ride.js';
  import { openRecording, startRecording } from '../lib/spur/recorder.svelte.js';
  import { newNote, tripNotes, DEBRIEF_KINDS, noteToDebrief, dropNoteFromDebrief } from '../lib/notes.js';
  import { newDebrief } from '../lib/debrief.js';
  import { homeOf } from '../lib/dayride.js';
  import { sunTimes } from '../lib/blockplan.js';
  import { nightName } from '../lib/context.js';
  import { isInventory } from '../lib/gear.js';
  import TripBand from '../lib/trip/TripBand.svelte';
  import QuickLinks from '../lib/ui/QuickLinks.svelte';
  import BaseCheck from '../lib/trip/BaseCheck.svelte';
  import { openTrip, newTrip } from '../lib/nav.js';
  import { mainStep, packedAll, canReopen, daysFrom, endNeedsAsk, goDayOf, tripPhase } from '../lib/phase.js';
  import { endTrip as endTripNow, reopenTrip } from '../lib/trip/ending.js';
  import EndTripSheet from '../lib/trip/EndTripSheet.svelte';
  import '../lib/trip/trip.css';
  import '../lib/unterwegs/unterwegs.css';
  import MoreActions from '../lib/ui/MoreActions.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import { tick } from 'svelte';
  import Woanders from '../lib/sk/Woanders.svelte'; // SK X11 + X16 (SKX4)
  import { windyUrl, bikeShopsUrl } from '../lib/sk/links.js';
  import KomootRow from '../lib/komoot/KomootRow.svelte'; // SN1b «Tour aus komoot»
  import UsedCard from '../lib/tourenb/UsedCard.svelte'; // Idee 58 (Touren b): count what is used up on the way
  import SpurCard from '../lib/spur/SpurCard.svelte'; // Paket S «Reise-Spur»: «Hier bin ich», «Aufzeichnen», the tour map
  import { komootSport } from '../lib/komoot.js';
  import { domainOf } from '../lib/domains.js';
  // Paket K «Unterwegs» (Noah 19.10.2026): the helpers load only when this page shows them (main.js stays small)
  import { setGloveAuto, glove, setGlove } from '../lib/unterwegs/handschuh.svelte.js';
  import { autoGlove, MODES as GLOVE_MODES } from '../lib/unterwegs/handschuh.js';
  import { House, Gauge, FileText, Hand, Droplets, Sparkles, FileCog, Navigation, HeartHandshake, Bike, Sunrise, ListChecks } from '@lucide/svelte';
  import { morningDue } from '../lib/haustuer/haustuer.js';
  import NextShop from '../lib/unterwegs/NextShop.svelte'; // «Alles fertig»: the next shop in the Live map button
  import MorningList from '../lib/schnellpacken/MorningList.svelte'; // Paket SP «Schneller packen»
  import DoorCheck from '../lib/probe/DoorCheck.svelte'; // Paket B part 3: last look at the door
  import RideDoor from '../lib/haustuer/RideDoor.svelte'; // Paket W «Von der Haustür bis zurück»: plan B and check-in
  import { Shirt, Utensils, Droplet, Lightbulb, Pencil, ArrowRight, ArrowLeft, Clock, CloudSun, Search, Route as RouteIcon, ChevronRight, Plus, Minus, X, Mic, Moon, BedDouble, MapPin, Flag, Siren } from '@lucide/svelte';

  const tripsQ = liveQuery(() => db.trips.toArray());
  const itemsQ = liveQuery(() => db.items.toArray());
  const bagsQ = liveQuery(() => db.containers.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const notesQ = liveQuery(() => db.notes.toArray());
  // v0.19.0: your pace from your rides (Debrief → Your pace), else the standard guess.
  const paceQ = liveQuery(() => db.settings.get(PACE_KEY));
  // SN2+ SN2h (answer 4b): the bike's own pace on its surface from 5 rides, else the rule
  const werteQ = liveQuery(() => loadWerte(db));

  const today = localDay();
  const trips = $derived($tripsQ ?? []);
  // The trip open in Pack on this device, else the next one.
  const chosen = (() => {
    try {
      return localStorage.getItem('pack.currentTrip');
    } catch {
      return null;
    }
  })();
  const trip = $derived(trips.find((t) => t.id === chosen && t.startDate) ?? nextTrip(trips, today) ?? trips.find((t) => t.id === chosen) ?? null);
  const items = $derived($itemsQ ?? []);
  const itemsById = $derived(Object.fromEntries(items.map((i) => [i.id, i])));
  const bike = $derived(trip ? ($bikesQ ?? []).find((b) => b.id === trip.bikeId) ?? null : null);
  const pace = $derived(paceFor(paceOf($paceQ?.value), $werteQ?.grid ?? [], trip?.bikeId ?? null, bike ? usualSurface(bike, $werteQ?.rides ?? []) : null));
  const stats = $derived(trip ? tripStats(trip, items, $bagsQ ?? [], bike, 0) : null);
  const days = $derived(stageCount(trip));
  const nonstop = $derived(isNonstop(trip));

  let day = $state(null); // null: the day of today
  const cur = $derived(Math.min(days - 1, day ?? (trip ? dayIndex(trip, today) : 0)));
  // v0.30.1 (Noah C1): a day without a start time starts at the hour the page was opened (today only).
  // UI-Test T2 (G2-07): a recording of this trip still open from today gives the start instead
  // («Fahrt von 19:27»), the same time as «Vor der Abfahrt» and the Live map (ride.js startNow).
  const openQ = liveQuery(() => openRecording(db));
  const openRide = $derived(openRideOf(trip, today, $openQ));
  const nowStart = $derived(startNow(trip, today, $openQ));
  const st = $derived(trip ? stage(trip, cur, pace, { today, nowStart }) : null);
  // v0.30.1 (Noah C1): sunset and the light also without a route or start place: the home place.
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  const sunPlace = $derived(st?.from ?? trip?.place ?? homeOf($homeQ?.value) ?? null);
  const dayLabel = (n) => {
    if (!trip?.startDate) return t('Day {n}', { n: n + 1 });
    return t('Day {n} · {date}', { n: n + 1, date: dateOf(n) });
  };
  // SN1: the day chips stay short: «Tag 2 · Fr»
  const dayShort = (n) => {
    if (!trip?.startDate) return t('Day {n}', { n: n + 1 });
    const d = new Date(`${trip.startDate}T12:00:00`);
    d.setDate(d.getDate() + n);
    return t('Day {n} · {date}', { n: n + 1, date: d.toLocaleDateString(locale(), { weekday: 'short' }).replace(/\.$/, '') });
  };
  const dateOf = (n) => {
    const d = new Date(`${trip.startDate}T00:00:00`);
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric' });
  };

  async function change(fields) {
    await db.trips.update(trip.id, touched(fields));
  }
  // v0.20.1: end the trip now (also before its last day).
  // v0.67.0 «Übergänge 1» (U004, U005, U22, U25): the last day ends with «Letzten Tag abschliessen»;
  // before that, or while the day's riding is still ahead (a day ride at 08:00), it asks first
  // (EndTripSheet: «Weiterfahren» on top). Then the interstitial «Tour beendet», with Undo.
  let endAsk = $state(false);
  // the PLANNED arrival of the last day: its set start (or 08:00) plus the riding, not «starts now»
  const planEnd = $derived.by(() => {
    if (!trip) return '';
    const a = stage(trip, days - 1, pace, { today })?.arrive ?? '';
    return /^\d\d:\d\d$/.test(a) ? a : '';
  });
  async function finish() {
    const nowHM = new Date().toTimeString().slice(0, 5);
    const arrive = planEnd || null;
    if (endNeedsAsk(trip, today, nowHM, arrive)) return (endAsk = true);
    await endTripNow($state.snapshot(trip));
  }
  // Klick-Rundgang 22.10.2026 H06/H09: «Losfahren» starts the day now: the trip is under way and the
  // day's start time is the real one, so the blocks and the arrival count from it (not from 08:00)
  async function startRiding(at = null) {
    const now = at || new Date().toTimeString().slice(0, 5);
    const n = goDayOf(trip, today);
    const goDays = { ...($state.snapshot(trip.goDays) ?? {}), [n]: now };
    const rideStart = { ...($state.snapshot(trip.rideStart) ?? {}), [n]: now };
    await change({ goDays, rideStart });
  }
  // UI-Test T2 (G2-07): a recording of this trip is still open: the main button goes on with it.
  // The day starts at the recording's start, the recording goes on, and the Live map opens.
  async function continueRide() {
    const o = openRide;
    await startRiding(nowStart);
    let saver = false;
    try {
      saver = !!(await db.settings.get('live'))?.value?.battery;
    } catch {
      /* the default */
    }
    if (o) await startRecording($state.snapshot(trip), { cont: o, saver });
    location.hash = `#/live/${encodeURIComponent(trip.id)}`;
  }
  function setStart(value) {
    const rideStart = { ...($state.snapshot(trip.rideStart) ?? {}), [cur]: value || DEFAULT_START };
    change({ rideStart });
  }

  /* ---------- what is where (answer 2b) ---------- */
  const phoneSize = typeof matchMedia === 'function' && matchMedia('(max-width: 639px)').matches;
  const bags = $derived(stats ? stats.zones.filter((z) => z.entries.length) : []);

  /* ---------- weather ---------- */
  let online = $state(navigator.onLine);
  $effect(() => {
    const up = () => (online = navigator.onLine);
    window.addEventListener('online', up);
    window.addEventListener('offline', up);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', up);
    };
  });
  const prof = $derived(trip ? dayProfile(trip.route, cur, days) : null);
  const saved = $derived(st?.date ? trip?.rideWx?.[st.date] ?? null : null);
  const tooEarly = $derived(st?.date ? (new Date(`${st.date}T00:00:00`) - new Date(`${today}T00:00:00`)) / 864e5 >= FORECAST_DAYS : false);
  const wxPlaces = $derived.by(() => {
    if (!st) return [];
    const out = [];
    const from = st.from ?? trip.place;
    if (from) out.push({ name: cur === 0 && trip.place?.name ? trip.place.name : 'Start of the day', lat: from.lat, lon: from.lon });
    if (st.to) out.push({ name: cur === days - 1 ? 'Finish' : 'End of the day', lat: st.to.lat, lon: st.to.lon });
    return out;
  });
  let wxBusy = $state(false);
  let wxMsg = $state('');
  async function loadWx() {
    wxBusy = true;
    wxMsg = '';
    try {
      const wx = await fetchHourly(wxPlaces, st.date, fetch, new Date(), st.endAt ? st.endAt.slice(0, 10) : st.date);
      const rideWx = { ...($state.snapshot(trip.rideWx) ?? {}), [st.date]: wx };
      await change({ rideWx });
    } catch {
      wxMsg = online ? t('The forecast could not be loaded. Try again later.') : t('No connection. The weather needs the internet; the last saved one stays.');
    }
    wxBusy = false;
  }
  // Answer 5a: fetch once when the page opens online and nothing (or something old) is saved.
  let autoFor = null;
  $effect(() => {
    if (!st?.date || !wxPlaces.length || !online || tooEarly || wxBusy) return;
    const key = `${trip.id}:${st.date}`;
    if (autoFor === key) return;
    const old = !saved || Date.now() - new Date(saved.fetchedAt) > 3 * 36e5;
    if (!old) return;
    autoFor = key;
    loadWx();
  });
  // v0.19.5 (answer 4b): blocks on every ride, not only nonstop. The time plan from the logbook
  // only counts for a nonstop ride; a day stage gets blocks of 3 hours.
  // v0.30.1 (Noah C1): also without a route: blocks by time from the trip's riding hours.
  const plan = $derived(st?.hours ? blocks(nonstop ? trip : { ...trip, plan: null }, st) : []);
  // The weather of a block: from the start place in the first half, from the finish after.
  const blockHrs = (b) => {
    const places = saved?.places ?? [];
    const p = places.length > 1 && st.km && (b.kmFrom + b.kmTo) / 2 > st.km / 2 ? places[1] : places[0];
    return p ? blockHours(p.hours, b) : [];
  };
  // Per block: clothing, food and drink, light (answer 4b).
  const onTrip = $derived(stats ? stats.zones.flatMap((z) => z.entries.filter((e) => itemsById[e.itemId]).map((e) => ({ item: itemsById[e.itemId], qty: e.qty || 1, place: placeName(trip, z) }))) : []);
  const fuelQ = liveQuery(() => db.settings.get(FUEL_KEY)); // Paket X: the one water rule, your values
  const bp = $derived(plan.length ? blockPlan(plan, onTrip, { wxOf: blockHrs, place: sunPlace, tripWx: trip.wx ?? null, fuel: fuelForTrip($fuelQ?.value ?? null, trip) }) : null);
  const names = (list) => list.map((w) => `${w.name} (${w.place})`).join(', ');

  /* ---------- v0.34.0 (L8, Noah a): the evening on a trip of several days ---------- */
  // Every day except the last: where you sleep, what to charge, what to lay out for tomorrow's first
  // block, and tomorrow morning's weather (its hourly forecast when loaded, else the trip weather).
  const nextSt = $derived(trip && !nonstop && cur < days - 1 ? stage(trip, cur + 1, pace, { today, nowStart }) : null);
  const nextSaved = $derived(nextSt?.date ? trip?.rideWx?.[nextSt.date] ?? null : null);
  const nextFirst = $derived.by(() => {
    if (!nextSt?.hours) return null;
    const first = blocks({ ...trip, plan: null }, nextSt).slice(0, 1);
    const p = nextSaved?.places?.[0];
    return first.length ? blockPlan(first, onTrip, { wxOf: (b) => (p ? blockHours(p.hours, b) : []), place: nextSt.from ?? sunPlace, tripWx: trip.wx ?? null, fuel: fuelForTrip($fuelQ?.value ?? null, trip) }).rows[0] : null;
  });
  const eve = $derived(trip ? eveningPlan({ days: nonstop ? 1 : days, day: cur, date: st?.date ?? null, nextDate: nextSt?.date ?? null, overnight: trip.overnight, first: nextFirst, charge: chargeList(trip, items) }) : null);
  const eveCharged = $derived(eve ? chargeCount(trip, eve.charge, eve.date) : null);
  const nextTooEarly = $derived(nextSt?.date ? (new Date(`${nextSt.date}T00:00:00`) - new Date(`${today}T00:00:00`)) / 864e5 >= FORECAST_DAYS : true);
  let nextBusy = $state(false);
  let nextMsg = $state('');
  async function loadNextWx() {
    const from = nextSt.from ?? trip.place;
    if (!from) return;
    nextBusy = true;
    nextMsg = '';
    try {
      const wx = await fetchHourly([{ name: 'Start of the day', lat: from.lat, lon: from.lon }], nextSt.date, fetch, new Date());
      const cur0 = (await db.trips.get(trip.id))?.rideWx ?? {};
      await change({ rideWx: { ...cur0, [nextSt.date]: wx } });
    } catch {
      nextMsg = online ? t('The forecast could not be loaded. Try again later.') : t('No connection. The weather needs the internet; the last saved one stays.');
    }
    nextBusy = false;
  }
  const setNonstop = (on) => change({ nonstop: on, rideStart: {} });
  const dayName = (t) => new Date(`${t.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short' });
  const dir = (pct) => (pct == null ? '' : `${Math.round(pct)} %`);

  /* ---------- notes for the debrief ---------- */
  const debrief = $derived(trip ? ($debriefsQ ?? []).find((d) => d.tripId === trip.id) ?? null : null);
  // v0.26.1 (AP20, Noah 19 a+b): a note here is a quick note with this trip and day: it stays in the
  // Inbox and the debrief shows it under "Notes on the way". Older notes in the debrief still show.
  const notes = $derived(trip ? tripNotes(debrief, $notesQ ?? [], trip.id) : []);
  let note = $state('');
  let noteInputs = $state(null);
  let noteMsg = $state('');
  async function saveNote(ev) {
    ev?.preventDefault();
    const extra = cleanInputs($state.snapshot(noteInputs));
    if (!note.trim() && !extra) return;
    const text = note.trim() || (extra?.voices ? t('Voice note') : extra?.photos ? t('Photo') : t('Note|ride'));
    await once(async () => {
      await writeNote(text, null, extra);
      note = '';
      noteInputs = null;
      quick = null;
    });
  }
  // v0.29.0 (Noah 8a): a note can carry an answer for the debrief ({ kind, itemId, name }); it goes
  // straight into the trip's debrief (a draft is made when there is none) and stays in the Inbox too.
  async function writeNote(text, debriefInfo = null, extra = null, more = null) {
    const now = new Date().toISOString();
    const n = newNote({ text, page: 'ride', tripId: trip.id, bikeId: trip.bikeId ?? null, day: cur }, { id: `note-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, now });
    if (more) Object.assign(n, more);
    if (debriefInfo) n.debrief = debriefInfo;
    if (extra) n.inputs = extra;
    await db.transaction('rw', db.notes, db.debriefs, async () => {
      await db.notes.put(n);
      if (!debriefInfo) return;
      const d = (await db.debriefs.get(trip.id)) ?? newDebrief($state.snapshot(trip), now);
      await db.debriefs.put({ ...noteToDebrief(d, n), updatedAt: now });
    });
    noteMsg = debriefInfo ? t('Saved: {text}. It is in the debrief and in the Inbox.', { text }) : t('Saved. It shows in the debrief and in the Inbox.');
    setTimeout(() => (noteMsg = ''), 4000);
  }
  let quick = $state(null); // 'missing' | 'unused' | 'broken' | 'later' | 'text'
  let missName = $state('');
  const kindText = { missing: '{name} was missing', unused: '{name} not needed', broken: '{name} broken', later: 'Check {name} later' };
  // v0.30.1 (Noah C2): one tap = one note. A tap while a note is being saved does nothing, and the
  // same answer for the same item on this trip is not written a second time.
  let writing = false;
  const flash = (msg) => {
    noteMsg = msg;
    setTimeout(() => (noteMsg = ''), 4000);
  };
  async function once(fn) {
    if (writing) return;
    writing = true;
    try {
      await fn();
    } finally {
      writing = false;
    }
  }
  const noted = (kind, itemId, name = '') =>
    kind === 'later' ? ($notesQ ?? []).some((n) => n.tripId === trip.id && n.check?.itemId === itemId && n.status !== 'sorted') :
    ($notesQ ?? []).some((n) => n.tripId === trip.id && n.debrief?.kind === kind && (itemId ? n.debrief.itemId === itemId : !n.debrief.itemId && (n.debrief.name ?? '').toLowerCase() === name.toLowerCase()));
  function quickItem(kind, item) {
    quick = null;
    return once(async () => {
      const text = t(kindText[kind], { name: nameOf(item) });
      if (noted(kind, item.id)) return flash(t('Already noted: {text}', { text }));
      // Idee 54 «Später prüfen»: not an answer of the debrief, an open note in the Inbox on this tour day
      if (kind === 'later') return writeNote(text, null, null, { check: { itemId: item.id, name: item.name } });
      await writeNote(text, { kind, itemId: item.id, name: item.name });
    });
  }
  function quickMissing(ev) {
    ev.preventDefault();
    const name = missName.trim();
    if (!name) return;
    const have = items.find((i) => isInventory(i) && (i.name.toLowerCase() === name.toLowerCase() || (i.nameDe ?? '').toLowerCase() === name.toLowerCase()));
    missName = '';
    quick = null;
    return once(async () => {
      const text = t(kindText.missing, { name: have ? nameOf(have) : name });
      if (noted('missing', have?.id ?? null, have?.name ?? name)) return flash(t('Already noted: {text}', { text }));
      await writeNote(text, { kind: 'missing', itemId: have?.id ?? null, name: have?.name ?? name });
    });
  }
  const notOnTrip = $derived(trip ? items.filter((i) => isInventory(i) && !trip.entries.some((e) => e.itemId === i.id)) : []);
  // Impeccable Unterwegs 3: «Entfernen» sits in the «…» of each note. Paket C keeps the app-wide delete
  // question with 4 s «Rückgängig» of «Rückmeldungen» (Paket D) instead of an own toast.
  async function dropNote(n) {
    if ((await askDelete({ title: t('Delete this note?'), text: t('You can bring it back for 8 seconds afterwards.') })) !== 'delete') return;
    const name = String(n.text ?? '').slice(0, 40);
    const tripId = trip.id;
    await deleteWithUndo({
      run: () =>
        db.transaction('rw', db.notes, db.debriefs, async () => {
          const before = await db.debriefs.get(tripId);
          if (n.noteId) {
            const rec = await db.notes.get(n.noteId);
            await db.notes.delete(n.noteId);
            const d = rec?.debrief && before ? before : null;
            if (d) await db.debriefs.put(dropNoteFromDebrief(d, rec));
            return { rec, before };
          }
          const d = $state.snapshot(debrief);
          const i = Number(n.key.slice(5));
          d.rideNotes = d.rideNotes.filter((_, k) => k !== i);
          await db.debriefs.put(d);
          return { rec: null, before };
        }),
      undo: ({ rec, before }) =>
        db.transaction('rw', db.notes, db.debriefs, async () => {
          if (rec) await db.notes.put(rec);
          if (before) await db.debriefs.put(before);
        }),
      text: t('"{name}" deleted.', { name }),
      name,
    });
  }
  // Impeccable Unterwegs 3: the newest three notes, the rest behind «Alle {n} Notizen».
  const NOTES_SHOWN = 3;
  let allNotes = $state(false);
  const shownNotes = $derived(allNotes || notes.length <= NOTES_SHOWN ? notes : notes.slice(-NOTES_SHOWN));
  // On a phone a long press on a note opens its «…» too.
  const noteMenus = {};
  let pressTimer;
  const pressStart = (key) => {
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => noteMenus[key]?.show(), 550);
  };
  const pressEnd = () => clearTimeout(pressTimer);
  const time = (iso) => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });

  /* ---------- v0.29.0 (Noah 7a): the block of now ---------- */
  const nowAt = () => {
    const d = new Date();
    const p = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  let clock = $state(nowAt());
  $effect(() => {
    const id = setInterval(() => (clock = nowAt()), 60000);
    return () => clearInterval(id);
  });
  const rows = $derived(bp?.rows ?? []);
  // The block running now; before the start the first one, after the end the last one.
  const nowIdx = $derived.by(() => {
    if (!rows.length) return -1;
    const i = rows.findIndex((b) => b.startAt <= clock && clock < b.endAt);
    if (i >= 0) return i;
    return clock >= rows.at(-1).endAt ? rows.length - 1 : 0;
  });
  const isNow = $derived(nowIdx >= 0 && rows[nowIdx].startAt <= clock && clock < rows[nowIdx].endAt);
  const nowB = $derived(nowIdx >= 0 ? rows[nowIdx] : null);
  const nextB = $derived(nowIdx >= 0 ? rows[nowIdx + 1] ?? null : null);
  // where the plan says you are now, counted from the start of the whole route (stages share it out evenly)
  const hereKm = $derived(nowB?.kmFrom == null || !trip?.route?.km ? null : (nonstop || days <= 1 ? 0 : (trip.route.km / days) * cur) + nowB.kmFrom);
  const hh = (hm) => hm?.slice(0, 2).replace(/^0/, '') ?? '';
  const span = (b) => `${hh(b.from)}–${hh(b.to)}`;
  const tempText = (b) => (b.temp ? (b.temp.lo === b.temp.hi ? `${b.temp.lo} °C` : `${b.temp.lo}–${b.temp.hi} °C`) : '');
  // Impeccable Touren (Noah 24.11.2026 «1-5a», Punkt 2): the tiles «Wear» and «Eat» of the «Jetzt» card name at most
  // three things and «all 6 ›»; the longer lines (next block, all blocks) stay whole. `cap` is the number of things shown.
  const CAP = 3;
  const wearN = (b, n) => (n === 0 ? b.wear.length : b.on.length + b.off.length);
  const wearText = (b, n, cap = Infinity) => {
    const names = (list, room) => list.slice(0, Math.max(0, room)).map((w) => w.name);
    if (n === 0) return b.wear.length ? t('Start with {list}', { list: names(b.wear, cap).join(', ') }) : t('Every-ride clothes');
    const on = names(b.on, cap);
    const off = names(b.off, cap - on.length);
    return [on.length ? t('On: {list}', { list: on.join(', ') }) : '', off.length ? t('Off: {list}', { list: off.join(', ') }) : ''].filter(Boolean).join(' · ') || t('No change');
  };
  // which block has its tile opened to the whole list (a new block closes it again)
  let allTile = $state({ wear: -1, eat: -1 });
  // Klick-Rundgang 22.10.2026 H07: dark without a light on the trip: one tap packs your own lamp (with Undo)
  const ownLight = $derived(items.find((i) => i.category === 'light' && isInventory(i) && !(trip?.entries ?? []).some((e) => e.itemId === i.id)) ?? null);
  let lightAdded = $state(null);
  async function packLight() {
    const it = ownLight;
    if (!it) return;
    const before = $state.snapshot(trip.entries ?? []);
    await change({ entries: [...before, { itemId: it.id, slot: tripSlot(it, trip.setup), qty: 1, packed: true }] });
    lightAdded = { name: nameOf(it), before };
  }
  async function undoLight() {
    if (!lightAdded) return;
    await change({ entries: lightAdded.before });
    lightAdded = null;
  }
  // Klick-Rundgang 22.10.2026 H08: food without «1 per N h» (gel, bar) still counts: the block names what you
  // packed to eat and the eating reminder of the trip, instead of «Nichts geplant»
  const packedFood = $derived(onTrip.filter(({ item }) => item.category === 'food' && !item.perHours && !item.waterL).map(({ item }) => nameOf(item)));
  const eatPlan = $derived(trip ? tripEat(trip) : { on: false });
  const foodText = (b, cap = Infinity) =>
    b.food.slice(0, cap).map((f) => `${f.n} × ${f.name}`).join(', ') ||
    (packedFood.length ? [t('From your bag: {list}', { list: packedFood.slice(0, 3).join(', ') + (packedFood.length > 3 ? ' …' : '') }), eatPlan.on ? t('every {n} min', { n: eatPlan.every }) : ''].filter(Boolean).join(' · ') : t('Nothing planned'));
  const lightText = (b) => (!b.light ? t('Not needed') : b.light.kind === 'on' ? (b.light.km == null ? t('On from about {time}', { time: b.light.at }) : t('On from about {time} (km {km})', { time: b.light.at, km: b.light.km })) : b.light.kind === 'off' ? (b.light.km == null ? t('On until about {time}', { time: b.light.at }) : t('On until about {time} (km {km})', { time: b.light.at, km: b.light.km })) : t('Dark the whole block'));
  // v0.40.0: the one word of a block in the list: rain, light or a change of clothes, else nothing.
  const keyword = (b, n) => (b.rest ? '' : b.wet ? t('rain likely') : b.light ? t('light|block') : n > 0 && (b.on.length || b.off.length) ? t('change clothes') : '');
  // v0.30.1 (Noah C1): where a block is: km on a route, else its hours.
  const where = (b) => (b.kmFrom == null ? t('{n} h riding', { n: num(Math.round(((new Date(`${b.endAt}:00Z`) - new Date(`${b.startAt}:00Z`)) / 36e5) * 10) / 10) }) : `km ${b.kmFrom}–${b.kmTo}`);
  const refillText = (b) => (b.refillKm.length ? t('Refill at km {list}', { list: b.refillKm.join(', ') }) : b.refillAt?.length ? t('Refill at about {list}', { list: b.refillAt.join(', ') }) : '');
  const sunset = $derived.by(() => {
    const p = sunPlace;
    if (!st?.date || !p) return '';
    const s = sunTimes(st.date, p.lat, p.lon);
    return s ? new Date(s.set).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : '';
  });
  const tripStarted = $derived(trip?.startDate ? trip.startDate <= today : false);
  // L7: before the start there is nothing to end yet: the next step leads back to Pack (the debrief opens from the last day on).
  const ahead = $derived(!!trip?.startDate && !tripStarted && !trip.finished);
  const main = $derived(trip ? mainStep(trip, today, 'ride', { debriefDone: debrief?.status === 'done' }) : { kind: null });
  // Klick-Rundgang 22.10.2026 H28: an ended or debriefed trip shows no «Jetzt · Start …» any more, only that it is over
  const tripOver = $derived(!!trip && (!!trip.finished || ['after', 'done'].includes(tripPhase(trip, today, { debriefDone: debrief?.status === 'done' }))));
  const kicker = $derived(!trip ? '' : tripStarted ? (running ? '' : days > 1 ? t('On the way · day {n} of {total}', { n: cur + 1, total: days }) : t('On the way|step')) : t('On the way · from {date}', { date: dateOf(0) }));
  // SN1 (mockup «Seiten neu», Noah 13.10.2026): while the trip runs, the day goes into the state pill
  // («Geplant · unterwegs, Tag 2 von 3») instead of a kicker line of its own.
  const running = $derived(!!trip && tripStarted && !trip.finished);
  const todayIdx = $derived(trip ? Math.max(0, Math.min(days - 1, dayIndex(trip, today))) : 0);
  const bcCompact = $derived(running && todayIdx >= 1);
  const dayOf = $derived(days > 1 ? t('Day {n} of {total}', { n: todayIdx + 1, total: days }) : '');
  // SN1 (question 1a): before the last day the main button is «Notiz»; «Tour beenden» moves into «…»
  // and becomes the main button on the last day (mainStep 'last').
  const noteMain = $derived(running && main.kind === null);
  const nextLine = $derived(running && days > 1 && !nonstop && todayIdx < days - 1 ? t('Tomorrow: stage {n}', { n: todayIdx + 2 }) : '');
  async function startNote() {
    quick = 'text';
    await tick();
    const box = document.querySelector('.notesec textarea');
    box?.scrollIntoView({ block: 'center' });
    box?.focus({ preventScroll: true });
  }
  // UI-Test T2 (G2-15): before setting off «Losfahren» is the one button; «Tour beenden …» is at the bottom of the
  // page (Auffälligkeiten 28.10.2026, Noah «1a»; it was in «…» before)
  const moreActions = $derived([
    ...(main.kind !== null ? [{ name: t('Note|ride'), explain: t('A note for the debrief'), icon: Mic, run: startNote }] : []),
  ]);
  /* ---------- SN1: the weather of now in one sentence ---------- */
  // v0.144.0 RE: the one rain limit of the app (was 50 %)
  const wetH = (x) => wetHour(x);
  const nowWx = $derived.by(() => {
    if (!nowB?.temp) return null;
    const hrs = saved?.places?.[0]?.hours ?? [];
    const at = clock.slice(0, 13);
    const ahead = hrs.filter((x) => x.t && x.t.slice(0, 13) >= at && x.t.slice(0, 13) <= (st.endAt ?? `${st.date}T21`).slice(0, 13));
    const wetNow = ahead.length ? wetH(ahead[0]) : nowB.wet;
    const later = !wetNow ? ahead.find(wetH) : null;
    const word = wetNow ? t('rain likely') : later ? t('dry until {h} h', { h: later.h }) : t('dry');
    const then = later ? t('then {n} % rain', { n: Math.round(later.rainPct ?? 0) }) : '';
    return { head: `${tempText(nowB)}, ${word}`, then };
  });
  // Opened once when shown; afterwards it stays as you leave it.
  const openOnce = (node, open) => { node.open = open; };
  // v0.105.0 P5 (T12): «So wird gerechnet» opens under the heading
  let how = $state(false);
  const goNote = () => document.getElementById('note-h')?.scrollIntoView({ block: 'center' });

  /* ---------- Paket K «Unterwegs» (Noah 19.10.2026 «1a und b 2 a und b 3 5a b 4a 5a und b») ---------- */
  let homeOpen = $state(false);
  let lenkerOpen = $state(false);
  // Paket W 1116 «Gut angekommen» and 1119 «Velo abgestellt»
  let arrivedOpen = $state(false);
  // «Alles fertig» 1145 (Noah 24.10.2026 «3a»): «Gute Nacht» on a trip with nights, and the next morning a reminder
  let sheetKind = $state('arrived');
  const yesterday = ((x) => (x.setUTCDate(x.getUTCDate() - 1), x.toISOString().slice(0, 10)))(new Date(`${today}T12:00:00Z`));
  const morning = $derived(trip ? morningDue(trip, today, todayIdx, yesterday) : false);
  let parkedOpen = $state(false);
  let eatNext = $state(null);
  const tripDay = $derived(!!trip && !trip.finished && onTripDay(trip, today));
  // #285: the glove mode switches itself on below 5 °C or on a ski tour day (changeable by hand)
  $effect(() => {
    if (!trip) return;
    const hrs = (saved?.places ?? []).flatMap((p) => rideHours(p.hours ?? [], st?.startAt, st?.endAt)).map((x) => x.temp).filter(Number.isFinite);
    const temp = nowB?.temp?.lo ?? (hrs.length ? Math.min(...hrs) : null);
    setGloveAuto(tripDay ? autoGlove({ temp, ski: domainOf(trip) === 'ski' }) : { on: false });
  });
  const lenkerCtx = $derived(st ? { startAt: st.startAt, km: st.km ?? null, gainM: st.gainM ?? null, kmh: st.km && st.hours ? st.km / st.hours : null, arrive: st.arrive, sunset, temp: nowB?.temp?.lo ?? null, nextEat: eatNext } : {});
  const untilMs = $derived(st?.endAt ? new Date(`${st.endAt}:00`).getTime() : null);
  // #322: the riding hours of each day, hot or not
  const waterDays = $derived.by(() => {
    if (!trip) return [];
    return Array.from({ length: days }, (_, n) => {
      const s = stage(trip, n, pace, { today });
      const wx = s?.date ? trip.rideWx?.[s.date]?.places?.[0]?.hours ?? [] : [];
      const temps = wx.map((x) => x.temp).filter(Number.isFinite);
      return { label: dayLabel(n), date: s?.date ?? null, hours: s?.hours ?? 0, temp: temps.length ? Math.max(...temps) : null, hot: temps.length ? Math.max(...temps) >= 25 : /hot|heiss/i.test(String(trip.wx ?? '')) };
    });
  });
  const bottlesL = $derived(onTrip.reduce((sum, x) => sum + (x.item.waterL || 0) * (x.qty || 1), 0));
  const foodList = $derived(onTrip.filter((x) => x.item.perHours && !x.item.waterL).map((x) => ({ id: x.item.id, name: nameOf(x.item), perHours: x.item.perHours, qty: x.qty })));
  // Keep the screen on while the page is open (where the browser allows it).
  $effect(() => {
    let lock = null;
    const get = async () => {
      try {
        lock = await navigator.wakeLock?.request('screen');
      } catch {
        /* not allowed: the screen may go dark, nothing is lost */
      }
    };
    get();
    const again = () => document.visibilityState === 'visible' && get();
    document.addEventListener('visibilitychange', again);
    return () => {
      lock?.release?.();
      document.removeEventListener('visibilitychange', again);
    };
  });
</script>

<!-- v0.67.0 «Übergänge 1» (U002, U004, U008, Ü4a): the main button follows the phase (phase.js):
     before the start the waiting state («Zur Startseite», or «Weiter zu Packen» while not packed),
     on the last day «Letzten Tag abschliessen», after the trip «Weiter zum Rückblick». Earlier days have
     no orange button: ending early is the quiet «Tour beenden …» in the band (it asks first). -->
{#snippet go()}{#if main.kind === 'start' && openRide}<button type="button" class="btn hi go" onclick={continueRide} data-go-ride data-go-continue>{t('Continue the ride from {time}', { time: nowStart })}<ArrowRight size={20} aria-hidden="true" /></button>{:else if main.kind === 'start'}<button type="button" class="btn hi go" onclick={() => startRiding()} data-go-ride>{t(main.label)}<ArrowRight size={20} aria-hidden="true" /></button>{:else if main.kind === 'last'}<button type="button" class="btn hi go" onclick={finish}>{t(main.label)}<ArrowRight size={20} aria-hidden="true" /></button>{:else if main.kind === 'go'}<a class="btn hi go" href={main.href} onclick={() => openTrip(trip.id)}>{t(main.label)}<ArrowRight size={20} aria-hidden="true" /></a>{/if}{/snippet}
<!-- SN1 (question 1a): «…» holds «Tour beenden …» before the last day (it asks first), and «Notiz» when
     the main button is another one. -->
<!-- Versteckte Funktionen (Noah 22.10.2026 «1a … 5a»): the main step of a trip is never only in «…»:
     «Tour beenden …» and the emergency window stay visible while the trip runs. -->
{#snippet endLink()}{#if main.kind === null}<button type="button" class="btn sm rend" onclick={() => (endAsk = true)} data-ride-end><Flag size={16} aria-hidden="true" />{t('End the trip …')}</button>{/if}{#if running}<a class="btn sm rsos" href="#/mountain/sos" data-ride-sos><Siren size={16} aria-hidden="true" />{t('Emergency')}</a>{/if}{#if moreActions.length}<span class="rmore"><MoreActions title={trip.title} label={t('More for this trip')} actions={moreActions} /></span>{/if}{/snippet}
{#snippet pen()}<button type="button" class="tp-icon-btn" aria-label={t('Note for the debrief')} onclick={goNote}><Pencil size={22} aria-hidden="true" /></button>{/snippet}
{#snippet noteBtn()}<button type="button" class="btn hi notego" onclick={startNote}><Mic size={20} aria-hidden="true" />{t('Note|ride')}</button>{/snippet}
{#snippet dayAside()}{#if dayOf}<span class="dayside"><b>{dayOf}</b>{#if nextLine}<small>{nextLine}</small>{/if}</span>{/if}{/snippet}

{#if !trip}
  <!-- Durchklick Etappe 3 (Noah «3a»): the page has its title also without a trip -->
  <PageHead title={t('On the way')} />
  <!-- v0.127.0 A-U2: the one empty building block -->
  {#if $tripsQ?.length}<Empty icon={RouteIcon} title={t('No trip on the way today')} text={t('On the way shows a trip on its days. Plan or start one under Trips.')} action={{ label: t('To the trips'), href: '#/trips' }} />
  {:else if $tripsQ}<Empty icon={RouteIcon} title={t('No trips yet')} text={t('A trip is the packing list for one ride or journey.')} action={{ label: t('Create a trip'), onclick: () => newTrip('standard') }} action2={{ label: t('To the trips'), href: '#/trips' }} />{:else}<Skeleton rows={3} />{/if}
  <!-- Paket W 1119: «Wo steht mein Velo?» also without a trip (in town, at the station) -->
  {#if $tripsQ}<p class="parked-solo"><button type="button" class="btn" onclick={() => (parkedOpen = true)} data-uw-parked><Bike size={20} aria-hidden="true" />{t('Bike parked')}</button></p>{/if}
{:else}
<div class="ride trip-page">
  <TripBand {trip} tab="ride" {kicker} compact action={main.kind ? go : noteMain ? noteBtn : null} aside={main.kind ? pen : noteMain ? dayAside : null} extra={endLink} stateMore={running ? dayOf : ''} stateWord={running ? t('On the way') : ''} stepText={noteMain ? dayOf : ''} hint={main.kind === 'start' && openRide ? t('A recording of this trip is running since {time}. The blocks and the arrival count from then.', { time: nowStart }) : main.kind === 'start' ? t('Tap when you set off: the blocks and the arrival then count from now.') : main.kind === 'last' ? t('End the trip when you are back home.') : noteMain ? nextLine : ''} />
  <!-- «Unterwegs sichtbar» (332 Use Cases, Noah 24.10.2026 «2b»): parts far down the page as jump chips right under the band -->
  <QuickLinks label={t('On this page')} links={[{ key: 'eat', jump: '#eat-h', label: t('Eat reminder') }, { key: 'here', jump: '#spur-h', label: t('I am here') }, { key: 'water', jump: '[data-fold="water"]', label: t('Water and food') }, { key: 'note', jump: '#note-h', label: t('Note for the debrief') }, { key: 'wx', jump: '#wx-h', label: t('Weather on the way') }, { key: 'chg', jump: '#chg-h', label: t('Charge tonight') }, { key: 'sky', jump: '[data-fold="sky"]', label: t('Sun, moon and places') }, { key: 'convert', jump: '[data-fold="convert"]', label: t('Route for other devices') }, { key: 'now', jump: '#now-h', label: t('The overview on the way') }, { key: 'record', jump: '.btn.rec', label: t('Record the route') }, { key: 'komoot', jump: '[data-komoot-row]', label: t('komoot tour on On the way') }, { key: 'night', jump: '[data-uw-night]', label: t('Good night') }, { key: 'parked', jump: '[data-uw-parked]', label: t('Bike parked') }, { key: 'later', jump: '[data-note-later]', label: t('Check later') }]} />
  {#if ahead}
    <!-- v0.67.0 (U002, Ü4a): before the start On the way is a calm waiting state, not a loop back to Pack. -->
    {@const n = daysFrom(today, trip.startDate)}
    <section class="card wait" aria-labelledby="wait-h">
      <span class="dbox" aria-hidden="true"><small>{new Date(`${trip.startDate}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short' })}</small><b class="num">{new Date(`${trip.startDate}T12:00:00`).getDate()}</b></span>
      <div>
        <h2 id="wait-h">{n === 1 ? t('Start tomorrow') : tn(n, 'Start in {n} day', 'Start in {n} days')}</h2>
        <p class="tp-muted tp-small">{packedAll(trip) ? t('Everything is packed. Until then there is nothing to do.') : t('Not everything is packed yet.')} {t('On the way opens by itself on the day.')}</p>
      </div>
    </section>
  {/if}
  <!-- Paket M #258 (Noah «2 an anderer sinnvoller Stelle, lustig»): on the way, a closed envelope from your earlier self -->
  {#if running}<ZukunftHinweis tripId={trip.id} />{/if}
  {#if trip.finished && main.kind === 'go' && canReopen(trip, today)}
    <!-- v0.67.0 (U005): ended by mistake? Until the next day it can be taken back. -->
    <p class="tp-status reopen">{t('Trip ended.')} <button type="button" class="tp-link" onclick={() => reopenTrip($state.snapshot(trip))}>{t('Still on the way? Reopen the trip')}</button></p>
  {/if}
  <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the tip of the day (with «Passt zu heute»), at the end the fold -->
  <HintCard page="ride" />
  <!-- v0.106.0 Design-Refresh P5 (T12 «Unterwegs», approved 12.10.2026): left the base check, the days, the
       day in blocks with the block of now and the weather hour by hour; right the note for the debrief,
       tonight's charging and «Mehr» (what is where, the evening, the stage). -->
  <div class="tp-grid2 r">
    <div class="col">
      <!-- Paket W (Noah 20.10.2026 «2a 3a»): plan B when heavy rain or a storm comes, tonight's check-in -->
      {#if !trip.finished && st}<RideDoor {trip} {st} {nextSt} onhome={() => (homeOpen = true)} />{/if}
      <!-- Paket SP 1126: on the start morning, what goes in only now -->
      <MorningList {trip} {itemsById} />
      <DoorCheck {trip} />
      <!-- Noah 7a: the days, then the block of now, on top. SN1: the days as a quiet switch «Tag 2 · Fr». -->
      <div class="days">
        {#if days > 1}
          <Seg full={false} label={t('Days')} options={Array.from({ length: days }, (_, n) => ({ key: n, name: dayShort(n) }))} value={cur} onchange={(n) => (day = n)} />
        {:else if trip.startDate}<span class="tp-chip" aria-current="true">{dayLabel(0)}</span>{/if}
        {#if st.km}<span class="tp-muted tp-small num sum">{num(st.km)} km · {st.gainM ?? '–'} {t('m up|short')} · {t('Arrive about')} {st.arrive}</span>{/if}
      </div>

      {#if tripOver}
        <section class="card over" data-ride-over>
          <p class="tp-small"><Flag size={18} aria-hidden="true" /> {debrief?.status === 'done' ? t('This trip is over and its debrief is saved.') : t('This trip is over.')}</p>
          <a class="tp-link" href={`#/debrief/${encodeURIComponent(trip.id)}`}>{debrief?.status === 'done' ? t('To the debrief') : t('Continue to Debrief')}</a>
        </section>
      {:else if nowB}
        <!-- SN1 (mockup «Seiten neu»): one «Jetzt» card: the time and the stage on top, the weather in one
             sentence, then wear, eat, drink and light as four tiles; all blocks and how it is worked out below. -->
        <section class="now card" aria-labelledby="now-h">
          <h2 id="now-h" class="nowh num"><Clock size={16} aria-hidden="true" /><span>{isNow ? t('Now') : nowIdx === 0 ? t('First block') : t('Last block')} · {t('{span} h', { span: span(nowB) })} · {nowB.rest ? t('stop at km {km}', { km: nowB.kmTo }) : days > 1 && !nonstop ? t('Stage {n}, start {time}', { n: cur + 1, time: st.start }) : `${t('Start')} ${st.start} · ${where(nowB)}`}{nowB.name && !/^(Block|Etappe) \d/.test(nowB.name) ? ` · ${nowB.name}` : ''}</span></h2>
          {#if nowWx}<p class="wxhead num">{nowWx.head}</p>{/if}
          {#if nowWx?.then || sunset || nowB.wxFrom === 'trip'}<p class="wxsub num">{[nowWx?.then, sunset ? t('Sunset {time}', { time: sunset }) : '', nowB.wxFrom === 'trip' ? t('trip weather') : ''].filter(Boolean).join(' · ')}</p>{/if}
          {#if nowB.note}<p class="bn tp-small">{nowB.note}</p>{/if}
          {#if !nowB.rest}
            {@const wearAll = allTile.wear === nowIdx}
            {@const eatAll = allTile.eat === nowIdx}
            <ul class="tiles">
              <li class:wide={wearText(nowB, nowIdx).length > 30}><Shirt size={20} aria-hidden="true" /><div><span class="lab">{t('Wear')}</span><span class="val">{wearText(nowB, nowIdx, wearAll ? Infinity : CAP)}</span>{#if !wearAll && wearN(nowB, nowIdx) > CAP}<button type="button" class="tp-link tall" onclick={() => (allTile.wear = nowIdx)} data-tile-all="wear">{t('all {n} ›', { n: wearN(nowB, nowIdx) })}</button>{/if}</div></li>
              <li class:wide={foodText(nowB).length > 30}><Utensils size={20} aria-hidden="true" /><div><span class="lab">{t('Eat')}</span><span class="val">{foodText(nowB, eatAll ? Infinity : CAP)}</span>{#if !eatAll && nowB.food.length > CAP}<button type="button" class="tp-link tall" onclick={() => (allTile.eat = nowIdx)} data-tile-all="eat">{t('all {n} ›', { n: nowB.food.length })}</button>{/if}{#if nowB.food.some((f) => f.short)}<small class="warn">{t('Not enough on the bike: from here on, buy {list} on the way', { list: nowB.food.filter((f) => f.short).map((f) => `${f.short} × ${f.name}`).join(', ') })}</small>{/if}</div></li>
              <li><Droplet size={20} aria-hidden="true" /><div><span class="lab">{t('Drink')}</span><span class="val num">{t('about {n} L', { n: num(nowB.drinkL) })}</span>{#if refillText(nowB)}<small>{refillText(nowB)}</small>{/if}</div></li>
              <li><Lightbulb size={20} aria-hidden="true" /><div><span class="lab">{t('Light')}</span><span class="val" class:warn={nowB.light && !bp.lights.length}>{lightText(nowB)}</span>{#if nowB.light && !bp.lights.length}<small class="warn">{t('no light on this trip')}</small>{#if ownLight}<button type="button" class="btn sm lightadd" onclick={packLight} data-pack-light><Plus size={16} aria-hidden="true" />{t('Pack a light: {name}', { name: nameOf(ownLight) })}</button>{:else}<a class="tp-link lightadd" href="#/pack">{t('Add a light in Plan')}</a>{/if}{:else if lightAdded}<small class="ok" role="status">{t('{name} packed.', { name: lightAdded.name })} <button type="button" class="tp-link" onclick={undoLight}>{t('Undo')}</button></small>{:else if nowB.light}<details class="lamps"><summary><small>{tn(bp.lights.length, '{n} lamp with you', '{n} lamps with you')}</small><ChevronRight class="chev" size={14} aria-hidden="true" /></summary><small class="lamplist">{names(bp.lights)}</small></details>{/if}</div></li>
            </ul>
          {/if}
          {#if nextB}
            <p class="after"><span class="tt num">{t('Then {span}', { span: span(nextB) })}</span><span class="tp-small">{nextB.rest ? t('stop at km {km}', { km: nextB.kmTo }) : [wearText(nextB, nowIdx + 1), foodText(nextB), t('about {n} L to drink', { n: num(nextB.drinkL) }), nextB.light ? lightText(nextB) : ''].filter(Boolean).join(' · ')}</span></p>
          {/if}
          <!-- v0.19.5 (answer 4b): every block with clothing, food and drink, light; the current one marked. -->
          <details class="allb">
            <summary><span id="blocks-h">{t('All blocks of the day')}</span><span class="r tp-muted tp-small">{nonstop && trip.plan?.schedule?.length ? t('your time plan') : t('3 h each')}</span><ChevronRight class="chev" size={16} aria-hidden="true" /></summary>
            <div class="in">
              <ol class="timeline blocks">
                <!-- v0.40.0 (design check R2): one short line per block (time · °C · one word); the whole
                     block (clothes, food, drink, light) opens with a tap, so the Now card is not repeated. -->
                {#each bp.rows as b, n (b.startAt)}
                  {@const key = keyword(b, n)}
                  <li class:cur={n === nowIdx} class:rest={b.rest} aria-current={n === nowIdx && isNow ? 'time' : undefined}>
                    <details>
                      <summary><span class="num tm">{dayName(b.startAt)} {span(b)}</span><span class="one"><b class="num">{b.rest ? t('stop at km {km}', { km: b.kmTo }) : where(b)}</b>{#if b.temp}{' · '}<span class="num">{tempText(b)}</span>{/if}{#if key}{' · '}{key}{/if}</span><ChevronRight class="chev" size={16} aria-hidden="true" /></summary>
                      {#if !b.rest}<p class="full">{wearText(b, n)} · {foodText(b)} · {t('about {n} L to drink', { n: num(b.drinkL) })}{#if refillText(b)}{' · '}{refillText(b)}{/if}{#if b.light}{' · '}{lightText(b)}{/if}</p>{/if}
                      {#if b.note}<small>{b.note}</small>{/if}
                    </details>
                  </li>
                {/each}
              </ol>
              {#if nonstop && planHours(trip) > st.hours + 1}<p class="tp-small warn">{t('Your time plan has {plan} h of riding, the route about {route} h. The plan ends where the route ends; is the GPX the whole route?', { plan: Math.round(planHours(trip)), route: st.hours })}</p>{/if}
            </div>
          </details>
          <!-- v0.105.0 P5 (T12): «So wird gerechnet» opens under the card's last row -->
          <button type="button" class="tp-link howb" aria-expanded={how} onclick={() => (how = !how)}>{t('How this is worked out')}<ChevronRight size={16} aria-hidden="true" /></button>
          {#if how}
            <p class="tp-muted tp-small howp">{nonstop && trip.plan?.schedule?.length ? t('Your time plan from the logbook.') : t('Blocks of 3 hours.')} {#if st.km}{t('km at {kmh} km/h, the same guess as the riding time', { kmh: Math.round((st.km / st.hours) * 10) / 10 })}{pace.mine ? ` ${tn(pace.n, '(your pace from {n} ride)', '(your pace from {n} rides)')}` : ''}.{:else}{st.hoursGuess ? t('No route and no riding hours: {n} h assumed from the start.', { n: st.hours }) : t('No route: {n} h riding from the start (riding hours of the trip).', { n: num(st.hours) })}{/if} {t('Drinking {a} L per hour at {ca} °C up to {b} L at {cb} °C is a guess (your values under Verpflegung)', { a: num(bp.rate.cool), ca: num(bp.rate.coolC), b: num(bp.rate.hot), cb: num(bp.rate.hotC) })}{bp.capL ? t('; your bottles hold {n} L', { n: Math.round(bp.capL * 10) / 10 }) : t('; no bottle on this trip')}. {t('Sunset and sunrise are computed for the start of the day.')}{saved ? '' : ` ${t('Load the forecast below for the weather per block.')}`}</p>
          {/if}
        </section>
      {:else if !st.km}
        <p class="card tp-muted noroute">{t('No route yet. Load the GPX in')} <a href="#/pack">{t('Plan|stage')}</a> {t('under "Trip conditions" (••• menu).')}</p>
      {/if}

      <!-- Impeccable Touren (Noah 24.11.2026 «1-5a», Punkt 2): «Jetzt» stands right under the step bar; the base check
           (from day 2 one quiet line, Noah 18.10.2026) and «Bereit für heute?» (one line, «Mehr ›» opens the signs and
           the listening tip) follow below it. -->
      {#if !trip.finished && !Array.isArray(trip.packs)}<BaseCheck {trip} {bike} compact={bcCompact} />{/if}
      <!-- Paket K #280 + #206 «Bereit für heute?» with the listening tip, on the tour day -->
      {#if tripDay}{#await import('../lib/unterwegs/Bereit.svelte') then m}<m.default {trip} fold />{:catch}{/await}{/if}

      <!-- Paket K «Unterwegs»: the helpers for the day on the bike, big buttons (also with gloves).
           «Touren sichtbar» (Noah 24.10.2026): right under «Jetzt», so they stand in the first screens on the phone -->
      <section class="uwh" aria-labelledby="uwh-h" data-uw-helpers>
        <h2 id="uwh-h" class="sh">{t('Helpers on the way')}</h2>
        <p class="ssub">{t('Live map, home, handlebar view, the sheet for the start')}</p>
        <div class="uw-helpers">
          <!-- Paket U3 «Live-Karte» (Noah 19.10.2026 «5a»): start the ride with the live map of this trip -->
          <a class="btn uw-bigbtn" href={`#/live/${encodeURIComponent(trip.id)}`} data-live-start><Navigation size={24} aria-hidden="true" /><span>{t('Live map')}{#key trip.id}<NextShop tripId={trip.id} km={hereKm} />{/key}</span></a>
          <button type="button" class="btn uw-bigbtn" onclick={() => (homeOpen = true)} data-uw-home><House size={24} aria-hidden="true" /><span>{t('Home|way')}<small>{t('trains and Maps')}</small></span></button>
          <button type="button" class="btn uw-bigbtn" onclick={() => (lenkerOpen = true)} data-uw-lenker><Gauge size={24} aria-hidden="true" /><span>{t('Handlebar view')}<small>{t('big numbers, sideways')}</small></span></button>
          {#if morning}<button type="button" class="btn uw-bigbtn uw-morning" onclick={() => ((sheetKind = 'morning'), (arrivedOpen = true))} data-uw-morning><Sunrise size={24} aria-hidden="true" /><span>{t('Riding on? Tell them')}<small>{t('you sent «Good night» yesterday')}</small></span></button>{/if}
          <button type="button" class="btn uw-bigbtn" onclick={() => ((sheetKind = 'arrived'), (arrivedOpen = true))} data-uw-arrived><HeartHandshake size={24} aria-hidden="true" /><span>{t('Arrived safely')}<small>{t('a short message, ready to share')}</small></span></button>
          {#if days > 1}<button type="button" class="btn uw-bigbtn" onclick={() => ((sheetKind = 'night'), (arrivedOpen = true))} data-uw-night><Moon size={22} aria-hidden="true" /><span>{t('Good night')}<small>{t('where you sleep, whom to call in the morning')}</small></span></button>{/if}
          <button type="button" class="btn uw-bigbtn" onclick={() => (parkedOpen = true)} data-uw-parked><Bike size={24} aria-hidden="true" /><span>{t('Bike parked')}<small>{t('photo, place, lock')}</small></span></button>
          <a class="btn uw-bigbtn" href="#/ride/abfahrt" data-uw-sheet><FileText size={24} aria-hidden="true" /><span>{t('Before you leave|sheet')}<small>{t('offline and as PDF')}</small></span></a>
          <div class="uw-glove"><span class="gl"><Hand size={20} aria-hidden="true" /> {t('Glove mode')}{#if glove.mode === 'auto' && glove.auto.on}<small> · {glove.auto.why === 'ski' ? t('on: ski tour') : t('on: below 5 °C')}</small>{/if}</span><Seg full={false} label={t('Glove mode')} options={GLOVE_MODES.map((g) => ({ key: g.key, name: t(g.name) }))} value={glove.mode} onchange={setGlove} /></div>
        </div>
        <PasstHier place="ride" />
      </section>
      <!-- Answer 3a: the weather hour by hour, start and finish. Answer 5a: saved for offline. -->
      <section class="wxs" aria-labelledby="wx-h">
        <!-- SN1: «Wetter unterwegs»; without a place a row with «Ort wählen» (to Plan) -->
        <h2 id="wx-h" class="sh">{t('Weather on the way')}</h2>
        <p class="ssub">{saved ? t('Loaded {ago}', { ago: ageText(saved.fetchedAt) }) : t('Hour by hour, at start and finish')}{online ? '' : ` · ${t('offline')}`}</p>
        <div class="card wxc">
          {#if !wxPlaces.length}
            <div class="noplace">
              <span class="ib" aria-hidden="true"><MapPin size={18} /></span>
              <div class="tw"><b>{t('Start place missing')}</b><small>{t('With a start place or the GPX the weather comes hour by hour')}</small></div>
              <a class="btn" href="#/pack" onclick={() => openTrip(trip.id)}>{t('Choose place')}</a>
            </div>
          {:else if tooEarly && !saved}
            <p class="tp-muted">{t('The hourly forecast comes {n} days before the day.', { n: FORECAST_DAYS })}</p>
          {:else}
            {#if saved}
              {#each saved.places as p (p.name)}
                {@const hrs = rideHours(p.hours, st.startAt, st.endAt)}
                <div class="wxp2">
                  <h3>{t(p.name)}</h3>
                  <p class="wsum">{wxSummary(hrs)}</p>
                  <ul class="hours">
                    {#each hrs as x (x.t)}
                      <li class:wet={wetH(x)} class:newday={x.h === 0}><span class="hh num">{x.h === 0 || x === hrs[0] ? `${dayName(x.t)} ` : ''}{x.h}</span><b class="num">{x.temp != null ? `${Math.round(x.temp)}°` : '–'}</b><small class="num">{x.rainMm ? `${x.rainMm} mm` : dir(x.rainPct) || '–'}</small><small class="num">{x.wind != null ? `${Math.round(x.wind)} km/h` : '–'}</small>{#if x.gust != null && x.gust >= 30}<small class="num">({Math.round(x.gust)})</small>{/if}</li>
                    {/each}
                  </ul>
                </div>
              {/each}
            {/if}
            <p class="wxbar">
              <button type="button" class="btn sm" disabled={wxBusy || !online} onclick={loadWx}>{wxBusy ? t('Loading …') : saved ? t('Update') : t('Load the forecast')}</button>
            </p>
            {#if wxMsg}<p class="warn" role="status">{wxMsg}</p>{/if}
          {/if}
        </div>
      </section>
      <!-- SK X11 + X16 (SKX4): bike shops around you (the location only when tapped) and the wind map -->
      <Woanders stack context={trip.title ?? ''} links={[{ kind: 'x11', href: bikeShopsUrl(null, lang.v), icon: 'pin', sub: '', locate: true }, { kind: 'x16', href: windyUrl(st.from ?? trip.place), icon: 'wind', sub: t('Wind map for the route') }]} />
    </div>

    <div class="col">
      <!-- Paket K #286 «Ess-Erinnerung» -->
      {#if !trip.finished}{#await import('../lib/unterwegs/Essen.svelte') then m}<m.default tripId={trip.id} until={untilMs} fuelStops={trip.fuelStops ?? []} day={cur} onstate={(x) => (eatNext = x.next)} plan={tripEat(trip)} onplan={(p) => db.trips.update(trip.id, { eat: { ...tripEat(trip), ...p } })} />{/await}{/if}
      <!-- Noah 8a: quick notes for the debrief: two taps, no typing. -->
      <section class="notesec" aria-labelledby="note-h">
        <h2 id="note-h" class="sh">{t('Note for the debrief')}</h2>
        <p class="ssub">{t('lands in the debrief, nothing to fill in')}</p>
        <div class="card">
          <div class="tp-chips qn" role="group" aria-label={t('Quick note')}>
            {#each DEBRIEF_KINDS as k (k.key)}
              <button type="button" class="tp-chip" aria-pressed={quick === k.key} aria-expanded={quick === k.key} onclick={() => (quick = quick === k.key ? null : k.key)}>{#if k.key === 'missing'}<Plus size={16} aria-hidden="true" />{:else if k.key === 'unused'}<Minus size={16} aria-hidden="true" />{:else}<X size={16} aria-hidden="true" />{/if}{t(k.name)}</button>
            {/each}
            <button type="button" class="tp-chip" aria-pressed={quick === 'later'} aria-expanded={quick === 'later'} onclick={() => (quick = quick === 'later' ? null : 'later')} data-note-later><Search size={16} aria-hidden="true" />{t('Check later')}</button>
            <button type="button" class="tp-chip quiet" aria-pressed={quick === 'text'} aria-expanded={quick === 'text'} onclick={() => (quick = quick === 'text' ? null : 'text')}><Mic size={16} aria-hidden="true" />{t('Free text')}</button>
          </div>
          {#if quick === 'unused' || quick === 'broken' || quick === 'later'}
            {@const ask = quick === 'unused' ? t('What did you not need?') : quick === 'later' ? t('What do you want to check later?') : t('What broke?')}
            <div class="pick" role="group" aria-label={ask}>
              <p class="tp-small tp-muted">{ask}{#if quick === 'later'}{' '}{t('It waits in the Inbox, with this tour day.')}{/if}</p>
              {#each bags as z (z.key)}
                <span class="lbl">{placeName(trip, z)}</span>
                <div class="tp-chips">{#each z.entries.filter((e) => itemsById[e.itemId]) as e (e.itemId)}<button type="button" class="tp-chip" onclick={() => quickItem(quick, itemsById[e.itemId])}>{nameOf(itemsById[e.itemId])}</button>{/each}</div>
              {/each}
            </div>
          {:else if quick === 'missing'}
            <form class="noteform" onsubmit={quickMissing}>
              <input class="inp" list="ride-gear" bind:value={missName} placeholder={t('What was missing, e.g. Chamois cream')} aria-label={t('What was missing')} />
              <datalist id="ride-gear">{#each notOnTrip as i (i.id)}<option value={nameOf(i)}></option>{/each}</datalist>
              <button type="submit" class="btn ink" disabled={!missName.trim()}>{t('Save note')}</button>
            </form>
          {:else if quick === 'text'}
            <form class="noteform" onsubmit={saveNote}>
              <textarea class="inp" rows="2" bind:value={note} placeholder={t('e.g. Puncture at km 80, the rain gloves were too thin')} aria-label={t('Note for the debrief')}></textarea>
              <SpeakButton wrap answer onsaid={(w) => (note = appendSpoken(note, w))} />
              <InputBar place="ride" text={note} ontext={(s) => (note = s)} inputs={noteInputs} oninputs={(x) => (noteInputs = x)} />
              <button type="submit" class="btn ink" disabled={!note.trim() && !hasInputs(noteInputs)}>{t('Save note')}</button>
            </form>
          {/if}
          <p class="ok tp-small" role="status">{noteMsg}</p>
          {#if notes.length}
            <ul class="notes">
              {#each shownNotes as n (n.key)}
                <li ontouchstart={() => pressStart(n.key)} ontouchend={pressEnd} ontouchmove={pressEnd} ontouchcancel={pressEnd}><b class="when num">{days > 1 ? `${t('Day {n}', { n: n.day + 1 })} · ` : ''}{time(n.at)}</b><span>{n.text}{#if n.inputs}<InputsView inputs={n.inputs} small />{/if}</span><MoreActions bind:this={noteMenus[n.key]} small title={n.text} label={t('More for this note|ride')} actions={[{ name: t('Remove'), explain: t('with Undo'), icon: X, run: () => dropNote(n) }]} /></li>
              {/each}
            </ul>
            {#if notes.length > NOTES_SHOWN}
              <button type="button" class="tp-link allnotes" aria-expanded={allNotes} onclick={() => (allNotes = !allNotes)}>{allNotes ? t('Show the newest 3 only') : t('All {n} notes', { n: notes.length })}<ChevronRight class="chev" size={16} aria-hidden="true" /></button>
            {/if}
          {/if}
        </div>
      </section>
      <!-- Paket S «Reise-Spur» (Noah 19.10.2026 «1a und b»): a place by tap, the own recording, the tour map -->
      {#if !ahead && !trip.finished}<UsedCard {trip} {items} />{/if}
      {#if !ahead}<SpurCard {trip} />{/if}

      {#if eve?.charge.length}
        <!-- v0.105.0 P5 (T12): tonight's charging as its own list (was inside the evening fold) -->
        <section class="chg" aria-labelledby="chg-h">
          <h2 id="chg-h" class="sh">{t('Charge tonight')}</h2>
          <p class="ssub">{eve.overnight ? t(nightName({ overnight: eve.overnight, tent: trip?.tent })) : t('Every evening on the way')}</p>
          <ChargeList {trip} {items} night={eve.date} head all />
        </section>
      {/if}

      <section class="more" aria-labelledby="more-h">
        <h2 id="more-h" class="sh">{t('More')}</h2>
        <!-- SN1: the three rows in one card, each with its icon and one line -->
        <div class="card mlist">
        <!-- Answer 2b: every bag with what is in it. -->
        <details class="tp-fold">
          <summary><span class="ib" aria-hidden="true"><Search size={18} /></span><span class="tw"><b id="where-h">{t('What is where')}</b><small>{t('every item and its bag')}</small></span><span class="r num">{tn(bags.length, '{n} bag', '{n} bags')}<ChevronRight class="chev" size={18} aria-hidden="true" /></span></summary>
          <div class="in bags">
            {#each bags as z (z.key)}
              <div class="bag">
                <b>{placeName(trip, z)} <span class="num tp-muted">{z.entries.length}</span></b>
                <ul>{#each z.entries as e (e.itemId)}<li>{itemsById[e.itemId] ? nameOf(itemsById[e.itemId]) : e.itemId}{#if (e.qty || 1) > 1}<small> × {e.qty}</small>{/if}</li>{/each}</ul>
              </div>
            {/each}
          </div>
        </details>

        <!-- Answer 4a: the day's stage: start time, nonstop, profile. -->
        <!-- v0.30.1 (Noah C1): also without a route, for the start time of the day. -->
        {#if st.km || st.hours}
        <details class="tp-fold" use:openOnce={!bp}>
          <summary><span class="ib" aria-hidden="true"><RouteIcon size={18} /></span><span class="tw"><b>{nonstop ? t('Nonstop') : days > 1 ? t('Stage {n}', { n: cur + 1 }) : t('Stage')}</b><small class="num">{[st.hours ? `${t('Start')} ${st.start}` : '', st.km ? `${num(st.km)} km` : t('no route')].filter(Boolean).join(' · ')}</small></span><span class="r"><ChevronRight class="chev" size={18} aria-hidden="true" /></span></summary>
          <div class="in">
            {#if st.km}
              <label class="ns"><input type="checkbox" checked={nonstop} onchange={(e) => setNonstop(e.currentTarget.checked)} /> {t('Nonstop: one stage through the night')}</label>
              <div class="nums">
                <div><b class="num">{num(st.km)}</b><span>km</span></div>
                <div><b class="num">{st.gainM ?? '–'}</b><span>{t('m up')}</span></div>
                <div><b class="num">{st.hours}</b><span>{t('h riding')}</span></div>
              </div>
              <div class="times">
                <label>{t('Start')} <input class="inp" type="time" value={st.start} onchange={(e) => setStart(e.currentTarget.value)} /></label>
                <p>{t('Arrive about')} <b class="num">{st.arrive}</b> <small>{pace.mine ? t('without breaks, at your pace') : t('without breaks')}</small></p>
                {#if pace.stops && st.hours}<p>{t('With your usual stops')} <b class="num">{addTime(st.start, st.hours * pace.stops)}</b></p>{/if}
              </div>
              {#if prof}<div class="prof"><Profile detail points={prof.points} from={days > 1 ? prof.from : null} to={prof.to} label={days > 1 ? t('Elevation, stage {n} dark', { n: cur + 1 }) : t('Elevation')} /></div>
              {:else}<p class="tp-muted tp-small">{t('Load the GPX again in Pack to see the elevation profile.')}</p>{/if}
              {#if days > 1 && !nonstop}<p class="tp-muted tp-small">{prof ? t('The route is shared out evenly over {n} days (dark: this stage).', { n: days }) : t('The route is shared out evenly over {n} days.', { n: days })}</p>{/if}
            {:else}
              <div class="times">
                <label>{t('Start')} <input class="inp" type="time" value={st.start} onchange={(e) => setStart(e.currentTarget.value)} /></label>
                <p>{t('Back about')} <b class="num">{st.arrive}</b> <small>{st.hoursGuess ? t('{n} h assumed', { n: num(st.hours) }) : t('{n} h riding', { n: num(st.hours) })}</small></p>
              </div>
              <p class="tp-muted">{t('No route yet. Load the GPX in')} <a href="#/pack">{t('Plan|stage')}</a> {t('under "Trip conditions" (••• menu).')}</p>
            {/if}
          </div>
        </details>
        {/if}
        {#if eve}
          <!-- v0.34.0 (L8): the evening, folded; it opens by itself once the day's riding is over. -->
          <details class="tp-fold eve" use:openOnce={!!st.endAt && clock >= st.endAt}>
            <summary><span class="ib" aria-hidden="true"><Moon size={18} /></span><span class="tw"><b id="eve-h">{t('Evening')}</b><small>{t('charging, clothes for tomorrow')}</small></span><span class="r">{#if eve.overnight}<i class="tp-badge">{t(nightName({ overnight: eve.overnight, tent: trip?.tent }))}</i>{/if}{#if eve.charge.length}<i class="tp-badge num" class:ok={eveCharged.done === eveCharged.total}>{t('Charge {done}/{n}', { done: eveCharged.done, n: eveCharged.total })}</i>{/if}<ChevronRight class="chev" size={18} aria-hidden="true" /></span></summary>
            <ul class="do">
              <li><span class="k"><BedDouble size={18} aria-hidden="true" /></span><div><span class="lab">{t('Night')}</span><span class="val">{#if eve.overnight}{t(nightName({ overnight: eve.overnight, tent: trip?.tent }))}{:else}<span class="tp-muted">{t('Not set')}</span>{' '}<small>· <a class="settap" href="#/pack" onclick={() => openTrip(trip.id)}>{t('Set it in Plan')}</a></small>{/if}</span></div></li>
              <li><span class="k"><Shirt size={18} aria-hidden="true" /></span><div><span class="lab">{t('Lay out for tomorrow')}</span><span class="val">{eve.layOut.length ? names(eve.layOut) : eve.everyRide ? t('Every-ride clothes') : t('Not known yet')}</span></div></li>
              <li><span class="k"><CloudSun size={18} aria-hidden="true" /></span><div><span class="lab">{t('Tomorrow morning')}</span>
                {#if eve.morning}<span class="val num">{t('{span} h', { span: span(eve.morning) })}{#if eve.morning.temp}{` · ${tempText(eve.morning)} · ${eve.morning.wet ? t('rain likely') : t('dry')}`}{/if}{#if eve.morning.wxFrom === 'trip'}{' '}<small>· {t('trip weather')}</small>{:else if !eve.morning.temp}{' '}<small>· {t('no weather yet')}</small>{/if}</span>
                {:else}<span class="val tp-muted">{t('Not known yet')}</span>{/if}
                {#if nextSt?.date && !nextSaved && !nextTooEarly && (nextSt.from ?? trip.place)}<button type="button" class="tp-link" disabled={nextBusy || !online} onclick={loadNextWx}>{nextBusy ? t('Loading …') : t("Load tomorrow's forecast")}</button>{/if}
                {#if nextMsg}<small class="warn" role="status">{nextMsg}</small>{/if}
              </div></li>
            </ul>
          </details>
          <!-- «Abendblick» (Noah 23.11.2026 «G2»): the evening before the last day: what was not used so far, what was missing; the marks of the debrief -->
          {#if abendShows(eve, trip)}
            <details class="tp-fold" data-fold="abend">
              <summary><span class="ib" aria-hidden="true"><ListChecks size={20} /></span><span class="tw"><b>{t('Evening look')}</b><small>{t('what you did not use so far, what was missing')}</small></span><ChevronRight class="chev" size={18} aria-hidden="true" /></summary>
              <div class="in">{#await import('../lib/unterwegs/Abendblick.svelte') then m}<m.default {trip} {items} />{/await}</div>
            </details>
          {/if}
        {/if}
        <!-- Paket K #322 «Wasser- und Essen-Rechner», #99 «Sonne, Mond und Orte», #312 «Umwandeln» -->
        <details class="tp-fold" data-fold="water">
          <summary><span class="ib" aria-hidden="true"><Droplets size={20} /></span><span class="tw"><b>{t('Water and food')}</b><small>{t('for each day and the whole tour')}</small></span><ChevronRight class="chev" size={18} aria-hidden="true" /></summary>
          <div class="in">{#await import('../lib/unterwegs/Wasser.svelte') then m}<m.default days={waterDays} bottles={bottlesL} food={foodList} />{/await}</div>
        </details>
        <details class="tp-fold" data-fold="sky">
          <summary><span class="ib" aria-hidden="true"><Sparkles size={20} /></span><span class="tw"><b>{t('Sun, moon and places')}</b><small>{t('light, dark, and short texts about places on the way')}</small></span><ChevronRight class="chev" size={18} aria-hidden="true" /></summary>
          <div class="in">{#await import('../lib/unterwegs/Himmel.svelte') then m}<m.default {trip} date={st?.date ?? today} place={sunPlace} />{/await}</div>
        </details>
        <details class="tp-fold" data-fold="convert">
          <summary><span class="ib" aria-hidden="true"><FileCog size={20} /></span><span class="tw"><b>{t('Route for other devices')}</b><small>{t('GPX to FIT (Garmin) or KML')}</small></span><ChevronRight class="chev" size={18} aria-hidden="true" /></summary>
          <div class="in">{#await import('../lib/unterwegs/Umwandeln.svelte') then m}<m.default route={trip.route ?? null} />{/await}</div>
        </details>
        <!-- Paket K #1052: this trip's tour in komoot, one tap -->
        <div class="kmrow">{#await import('../lib/unterwegs/KomootTour.svelte') then m}<m.default {trip} />{/await}</div>
        <!-- SN1b (answer 1a): «Tour aus komoot», a quiet last row; the location only when tapped -->
        <div class="kmrow"><KomootRow sport={komootSport(domainOf(trip), bike?.type)} hint={false} /></div>

        </div>
        <p class="kmhint"><MapPin size={16} aria-hidden="true" /><span>{t('The app asks for your location only when you tap. It goes only in the link to komoot and is not stored.')}</span></p>
      </section>
    </div>
  </div>
  <!-- Auffälligkeiten 28.10.2026 (Noah «1a»): «Tour beenden …» is always a visible button at the bottom of the page,
       before setting off too (it was only in «…» then); the last day has its own main button -->
  {#if main.kind === 'start' || main.kind === null}<p class="rendfoot"><button type="button" class="btn rend" onclick={() => (endAsk = true)} data-ride-end-foot><Flag size={18} aria-hidden="true" />{t('End the trip …')}</button><small>{t('Earlier too. The app asks first, and you can undo it.')}</small></p>{/if}
  <!-- Gesamttest 20.10 Design / UI-Grundlagen (idea 1): the tip of the day under the content, not under the help box -->
  <TipLine page="ride" name={t('On the way')} />
  <PageMore page="ride" name={t('On the way')} />
</div>
{#if homeOpen}{#await import('../lib/unterwegs/Heimweg.svelte') then m}<m.default onclose={() => (homeOpen = false)} />{/await}{/if}
{#if lenkerOpen}{#await import('../lib/unterwegs/Lenker.svelte') then m}<m.default ctx={lenkerCtx} onclose={() => (lenkerOpen = false)} />{/await}{/if}
{#if arrivedOpen && trip}{#await import('../lib/haustuer/ArrivedSheet.svelte') then m}<m.default {trip} day={cur} kind={sheetKind} onclose={() => (arrivedOpen = false)} />{:catch}{/await}{/if}
<!-- Klick-Rundgang H09: the sheet names an arrival only from a real start time («Losfahren» or one set), not from 08:00 -->
{#if endAsk}<EndTripSheet {trip} day={cur + 1} {days} arrive={cur + 1 >= days && trip.rideStart?.[days - 1] ? planEnd : ''} onclose={() => (endAsk = false)} />{/if}
{/if}
{#if parkedOpen}{#await import('../lib/haustuer/ParkedSheet.svelte') then m}<m.default onclose={() => (parkedOpen = false)} />{:catch}{/await}{/if}

<style>
  /* Klick-Rundgang H28 */
  .over { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .over p { display: flex; gap: 6px; align-items: center; margin: 0; }
  .lightadd { margin-top: 6px; }
  /* v0.106.0 Design-Refresh P5 (T12): headings above light cards, as on the other trip pages; every
     font size is a type-scale token. */
  .col { min-width: 0; }
  /* Paket K: the helpers card */
  .uw-glove { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 2px; }
  .uw-glove .gl { display: inline-flex; align-items: center; gap: 6px; }
  .uw-glove small { color: var(--ink-2); }
  .col > section { margin: 0 0 24px; }
  .sh { display: flex; align-items: center; gap: 8px; margin: 0; font: 600 var(--fs-sub) / 1.3 var(--font-body); }
  .ssub { margin: 2px 0 8px; color: var(--ink-2); font-size: var(--fs-small); overflow-wrap: break-word; }
  /* v0.67.0 (Ü4a): the waiting state before the start: the date box and the countdown. */
  .wait { display: flex; align-items: center; gap: 14px; margin: 0 0 16px; }
  .wait h2 { margin: 0 0 4px; font: 600 var(--fs-sub) / 1.3 var(--font-body); }
  .wait p { margin: 0; }
  .dbox { display: grid; place-items: center; flex: none; width: 56px; height: 60px; border-radius: var(--r-ctl); background: var(--paper-2); color: var(--ink); }
  .dbox small { font-size: var(--fs-tiny); color: var(--ink-3); }
  .dbox b { font: 700 var(--fs-section)/1 var(--font-body); }
  .parked-solo { display: flex; justify-content: center; margin: 12px 0; }
  .parked-solo .btn { display: inline-flex; align-items: center; gap: 6px; }
  .reopen { display: flex; flex-wrap: wrap; align-items: center; gap: 0 10px; }
  /* SN1: «…» of the trip at the end of the pill line */
  .rmore { margin-left: auto; }
  .rend, .rsos { display: inline-flex; align-items: center; gap: 6px; }
  .rendfoot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin: 24px 0 8px; }
  .rendfoot small { color: var(--ink-2); font-size: var(--fs-small); }
  .rsos { border-color: var(--bad); color: var(--bad); font-weight: 700; }
  .days { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; margin: 0 0 20px; }
  .days .sum { flex-basis: 100%; }
  @media (min-width: 900px) { .days .sum { flex-basis: auto; } }
  /* SN1: the «Jetzt» card: time and stage, the weather in one sentence, four tiles */
  .now { margin: 0 0 24px; }
  .nowh { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--ink-2); font: 400 var(--fs-small) / 1.4 var(--font-body); overflow-wrap: break-word; }
  .nowh :global(svg) { flex: none; }
  .wxhead { margin: 8px 0 0; font: 700 var(--fs-section) / 1.2 var(--font-body); overflow-wrap: break-word; }
  .wxsub { margin: 4px 0 0; color: var(--ink-2); font-size: var(--fs-small); overflow-wrap: break-word; }
  .tt { margin: 2px 0 0; color: var(--ink-2); font-size: var(--fs-small); overflow-wrap: break-word; }
  .howb { display: inline-flex; align-items: center; gap: 2px; min-height: var(--tap); font-size: var(--fs-small); }
  .howp { margin: 0 0 8px; }
  .bn { margin: 8px 0 0; color: var(--ink-3); }
  .tiles { list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 14px 0 0; padding: 0; }
  .tiles li { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 10px; align-items: start; padding: 12px; border-radius: var(--r-ctl); background: var(--paper-2); }
  .tiles li > :global(svg) { margin-top: 2px; color: var(--ink-2); }
  .tiles small { display: block; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .tiles .val { font-weight: 600; }
  .tiles li.wide { grid-column: 1 / -1; }
  .tiles .tall { display: inline-flex; align-items: center; min-height: var(--tap); font-size: var(--fs-small); }
  /* Impeccable Unterwegs 2: the lamps behind one line, so the four tiles stay the same size */
  .lamps summary { display: flex; align-items: center; gap: 2px; min-height: var(--tap); margin: -8px 0 -12px; cursor: pointer; list-style: none; color: var(--ink-2); }
  .lamps summary::-webkit-details-marker { display: none; }
  .lamps summary small { text-decoration: underline; text-underline-offset: 3px; }
  .lamps :global(.chev) { flex: none; transition: transform 0.15s; }
  .lamps[open] :global(.chev) { transform: rotate(90deg); }
  .lamps summary:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; border-radius: 4px; }
  .lamplist { margin-top: 8px; }
  /* a very small phone: one tile per row, so no word breaks */
  @media (max-width: 379px) { .tiles { grid-template-columns: minmax(0, 1fr); } }
  .do { list-style: none; margin: 0; padding: 0; }
  .do li { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; padding: 12px 0; align-items: start; }
  .do li + li { border-top: 1px solid var(--line); }
  .k { width: 34px; height: 34px; border-radius: 8px; background: var(--paper-2); display: grid; place-items: center; color: var(--ink-2); }
  .lab { display: block; font-size: var(--fs-tiny); color: var(--ink-2); }
  .val { display: block; font-size: var(--fs-body); line-height: 1.35; overflow-wrap: break-word; }
  .val small, .do small { font-size: var(--fs-small); color: var(--ink-2); }
  .after { display: flex; gap: 12px; align-items: baseline; margin: 12px 0 0; padding: 0 2px; overflow-wrap: break-word; }
  .after .tt { margin: 0; color: var(--ink-3); white-space: nowrap; }
  .allb { margin: 8px 0 0; }
  .allb > summary { display: flex; align-items: center; gap: 8px; min-height: var(--tap); list-style: none; cursor: pointer; font-weight: 500; font-size: var(--fs-small); }
  .allb > summary::-webkit-details-marker { display: none; }
  .allb > summary :global(.chev) { flex: none; transition: transform 0.15s; color: var(--ink-3); }
  .allb[open] > summary :global(.chev) { transform: rotate(90deg); }
  .allb .r { margin-left: auto; }
  .noroute { margin: 0 0 24px; }
  /* the quick notes */
  .qn { margin: 0; }
  .pick { margin-top: 12px; display: grid; gap: 6px; }
  .pick p { margin: 0; }
  .pick .lbl { margin: 6px 0 0; }
  .noteform { display: grid; gap: 8px; margin-top: 12px; }
  .noteform .btn { justify-self: start; min-height: var(--tap); }
  .ok { margin: 8px 0 0; color: var(--ink-2); font-weight: 600; }
  .ok:empty { display: none; }
  .notes { list-style: none; margin: 12px 0 0; padding: 0; font-size: var(--fs-body); }
  .notes li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 4px 12px; align-items: center; padding: 4px 0; border-top: 1px solid var(--line); }
  .notes .when { flex: none; font-size: var(--fs-tiny); font-weight: 600; }
  .notes li span { min-width: 0; overflow-wrap: break-word; }
  .allnotes { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); margin-top: 4px; }
  @media (max-width: 479px) {
    .notes li { grid-template-columns: minmax(0, 1fr) auto; padding-top: 8px; }
    .notes .when { grid-column: 1 / -1; }
  }
  /* every block of the day */
  .timeline { list-style: none; margin: 0; padding: 0; }
  .timeline li { padding: 0; border-top: 1px solid var(--line); font-size: var(--fs-small); overflow-wrap: break-word; }
  .timeline summary { display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; gap: 10px; align-items: center; min-height: var(--tap); padding: 6px 0; list-style: none; cursor: pointer; }
  .timeline summary::-webkit-details-marker { display: none; }
  .timeline summary :global(.chev) { color: var(--ink-3); transition: transform 0.15s; }
  .timeline details[open] summary :global(.chev) { transform: rotate(90deg); }
  .timeline .full { margin: 0 0 10px 102px; color: var(--ink-2); }
  @media (max-width: 479px) { .timeline .full { margin-left: 0; } }
  .timeline li .tm { color: var(--ink-3); }
  .timeline li.cur { background: var(--hi-soft); margin: 0 -16px; padding: 0 16px 0 13px; border-left: 3px solid var(--hi); }
  .timeline li.cur .tm { color: var(--ink); font-weight: 700; }
  .timeline li.rest { color: var(--ink-3); }
  .timeline small { display: block; color: var(--ink-3); }
  /* the stage */
  .ns { display: flex; gap: 8px; align-items: center; min-height: var(--tap); margin-bottom: 6px; }
  .ns input { width: 22px; height: 22px; }
  .nums { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .nums div { display: flex; flex-direction: column; }
  .nums b { font: 700 var(--fs-section)/1.2 var(--font-body); }
  .nums span { color: var(--ink-3); font-size: var(--fs-small); }
  .times { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 20px; margin-top: 12px; }
  .times label { display: flex; gap: 8px; align-items: center; }
  .times input { min-height: var(--tap); font-size: var(--fs-body); width: auto; }
  .times p { margin: 0; }
  .times small { color: var(--ink-3); font-size: var(--fs-small); }
  .prof { margin-top: 12px; }
  /* the weather hour by hour: one tile per hour, the wet ones blue */
  .wxc { display: grid; gap: 14px; }
  .wxp2 { min-width: 0; }
  .wxp2 h3 { margin: 0; font-size: var(--fs-small); font-weight: 600; color: var(--ink-2); }
  .wsum { margin: 2px 0 8px; font-size: var(--fs-small); }
  .hours { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 4px; }
  .hours li { display: grid; justify-items: center; gap: 2px; padding: 8px 2px; border-radius: 8px; text-align: center; }
  .hours li.wet { background: var(--info-soft); }
  .hours li.newday { box-shadow: inset 2px 0 0 var(--ink-3); }
  .hours .hh { color: var(--ink-2); font-size: var(--fs-tiny); }
  .hours b { font-size: var(--fs-body); }
  .hours small { color: var(--ink-3); font-size: var(--fs-tiny); }
  .wxbar { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; justify-content: flex-end; margin: 0; }
  .wxc > p { margin: 0; }
  /* «Mehr» (SN1): one card, a row per fold with its icon and one line */
  .more .sh { margin-bottom: 8px; }
  .mlist { padding: 0; }
  .mlist .tp-fold { margin: 0; border: 0; border-radius: 0; box-shadow: none; background: none; }
  .mlist .tp-fold + .tp-fold { border-top: 1px solid var(--line); }
  /* SN1b: «Tour aus komoot», the last row of «Mehr», and the line about the location under the card */
  .kmrow { border-top: 1px solid var(--line); }
  .kmhint { display: flex; gap: 8px; margin: 8px 0 0; color: var(--ink-3); font-size: var(--fs-small); line-height: 1.4; }
  .kmhint :global(svg) { flex: none; margin-top: 2px; }
  .ib { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 8px; background: var(--paper-2); color: var(--ink-2); }
  .tw { display: flex; flex-direction: column; min-width: 0; overflow-wrap: break-word; }
  .tw small { color: var(--ink-2); font-size: var(--fs-small); font-weight: 400; }
  /* SN1: the weather without a place: one row with «Ort wählen» */
  .noplace { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  .noplace .tw { flex: 1 1 200px; }
  .noplace .btn { min-height: var(--tap); }
  @media (max-width: 639px) { .noplace .btn { flex: 1 1 100%; } }
  /* SN1: the day next to «Notiz» in the phone's bar */
  .dayside { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; line-height: 1.25; }
  .dayside small { color: var(--ink-2); font-size: var(--fs-small); }
  .bags { display: grid; gap: 10px; }
  @media (min-width: 640px) { .bags { grid-template-columns: 1fr 1fr; } }
  .bag { min-width: 0; }
  .bag ul { margin: 4px 0 0; padding-left: 20px; overflow-wrap: break-word; }
  .warn { color: var(--warn); }
  /* v0.34.0 (L8): the evening is quiet. */
  .eve .do { padding: 0 16px 4px; }
  .eve .do li:first-child { border-top: 1px solid var(--line); }
  .eve .do small a { color: inherit; }
  /* 0.161.0 (Bugfixes 0.132.2): the link in a small line keeps a 44 px target */
  .settap {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
</style>
