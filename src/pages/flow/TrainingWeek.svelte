<script>
  import KlappZeile from '../../lib/ui/KlappZeile.svelte';
  /**
   * «Training» TR4 (Noah 13.10.2026 «1-5a» 4a, «tr1-4 ok»): Aktiv › Training › Woche. An optional goal
   * (hours per week, share in Z1–Z2, a day), the week to plan (sessions with duration and zone per
   * day; what was done comes by itself from Strava and ticks the plan) and the look back: hours per
   * week by zone for six weeks, the plan as a line. Everything is a suggestion: plan, goal and
   * «Wie letzte Woche» can be changed or removed any time. Observation only: nothing is rated.
   */
  import { liveQuery } from 'dexie';
  import { untrack } from 'svelte';
  import { pulsZahlen } from '../../lib/flow/pulszahlen.js';
  import { Target, Plus, Check, Copy, Timer, Heart, Ellipsis, Star } from '@lucide/svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import Seg from '../../lib/ui/Seg.svelte';
  import KindIcon from '../../lib/strava/KindIcon.svelte';
  import KursZeile from '../../lib/ui/KursZeile.svelte';
  import ZielErreicht from '../../lib/ui/ZielErreicht.svelte'; // «Auf Kurs?»: «Ziel erreicht»
  import { weekKurs } from '../../lib/kurs.js';
  import Catchup from '../../lib/training/plans/Catchup.svelte'; // «Auf Kurs?»: «Aufholplan»
  import PlanSheet from '../../lib/ui/PlanSheet.svelte'; // «Vorschläge in den Wochenplan übernehmen»: change day and time of a line of the offer
  import { aufholPlan, caughtUpPlan } from '../../lib/training/aufhol.js';
  import ZoneBar from '../../lib/strava/ZoneBar.svelte';
  import BarChart from '../../lib/charts/BarChart.svelte';
  import ChartSheet from '../../lib/charts/ChartSheet.svelte';
  import { db } from '../../lib/db.js';
  import { zones } from '../../lib/strava/zones.svelte.js';
  import { rideTimeS } from '../../lib/review/fmt.js';
  import { planValue, plannerSessions, PLAN_KEY, GOAL_KEY, DAYS_KEY, cleanDayLimits, SPORTGOALS_KEY, cleanSportGoals, HABITS_KEY, LIBRARY_KEY, cleanLibrary, WEEKS_KEY, cleanWeeks, weekTemplate, insertWeek, libraryOf, TODAYKEEP_KEY, LOADKEEP_KEY, NEXTKEEP_KEY, cleanHabits, planOf, goalOf, cleanSession, prunePlan, copyWeek, doneBy, weekNumbers, weeksTo, isoWeek, mondayOf, weekOf, shiftDay, zoneSecs, mainZone, KIND_NAMES, ZONE_NAMES, typeKey, restOf } from '../../lib/training.js';
  import { dauerSek } from '../../lib/dauer.js';
  import { t, tn, num, locale, lang } from '../../lib/i18n.svelte.js';
  import { phone } from '../../lib/media.svelte.js';
  import { offerDone } from '../../lib/ui/rename.svelte.js';
  import { stravaName } from '../../lib/stravanames.js';
  import { localDay } from '../../lib/localday.js';
  import { weekLoadHint, scaleWeek, planAfterSuggestion } from '../../lib/training/suggest.js';
  import NextWeek from '../../lib/training/plans/NextWeek.svelte'; // «Training verbessern» 8: «Next week» in the look back
  import WeekSaved from '../../lib/training/plans/WeekSaved.svelte'; // «Training verbessern» 11: «My weeks»
  import Library from '../../lib/training/plans/Library.svelte'; // «Training verbessern» 7: «From your library»
  import WeekLoad from '../../lib/training/plans/WeekLoad.svelte'; // «Training verbessern» 6: «A lighter week would fit»
  import Missed from '../../lib/training/plans/Missed.svelte'; // «Training verbessern» 5: «Missed one? Move it»
  import TodayFits from '../../lib/training/plans/TodayFits.svelte'; // «Training verbessern» 4: «Today a lighter one fits»
  import { strava, STRAVA_HASH } from '../../lib/strava/client.svelte.js';
  import { saveAct } from '../../lib/flowdb.js';
  import { blankAct } from '../../lib/flow.js';
  import { SP_KEY, prefsOf as spPrefsOf, teamSessions } from '../../lib/spielerplus.js';
  import SuggestWeek from '../../lib/training/plans/SuggestWeek.svelte'; // «Training verbessern» 2
  import { homeForecast } from '../../lib/home-weather.js';
  import { formQuery } from '../../lib/form-data.js';
  import { loadHfvHint } from '../../lib/home/hfv-data.js';
  import { racesQuery } from '../../lib/race/store.js';
  import { raceTrips, daysBetween } from '../../lib/race/race.js';
  import { raceHref } from '../../lib/race/parts.js';
  import { DREAMS_KEY, storeOf as dreamStore, dreamList } from '../../lib/dreams.js'; // «Tour einplanen»
  import { weekQuery } from '../../lib/woche/load.js'; // «Zeitplan»: the dates of the week stand in the schedule
  import { buildWeek } from '../../lib/woche.js';
  import { WEEKPLAN_KEY, weekHours, TYPES, plannedMins } from '../../lib/training/wochenplan.js';
  import { planMissed, movedPlan, countedPlan, addLetGo, LETGO_KEY } from '../../lib/training/verpasst.js'; // «Verpasst? Ich verteile neu» // «Zeitplan»: the suggestions of the weekly plan
  import { loadWeekData, doneWeek, planWeekNumbers, weekPlanOf, weekShareOf } from '../../lib/training/wochenzahlen.js'; // «Eine Wochenrechnung»: Erledigt and Geplant of the week, ONE place
  import { WEEKLOG_KEY, QUIET, logOf, weekLog, weekPins, setMode, hoursOverride, setDone, dismiss, movePin, clearPin, backToStandard, setReleased, setPins, withSnapshot, syncTpDone, tpTicks, tpSnapUnits, progress, suggest, streakNow, pastWeeks } from '../../lib/training/wochenlog.js';
  import YourStand from '../../lib/training/YourStand.svelte'; // V4b2: the card «Your status»
  import { restLine } from '../../lib/training/dein-stand.js';
  import WeekBar from '../../lib/training/week/WeekBar.svelte'; // «Eine Wochenansicht»: arrows, «Kind: Normal ▾», «Adjust the plan»
  import WeekStatus from '../../lib/training/week/WeekStatus.svelte'; // the one card «This week»
  import UnitSheet from '../../lib/training/week/UnitSheet.svelte'; // the «⋯» menu of a unit
  import { MODES, turnMode, withHours } from '../../lib/training/week/modes.js';
  import { startUnitDone } from '../../lib/flow/ui.svelte.js';
  import { timedrag } from '../../lib/ui/timedrag.js';
  import { needsSheet as needsUnitSheet, removeUnitEntries } from '../../lib/flow/unitdone.js';
  import { UNIT_NAME, whyOf, timeChoices, lengthOf, hmOf } from '../../lib/training/wochenplan-text.js';
  import { toMin, fmtMin, sortRows, busyOf, freeSlot, joinAllDay } from '../../lib/training/zeitplan.js';

  let { acts = [] } = $props();

  const today = localDay();
  const planQ = liveQuery(async () => (await db.settings.get(PLAN_KEY))?.value ?? null);
  const spQ = liveQuery(async () => (await db.settings.get(SP_KEY))?.value ?? null); // the team dates replace the plan's own ice hockey (Noah 23.11.2026 «1a»)
  const goalQ = liveQuery(async () => (await db.settings.get(GOAL_KEY))?.value ?? null);
  const plan = $derived(planOf($planQ));
  const daysQ = liveQuery(async () => (await db.settings.get(DAYS_KEY))?.value ?? null);
  const dayLimits = $derived(cleanDayLimits($daysQ));
  // the forecast of the home place, for rain in the week suggestion (none without a home place or offline)
  let homeFc = $state(null);
  $effect(() => {
    homeForecast(db).then((f) => (homeFc = f)).catch(() => {});
  });
  const sgQ = liveQuery(async () => (await db.settings.get(SPORTGOALS_KEY))?.value ?? null);
  const sportGoals = $derived(cleanSportGoals($sgQ));
  const saveSportGoals = (v) => db.settings.put({ key: SPORTGOALS_KEY, value: cleanSportGoals(v) });
  const habQ = liveQuery(async () => (await db.settings.get(HABITS_KEY))?.value ?? null);
  const habits = $derived(cleanHabits($habQ));
  const saveHabits = (v) => db.settings.put({ key: HABITS_KEY, value: cleanHabits(v) });
  const saveLimits = (v) => db.settings.put({ key: DAYS_KEY, value: cleanDayLimits(v) });
  const goal = $derived(goalOf($goalQ));
  // Gesamttest 20.10.2026 (journey): from the training back to the next race (the race already links to its plan)
  const tripsQ = liveQuery(() => db.trips.toArray());
  const racesQ = racesQuery();
  const nextRace = $derived(raceTrips($tripsQ ?? [], $racesQ ?? {}, today).coming.find((r) => r.startDate && r.startDate >= today) ?? null);

  // «Training verbessern» 1: the sessions can be of any sport of Aktiv (yoga, climbing, gym …); ticked there, they tick here
  const actsQ = liveQuery(() => db.flowActs.toArray());
  const logQ = liveQuery(() => db.flowLog.where('day').between(shiftDay(today, -60), shiftDay(today, 60), true, true).toArray());
  const sports = $derived(($actsQ ?? []).filter((a) => !a.paused).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
  const sportName = (a) => (a ? (lang.v === 'de' && a.nameDe ? a.nameDe : a.name) || t('Activity') : '');
  const sportById = (id) => ($actsQ ?? []).find((a) => a.id === id);
  const sportDone = (s) => !!s.sport && ($logQ ?? []).some((e) => e.actId === s.sport && e.day === s.day);
  const doneOf = (s, day) => (s.sport ? (sportDone(s) ? { day: s.day, kind: s.kind, byHand: true } : s.done ? { day: s.day, kind: s.kind, byHand: true } : null) : doneBy(s, day, plan.filter((x) => !x.sport)));
  const planName = (s) => s.name || (s.sport ? sportName(sportById(s.sport)) : '') || t(KIND_NAMES[s.kind]);
  let newSport = $state(null); // the name of a sport being added, or null
  async function addSport() {
    const name = (newSport ?? '').trim().slice(0, 40);
    if (!name) return;
    const act = blankAct(($actsQ ?? []).length);
    act.id = `act-${Date.now().toString(36)}`;
    act.name = name;
    act.goals = [];
    await saveAct(db, act);
    form.sport = act.id;
    newSport = null;
  }

  const formQ = formQuery(today);
  // a high HRV today (Noah 29.11.2026 «4a»): the hard session of the suggested week moves to today
  const hfvQ = liveQuery(() => loadHfvHint(db, today));
  // «Training verbessern» 2: the suggestion replaces the planned days from today on; Undo puts the old plan back
  async function applySuggestion(list) {
    const before = plan;
    await savePlan(planAfterSuggestion(plan, list, { monday, today })); // what comes from TrainingPeaks stays (Noah 23.11.2026 «5a»)
    offerDone(t('Suggestion for the week taken over.'), () => savePlan(before));
  }

  // «Training verbessern» 4 «Heute passt»: the session of today becomes the lighter one; Undo puts it back
  async function lighterToday(before, lighter) {
    await db.settings.put({ key: TODAYKEEP_KEY, value: { day: today } }); // answered: the card does not offer it twice
    await savePlan(plan.map((x) => (x.id === before.id ? lighter : x)));
    offerDone(t('«{name}» made lighter.', { name: planName(before) }), async () => {
      await db.settings.delete(TODAYKEEP_KEY);
      await savePlan(plan.map((x) => (x.id === before.id ? before : x)));
    });
  }

  // «Training verbessern» 8: the look back suggests next week (hours like last week, a little more, easier); a tap opens its suggestion
  let nextPreset = $state(null);
  const lastWeekHours = $derived(weekNumbers(acts, plan, shiftDay(mondayOf(today), -7), zones.bounds, doneSecsOf(shiftDay(mondayOf(today), -7))).secs / 3600);
  // from Friday to Sunday, until next week is planned or «Not now» is tapped; it says why and shows the goals per sport
  const nextMonday = $derived(shiftDay(mondayOf(today), 7));
  const todayDow = $derived((new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7);
  const nextKeepQ = liveQuery(async () => (await db.settings.get(NEXTKEEP_KEY))?.value ?? null);
  const nextPlanned = $derived(plan.some((s) => s.day >= nextMonday && s.day < shiftDay(nextMonday, 7)));
  const showNext = $derived(monday === mondayOf(today) && todayDow >= 4 && !nextPlanned && $nextKeepQ?.monday !== mondayOf(today));
  const lastPlanned = $derived(plan.filter((s) => s.day >= shiftDay(mondayOf(today), -7) && s.day < mondayOf(today)));
  const lastMissed = $derived(lastPlanned.filter((s) => !doneOf(s, acts.filter((a) => a.day === s.day))));
  const nextReason = $derived(
    lastMissed.length
      ? tn(lastMissed.length, '1 planned session did not happen last week.', '{n} planned sessions did not happen last week.')
      : lastPlanned.length
        ? t('All planned sessions of last week were done.')
        : t('Nothing was planned last week: the hours you trained count.'),
  );
  const nextGoals = $derived(
    Object.entries(sportGoals)
      .filter(([, n]) => n > 0)
      .map(([id, n]) => ({ id, n, name: sportName(sportById(id)) }))
      .filter((g) => g.name),
  );
  const laterNext = () => db.settings.put({ key: NEXTKEEP_KEY, value: { monday: mondayOf(today) } });
  function pickNext(h) {
    monday = shiftDay(mondayOf(today), 7);
    nextPreset = { hours: h, n: Date.now() };
    setTimeout(() => document.getElementById('plan-h')?.scrollIntoView?.({ block: 'start' }), 50);
  }

  // «Training verbessern» 7 «Einheiten-Bibliothek»: keep a session, plan it again with one tap, rename, delete (Undo)
  const libQ = liveQuery(async () => (await db.settings.get(LIBRARY_KEY))?.value ?? null);
  const library = $derived(libraryOf($libQ, t));
  const saveLibrary = (v) => db.settings.put({ key: LIBRARY_KEY, value: cleanLibrary(v) });
  function pickFromLibrary(e) {
    form = { ...form, kind: e.kind, name: e.name, mins: e.mins, zone: e.zone ?? 0, sport: e.sport ?? '' };
    saveLibrary(library.map((x) => (x.id === e.id ? { ...x, uses: x.uses + 1 } : x))); // «Most used first»
  }
  async function saveToLibrary() {
    const name = (form.name ?? '').trim() || (form.sport ? sportName(sportById(form.sport)) : '') || t(KIND_NAMES[form.kind]);
    const mins = Math.round(Number(form.mins));
    if (!(mins > 0)) return;
    await saveLibrary([...library, { id: `lib-${Date.now().toString(36)}`, name, kind: form.kind, mins, zone: form.zone || null, sport: form.kind === 'other' ? form.sport : '', group: '', uses: 0 }]);
    offerDone(t('«{name}» kept in the library.', { name }));
  }
  // every change of the library (rename, move, group, delete) offers Undo
  function changeLibrary(list, msg) {
    const before = library;
    saveLibrary(list);
    if (msg) offerDone(msg, () => saveLibrary(before));
  }

  // «Training verbessern» 11 «Ganze Wochen merken»: keep the week as a template, put a kept week in (add or replace), Undo for every change
  const weeksQ = liveQuery(async () => (await db.settings.get(WEEKS_KEY))?.value ?? null);
  const keptWeeks = $derived(cleanWeeks($weeksQ));
  const saveWeeks = (v) => db.settings.put({ key: WEEKS_KEY, value: cleanWeeks(v) });
  async function keepWeek(name, group) {
    const stored = cleanWeeks((await db.settings.get(WEEKS_KEY))?.value);
    const items = weekTemplate(sessions, monday, planName);
    if (!items.length) return;
    await saveWeeks([...stored, { id: `wk-${Date.now().toString(36)}`, name, group, uses: 0, items }]);
    offerDone(t('«{name}» kept as a week.', { name }));
  }
  function changeWeeks(list, msg) {
    const before = keptWeeks;
    saveWeeks(list);
    if (msg) offerDone(msg, () => saveWeeks(before));
  }
  async function putWeek(w, mode) {
    const stored = planOf(await db.settings.get(PLAN_KEY)); // the stored rows, not the derived ones (the page may have opened a moment ago)
    const before = stored;
    await savePlan(insertWeek(stored, w, monday, mode, (s) => !!doneOf(s, acts.filter((a) => a.day === s.day))));
    saveWeeks(keptWeeks.map((x) => (x.id === w.id ? { ...x, uses: x.uses + 1 } : x)));
    offerDone(mode === 'replace' ? t('«{name}» replaces the sessions of this week.', { name: w.name }) : t('«{name}» added to this week.', { name: w.name }), () => savePlan(before));
  }

  // «Training verbessern» 6 «Wochenlast-Wächter»: the planned week against the 3 weeks before; «Shorten» scales what is still to come (Undo)
  const loadHint = $derived(monday >= mondayOf(today) ? weekLoadHint([3, 2, 1].map((n) => Math.round(weekNumbers(acts, plan, shiftDay(monday, -7 * n), zones.bounds, doneSecsOf(shiftDay(monday, -7 * n))).secs / 60)), nums.planned) : null);
  async function shortenWeek(h) {
    const before = plan;
    await db.settings.put({ key: LOADKEEP_KEY, value: { monday } }); // answered: the card does not offer it twice
    await savePlan(scaleWeek(plan, { monday, today, target: h.target }));
    offerDone(t('Week shortened.'), async () => {
      await db.settings.delete(LOADKEEP_KEY);
      await savePlan(before);
    });
  }

  // «Verpasst? Ich verteile neu» (Noah 29.11.2026 «1a 2a 3a 4a 5a»): planned earlier this week, not done. Every session gets a suggestion
  // (day and time that fit: free day, no second hard session, dry weather, the weekly hours; next week when this one is full), «Does that
  // count?» when an activity already covers it, one button for all, «Another day» and «Let it go» with a reason (Undo for each)
  const missed = $derived(plan.filter((s) => s.day >= mondayOf(today) && s.day < today && !doneOf(s, acts.filter((a) => a.day === s.day))));
  const rangeFrom = mondayOf(today);
  // what else the two weeks hold: the suggestions of the weekly plan (not released, not ticked) and the dates of the team
  const busyDays = $derived.by(() => {
    const out = [];
    for (const mon of [rangeFrom, shiftDay(rangeFrom, 7)]) {
      const w = wpFor(mon);
      if (!w) continue;
      for (const u of w.wk.units) if (!['med', 'stretch', 'rest'].includes(u.type) && !w.log.released.includes(u.id) && !w.log.done[u.id]) out.push({ day: shiftDay(mon, u.d), time: u.t, mins: u.mins, hard: TYPES[u.type]?.load === 'H' });
    }
    for (const x of teamSessions(spPrefsOf($spQ))) if (x.team === 'date' && x.day) out.push({ day: x.day, time: x.time, mins: x.mins, hard: true });
    return out;
  });
  const forecastWx = $derived(Object.fromEntries((homeFc?.days ?? []).filter((d) => d.rain).map((d) => [d.date, d.rain])));
  const spread = $derived.by(() => {
    if (!missed.length) return { items: [], missing: 0, all: [] };
    const now = new Date();
    return planMissed({ missed, plan, today, nowMin: now.getHours() * 60 + now.getMinutes(), goalMins: weekGoal ? weekGoal * 60 : 0, doneMins: Math.round(weekNumbers(acts, plan, rangeFrom, zones.bounds, doneSecsOf(rangeFrom)).secs / 60), busy: busyDays, rest: restOf($planQ), wx: forecastWx, acts });
  });
  const whenLabel = (p) => {
    const day = p.day === today ? t('Today|missed') : p.day === shiftDay(today, 1) ? t('Tomorrow') : fmt(p.day, { weekday: 'short' });
    const at = p.time ? `${day} ${p.time}` : day;
    return p.day >= shiftDay(rangeFrom, 7) && p.day !== shiftDay(today, 1) ? t('{when} (next week)', { when: at }) : at;
  };
  const missTargets = $derived([
    ...Array.from({ length: 7 }, (_, i) => shiftDay(today, i)).filter((d) => d < shiftDay(rangeFrom, 7)).map((d, i) => ({ day: d, label: i === 0 ? t('Today|missed') : fmt(d, { weekday: 'short' }) })),
    ...Array.from({ length: 7 }, (_, i) => shiftDay(rangeFrom, 7 + i)).map((d) => ({ day: d, label: fmt(d, { weekday: 'short', day: 'numeric', month: 'numeric' }) })),
  ]);
  async function pickMissed(s, p) {
    const before = plan;
    await savePlan(movedPlan(plan, s, p));
    offerDone(t('«{name}» moved.', { name: planName(s) }), () => savePlan(before));
  }
  async function otherMissed(s, day) {
    await pickMissed(s, { day });
  }
  async function countMissed(s, c) {
    const before = plan;
    await savePlan(countedPlan(plan, s, c));
    offerDone(t('«{name}» counts as done.', { name: planName(s) }), () => savePlan(before));
  }
  async function spreadAll(list) {
    const before = plan;
    await savePlan(list.reduce((p, i) => movedPlan(p, i.s, i.pick), plan));
    offerDone(tn(list.length, '{n} session spread.', '{n} sessions spread.'), () => savePlan(before));
  }
  async function letGoMissed(s, reason) {
    const before = plan;
    const kept = (await db.settings.get(LETGO_KEY))?.value ?? null;
    await savePlan(plan.filter((x) => x.id !== s.id));
    if (reason) await db.settings.put({ key: LETGO_KEY, value: addLetGo(kept, { day: s.day, reason, kind: s.kind, mins: s.mins }) });
    offerDone(t('«{name}» let go.', { name: planName(s) }), async () => {
      await savePlan(before);
      if (reason) await db.settings.put({ key: LETGO_KEY, value: kept ?? { items: [] } });
    });
  }

  let monday = $state(mondayOf(today));

  // «Zeitplan» (Noah 21.11.2026 «V4 ok»): the week as a schedule. Every day lists own sessions, TrainingPeaks, the suggestions of the
  // weekly plan (dashed) and the dates with their time; the free slot of the day is the button to plan a session.
  const srcQ = weekQuery(today);
  const dateSrc = $derived($srcQ);
  const weekDatesRaw = $derived(
    dateSrc
      ? buildWeek({ ...dateSrc, forecast: null, hide: [], monday, today, goalHours: null, actName: (id) => id })
          .days.map((d) => ({ day: d.day, rows: d.entries.filter((e) => e.kind === 'date').map((e) => ({ key: e.id, allDay: !!e.allDay, title: e.sub?.src === 'spielerplus' && e.sub.name ? `${e.sub.name} · ${e.title}` : e.title, time: e.time || '', mins: e.sub?.mins ?? 60 })) }))
      : [],
  );
  // Noah 01.12.2026 «alles andere prüfen»: an all-day entry that lasts several days (a trip, a day off) stands once, on its first day, with «Fri–Sun» behind it, not on every day
  const weekDates = $derived(joinAllDay(weekDatesRaw, (from, to) => `${fmt(from, { weekday: 'short' })}–${fmt(to, { weekday: 'short' })}`));
  const wpQ = liveQuery(async () => (await db.settings.get(WEEKPLAN_KEY))?.value ?? null);
  const wlQ = liveQuery(async () => (await db.settings.get(WEEKLOG_KEY))?.value ?? null);
  // ONE hours goal (Noah 26.11.2026): the weekly plan's hours when a plan is saved, else the training goal's while its day has not passed
  const goalHours = $derived(weekHours({ goal: $goalQ, weekplan: $wpQ }, today));
  // the goal of THIS week: the hours written for it («Stunden nur diese Woche») or the normal goal; «You still miss …», «Missed one?» count against it
  const weekGoal = $derived(hoursOverride(logOf($wlQ), mondayOf(today)) ?? goalHours);
  // only this week and next week carry suggestions, and only once a weekly plan was saved
  const wpFor = (mon) => weekPlanOf({ weekplan: $wpQ, weeklog: $wlQ, plan: $planQ, sp: $spQ }, mon, today); // the planner's week: one place (training/wochenzahlen.js)
  const wpWeek = $derived(wpFor(monday));
  // «Eine Wochenrechnung» (Noah 06.12.2026 «ja»): «Done» is the shared Erledigt of the week (ticks, the watch and Strava once each: the same number as
  // Heute, the Wochenrückblick and Auswerten), «Planned» and «ticked off» come from the same place (training/wochenzahlen.js)
  const dataQ = liveQuery(() => loadWeekData(db, today));
  const wdata = $derived($dataQ ?? null);
  const sharedDone = (m) => doneWeek(wdata, m);
  const doneSecsOf = (m) => sharedDone(m)?.secs ?? null; // null while the data is read: the recordings alone count
  const realMonday = mondayOf(today);
  const nowWeek = $derived(wpFor(realMonday));
  const live = $derived(monday === realMonday); // only this week can be ticked or let go; this week and next week can be moved
  const canMove = $derived(monday >= realMonday && monday <= shiftDay(realMonday, 7));
  const unitName = (u) => t(UNIT_NAME[u.type] ?? 'Session');
  const quiet = (u) => QUIET.includes(u.type);
  // the units of the weekly plan as rows of their day; those let go stay in the week (dimmed) so «Count it again» can be found, but do not count
  const suggested = $derived.by(() => {
    if (!wpWeek) return [];
    const { wk, log } = wpWeek;
    return wk.units.filter((u) => !quiet(u)).map((u) => ({ key: u.id, day: shiftDay(monday, u.d), title: unitName(u), time: u.t, mins: u.mins, done: !!log.done[u.id], released: log.released.includes(u.id), unit: u }));
  });
  // meditation and stretching: small ones, only a tick (they do not take a place of the day)
  const quietOf = (d) => (wpWeek ? wpWeek.wk.units.filter((u) => quiet(u) && shiftDay(monday, u.d) === d) : []);
  // Noah 01.12.2026 «Reihenfolge der Zeiten»: the small ones stand in the day by their time too (06:45 meditation above the 10:00 session); the free slot ignores them
  const listRows = (d) => sortRows([...dayRows(d), ...quietOf(d).map((u) => ({ row: 'quiet', key: u.id, time: u.t, unit: u }))]);
  // Noah 23.11.2026 «4a»: «planned 19:20 of 15 h» counts everything the week holds: the units of the weekly plan, the sessions (TrainingPeaks, a training plan, by hand)
  // and the team dates; the goal is the one of the weekly plan (its own goal in a week with TrainingPeaks or team dates).
  // Noah 06.12.2026 «ja»: ONE count for all pages (training/wochenzahlen.js): the free rest day holds no hours, a unit let go does not count
  const weekAll = $derived.by(() => {
    const p = planWeekNumbers({ units: wpWeek?.wk.units ?? [], released: wpWeek?.log.released ?? [], sessions: plan, team: wpWeek?.wk.team ?? [], monday });
    if (!wpWeek) return { mins: p.mins, goalMins: goalHours ? goalHours * 60 : 0, ...p };
    const { wk, cfg } = wpWeek;
    const outside = (wk.tp ?? []).reduce((a, x) => a + x.mins, 0) + p.team;
    return { ...p, goalMins: (outside > 0 ? cfg.tpHours || cfg.hours : cfg.hours) * 60 };
  });
  // Impeccable Training 01.01.2027 N1 (Noah «alle Funde N1-N7 lösen»): ONE goal on the page. The card says «von x h Ziel» with the goal of the shown week
  // (`weekAll.goalMins`: in a week with TrainingPeaks or team dates its own one), so the chart line and the line under the chart say the same number.
  const goalShown = $derived(weekAll.goalMins ? weekAll.goalMins / 60 : goalHours);
  // «Auf Kurs?» (Noah 29.11.2026 «1a»): the hours goal of this week, in its goal card: what you did + what the plan still holds from today on, against the goal.
  // «geplant a von b» above counts the suggestions of days that passed, too; this line counts only what can still happen.
  // Noah «3a» 28.12.2026: meditation and stretching count here like in «geplant» and in the goal (only the free rest day holds no hours).
  const kursWeek = $derived.by(() => {
    if (!weekGoal || monday !== mondayOf(today)) return null;
    const end = shiftDay(monday, 7);
    const units = wpWeek ? wpWeek.wk.units.filter((u) => u.type !== 'rest' && shiftDay(monday, u.d) >= today && !wpWeek.log.done[u.id] && !wpWeek.log.released.includes(u.id)) : [];
    const own = plan.filter((s) => s.day >= today && s.day < end && !doneOf(s, acts.filter((a) => a.day === s.day)));
    const left = units.reduce((a, u) => a + u.mins, 0) + own.reduce((a, s) => a + (s.mins || 0), 0);
    return weekKurs({ doneMins: nums.secs / 60, planLeftMins: left, goalMins: weekGoal * 60 });
  });
  // «Aufholplan» (Noah 29.11.2026 «unbedingt», «4b»): opens under «A little behind»; missed sessions of this week that move + new light sessions for the rest, one write, one Undo
  let catchOpen = $state(false);
  let detailsOpen = $state(false); // «Details» of the card «This week» (the goal form lives there)
  const usualKind = $derived.by(() => {
    const from = shiftDay(today, -28);
    const n = {};
    for (const a of acts) if (a.day >= from && ['bike', 'run', 'hike'].includes(a.kind)) n[a.kind] = (n[a.kind] ?? 0) + 1;
    return Object.entries(n).sort((x, y) => y[1] - x[1])[0]?.[0] ?? 'bike';
  });
  const catchup = $derived.by(() => {
    if (!catchOpen || kursWeek?.state !== 'behind') return null;
    const now = new Date();
    return aufholPlan({ gapMins: kursWeek.gap, kind: usualKind, seed: now.getTime().toString(36), missed, plan, today, nowMin: now.getHours() * 60 + now.getMinutes(), goalMins: weekGoal * 60, doneMins: Math.round(nums.secs / 60), busy: busyDays, rest: restOf($planQ), wx: forecastWx, acts });
  });
  // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b»): a line of the offer can be changed (day, time, minutes) in the window before «Put it in the week plan»;
  // the changes stand for this offer only and are lost when it closes. A move is kept by its session, a new light session by its place in the list (its id changes with every calculation)
  let catchEdits = $state({});
  let catchEditing = $state(null); // { key, title, day, time, mins } while the window is open
  $effect(() => {
    if (!catchOpen) catchEdits = {};
  });
  const catchShown = $derived.by(() => {
    if (!catchup) return null;
    const moves = catchup.moves.map((m) => (catchEdits[`m:${m.s.id}`] ? { ...m, pick: { ...m.pick, ...catchEdits[`m:${m.s.id}`] } } : m));
    const adds = catchup.adds.map((a, i) => (catchEdits[`a:${i}`] ? { ...a, ...catchEdits[`a:${i}`] } : a));
    const covered = moves.reduce((n, m) => n + (m.pick.mins || m.s.mins || 0), 0) + adds.reduce((n, a) => n + a.mins, 0);
    return { ...catchup, moves, adds, covered, gapLeft: Math.max(0, Math.round(kursWeek?.gap ?? 0) - covered) };
  });
  const catchDays = $derived(Array.from({ length: 7 }, (_, i) => shiftDay(monday, i)).map((d) => ({ day: d, past: d < today })));
  function saveCatchEdit({ day, time, mins }) {
    catchEdits = { ...catchEdits, [catchEditing.key]: { day, time: time || undefined, mins: mins || catchEditing.mins } };
  }
  async function applyCatchup(c) {
    const before = plan;
    await savePlan(caughtUpPlan(plan, c));
    catchOpen = false;
    offerDone(t('Catch-up plan written into the week.'), () => savePlan(before));
  }
  // V4b2 «Lighter» / «Harder» / «Rainy week» / «Ski tour week» (+ the two focuses): the kind of the shown week (this week and next), with Undo
  const weekMode = $derived(weekLog(logOf($wlQ), monday).mode);
  async function toggleWeekMode(key) {
    const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
    const before = weekLog(cur, monday).mode;
    const next = setMode(cur, monday, turnMode(before, key), today);
    if (next === cur) return;
    const at = monday;
    await db.settings.put({ key: WEEKLOG_KEY, value: next });
    const name = t(MODES.find((m) => m.key === key).name);
    offerDone(!before[key] ? t('{what} is on for this week.', { what: name }) : t('{what} is off again.', { what: name }), async () => {
      const now = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
      await db.settings.put({ key: WEEKLOG_KEY, value: setMode(now, at, before, today) });
    });
  }

  // «Stunden nur diese Woche» (Noah 29.11.2026 «1-5a»): the hours written for the shown week; the plan spreads them, the normal goal stays
  // the writes queue up one after the other: quick taps on «one hour less» never lose a step
  let hoursQueue = Promise.resolve();
  const setWeekHours = (h) => (hoursQueue = hoursQueue.then(() => writeHours(h)));
  async function writeHours(h) {
    const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
    const next = setMode(cur, monday, withHours(weekLog(cur, monday).mode, h), today);
    // no message with Undo: the window of the kind of week is open, and «Back to the goal» there takes the hours back
    if (next !== cur) await db.settings.put({ key: WEEKLOG_KEY, value: next });
  }

  // ---- the units of the weekly plan: tick, move, let go, Strava ----
  // «Eine Wochenansicht» (Noah 29.11.2026 «1-5a»): what the weekly plan page did with a unit is done here, in the week itself.
  async function writeLog(change) {
    const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
    const next = change(cur);
    if (next !== cur) await db.settings.put({ key: WEEKLOG_KEY, value: next });
  }
  // «Plan zuerst» (T4): ticking a unit opens the short sheet (duration from the plan, feeling) and then «Geschafft»; Strava's «yes» and the
  // daily habits tick at once. Taking a tick back also takes the entry of the unit out of the history.
  async function tick(u, on, box = null, direct = false) {
    const w = nowWeek;
    if (!w) return;
    if (on && !direct && needsUnitSheet(u.type)) {
      if (box) box.checked = false; // nothing is ticked before «Save»
      startUnitDone({ id: u.id, type: u.type, mins: u.mins, monday: realMonday, units: w.wk.units, hours: w.cfg.hours, today });
      return;
    }
    await writeLog((cur) => setDone(cur, realMonday, u.id, on, today, w.wk.units, w.cfg.hours, tpSnapUnits(w.wk.tp)));
    if (!on) await removeUnitEntries(db, realMonday, u.id);
    offerDone(on ? t('Ticked off: {what}.', { what: unitName(u) }) : t('Tick removed: {what}.', { what: unitName(u) }), () => tick(u, !on, null, true));
  }
  async function letGo(u, on) {
    await writeLog((cur) => setReleased(cur, realMonday, u.id, on, today));
    offerDone(on ? t('{what} is let go for this week. It does not count for the week star.', { what: unitName(u) }) : t('{what} counts again.', { what: unitName(u) }), () => letGo(u, !on));
  }
  async function stravaNo(a) {
    await writeLog((cur) => dismiss(cur, realMonday, a.id, today));
  }
  const stravaLine = (a) => {
    const l = lengthOf(Math.round((a.movingS || 0) / 60));
    return t('Strava: {what}, {len}. Does this fit the unit?', { what: a.name || t('Activity'), len: t(l.text, l.vars) });
  };
  const sugg = $derived(live && nowWeek ? suggest(nowWeek.wk.units, acts, realMonday, nowWeek.log.done, nowWeek.log.no) : {});
  // a change of the week's moves; one Undo takes a move and «back to the standard week» back
  async function changePins(change, text) {
    const at = monday;
    const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
    const before = weekLog(cur, at).pins;
    const beforeMode = weekLog(cur, at).mode;
    const next = change(cur, at);
    if (next === cur) return;
    await db.settings.put({ key: WEEKLOG_KEY, value: next });
    // a move and «back to the standard week» are both taken back by one Undo (the pins and the kind of the week as they were)
    offerDone(text, async () => {
      const now = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
      await db.settings.put({ key: WEEKLOG_KEY, value: setMode(setPins(now, at, before, today), at, beforeMode, today) });
    });
  }
  // moves queue up one after the other, and a part left out (null) is taken from what is stored now, so two quick changes (day, then time) never undo each other
  let queue = Promise.resolve();
  const moveUnit = (u, d, time) => {
    const at = monday;
    queue = queue.then(async () => {
      const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
      const pin = weekLog(cur, at).pins[u.id];
      const nd = d ?? pin?.d ?? u.d;
      const nt = time ?? pin?.t ?? u.t;
      await changePins((c) => movePin(c, at, u.id, nd, nt, today), t('Moved: {what} is now on {day} at {time}. The rest of the week planned itself anew.', { what: unitName(u), day: dayName(nd), time: nt }));
    });
    return queue;
  };
  // «Back to the suggestion»: the own move goes; when an earlier week's move would then come back, the week starts from the standard week (Noah 26.11.2026 «3a»)
  const unmoveUnit = (u) =>
    changePins(
      (cur, at) => {
        const next = clearPin(cur, at, u.id, today);
        return weekPins(next, at).pins[u.id] ? backToStandard(next, at, today) : next;
      },
      u.carried ? t('{what} is back on the standard week.', { what: unitName(u) }) : t('{what} is back on the suggestion.', { what: unitName(u) }),
    );
  const backStd = () => changePins((cur, at) => backToStandard(cur, at, today), t('This week starts from the standard week again.'));
  const carriedN = $derived(wpWeek ? wpWeek.wk.units.filter((u) => u.carried).length : 0);
  const dayName = (d, style = 'long') => fmt(shiftDay(monday, d), { weekday: style });
  const lengthText = (m) => {
    const l = lengthOf(m);
    return t(l.text, l.vars);
  };
  const whyText = (u) => {
    const w = whyOf(u.why);
    return t(w.text, { day: dayName(u.d), a: w.a ? t(w.a) : '', b: w.b ? t(w.b) : '' });
  };
  // «Termine ziehen» (Noah 24.11.2026): a unit pulled onto another day does the same as «Move» (day; the time stays), with the same Undo
  let pulled = $state(null); // { id, dy, over } while a unit is dragged
  const pullPreview = (u) => (d) => (pulled = d ? { id: u.id, dy: d.dy, over: d.over } : null);
  const pullDone = (u) => (g) => {
    const over = g.over ? Math.round((Date.parse(`${g.over}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5) : null;
    return over != null && over >= 0 && over <= 6 && over !== u.d && moveUnit(u, over, null);
  };
  // «Termine ziehen» also for the sessions you planned by hand (Noah 29.11.2026 «1a»): pulled onto another day of the shown week, with Undo
  const pullSession = (s) => async (g) => {
    if (!g.over || g.over === s.day || !days.includes(g.over)) return;
    const before = plan;
    await savePlan(plan.map((x) => (x.id === s.id ? { ...x, day: g.over } : x)));
    offerDone(t('«{name}» moved.', { name: planName(s) }), () => savePlan(before));
  };
  // «Wetter und Tagesform» (Noah 29.11.2026 «2a 3a»): a calm line under a unit of the weekly plan. Rain on an outdoor day: the nearest dry day that fits
  // (the same place search as «Missed one?»: no second hard session, a free time, the hours); a tired day: the hard unit of today moves to a calmer day.
  // Always a tap that moves the unit (with Undo), never a change by itself: the plan stays the same when the forecast changes.
  const OUTDOOR_UNITS = ['bikeOut', 'runOut'];
  const asSession = (u) => ({ id: u.id, day: shiftDay(monday, u.d), time: u.t, mins: u.mins, kind: u.type === 'runOut' ? 'run' : 'bike', zone: TYPES[u.type]?.load === 'H' ? 4 : 2, name: unitName(u) });
  const elsewhere = (u) => busyDays.filter((b) => !(b.day === shiftDay(monday, u.d) && b.time === u.t && b.mins === u.mins));
  const placeFor = (u, nowMin) => {
    const r = planMissed({ missed: [asSession(u)], plan, today, nowMin, goalMins: 0, busy: elsewhere(u), rest: restOf($planQ), wx: forecastWx, acts: [] });
    const p = r.items[0]?.pick;
    const d = p ? Math.round((Date.parse(`${p.day}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5) : -1;
    return p && d >= 0 && d <= 6 && d !== u.d && forecastWx[p.day] !== 'rain' ? { d, time: p.time, day: p.day } : null;
  };
  const dryTips = $derived.by(() => {
    const out = new Map();
    if (!wpWeek || !canMove || !Object.keys(forecastWx).length) return out;
    for (const u of wpWeek.wk.units) {
      const day = shiftDay(monday, u.d);
      if (!OUTDOOR_UNITS.includes(u.type) || u.variant === 'rain' || u.pinned || u.fixed || day < today || forecastWx[day] !== 'rain') continue;
      if (wpWeek.log.done[u.id] || wpWeek.log.released.includes(u.id)) continue;
      const tip = placeFor(u, 0);
      if (tip) out.set(u.id, { ...tip, why: 'rain' });
    }
    return out;
  });
  const keepQ = liveQuery(async () => (await db.settings.get(TODAYKEEP_KEY))?.value ?? null);
  const tiredTip = $derived.by(() => {
    const level = $formQ?.ready?.level;
    if ((level !== 'rest' && level !== 'easy') || !live || !wpWeek || $keepQ?.day === today) return null;
    const u = wpWeek.wk.units.find((x) => shiftDay(monday, x.d) === today && TYPES[x.type]?.load === 'H' && !wpWeek.log.done[x.id] && !wpWeek.log.released.includes(x.id));
    if (!u) return null;
    const tip = placeFor(u, 24 * 60);
    return tip ? { id: u.id, ...tip, why: 'tired', level } : null;
  });
  const tipOf = (id) => dryTips.get(id) ?? (tiredTip?.id === id ? tiredTip : null);
  const tipText = (tip) => (tip.why === 'rain' ? t('Rain is expected on that day. {when} stays dry.', { when: whenLabel(tip) }) : tip.level === 'rest' ? t('You are tired today. {when} would be calmer.', { when: whenLabel(tip) }) : t('You are a little tired today. {when} would be calmer.', { when: whenLabel(tip) }));
  const keepToday = () => db.settings.put({ key: TODAYKEEP_KEY, value: { day: today } });
  let menu = $state(null); // id of the unit whose «⋯» menu is open
  const menuUnit = $derived(menu && wpWeek ? wpWeek.wk.units.find((u) => u.id === menu) : null);
  const menuTitle = (u) => `${unitName(u)} · ${dayName(u.d, 'short')} ${u.t}`;

  // what the week has ticked: the numbers for the card «This week» (only this week can be ticked)
  const prog = $derived(live && nowWeek ? progress([...nowWeek.wk.units, ...tpSnapUnits(nowWeek.wk.tp)], nowWeek.log.done, nowWeek.log.released) : null);
  const star = $derived(!!prog && prog.total > 0 && prog.done === prog.total);
  const share = $derived(live && wdata ? weekShareOf(wdata, realMonday, today) : null); // «x von y geplanten Einheiten» (Noah «a» 14.12.2026): the one place wochenzahlen.js
  const inARow = $derived($wlQ ? streakNow(logOf($wlQ), today) : 0);
  const past = $derived($wlQ ? pastWeeks(logOf($wlQ), today) : []);
  // the week is stored as it was last seen; after Sunday it stays as it is (freezing). The write starts from the stored value read just now,
  // never from the value this page read earlier: a late write must not bring back an older log (a week saved meanwhile, a restored backup).
  $effect(() => {
    const w = nowWeek;
    if (!w || $wlQ === undefined || $planQ === undefined) return;
    // TrainingPeaks counts for the star (Noah «4a»): its sessions are part of the snapshot and tick when they are done
    const snap = { units: w.wk.units, hours: w.cfg.hours, tp: tpSnapUnits(w.wk.tp), ticks: acts ? tpTicks(plannerSessions($planQ, teamSessions(spPrefsOf($spQ))), acts, w.wk.tp) : null, monday: realMonday, day: today };
    untrack(() => saveSnapshot(snap));
  });
  const saveSnapshot = (o) =>
    db.transaction('rw', db.settings, async () => {
      const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
      let next = withSnapshot(cur, o.monday, o.units, o.hours, o.day, o.tp);
      if (o.ticks) next = syncTpDone(next, o.monday, o.ticks, o.day);
      if (next !== cur) await db.settings.put({ key: WEEKLOG_KEY, value: next });
    });
  // V4b2 «Your status»: readiness and the resting pulse of the last days. The hours of the week and the race stand in the card «This week» (once).
  const stand = $derived({
    ready: $formQ?.ready ?? null,
    week: null,
    rest: $formQ?.table ? restLine($formQ.table, today, $formQ.opts?.rest, (d, n) => shiftDay(d, -n)) : null,
    race: null,
  });
  const hasWeekPlan = $derived($wpQ != null);
  // one day: what stands on it in order, and the free slot
  const dayRows = (d) => {
    const rows = [
      ...sessions.filter((s) => s.day === d).map((s) => ({ ...s, row: 'plan' })),
      ...(weekDates.find((x) => x.day === d)?.rows ?? []).map((x) => ({ ...x, row: 'date' })),
      ...suggested.filter((x) => x.day === d).map((x) => ({ ...x, row: 'sug' })),
    ];
    return sortRows(rows);
  };
  const slotOf = (d) => freeSlot(busyOf(dayRows(d).filter((r) => !r.released)));
  const slotText = (d) => {
    const f = slotOf(d);
    return f ? t('free {from}–{to}', { from: fmtMin(f.from), to: fmtMin(f.to) }) : t('Plan a session');
  };
  const days = $derived(weekOf(monday));
  // «Heute zuerst» (Impeccable Training 29.12.2026, F2, Noah «alle befunde lösen»): on a phone the days that are over stand in ONE row
  // «Mon: 0 of 3 done ›» in this week, today comes first; a tap opens them. Other weeks and the computer show every day as before.
  let pastOpen = $state(false);
  const pastDays = $derived(live && phone.matches ? days.filter((d) => d < today) : []);
  const pastSummary = $derived.by(() => {
    if (!pastDays.length) return null;
    let a = 0;
    let b = 0;
    let acts = 0;
    for (const d of pastDays) {
      const done = weekActs.filter((x) => x.day === d);
      acts += done.length;
      for (const r of listRows(d)) {
        if (r.row === 'plan') (b++, doneOf(r, done) && a++);
        else if (r.row === 'quiet') (b++, wpWeek?.log.done[r.unit.id] && a++);
        else if (r.row !== 'date') (b++, r.done && a++);
      }
    }
    const first = fmt(pastDays[0], { weekday: 'short' });
    const last = fmt(pastDays[pastDays.length - 1], { weekday: 'short' });
    const name = pastDays.length > 1 ? `${first}–${last}` : first;
    return { name, text: b ? t('{days}: {a} of {b} units done', { days: name, a, b }) : acts ? tn(acts, '{days}: {n} activity', '{days}: {n} activities', { days: name }) : t('{days}: nothing planned', { days: name }) };
  });
  const shownDays = $derived(pastSummary && !pastOpen ? days.filter((d) => d >= today) : days);
  const sessions = $derived(plan.filter((s) => s.day >= monday && s.day < shiftDay(monday, 7)));
  const weekActs = $derived(acts.filter((a) => a.day >= monday && a.day < shiftDay(monday, 7)));
  const nums = $derived(weekNumbers(acts, plan, monday, zones.bounds, doneSecsOf(monday)));
  const lastHad = $derived(copyWeek(plan, monday).length);
  const fmt = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const range = $derived(monday.slice(5, 7) === shiftDay(monday, 6).slice(5, 7) ? `${fmt(monday, { day: 'numeric' })}.–${fmt(shiftDay(monday, 6), { day: 'numeric', month: 'short' })}` : `${fmt(monday, { day: 'numeric', month: 'short' })}–${fmt(shiftDay(monday, 6), { day: 'numeric', month: 'short' })}`);
  const hours = (mins) => dauerSek(mins * 60);

  async function savePlan(next) {
    await db.settings.put({ key: PLAN_KEY, value: planValue((await db.settings.get(PLAN_KEY))?.value, prunePlan(next, today)) }); // the free days of TrainingPeaks stay
  }

  // one session in the form: a new one on a day, or a planned one
  let form = $state(null);
  const KINDS = ['bike', 'run', 'hike', 'other'];
  // «Neue Einheit» (Noah 21.11.2026): opened from the free slot of a day, so the time starts at the slot
  const add = (day) => ((newSport = null), (form = { id: '', day, kind: 'bike', name: '', mins: 60, zone: 2, sport: '', time: slotOf(day) ? fmtMin(slotOf(day).from) : '' }));
  // «Tour einplanen»: the dreams (remembered tours) as a quick fill; the person changes name, kind and length as for any session
  const dreamsQ = liveQuery(async () => (await db.settings.get(DREAMS_KEY))?.value ?? null);
  const dreamPicks = $derived(dreamList(dreamStore($dreamsQ).dreams).slice(0, 4));
  const pickDream = (d) => (form = { ...form, kind: d.kind === 'snow' ? 'other' : 'bike', name: d.title, mins: 240, sport: '' });
  const edit = (s) => ((newSport = null), (form = { ...s, zone: s.zone ?? 0, sport: s.sport ?? '', time: s.time ?? '' }));
  async function keep(e) {
    e.preventDefault();
    const s = cleanSession({ ...form, sport: form.kind === 'other' ? form.sport : '' });
    if (!s) return;
    await savePlan([...plan.filter((x) => x.id !== s.id), s]);
    form = null;
  }
  async function drop() {
    await savePlan(plan.filter((x) => x.id !== form.id));
    form = null;
  }
  // Klick-Rundgang A04: «Gemacht» by hand, for a session Strava does not tick (indoor, no watch); with Undo
  async function markDone(on) {
    const before = plan.find((x) => x.id === form.id);
    if (!before) return;
    await savePlan(plan.map((x) => (x.id === before.id ? { ...x, done: on } : x)));
    form = null;
    offerDone(on ? t('«{name}» marked as done.', { name: before.name || t(KIND_NAMES[before.kind]) }) : t('«{name}» open again.', { name: before.name || t(KIND_NAMES[before.kind]) }), () => savePlan(plan.map((x) => (x.id === before.id ? before : x))));
  }
  const likeLast = () => savePlan([...plan, ...copyWeek(plan, monday)]);

  // the goal (optional)
  let goalForm = $state(null);
  const openGoal = () => (goalForm = { name: goal?.name ?? '', hours: goal?.hours ?? 6, base: goal?.base ?? 80, until: goal?.until ?? '' });
  async function keepGoal(e) {
    e.preventDefault();
    const g = goalOf(goalForm);
    if (g) await db.settings.put({ key: GOAL_KEY, value: g });
    else await db.settings.delete(GOAL_KEY);
    goalForm = null;
  }
  async function dropGoal() {
    await db.settings.delete(GOAL_KEY);
    goalForm = null;
  }
  // one hours goal: with a weekly plan its hours count (and the line says so); a goal whose day has passed says so instead of «0 weeks to go»
  const goalLine = $derived(goal ? [goalHours ? ($wpQ != null ? t('{n} h per week · from your weekly plan', { n: hmOf(goalHours * 60) }) : t('{n} h per week', { n: hmOf(goalHours * 60) })) : '', goal.base != null ? t('{n} % in Z1–Z2', { n: goal.base }) : '', goal.until ? (goal.until < today ? t('ended on {day}', { day: fmt(goal.until, { day: 'numeric', month: 'long' }) }) : tn(weeksTo(goal.until, today), '{n} week to go', '{n} weeks to go')) : ''].filter(Boolean).join(' · ') : '');

  // the look back: six weeks up to the shown one
  const weeks = $derived(
    Array.from({ length: 6 }, (_, i) => shiftDay(monday, (i - 5) * 7)).map((m) => {
      const w = weekNumbers(acts, plan, m, zones.bounds, doneSecsOf(m));
      // the shown week plans what its card says (the suggestions of the weekly plan too), so card and look back name the same hours
      return { m, kw: isoWeek(m), ...w, planned: m === monday ? weekAll.mins : w.planned };
    }),
  );
  // Impeccable runde 2 (onboard): six empty weeks get one sentence and the way to Strava instead of an empty chart
  const backEmpty = $derived(weeks.every((w) => !w.secs && !w.planned));
  // «Diagramme zum Antippen» (Noah 27.10.2026 «1-5 a»): the look back is the shared bar chart, hours per week stacked by
  // zone, the plan as the line; a tap opens the week with the hours of every zone, «As table» lists the weeks.
  const ZONE_COLOR = ['var(--z1)', 'var(--z2)', 'var(--z3)', 'var(--z4)', 'var(--z5)'];
  const h2 = (secs) => Math.round((secs / 3600) * 100) / 100;
  const weekName = (w) => t('Wk {n}', { n: w.kw }); // «KW 53» like the axis of the chart (Impeccable Training 01.01.2027 N2)
  const weekTitle = $derived(monday === realMonday ? t('This week|plan') : monday === shiftDay(realMonday, 7) ? t('Next week') : t('Week {n}', { n: isoWeek(monday) }));
  const rangeText = (m) => t('{from} to {to}', { from: fmt(m, { day: 'numeric', month: 'short' }), to: fmt(shiftDay(m, 6), { day: 'numeric', month: 'short' }) });
  const wCols = $derived(
    weeks.map((w) => ({
      key: w.m,
      x: t('Wk {n}', { n: w.kw }),
      top: w.secs ? dauerSek(w.secs) : '',
      parts: [...w.zones.map((s, k) => ({ v: h2(s), color: ZONE_COLOR[k] })), { v: h2(w.unknown ?? 0), color: 'var(--bar)' }],
    })),
  );
  const wLine = $derived(weeks.some((w) => w.planned) ? weeks.map((w) => (w.planned ? Math.round((w.planned / 60) * 100) / 100 : null)) : null);
  const wRead = (i) => ({ title: weekName(weeks[i]), items: [{ label: t('Done|week'), value: t('{n} h|plan', { n: dauerSek(weeks[i].secs) }), color: 'var(--z2)' }, ...(weeks[i].planned ? [{ label: t('Planned'), value: t('{n} h|plan', { n: hours(weeks[i].planned) }) }] : [])] });
  const wTable = $derived({ head: [t('Week'), t('Done|week'), t('Planned')], rows: [...weeks].reverse().map((w) => ({ key: w.m, cells: [weekName(w), t('{n} h|plan', { n: dauerSek(w.secs) }), w.planned ? t('{n} h|plan', { n: hours(w.planned) }) : '–'] })) });
  let wSel = $state(null);
  const baseShare = $derived.by(() => {
    return pulsZahlen(nums.zones)?.parts.locker ?? null;
  });
</script>

<div class="wk">
  <!-- «Eine Wochenansicht» (Noah 29.11.2026 «1-5a»): the week bar (arrows, «Kind: Normal ▾», «Adjust the plan») and ONE card «This week»; the rest of the
       old chip rows and the goal card moved into them (nothing is lost: the goal and the race stand in the card, the plan in «Adjust the plan») -->
  <WeekStatus
    bind:open={detailsOpen}
    title={weekTitle}
    planned={t('{n} h|plan', { n: hmOf(weekAll.mins) })}
    plannedNote={weekAll.mins > 0 ? t('plan, TrainingPeaks and dates, with stretching and meditation') : ''}
    goal={weekAll.goalMins ? t('{n} h|plan', { n: hmOf(weekAll.goalMins) }) : ''}
    goalNote={weekAll.goalMins && weekGoal && Math.round(weekGoal * 60) !== Math.round(weekAll.goalMins) ? t('Your hours goal for this week: {n}', { n: hmOf(weekGoal * 60) }) : ''}
    pct={weekAll.goalMins ? Math.min(100, Math.round((weekAll.mins / weekAll.goalMins) * 100)) : 0}
    donePct={weekAll.goalMins ? Math.min(100, Math.round((nums.secs / 60 / weekAll.goalMins) * 100)) : 0}
    done={live || monday < realMonday ? t('{n} h|plan', { n: dauerSek(nums.secs) }) : ''}
    doneNote={[sharedDone(monday)?.n > 0 ? tn(sharedDone(monday).n, '{n} movement unit with a tick, watch or Strava, without everyday', '{n} movement units with a tick, watch or Strava, without everyday') : '', sharedDone(monday)?.quietSecs > 0 ? (sharedDone(monday).n > 0 ? t('plus meditation and stretching {n}', { n: hmOf(sharedDone(monday).quietSecs / 60) }) : t('meditation and stretching {n}', { n: hmOf(sharedDone(monday).quietSecs / 60) })) : ''].filter(Boolean).join(', ')}
    handNote={sharedDone(monday)?.tickedSecs > 0 ? t('of which {n} h only ticked off', { n: hmOf(sharedDone(monday).tickedSecs / 60) }) : ''}
    ticked={prog && prog.total > 0 ? { a: prog.done, b: prog.total } : null}
    {share}
    {star}
    quiet={prog && prog.quietTotal > 0 ? { a: prog.quietDone, b: prog.quietTotal } : null}
    streak={inARow}
    race={nextRace ? { href: raceHref(nextRace.id), text: t('Your race: {name} · {when}', { name: nextRace.title, when: daysBetween(today, nextRace.startDate) === 0 ? t('today') : tn(daysBetween(today, nextRace.startDate), 'in {n} day', 'in {n} days') }) } : null}
  >
    <!-- Noah «3a» 08.12.2026 (Test Woche): on a phone the week arrows stand in the head of the card and «Kind» / «Adjust the plan» under Planned and Done, not as two rows before the content -->
    {#snippet head()}
    <WeekBar part="nav" title={weekTitle} {range} current={live} mode={weekMode} hasPlan={$wpQ != null} canChange={monday >= realMonday} goal={goalHours} onhours={setWeekHours} onprev={() => ((monday = shiftDay(monday, -7)), (form = null))} onnext={() => ((monday = shiftDay(monday, 7)), (form = null))} ontoday={() => ((monday = realMonday), (form = null))} onmode={toggleWeekMode} />
    {/snippet}
    {#snippet actions()}
    <WeekBar part="row" title={weekTitle} {range} current={live} mode={weekMode} hasPlan={$wpQ != null} canChange={monday >= realMonday} goal={goalHours} onhours={setWeekHours} onprev={() => ((monday = shiftDay(monday, -7)), (form = null))} onnext={() => ((monday = shiftDay(monday, 7)), (form = null))} ontoday={() => ((monday = realMonday), (form = null))} onmode={toggleWeekMode} />
    {/snippet}
    <!-- «Auf Kurs?» (Noah 29.11.2026): stays visible in the card, not behind «Details» -->
    {#snippet kurs()}
    {#if kursWeek && !goalForm}
        {#if kursWeek.state === 'done'}
          <ZielErreicht text={t('{a} h this week. The goal was {b} h.', { a: hours(nums.secs / 60), b: hours(weekGoal * 60) })} label={t('Set the next goal')} href={$wpQ != null ? '#/flow/wochenplan' : ''} onnext={$wpQ != null ? null : () => ((detailsOpen = true), openGoal())} data-week-kurs data-ziel-erreicht="week" />
        {:else}
          <KursZeile state={kursWeek.state} text={t('{a} h are still missing until Sunday. The plan still holds {b} h.', { a: hours(kursWeek.missing), b: hours(kursWeek.planLeft) })} small={kursWeek.state === 'behind' ? t('{n} h are not in the plan yet.', { n: hours(kursWeek.gap) }) : ''} label={kursWeek.state === 'behind' && !catchOpen ? t('See the catch-up plan') : ''} onlink={() => (catchOpen = true)} data-week-kurs />
          {#if catchShown}<Catchup plan={catchShown} name={planName} {hours} dayLabel={(d) => fmt(d, { weekday: 'long' })} {whenLabel} onapply={applyCatchup} onedit={(e) => (catchEditing = e)} onclose={() => (catchOpen = false)} />{/if}
          {#if catchEditing}<PlanSheet title={catchEditing.title} days={catchDays} day={catchEditing.day} time={catchEditing.time} mins={catchEditing.mins} saveLabel={t('Take')} onsave={saveCatchEdit} onclose={() => (catchEditing = null)} />{/if}
        {/if}
      {/if}
    {/snippet}
    <section class="goal" aria-labelledby="goal-h" data-section="goal">
      <span class="gi" aria-hidden="true"><Target size={24} /></span>
      {#if goalForm}
        <form class="gf" onsubmit={keepGoal}>
          <h3 id="goal-h" class="gh">{t('Your training goal')}</h3>
          <div class="gfl">
            <label>{t('Name (optional)')}<input class="inp" bind:value={goalForm.name} placeholder={t('e.g. a bikepacking trip in June')} data-goal-name /></label>
            <label>{t('Hours per week')}<input class="inp num" type="number" step="0.25" min="0.5" max="40" bind:value={goalForm.hours} data-goal-hours /></label>
            <label>{t('Share in Z1–Z2 (%)')}<input class="inp num" type="number" min="0" max="100" bind:value={goalForm.base} /></label>
            <label>{t('Until (optional)')}<input class="inp" type="date" bind:value={goalForm.until} /></label>
          </div>
          {#if $wpQ != null}<p class="hint" data-goal-plan-hint>{t('You have a weekly plan: its hours count. This number is kept for weeks without a plan.')}</p>{/if}
          <div class="row">
            <button type="submit" class="btn hi">{t('Save')}</button>
            {#if goal}<button type="button" class="btn" onclick={dropGoal}>{t('Remove goal')}</button>{/if}
            <button type="button" class="btn btn-link" onclick={() => (goalForm = null)}>{t('Cancel')}</button>
          </div>
        </form>
      {:else if goal}
        <div class="gt">
          <h3 id="goal-h" class="gh">{goal.name ? (goal.until && goal.until < today ? t('Goal that ended: {name}', { name: goal.name }) : t('Goal: {name}', { name: goal.name })) : t('Your training goal')}</h3>
          {#if goalLine}<p class="num">{goalLine}</p>{/if}
        </div>
        {#if goal.until && goal.until < today}
          <button type="button" class="btn sm" onclick={() => (goalForm = { name: '', hours: goal.hours ?? 6, base: goal.base ?? 80, until: '' })} data-goal-new>{t('Set a new goal')}</button>
        {:else}
          <button type="button" class="btn sm" onclick={openGoal}>{t('change')}</button>
        {/if}
      {:else}
        <div class="gt">
          <!-- Impeccable runde 2 (clarify): an hour goal, said apart from the goals under «Ziele» (how often) -->
          <h3 id="goal-h" class="gh">{t('An hour goal for your training?')}</h3>
          <p>{t('Hours per week, the share in Z1–Z2 and a day. Unlike under «Goals», the time counts here, not how often. All optional.')}</p>
        </div>
        <button type="button" class="btn sm" onclick={openGoal}>{t('Set a goal')}</button>
      {/if}
    </section>
      {#if past.length || live}
      <section class="pastw" aria-labelledby="wp-past" data-wp-past>
        <h3 id="wp-past" class="gh">{t('Past weeks')}</h3>
        {#each past as w (w.monday)}
          <details class="pw" data-past-week={w.monday}>
            <KlappZeile><span>{rangeText(w.monday)}</span><b class="num">{#if w.star}<Star size={14} aria-hidden="true" />{' '}{/if}{t('{a} of {b} units', { a: w.ticked, b: w.total })}</b></KlappZeile>
            <ul>
              {#each w.units.filter((x) => !QUIET.includes(x.type)) as x (x.id)}
                <li class:miss={!w.done[x.id]}><span aria-hidden="true">{w.released.includes(x.id) ? '–' : w.done[x.id] ? '✓' : '○'}</span> {fmt(shiftDay(w.monday, x.d), { weekday: 'short' })} {x.t} · {t(UNIT_NAME[x.type] ?? 'Session')}<span class="vh">, {w.released.includes(x.id) ? t('let go') : w.done[x.id] ? t('done') : t('not ticked')}</span></li>
              {/each}
            </ul>
          </details>
        {:else}
          <p class="hint" data-wp-past-empty>{t('A week shows up here when it is over.')}</p>
        {/each}
        <p class="hint">{t('A week is frozen after Sunday: later changes to the plan do not touch it.')}</p>
      </section>
    {/if}
  </WeekStatus>
  <WeekLoad hint={loadHint} {monday} planned={nums.planned} {hours} onshorten={shortenWeek} />
  <Missed items={spread.items} missing={spread.missing} goalMins={weekGoal ? weekGoal * 60 : 0} name={planName} {hours} dayLabel={(d) => fmt(d, { weekday: 'long' })} {whenLabel} targets={missTargets} onpick={pickMissed} oncount={countMissed} onall={spreadAll} onother={otherMissed} onletgo={letGoMissed} />
  <TodayFits {plan} {today} level={$formQ?.ready?.level ?? null} name={planName} onlighter={lighterToday} />

  <div class="lay">
    <!-- Impeccable runde 2 (clarify): the explanation stands above the days; the week and its hours sit by the week arrows -->
    <!-- UI-Test Training 17.11.2026 (Fund 3): this card is the week by hand, so it is not called «Woche planen» (that is the
         place Planen › Woche); the way to the automatic «Wochenplan» stands beside the training plans -->
    <Sec id="plan-h" title={t('My week|plan')} sub={t('Tap the free slot of a day to plan a session. Solid = yours, dashed = suggestion, green = done.')} edit={{ href: '#/flow/trainingsplan', label: t('My training plan') }} more={{ href: '#/flow/plans', label: t('Training plans') }}>
      <div class="card plan" data-section="week-plan">
        <ul class="days">
          {#if pastSummary}
            <li class="pastrow" data-past-days><button type="button" class="btn btn-link pastbtn" aria-expanded={pastOpen} onclick={() => (pastOpen = !pastOpen)} data-past-toggle>{pastSummary.text} <span aria-hidden="true">{pastOpen ? '▴' : '›'}</span></button></li>
          {/if}
          {#each shownDays as d (d)}
            {@const done = weekActs.filter((a) => a.day === d)}
            {@const planned = sessions.filter((s) => s.day === d)}
            <li data-day={d} class:today={d === today}>
              <span class="dl"><b>{fmt(d, { weekday: 'short' })}</b><small class="num">{fmt(d, { day: 'numeric', month: 'numeric' })}</small></span>
              <span class="chips">
                {#each done as a (a.id)}
                  {@const z = mainZone(zoneSecs(a.hist, zones.bounds))}
                  <a class="ch done" href="#/flow/training/a/{encodeURIComponent(a.id)}" data-done={a.id}><KindIcon kind={a.kind} size={14} /><span class="cn">{stravaName(a.name) || t(typeKey(a.type))}</span><span class="num">· {rideTimeS(a.movingS)}</span>{#if z != null}<i class="zt z{z + 1}">Z{z + 1}</i>{/if}<Check size={14} aria-hidden="true" /></a>
                {/each}
                {#each listRows(d) as r (`${r.row}:${r.id ?? r.key}`)}
                  {#if r.row === 'plan'}
                    {@const s = r}
                    {@const by = doneOf(s, done)}
                    <button type="button" class="ch plan" class:ok={by} class:td-lift={pulled?.id === s.id} style:transform={pulled?.id === s.id ? `translateY(${pulled.dy}px)` : undefined} onclick={() => edit(s)} data-planned={s.id} use:timedrag={{ day: d, enabled: !by && s.src !== 'tp' && !s.team, whole: true, onpreview: pullPreview(s), oncommit: pullSession(s) }}>{#if s.time}<span class="tm num">{s.time}</span>{/if}<KindIcon kind={s.kind} size={14} /><span class="cn">{planName(s)}</span>{#if s.src === 'tp'}<i class="tpm" title={t('From TrainingPeaks')} aria-label={t('From TrainingPeaks')}>TP</i>{/if}<span class="num">· {hours(s.mins)}</span>{#if s.zone}<i class="zt z{s.zone}">Z{s.zone}</i>{/if}{#if by}<span class="sr">{t('done')}</span><Check size={14} aria-hidden="true" />{/if}</button>
                  {:else if r.row === 'quiet'}
                    {@const u = r.unit}
                    <div class="ch sug quiet" class:ok={wpWeek?.log.done[u.id]} data-sug-row data-unit={u.id}>
                      {#if live}<label class="tk"><input type="checkbox" class="tick" checked={!!wpWeek?.log.done[u.id]} onchange={(e) => tick(u, e.currentTarget.checked, e.currentTarget)} aria-label={t('Done: {what} on {day}', { what: unitName(u), day: fmt(d, { weekday: 'long' }) })} data-wp-tick={u.id} /></label>{/if}
                      <span class="tm num">{u.t}</span>
                      <span class="cn">{unitName(u)}<small class="sub">{lengthText(u.mins)}</small></span>
                    </div>
                  {:else if r.row === 'date'}
                    <span class="ch date" data-date-row>{#if r.time}<span class="tm num">{r.time}</span>{/if}<span class="cn">{r.title}</span></span>
                  {:else}
                    {@const u = r.unit}
                    <div class="ch sug" class:fixed={u.fixed} class:ok={r.done} class:let-go={r.released} class:td-lift={pulled?.id === u.id} style:transform={pulled?.id === u.id ? `translateY(${pulled.dy}px)` : undefined} data-sug-row data-unit={u.id} title={t('Suggestion of your weekly plan')} use:timedrag={{ day: d, enabled: canMove, whole: true, onpreview: pullPreview(u), oncommit: pullDone(u) }}>
                      {#if live}<label class="tk"><input type="checkbox" class="tick" checked={!!r.done} disabled={r.released} onchange={(e) => tick(u, e.currentTarget.checked, e.currentTarget)} aria-label={t('Done: {what} on {day}', { what: r.title, day: fmt(d, { weekday: 'long' }) })} data-wp-tick={u.id} /></label>{/if}
                      <span class="tm num">{r.time}</span>
                      <span class="cn">{r.title}<small class="sub">{u.fixed ? t('Fixed slot') : t('Suggestion')} · {hours(r.mins)}{#if r.released}{' · '}{t('let go')}{/if}{#if u.carried}{' · '}{t('like last week')}{:else if u.pinned}{' · '}{t('moved')}{/if}{#if u.variant === 'intervals'}{' · '}{t('intervals')}{/if}</small></span>
                      <button type="button" class="ib mb" aria-label={t('More about {what}', { what: r.title })} onclick={() => (menu = u.id)} data-wp-menu={u.id}><Ellipsis size={20} aria-hidden="true" /></button>
                      {#if tipOf(u.id)}
                        {@const tip = tipOf(u.id)}
                        <div class="strava" data-wp-tip={tip.why} data-wp-tip-unit={u.id}>
                          <span>{tipText(tip)}</span>
                          <span class="sb">
                            <button type="button" class="btn hi sm" onclick={() => moveUnit(u, tip.d, tip.time)} data-wp-tip-go>{t('Move to {when}', { when: whenLabel(tip) })}</button>
                            {#if tip.why === 'tired'}<button type="button" class="btn sm" onclick={keepToday} data-wp-tip-keep>{t('Keep it')}</button>{/if}
                          </span>
                        </div>
                      {/if}
                      {#if sugg[u.id]}
                        <div class="strava" data-wp-strava={u.id}>
                          <span>{stravaLine(sugg[u.id])}</span>
                          <span class="sb">
                            <button type="button" class="btn sm" onclick={() => tick(u, true, null, true)} data-wp-strava-yes={u.id}>{t('Yes, tick it')}</button>
                            <button type="button" class="btn sm" onclick={() => stravaNo(sugg[u.id])} data-wp-strava-no={u.id}>{t('No')}</button>
                          </span>
                        </div>
                      {/if}
                    </div>
                  {/if}
                {/each}
                <button type="button" class="ch add" aria-label={t('Plan a session on {day}', { day: fmt(d, { weekday: 'long' }) })} onclick={() => add(d)} data-add={d}><Plus size={14} aria-hidden="true" /><span class="ft">{slotText(d)}</span></button>
              </span>
              {#if form?.day === d}
                <form class="sf" onsubmit={keep} data-session-form>
                  <h3 class="fh">{form.id ? t('Change session') : t('New session on {day}', { day: fmt(d, { weekday: 'long' }) })}</h3>
                  <Seg small chips full={false} label={t('Kind')} value={form.kind} onchange={(k) => (form.kind = k)} options={KINDS.map((k) => ({ key: k, name: t(KIND_NAMES[k]) }))} />
                  <div class="sprow" role="group" aria-label={t('Your sports')} data-sport-row>
                    {#each sports as a (a.id)}<button type="button" class="chip" aria-pressed={form.kind === 'other' && form.sport === a.id} onclick={() => ((form.kind = 'other'), (form.sport = a.id))} data-sport-chip>{sportName(a)}</button>{/each}
                    {#if newSport == null}<button type="button" class="chip" onclick={() => ((form.kind = 'other'), (newSport = ''))} data-sport-new>+ {t('Add a sport')}</button>{/if}
                  </div>
                  {#if newSport != null}
                    <div class="sfl">
                      <label>{t('Name of the new sport')}<input class="inp" bind:value={newSport} maxlength="40" data-sport-name /></label>
                      <span class="row"><button type="button" class="btn sm" onclick={addSport} data-sport-save>{t('Add')}</button><button type="button" class="btn btn-link sm" onclick={() => (newSport = null)}>{t('Cancel')}</button></span>
                    </div>
                  {/if}
                  {#if form.kind === 'other'}<p class="hint">{t('Your sports are the ones from «Meine Aktivitäten». Done is ticked as soon as you tick the sport in Aktiv.')}</p>{/if}
                  <div class="sfl">
                    <label>{t('Name (optional)')}<input class="inp" bind:value={form.name} placeholder={t('e.g. Intervals 4 × 6 min')} data-session-name /></label>
                    <label>{t('Start time')}<input class="inp" type="time" bind:value={form.time} data-session-time /></label>
                    <label>{t('Minutes')}<input class="inp num" type="number" min="5" max="1440" step="5" bind:value={form.mins} data-session-mins /></label>
                    <label>{t('Zone')}
                      <select class="sel" bind:value={form.zone} data-session-zone>
                        <option value={0}>{t('no zone')}</option>
                        {#each ZONE_NAMES as n, i (n)}<option value={i + 1}>Z{i + 1} {t(n)}</option>{/each}
                      </select>
                    </label>
                  </div>
                  {#if !form.id && dreamPicks.length}
                    <div class="dr" data-dream-picks>
                      <p class="hint">{t('Or plan one of your remembered tours:')}</p>
                      <div class="sprow">{#each dreamPicks as dm (dm.id)}<button type="button" class="chip" onclick={() => pickDream(dm)} data-dream-pick>{t('Plan tour: {name}', { name: dm.title })}</button>{/each}<a class="chip" href="#/trips/dreams">{t('All remembered tours')} ›</a></div>
                    </div>
                  {/if}
                  <Library items={library} canSave {hours} onpick={pickFromLibrary} onsave={saveToLibrary} onchange={changeLibrary} />
                  <div class="row">
                    <button type="submit" class="btn hi sm">{t('Save')}</button>
                    {#if form.id}<button type="button" class="btn sm" onclick={() => markDone(!form.done)} data-session-done><Check size={16} aria-hidden="true" />{form.done ? t('Not done yet') : t('Done|session')}</button>{/if}
                    {#if form.id}<button type="button" class="btn sm" onclick={drop}>{t('Remove')}</button>{/if}
                    <button type="button" class="btn btn-link sm" onclick={() => (form = null)}>{t('Cancel')}</button>
                  </div>
                </form>
              {/if}
            </li>
          {/each}
        </ul>
        {#if carriedN > 0 && canMove}
          <p class="like" data-wp-like><b>{tn(carriedN, '1 unit like last week.', '{n} units like last week.', {})}</b> {t('You moved them then, so the plan proposes them here again. Pull or move them as you like.')}<button type="button" class="btn sm" onclick={backStd} data-wp-std>{t('Back to the standard week')}</button></p>
        {/if}
        {#if !plan.some((s) => s.src === 'tp')}<p class="tplink"><a href="#/me/connections?mehr" data-tp-jump>{t('Plan in TrainingPeaks? Read it in')} ›</a></p>{/if}
        {#if !sessions.length && lastHad}<button type="button" class="btn sm like" onclick={likeLast}><Copy size={16} aria-hidden="true" />{tn(lastHad, 'Like last week (1 session)', 'Like last week ({n} sessions)')}</button>{/if}
        {#if sessions.length}<p class="hint">{t('Tap a planned one to change it.')}</p>{/if}
        <WeekSaved items={keptWeeks} canKeep hasSessions={sessions.length > 0} weekdays={days.map((d) => fmt(d, { weekday: 'short' }))} {hours} onkeep={keepWeek} onput={putWeek} onchange={changeWeeks} />
        {#if $wpQ === null}<SuggestWeek {acts} flowActs={$actsQ ?? []} {plan} {goal} {monday} {today} level={$formQ?.ready?.level ?? null} hfvHigh={!!$hfvQ} daysToRace={nextRace?.startDate ? daysBetween(today, nextRace.startDate) : null} {dayLimits} forecast={homeFc} {sportGoals} onsportgoals={saveSportGoals} {habits} onhabits={saveHabits} onlimits={saveLimits} onapply={applySuggestion} preset={nextPreset} />{/if}
      </div>
    </Sec>

    <!-- Impeccable Training 29.12.2026 (Polish): on a computer «Your status» and the look back stand together in the right column, not under the long week -->
    <div class="side">
    <YourStand {...stand} />

    <Sec id="back-h" title={t('Look back')} sub={t('Hours per week by zone · line = plan')} more={{ href: '#/auswerten/woche', label: t('Week in review') }}>
      <div class="card back" data-section="look-back">
        {#if backEmpty}
          <p class="none" data-back-empty>{t('No training time in the last 6 weeks yet. As soon as Strava brings an activity with heart rate, a bar per week stands here.')}</p>
          <a class="btn sm" href={STRAVA_HASH} data-back-strava>{strava.key ? t('To Strava') : t('Connect Strava')}</a>
        {:else}
        <BarChart id="lookback" cols={wCols} line={wLine} lineColor="var(--ink)" goal={goalShown ? { v: goalShown, text: t('Goal a week: {n} h', { n: hmOf(goalShown * 60) }) } : null} readout={wRead} table={wTable} unit="h" label={t('Hours per week, last six weeks')} onopen={(i) => (wSel = i)} hint={t('Point at a week for its hours, tap it for the zones.')} />
        <ZoneBar bar={false} legend plan={!!wLine} />
        <!-- Impeccable Training 01.01.2027 N6: the readout above the bars already says «Done» and «Planned» of this week; this line stays only when it adds the goal or the share in Z1–Z2 -->
        {#if goalShown || baseShare != null}<p class="tw num" data-this-week>{goalShown ? t('This week {a} of {b} h', { a: dauerSek(nums.secs), b: hours(goalShown * 60) }) : t('This week {a} h', { a: dauerSek(nums.secs) })}{#if baseShare != null}{' · '}{goal?.base != null ? t('Z1–Z2 {n} % (goal {g} %)', { n: baseShare, g: goal.base }) : t('Z1–Z2 {n} %', { n: baseShare })}{/if}</p>{/if}
        {#if showNext && !hasWeekPlan}<NextWeek last={lastWeekHours} reason={nextReason} goals={nextGoals} hours={(h) => dauerSek(h * 3600)} onpick={pickNext} onlater={laterNext} />{/if}
        {/if}
        <p class="fb"><span><Timer size={16} aria-hidden="true" /><Heart size={16} aria-hidden="true" />{t('Active zone minutes and resting heart rate come with Fitbit.')}</span></p>
      </div>
    </Sec>
    </div>
  </div>

</div>
{#if menuUnit}
  <UnitSheet u={menuUnit} title={menuTitle(menuUnit)} why={whyText(menuUnit)} {live} canMove={canMove && !quiet(menuUnit)} ticked={!!wpWeek?.log.done[menuUnit.id]} released={!!wpWeek?.log.released.includes(menuUnit.id)} days={[0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, name: dayName(d) }))} times={timeChoices(menuUnit.t)} ontick={(on) => tick(menuUnit, on)} onletgo={(on) => letGo(menuUnit, on)} onmove={(d, time) => moveUnit(menuUnit, d, time)} onunmove={() => unmoveUnit(menuUnit)} onclose={() => (menu = null)} />
{/if}
{#if wSel != null && weeks[wSel]}
  {@const w = weeks[wSel]}
  <ChartSheet kicker={t('Hours per week by zone')} title={weekName(w)} onclose={() => (wSel = null)} onprev={wSel > 0 ? () => wSel-- : null} onnext={wSel < weeks.length - 1 ? () => wSel++ : null} prevLabel={t('Week before')} nextLabel={t('Next week')}>
    <ul class="shl" data-lookback-sheet>
      <li><span>{t('Done|week')}</span><b class="num">{t('{n} h|plan', { n: dauerSek(w.secs) })}</b></li>
      {#if w.planned}<li><span>{t('Planned')}</span><b class="num">{hours(w.planned)} h</b></li>{/if}
      {#each w.zones as s, k (k)}{#if s}<li><span>Z{k + 1}</span><b class="num">{t('{n} h|plan', { n: dauerSek(s) })}</b></li>{/if}{/each}
    </ul>
  </ChartSheet>
{/if}


<style>
  .wk {
    display: flex;
    flex-direction: column;
    gap: var(--sp-5);
    min-width: 0;
  }
  .goal {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;
  }
  .gi {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius);
    background: var(--warn-soft);
    color: var(--warn);
  }
  .gt {
    flex: 1 1 220px;
    min-width: 0;
  }
  .gh {
    margin: 0;
    font: 700 var(--fs-sub) / 1.3 var(--font-body);
  }
  .gt p {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .gf {
    flex: 1 1 300px;
    min-width: 0;
  }
  .gfl,
  .sfl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
    margin: 10px 0;
  }
  .gfl label,
  .sfl label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-5);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    }
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: var(--sp-5);
    min-width: 0;
  }
  .plan,
  .back {
    padding: 12px 20px 16px;
  }
  .nav {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 4px;
  }
  .rg {
    flex: 1 1 auto;
    min-width: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .none {
    margin: 4px 0 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .days {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .days li {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr);
    gap: 4px 12px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .days li.pastrow {
    display: block;
    padding: 4px 0;
  }
  .pastbtn {
    min-height: var(--tap);
    padding-inline: 0;
    text-decoration: none;
    font-weight: 600;
  }
  .days li.today .dl b {
    color: var(--accent);
  }
  .dl {
    display: flex;
    flex-direction: column;
  }
  .dl small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
  }
  .ch {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 6px 12px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    font: 400 var(--fs-small) / 1.2 var(--font-body);
    text-decoration: none;
    cursor: pointer;
  }
  .ch {
    max-width: 100%;
    box-sizing: border-box;
  }
  .ch > :global(svg),
  .ch .num,
  .tplink {
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-small);
  }
  .tpm {
    font: 600 var(--fs-small)/1 var(--font-body);
    font-style: normal;
    padding: 2px 4px;
    border-radius: 4px;
    border: 1px solid var(--line);
    color: var(--ink-2);
  }
  .zt {
    flex: none;
  }
  /* a long session name wraps onto a second line instead of ending in «…» (UI-Test Training, Fund 7) */
  .cn {
    min-width: 0;
    overflow-wrap: break-word;
    hyphens: auto; /* Gesamttest Runde 2, C6: a long word in a narrow chip breaks at a syllable with «-», not letter by letter */
    text-align: left;
  }
  .ch.done,
  .ch.plan.ok {
    border: 1px solid var(--accent-soft);
    background: var(--accent-soft);
  }
  .ch.add {
    flex: none;
    width: 100%;
    justify-content: center;
    padding: 0 12px;
    color: var(--ink-2);
  }
  /* «Zeitplan»: one row per entry, the time first; a date is quiet, a suggestion of the weekly plan is dashed */
  .chips {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }
  .ch.plan,
  .ch.done,
  .ch.sug,
  .ch.date {
    width: 100%;
    justify-content: flex-start;
  }
  .ch .num,
  .ch > :global(svg) {
    margin: 0;
  }
  .ch .cn {
    flex: 1 1 auto;
  }
  .sub {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .tm {
    flex: none;
    min-width: 3.2em;
    font-weight: 600;
  }
  .ch.plan,
  .ch.done {
    border-style: solid;
    border-left: 4px solid var(--accent);
  }
  .ch.date {
    border: 1px solid var(--line);
    color: var(--ink-2);
    cursor: default;
  }
  .ch.sug {
    border-style: dashed;
  }
  .zt {
    padding: 1px 5px;
    border-radius: 4px;
    color: var(--paper);
    font: 700 var(--fs-tiny) / 1.3 var(--font-body);
    font-style: normal;
  }
  .zt.z1,
  .zt.z3 {
    color: var(--ink);
  }
  .sprow .chip {
    display: inline-flex;
    flex: 0 0 auto;
    width: auto;
    max-width: 100%;
    align-items: center;
    min-height: var(--tap);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1 var(--font-body);
    text-decoration: none;
    cursor: pointer;
  }
  .sprow .chip[aria-pressed='true'] {
    border-color: var(--brand);
    background: var(--brand);
    color: var(--brand-ink);
  }
  .sfl .sprow {
    grid-column: 1 / -1;
    margin: 0;
  }
  .fh {
    margin: 0 0 8px;
    font: 700 var(--fs-sub) / 1.3 var(--font-body);
  }
  .sprow {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 0;
  }
  .ch.plan.ok {
    border-left: 4px solid var(--accent);
  }
  .sf {
    grid-column: 1 / -1;
    padding: 12px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .like {
    margin-top: 10px;
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .shl {
    display: grid;
    gap: 6px;
    margin: 0 0 10px;
    padding: 0;
    list-style: none;
  }
  .shl li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .shl span {
    color: var(--ink-2);
  }
  .z1 {
    background: var(--z1);
  }
  .z2 {
    background: var(--z2);
  }
  .z3 {
    background: var(--z3);
  }
  .z4 {
    background: var(--z4);
  }
  .z5 {
    background: var(--z5);
  }
  .tw {
    margin: 12px 0 0;
    font-weight: 600;
  }
  .fb {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
    margin: 8px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fb span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  /* «Eine Wochenansicht»: a unit of the weekly plan is a row with a tick (this week), the time, the name and «⋯» */
  .ch.sug {
    flex-wrap: wrap;
    cursor: default;
  }
  .ch.sug.let-go .cn {
    text-decoration: line-through;
    color: var(--ink-2);
  }
  .ch.sug.quiet {
    min-height: 36px;
    border-style: dotted;
    color: var(--ink-2);
  }
  /* «Fester Platz» (Impeccable Training 29.12.2026, F3): what you fixed yourself is solid like your own sessions, dashed stays for suggestions */
  .ch.sug.fixed {
    border-style: solid;
  }
  .ch.sug.td-lift {
    z-index: 2;
    box-shadow: var(--shadow-2);
  }
  .tk {
    display: inline-flex;
    align-items: center;
    flex: none;
  }
  .tick {
    width: 24px;
    height: 24px;
    margin: 0;
    accent-color: var(--accent);
  }
  .ch.sug .cn {
    flex: 1 1 0;
    min-width: 0;
  }
  .mb {
    flex: none;
    margin-left: auto;
    display: inline-grid;
    place-items: center;
    min-width: 44px;
    min-height: var(--tap);
    border: 1px solid var(--line-strong, var(--line));
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .strava {
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
    padding-top: var(--sp-2);
    border-top: 1px dashed var(--line);
    font-size: var(--fs-small);
  }
  .sb {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .pastw,
  .goal {
    margin: 0;
  }
  .pw ul {
    list-style: none;
    margin: 0 0 var(--sp-2);
    padding: 0 0 0 var(--sp-2);
    font-size: var(--fs-small);
  }
  .pw li.miss {
    color: var(--ink-2);
  }
  .vh {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
