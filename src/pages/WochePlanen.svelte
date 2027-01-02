<script>
  /**
   * «Woche planen einfacher» (Noah «1-6a» 07.12.2026, `docs/decisions/woche-planen-einfach.md`): #/week/plan is ONE mask instead of four steps.
   * Under the title: how to start (Wie meistens · Wie letzte Woche · Leer), the one line of the week (planned against a usual week, a bar, no percentage),
   * then the seven days with what is fixed, what is planned and what the app proposes (your ticks of the last four weeks: weekday, usual time, usual minutes),
   * «Alles übernehmen» at the end; to-dos and bike service without a day wait in «Noch ohne Tag» (at most two a day, a tap takes them).
   * Sessions are written into the training plan (Aktiv › Training), the rest into the week's own list; nothing is kept twice, no second calculation:
   * the proposals are `training/wiemeistens.js`, the minutes are the shared week numbers (`training/wochenzahlen.js`), the logic is `woche/planmaske.js`.
   * From Saturday on it plans the next week (planMonday). Earlier (WP2, 15.10.2026) it had four steps.
   */
  import { Check, X, ArrowRight, Plus, Palmtree, Info } from '@lucide/svelte';
  import AreaIntro from '../lib/intro/AreaIntro.svelte'; // «Anleitungen überall»: the guide of this page (lib/guides.js)
  import PageHead from '../lib/ui/PageHead.svelte';
  import PlanSheet from '../lib/ui/PlanSheet.svelte';
  import ShowMore from '../lib/ui/ShowMore.svelte';
  import Entry from '../lib/woche/Entry.svelte';
  import WeekLine from '../lib/woche/WeekLine.svelte';
  import MeinMix from '../lib/woche/MeinMix.svelte';
  import MeineZiele from '../lib/woche/MeineZiele.svelte';
  import { weekQuery, putWeek } from '../lib/woche/load.js';
  import { titleOf, subOf, dayName, shortDate, hours, hintText, lastWeekLine } from '../lib/woche/words.js';
  import { ITEMS_KEY, NO_KEY, PLANNED_KEY, buildWeek, cleanItem, pruneItems, skipFor, planMonday, daysOf, awayOn, takeSuggestion } from '../lib/woche.js';
  import { START, proposalOf, sessionOfProposal, spreadDays, leaveOut, planValue } from '../lib/woche/planmaske.js';
  import { usualWeek, usualWeekMins, paletteOf } from '../lib/training/wiemeistens.js';
  import { timedrag } from '../lib/ui/timedrag.js'; // «Termine ziehen»: the same block as the other week places; its day target is `data-day`
  import { fitWeek, sessionOf, OVER_MARGIN } from '../lib/training/einplanen.js';
  import { loadWeekData, doneWeek, geplantWeek } from '../lib/training/wochenzahlen.js';
  import { tripDayQuery } from '../lib/flow/tripdaylist.js';
  import { homeForecast } from '../lib/home-weather.js';
  import { prefsOf as agendaPrefs, weekItems } from '../lib/agenda.js';
  import { db } from '../lib/db.js';
  import { liveQuery } from 'dexie';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { PLAN_KEY as TRAIN_KEY, KIND_NAMES as TRAIN_KINDS, shiftDay, mondayOf, copyWeek, cleanSession, planOf } from '../lib/training.js';
  import { TP_KEY, readChoice, putChoice, takeOffers, declineOffers } from '../lib/trainingpeaks.js';
  import { addLetGo, LETGO_KEY } from '../lib/training/verpasst.js';
  import { proposeWeek, loadOf } from '../lib/training/tpauswahl.js';
  import { MIX_KEY, mixOf, sumGroups, groupOfSession } from '../lib/training/mix.js';
  import { WEEKPLAN_KEY, planOf as weekplanOf, isSummer } from '../lib/training/wochenplan.js';
  import { WEEKLOG_KEY, logOf, weekLog, setMode } from '../lib/training/wochenlog.js';
  import { goalRows, stepForWeek, stepAlways } from '../lib/training/ziele-woche.js';
  import { actNameOr } from '../lib/flow/ui.svelte.js';
  import { localDay } from '../lib/localday.js';
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  import { formQuery } from '../lib/form-data.js';
  import { tageEingang } from '../lib/erholung/eingang.js';
  import { tageVorschlaege, neverKey } from '../lib/erholung/tage.js';
  import { NEVER_KEY, neverOf, withNever, withoutNever } from '../lib/erholung/lernen.js';
  import { kindName, whyText, whyShort, neverText, weekdayWord } from '../lib/erholung/words.js';
  import { erholungText } from '../lib/erholung/zeile.js';
  import { shiftDays as addDays } from '../lib/daymath.js';
  import { LONG_H } from '../lib/erholung/zeit.js';
  import { t, tn, locale } from '../lib/i18n.svelte.js';

  const today = localDay();
  const monday = planMonday(today);
  const week7 = daysOf(monday);
  // the subtitle says which week this is, written like the page «Diese Woche» («28.–3. Jan.», Noah «alle lösen» 02.01.2027)
  const nextWeek = monday > mondayOf(today);
  const rangeLong = `${new Date(`${monday}T12:00:00Z`).getUTCDate()}.–${new Date(`${shiftDay(monday, 6)}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short' })}`;
  // UI-Test T9 (G1-10): the Google line says what is true: connected (with how many dates) or not yet
  const calOn = $derived(!!agendaPrefs(src?.google?.prefs).calendar);
  // Spielerplus (Noah 06.11.2026): the team dates of this week, read only
  const spCount = $derived(week ? week.days.reduce((n, d) => n + d.entries.filter((e) => e.id.startsWith('sp:')).length, 0) : 0);
  const spOn = $derived((src?.spielerplus?.cals ?? []).some((c) => c.on));
  const calCount = $derived(calOn ? weekItems({ events: src?.google?.events ?? [], from: week7[0], to: week7.at(-1) }).length : 0);
  const q = weekQuery(today);
  const src = $derived($q);
  const actOf = $derived(new Map((src?.flowActs ?? []).map((a) => [a.id, a])));
  const nameOfAct = (id) => actNameOr(actOf.get(id));
  const wdq = liveQuery(() => loadWeekData(db, today));
  const wdata = $derived($wdq ?? null);
  const tq = tripDayQuery(today);
  let forecast = $state(null);
  $effect(() => {
    homeForecast(db)
      .then((f) => (forecast = f))
      .catch(() => (forecast = null));
  });
  const usual = $derived(wdata ? usualWeekMins(wdata, { monday, today }) : { mins: null });
  const week = $derived(src ? buildWeek({ ...src, forecast, hide: [], monday, today, goalHours: src.goalHours ?? null, usualMins: usual.mins, actName: nameOfAct }) : null);
  const wkPlan = $derived(geplantWeek(wdata, monday, today));
  const lastLine = $derived.by(() => {
    if (!wdata || !week) return '';
    const prev = shiftDay(monday, -7);
    const d = doneWeek(wdata, prev);
    return d ? lastWeekLine({ done: d.n, units: geplantWeek(wdata, prev, today)?.units ?? 0, mins: d.mins, km: week.review?.km ?? 0, todos: week.review?.todos ?? 0 }) : '';
  });
  const plannedMins = $derived(wkPlan?.mins ?? week?.sums.mins ?? 0);

  let finished = $state(false);
  let left = $state(0); // the proposals that stay unused when you finish (said on the last page)
  let undoAll = $state(null); // takes back what «Take all» did (the same as the button of the message), shown on the last page
  async function finish() {
    left = takeable.length;
    await putWeek(PLANNED_KEY, monday);
    finished = true;
    window.scrollTo(0, 0);
  }
  async function takeBack() {
    const u = undoAll;
    undoAll = null;
    await u?.();
    gone = [];
    left = 0;
    finished = false;
    window.scrollTo(0, 0);
  }

  /* what is fixed: dates and holidays; a new date */
  let form = $state(null);
  async function addDate(ev) {
    ev.preventDefault();
    const it = cleanItem({ ...form, kind: 'date' });
    if (!it?.day) return;
    await putWeek(ITEMS_KEY, pruneItems([...(src?.rawItems ?? []), it], today));
    form = null;
  }

  /* training: the planned sessions of the week and the proposals of the chosen start */
  const inWeek = (s) => s.day >= monday && s.day < shiftDay(monday, 7);
  const sessions = $derived((src?.sessions ?? []).filter(inWeek).sort((a, b) => a.day.localeCompare(b.day) || (a.time ?? '99').localeCompare(b.time ?? '99')));
  const pausedOn = (day) => awayOn(src?.away ?? [], day)?.pause;
  const saveTrain = (list) => putWeek(TRAIN_KEY, planValue(list, today));
  const sessName = (s) => s.name || (s.sport ? nameOfAct(s.sport) : '') || t(TRAIN_KINDS[s.kind] ?? 'Other|kind');
  let gone = $state([]); // proposals left out (keys)
  let pick = $state(null); // the start chosen by hand; else the first one that has something
  const usualP = $derived(
    src && wdata
      ? usualWeek({ acts: src.flowActs, log: src.flowLog, tripDayList: $tq ?? [], usual: src.usual, sessions: src.sessions, free: week7.filter(pausedOn), monday, today, nameOf: nameOfAct, usualMins: usual.mins, fixedMins: plannedMins })
          .filter((p) => p.day >= today)
          .map((p) => proposalOf('usual', p))
      : [],
  );
  const lastP = $derived(
    copyWeek(src?.sessions ?? [], monday)
      .filter((s) => s.day >= today && !sessions.some((x) => x.day === s.day && x.kind === s.kind))
      .map((s) => proposalOf('last', s)),
  );
  const start = $derived(pick ?? (usualP.length ? 'usual' : lastP.length ? 'last' : 'empty'));
  const proposals = $derived((start === 'usual' ? usualP : start === 'last' ? lastP : []).filter((p) => !gone.includes(p.key)));
  const startName = { usual: 'As usual|plan', last: 'Like last week', empty: 'Empty' };
  /* what «Take all» would add: the proposals on days that are not paused, and the ticked TrainingPeaks workouts (Noah «alle lösen» 02.01.2027, `docs/decisions/woche-planen-funde.md`) */
  const takeable = $derived(proposals.filter((p) => !pausedOn(p.day)));
  const extraMins = $derived(takeable.reduce((m, p) => m + (p.mins || 0), 0) + tpOn.reduce((m, r) => m + (r.mins || 0), 0));
  const goalMins = $derived(week?.sums.goalMins ?? null);
  const tooMuch = $derived(!!goalMins && plannedMins + extraMins >= goalMins + OVER_MARGIN && extraMins > 0);
  /* what still fits the weekly plan: the ticked workouts first (you ticked them), then the proposals you do most often, while the week stays within the plan */
  const fitting = $derived.by(() => {
    let sum = plannedMins + tpOn.reduce((m, r) => m + (r.mins || 0), 0);
    const list = [...takeable].sort((a, b) => (b.weeks ?? 0) - (a.weeks ?? 0) || a.day.localeCompare(b.day));
    const out = [];
    for (const p of list) {
      if (goalMins && sum + (p.mins || 0) >= goalMins + OVER_MARGIN) continue;
      sum += p.mins || 0;
      out.push(p);
    }
    return out;
  });
  let warnAll = $state(false); // the question «together N h, your weekly plan is M h: all anyway?»
  const choose = (s) => {
    pick = s;
    gone = [];
  };
  const fit = (day, mins) => {
    if (!mins || !week) return null;
    const open = week.days.flatMap((d) => (d.past ? [] : d.entries.filter((e) => e.sid && !e.done).map((e) => ({ id: e.sid, title: titleOf(e), day: d.day, mins: e.mins ?? 0 }))));
    const r = fitWeek({ plannedMins, goalMins: week.sums.goalMins, addMins: mins, open });
    return r.full ? r : null;
  };
  const sheetDays = week7.map((d) => ({ day: d, past: d < today }));

  /* «Von TrainingPeaks» (Noah 13.12.2026 «1-5a»): the feed only OFFERS workouts; each week you choose. The app ticks what fits the week (training/tpauswahl.js: hard days,
     hours, bike share), you tick or change, one tap takes the ticked ones into the plan. */
  const tpq = liveQuery(() => readChoice(db)); // what is offered: the same on every device (training: trainingpeaks.js TP_CHOICE_KEY)
  /* «Mein Mix» (Noah 13.12.2026 «1-5a»): the limits are the person's own (training/mix.js); the proposal below respects the bike limit */
  /* «Meine Ziele diese Woche» (Noah 13.12.2026 «1-5a», Frage 4a): + and − count for this week only (mode.counts in the week log), «Immer so» writes the standard goal */
  const zSummer = isSummer(monday);
  const zCfg = $derived(wdata?.planner?.weekplan != null ? (zSummer ? weekplanOf(wdata.planner.weekplan).summer : weekplanOf(wdata.planner.weekplan).winter) : null);
  const zMode = $derived(weekLog(logOf(wdata?.planner?.weeklog ?? null), monday).mode);
  const zRows = $derived(zCfg ? goalRows(zCfg, zMode) : []);
  /* «Der Wochenplan lernt mit» (Noah «1c 2c 3b 4a 5b» 30.12.2026): a hard or an easy unit for a day, from today's answer, your ideal week, the weather and the
     recovery after long days. Never written by itself: a tap opens the window; «Never suggest …» in it is the only thing the app remembers (erholung/). */
  const fq = formQuery(today);
  const neverq = liveQuery(() => db.settings.get(NEVER_KEY).then((r) => r?.value ?? null));
  const neverList = $derived(neverOf($neverq ?? null));
  const ein = $derived($fq && week ? tageEingang({ table: $fq.table, ready: $fq.ready, feltBy: $fq.feltBy, today, monday, cfg: zCfg }) : null);
  const tagP = $derived.by(() => {
    if (!ein || !week) return [];
    const units = [...sessions, ...week.days.flatMap((d) => d.entries.filter((e) => e.kind === 'sport' && !e.sid).map((e) => ({ day: d.day, mins: e.mins ?? 0, zone: e.zone })))];
    const wet = Object.fromEntries(week.days.filter((d) => d.wx).map((d) => [d.day, !!d.wx.wet]));
    return tageVorschlaege({ week7, today, level: ein.level, ideal: ein.ideal, wet, sessions: units, ridden: ein.ridden, free: week7.filter(pausedOn), need: ein.need, never: neverList })
      .filter((p) => !gone.includes(p.key))
      .map((p) => proposalOf('tag', { ...p, name: kindName(p.kind) }));
  });
  /* «Erholungszeit nach langen Tagen» (Noah «1c 2c» 30.12.2026): on the day after a long day (ridden, or planned with LONG_H hours or more) one calm line of your own
     numbers: how many days your body needed, or that no recovery time shows, plus how your mornings felt. Observation only; nothing is changed by it. */
  const erhText = $derived(ein ? erholungText({ zeit: ein.zeit, felt: ein.felt, days: 1 }) : null);
  const erhDays = $derived.by(() => {
    if (!erhText || !week) return new Set();
    const mins = {};
    for (const s of sessions) mins[s.day] = (mins[s.day] ?? 0) + (s.mins ?? 0);
    const long = new Set([...(ein?.ridden ?? []), ...Object.keys(mins).filter((d) => mins[d] >= LONG_H * 60)]);
    return new Set(week7.filter((d) => long.has(addDays(d, -1))));
  });
  async function neverSuggest(p) {
    const rec = (await db.settings.get(NEVER_KEY))?.value ?? null;
    const key = neverKey(p.day, p.kind);
    await db.settings.put({ key: NEVER_KEY, value: withNever(rec, key) });
    offerDone(t('«{name}» is not suggested on {day} any more.', { name: p.name, day: weekdayWord(p.day) }), () => (rec == null ? db.settings.delete(NEVER_KEY) : db.settings.put({ key: NEVER_KEY, value: rec })));
  }
  async function bringBack(key) {
    const rec = (await db.settings.get(NEVER_KEY))?.value ?? null;
    const next = withoutNever(rec, key);
    await (next.never.length ? db.settings.put({ key: NEVER_KEY, value: next }) : db.settings.delete(NEVER_KEY));
  }

  async function stepGoal(type, dir, always) {
    const stored = (await db.settings.get(WEEKPLAN_KEY))?.value ?? null;
    if (stored == null) return;
    const plan = weekplanOf(stored);
    const cfg = zSummer ? plan.summer : plan.winter;
    const log = logOf((await db.settings.get(WEEKLOG_KEY))?.value ?? null);
    const mode = weekLog(log, monday).mode;
    if (always) {
      const r = stepAlways(cfg, mode, type, dir, zSummer);
      await db.settings.put({ key: WEEKPLAN_KEY, value: { ...plan, [zSummer ? 'summer' : 'winter']: r.cfg } });
      await db.settings.put({ key: WEEKLOG_KEY, value: setMode(log, monday, r.mode, today) });
    } else {
      await db.settings.put({ key: WEEKLOG_KEY, value: setMode(log, monday, stepForWeek(cfg, mode, type, dir), today) });
    }
  }
  const mixq = liveQuery(() => db.settings.get(MIX_KEY).then((r) => r?.value ?? null));
  const mix = $derived(mixOf($mixq ?? null));
  const saveMix = (next) => (next ? db.settings.put({ key: MIX_KEY, value: next }) : db.settings.delete(MIX_KEY));
  const tpRec = $derived($tpq ?? null);
  const offers = $derived((tpRec?.offers ?? []).filter((o) => inWeek(o) && o.day >= today));
  const ownUnits = $derived([
    ...sessions.map((x) => ({ d: week7.indexOf(x.day), load: loadOf(x), mins: x.mins, bike: x.kind === 'bike' })),
    ...(week?.days ?? []).flatMap((d) => d.entries.filter((e) => e.kind === 'sport' && !e.sid && e.mins).map((e) => ({ d: week7.indexOf(d.day), load: loadOf({ name: titleOf(e) }), mins: e.mins }))),
  ]);
  const tpProposal = $derived(
    offers.length && week ? proposeWeek({ offers, own: ownUnits, goalMins: week.sums.goalMins, bikeShare: mix.bikeMax / 100, monday, today, freeDays: week7.map((d, i) => (pausedOn(d) ? i : -1)).filter((i) => i >= 0) }) : null,
  );
  let ticks = $state({}); // id → true/false: what you ticked yourself (else the app's proposal)
  let ov = $state({}); // id → { day, time, mins }: what you changed in the window
  const tpRows = $derived(
    (tpProposal?.items ?? []).flatMap((it) => {
      const o = offers.find((x) => x.id === it.id);
      if (!o) return [];
      const c = ov[o.id];
      return [{ o, it, day: c?.day ?? it.day, time: c?.time ?? o.time ?? '', mins: c?.mins ?? it.mins, on: ticks[o.id] ?? it.pick }];
    }),
  );
  const tpOn = $derived(tpRows.filter((r) => r.on));
  let tpOpen = $state(null); // null: open while something is ticked, else as you left it
  /* when every row has the same reason («More bike than you want this week»), it is said once above the list instead of under every row (Noah «alle lösen» 02.01.2027) */
  const sameWhy = $derived.by(() => {
    if (tpRows.length < 2) return '';
    const w = tpRows.map((r) => tpWhy(r));
    return w.every((x) => x === w[0]) && !tpOn.length ? w[0] : '';
  });
  /* the week's minutes by kind of sport: the shared week numbers, plus the ticked workouts that are not in the plan yet */
  const mixSum = $derived(
    sumGroups([
      ...(wkPlan?.groups ? Object.entries(wkPlan.groups.mins).map(([group, mins]) => ({ group, mins })) : sessions.map((x) => ({ group: groupOfSession(x), mins: x.mins }))),
      ...tpOn.map((r) => ({ group: groupOfSession(r.o), mins: r.mins })),
    ]),
  );
  const tpWhy = (r) => {
    const w = { moved: 'Moved to another day', shortened: 'Shortened to fit your week', hard: 'Your hard days are full, other sports count too', over: 'Over your hours for the week', bike: 'More bike than you want this week', room: 'No day has room', optional: 'TrainingPeaks calls it optional' };
    const list = (ov[r.o.id] ? [] : r.it.why).map((c) => t(w[c])).filter(Boolean);
    return list.length ? list.join(' · ') : r.on ? t('Fits your week') : t('Not ticked');
  };
  /** The ticked offers into the plan. → { taken, undo } */
  const takeTicked = () => takeOffers(db, tpOn.map((r) => ({ id: r.o.id, day: r.day, mins: r.mins, time: r.time })), { today });
  /* the window of an offered workout: leave it out this week (with the reason, it teaches the app) or replace it by a sport of «My activities» */
  const LEAVE = [['sick', 'Sick'], ['busy', 'No time'], ['nolust', 'Not in the mood'], ['other', 'Did something else']];
  async function leaveOffer(r, reason) {
    const rec = (await db.settings.get(TP_KEY))?.value ?? null;
    const choice = await readChoice(db);
    const kept = (await db.settings.get(LETGO_KEY))?.value ?? null;
    await declineOffers(db, [r.o.id]);
    await db.settings.put({ key: LETGO_KEY, value: addLetGo(kept, { day: r.day, reason, kind: r.o.kind, mins: r.mins }) });
    offerDone(t('«{name}» left out this week.', { name: r.o.name }), async () => {
      if (rec) await db.settings.put({ key: TP_KEY, value: rec });
      await putChoice(db, choice);
      await db.settings.put({ key: LETGO_KEY, value: kept ?? { items: [] } });
    });
  }
  async function swapOffer(r, a) {
    const rec = (await db.settings.get(TP_KEY))?.value ?? null;
    const choice = await readChoice(db);
    const before = src?.sessions ?? [];
    const one = sessionOf({ actId: a.actId, name: a.name, mins: a.mins || r.mins, day: r.day, time: r.time || undefined });
    if (!one) return;
    await saveTrain([...before, one]);
    await declineOffers(db, [r.o.id]);
    offerDone(t('«{name}» replaced by «{other}».', { name: r.o.name, other: a.name }), async () => {
      await saveTrain(before);
      if (rec) await db.settings.put({ key: TP_KEY, value: rec });
      await putChoice(db, choice);
    });
  }
  async function takeTpNow() {
    const r = await takeTicked();
    if (r.taken) offerDone(tn(r.taken, '{n} workout from TrainingPeaks planned.', '{n} workouts from TrainingPeaks planned.'), r.undo);
  }

  /* «Meine Aktivitäten» (Noah «6a» 07.12.2026): every sport of Aktiv can be pulled onto a day (or tapped); the window asks day, time and minutes */
  const palette = $derived(src ? paletteOf({ acts: src.flowActs, log: src.flowLog, tripDayList: $tq ?? [], usual: src.usual, today, nameOf: nameOfAct }) : []);
  let palAll = $state(false);
  const PAL_FIRST = 8;
  const palShown = $derived(palAll ? palette : palette.slice(0, PAL_FIRST));
  let addDay = $state(null); // the day whose «Add» list is open
  let lift = $state(null); // { id, dx, dy } the chip that is pulled
  let overDay = $state(null); // the day under it
  const firstDay = week7.find((d) => d >= today) ?? monday;
  const openAct = (a, day = firstDay) => (sheet = { a, day: day < today ? firstDay : day });

  /* the window: change a proposal or a planned session (day, time, minutes), or put an activity of «Meine Aktivitäten» on a day */
  let sheet = $state(null); // { p } a proposal · { s } a planned session · { a, day } an activity
  async function sheetSave({ day, time, mins }) {
    const before = src?.sessions ?? [];
    if (sheet.o) {
      ov = { ...ov, [sheet.o.o.id]: { day, time, mins } };
      ticks = { ...ticks, [sheet.o.o.id]: true };
      return;
    }
    if (sheet.a) {
      const one = sessionOf({ actId: sheet.a.actId, name: sheet.a.name, mins: mins || sheet.a.mins, day, time });
      if (!one) return;
      await saveTrain([...before, one]);
      offerDone(t('«{name}» planned for {day}.', { name: sheet.a.name, day: time ? `${dayName(day)} ${time}` : dayName(day) }), () => saveTrain(before));
    } else if (sheet.p) {
      const one = sessionOfProposal(sheet.p, { day, time, mins });
      if (!one) return;
      const key = sheet.p.key;
      await saveTrain([...before, one]);
      gone = [...gone, key];
      offerDone(t('«{name}» planned for {day}.', { name: sheet.p.name || sessName(one), day: time ? `${dayName(day)} ${time}` : dayName(day) }), () => saveTrain(before));
    } else {
      const id = sheet.s.id;
      await saveTrain(before.map((x) => (x.id === id ? cleanSession({ ...x, day, mins, time: time || undefined }) : x)));
    }
  }
  const takeOne = async (p) => {
    const one = sessionOfProposal(p);
    if (!one) return;
    const before = src?.sessions ?? [];
    await saveTrain([...before, one]);
    gone = [...gone, p.key];
  };
  async function takeAll(list = takeable) {
    warnAll = false;
    const tp = await takeTicked(); // the ticked TrainingPeaks workouts first; the plan is read again afterwards
    const before = planOf((await db.settings.get(TRAIN_KEY))?.value);
    const add = list.map((p) => sessionOfProposal(p)).filter(Boolean);
    if (add.length) {
      await saveTrain([...before, ...add]);
      gone = [...gone, ...list.map((p) => p.key)];
    }
    if (add.length || tp.taken) {
      const undo = async () => {
        if (add.length) await saveTrain(before);
        await tp.undo();
      };
      undoAll = undo;
      offerDone(tn(add.length + tp.taken, '{n} session planned.', '{n} sessions planned.'), undo);
    }
    await finish();
  }
  /* «Take all»: when the week would end above the weekly plan, say so first and offer «only what fits» (Noah «alle lösen» 02.01.2027) */
  const askTakeAll = () => (tooMuch ? (warnAll = true) : takeAll());
  const removeSession = (s) =>
    leaveOut({ before: src?.sessions ?? [], s, name: sessName(s), text: t('«{name}» left out of the training plan.', { name: sessName(s) }), save: saveTrain });

  /* a session of your own by hand, on a day */
  let tform = $state(null);
  async function addSession(ev) {
    ev.preventDefault();
    const s = cleanSession({ day: tform.day, kind: tform.kind, mins: Number(tform.mins), name: tform.name });
    if (!s) return;
    await saveTrain([...(src?.sessions ?? []), s]);
    tform = null;
  }

  /* to-dos and bike service without a day */
  let moved = $state({}); // ref → a day chosen by hand
  const open = $derived((week?.suggestions ?? []).filter((s) => s.kind === 'todo' || s.kind === 'bike'));
  // «Noch ohne Tag» shows the first five; the rest is one tap away (Noah «4a» 13.12.2026, thread «Lange Seiten einklappen»)
  const OPEN_SHOWN = 5;
  let openAll = $state(false);
  const openShown = $derived(openAll ? open : open.slice(0, OPEN_SHOWN));
  const load = $derived(Object.fromEntries((week?.days ?? []).map((d) => [d.day, d.entries.filter((e) => (e.kind === 'todo' || e.kind === 'bike') && !e.done).length])));
  const dayOf = $derived(spreadDays(open, { week7, today, load, moved }));
  const nextDay = (day) => week7[(week7.indexOf(day) + 1) % 7];
  async function take(s) {
    const ch = takeSuggestion(s, { items: src?.rawItems ?? [], sessions: src?.sessions ?? [] }, dayOf[s.ref], titleOf(s));
    if (ch.items) await putWeek(ITEMS_KEY, pruneItems(ch.items, today));
    if (ch.sessions) await saveTrain(ch.sessions);
  }
  const other = (s) => (moved = { ...moved, [s.ref]: nextDay(dayOf[s.ref]) });
  const skip = (s) => putWeek(NO_KEY, skipFor(src?.no ?? [], s.ref, monday));
  const weather = $derived((week?.suggestions ?? []).filter((s) => s.kind === 'sport' && s.act === 'move'));
  async function takeWeather(s) {
    const ch = takeSuggestion(s, { items: src?.rawItems ?? [], sessions: src?.sessions ?? [] }, s.day, titleOf(s));
    if (ch.sessions) await saveTrain(ch.sessions);
  }
  let todo = $state('');
  async function addTodo(ev) {
    ev.preventDefault();
    const it = cleanItem({ kind: 'todo', title: todo });
    if (!it) return;
    await putWeek(ITEMS_KEY, [...(src?.rawItems ?? []), it]);
    todo = '';
  }
  const fixedOf = (d) => d.entries.filter((e) => e.kind === 'date' || e.kind === 'away' || e.kind === 'todo' || e.kind === 'bike' || (e.kind === 'sport' && !e.sid));
  const timeOf = (p) => (p.time ? `${p.time} · ` : '');
</script>

<div class="wpl">
  <PageHead title={t('Plan the week')} place="week" text={nextWeek ? t('Next week: {range} · the app suggests, you decide', { range: rangeLong }) : t('This week: {range} · the app suggests, you decide', { range: rangeLong })} />
  <AreaIntro place="planweek" />

  {#if finished}
    <section class="card wc fin" data-plan-done>
      <h2><Check size={24} aria-hidden="true" />{t('Your week is planned')}</h2>
      <p class="why" data-plan-done-sum>{tn(wkPlan?.units ?? 0, '{n} unit, {hours}', '{n} units, {hours}', { hours: hours(plannedMins) })}{#if goalMins}{' '}{t('(weekly plan {goal})', { goal: hours(goalMins) })}{/if}.{#if left}{' '}{tn(left, '{n} proposal stays unused.', '{n} proposals stay unused.')}{/if}</p>
      <p class="why">{t('Everything stays changeable. Heute shows what is on today.')}</p>
      <div class="fb">
        <a class="btn hi" href="#/week?w={monday}" data-plan-done-week>{t('To the week')}</a>
        {#if undoAll}<button type="button" class="btn" onclick={takeBack} data-plan-done-undo>{t('Undo')}</button>{/if}
      </div>
    </section>
  {:else if week}
    <div class="seg" role="group" aria-label={t('Start the week')} data-plan-start={start}>
      {#each START as s (s)}
        <button type="button" class:on={start === s} aria-pressed={start === s} data-plan-start-btn={s} onclick={() => choose(s)}>{t(startName[s])}</button>
      {/each}
    </div>
    <p class="why sm" data-plan-start-why>
      {#if start === 'usual'}{usualP.length ? t('From your ticks in Aktiv of the last four weeks: the weekdays you usually train, at your usual time.') : t('Not enough ticks in Aktiv yet to say what is usual.')}
      {:else if start === 'last'}{t('Last week’s plan, moved into this week.')}
      {:else}{t('A free week: you put in what you like.')}{/if}
    </p>

    {#if proposals.length || tagP.length}<p class="why sm" data-plan-key>{t('Dashed = a proposal you take with ✓ · solid = already in your plan')}</p>{/if}

    <WeekLine planned={plannedMins} extra={extraMins} usual={usual.mins} goal={goalMins} />
    <MeinMix sum={mixSum} {mix} onset={saveMix} />

    {#if tpRows.length}
      <details class="card wc tp" aria-label={t('From TrainingPeaks')} data-plan-tp open={tpOpen ?? tpOn.length > 0} ontoggle={(e) => (tpOpen = e.currentTarget.open)}>
        <KlappZeile data-tp-line><b>{t('From TrainingPeaks')}</b>{' · '}{tpOn.length ? tn(tpOn.length, '{n} workout ticked', '{n} workouts ticked') : t('{n} workouts offered ({hours}), none fits your week.', { n: tpRows.length, hours: hours(tpRows.reduce((m, r) => m + r.o.mins, 0)) })}</KlappZeile>
        <p class="why" data-tp-sum>{t('TrainingPeaks offers {n} workouts ({hours}) for this week. The app ticked {k} that fit your week. You decide.', { n: tpRows.length, hours: hours(tpRows.reduce((m, r) => m + r.o.mins, 0)), k: tpRows.filter((r) => r.it.pick).length })}{#if sameWhy}{' '}{sameWhy}.{/if}</p>
        <ul class="rows">
          {#each tpRows as r (r.o.id)}
            <li data-tp-offer={r.o.id} data-tp-on={r.on ? 'yes' : 'no'}>
              <button type="button" class="ib" class:ok={r.on} aria-pressed={r.on} aria-label={t('Take {name}', { name: r.o.name })} onclick={() => (ticks = { ...ticks, [r.o.id]: !r.on })}><Check size={20} aria-hidden="true" /></button>
              <button type="button" class="tx k-bike" onclick={() => (sheet = { o: r })} aria-label={t('Change {name}', { name: r.o.name })}>
                <b>{r.o.name}</b>
                <small>{dayName(r.day)}{' · '}{timeOf(r)}{hours(r.mins)}{#if r.mins !== r.o.mins}{' '}{t('(TrainingPeaks: {hours})', { hours: hours(r.o.mins) })}{/if}</small>
                {#if !sameWhy}<small>{tpWhy(r)}</small>{/if}
              </button>
            </li>
          {/each}
        </ul>
        <div class="fb"><button type="button" class="btn hi" onclick={takeTpNow} disabled={!tpOn.length} data-tp-take>{tn(tpOn.length, 'Take {n} ticked workout', 'Take {n} ticked workouts')}</button></div>
      </details>
    {/if}

    <div class="body">

    <section class="days" aria-label={t('The days')} data-plan-days>
      {#each week.days as d (d.day)}
        {@const off = pausedOn(d.day)}
        <div class="day card" class:past={d.past} class:today={d.today} class:over={overDay === d.day} data-day={d.day} data-plan-day={d.day}>
          <h2 class="dn"><span>{dayName(d.day)}</span>{#if d.today}<i class="pill">{t('Today')}</i>{/if}</h2>
          <div class="ens">
            {#each fixedOf(d) as e (e.id)}<Entry {e} />{/each}
            {#each sessions.filter((s) => s.day === d.day) as s (s.id)}
              <div class="ses" data-session={s.id}>
                <button type="button" class="tx k-sport" onclick={() => (sheet = { s })} aria-label={t('Change {name}', { name: sessName(s) })}><b>{sessName(s)}</b><small>{timeOf(s)}{hours(s.mins)}{#if off}{' · '}{t('falls on holidays')}{/if}</small></button>
                <button type="button" class="ib" aria-label={t('Leave out {name}', { name: sessName(s) })} onclick={() => removeSession(s)}><X size={20} aria-hidden="true" /></button>
              </div>
            {/each}
            {#each proposals.filter((p) => p.day === d.day) as p (p.key)}
              <div class="ses prop" data-proposal={p.key}>
                <button type="button" class="tx k-sport" onclick={() => (sheet = { p })} aria-label={t('Change {name}', { name: p.name || sessName(sessionOfProposal(p) ?? {}) })}>
                  <b>{p.name || sessName(sessionOfProposal(p) ?? {})}</b>
                  <small>{timeOf(p)}{hours(p.mins)}{#if off}{' · '}{t('falls on holidays')}{:else if p.src === 'usual'}{#if p.weeks < 3}{' · '}{tn(p.weeks, 'in {n} of 4 weeks', 'in {n} of 4 weeks')}{/if}{:else}{' · '}{t('like last week')}{/if}</small>
                </button>
                <span class="acts">
                  <button type="button" class="ib" aria-label={t('Leave out {name}', { name: p.name })} onclick={() => (gone = [...gone, p.key])}><X size={20} aria-hidden="true" /></button>
                  {#if !off}<button type="button" class="ib ok" aria-label={t('Take {name}', { name: p.name })} onclick={() => takeOne(p)}><Check size={20} aria-hidden="true" /></button>{/if}
                </span>
              </div>
            {/each}
            {#each tagP.filter((p) => p.day === d.day) as p (p.key)}
              <div class="ses prop" data-tag-proposal={p.key} data-tag-kind={p.kind}>
                <button type="button" class="tx k-sport" onclick={() => (sheet = { p })} aria-label={t('Change {name}', { name: p.name })}>
                  <b>{p.name}</b>
                  <small>{hours(p.mins)}{' · '}{whyShort(p.why)}</small>
                </button>
                <span class="acts">
                  <button type="button" class="ib" aria-label={t('Leave out {name}', { name: p.name })} onclick={() => (gone = [...gone, p.key])}><X size={20} aria-hidden="true" /></button>
                  <button type="button" class="ib ok" aria-label={t('Plan {name}', { name: p.name })} onclick={() => (sheet = { p })}><Check size={20} aria-hidden="true" /></button>
                </span>
              </div>
            {/each}
            {#if erhDays.has(d.day)}<p class="erh" data-erholung-zeile>{erhText}</p>{/if}
            {#if tform?.day === d.day}
              <form class="fx" onsubmit={addSession} data-plan-training>
                <label>{t('Kind|training')}<select bind:value={tform.kind}>{#each Object.entries(TRAIN_KINDS) as [k, n] (k)}<option value={k}>{t(n)}</option>{/each}</select></label>
                <label>{t('Minutes|training')}<input type="number" min="5" max="1440" step="5" bind:value={tform.mins} required /></label>
                <label>{t('Name (optional)')}<input type="text" bind:value={tform.name} maxlength="60" placeholder={t('e.g. Easy ride')} /></label>
                <div class="fb"><button type="submit" class="btn">{t('Save')}</button><button type="button" class="btn" onclick={() => (tform = null)}>{t('Cancel')}</button></div>
                <p class="why sm">{t('It also shows in Aktiv › Training.')}</p>
              </form>
            {:else if !d.past}
              {#if addDay === d.day}
                <div class="pick" data-add-pick={d.day}>
                  <p class="why sm">{t('What do you want to put on this day?')}</p>
                  <ul class="pcs">
                    {#each palette.slice(0, PAL_FIRST) as a (a.actId)}
                      <li><button type="button" class="pc" data-add-act={a.actId} onclick={() => ((addDay = null), openAct(a, d.day))}><b>{a.name}</b><small>{hours(a.mins)}</small></button></li>
                    {/each}
                    <li><button type="button" class="pc" data-add-own onclick={() => ((addDay = null), (tform = { kind: 'bike', day: d.day, mins: 60, name: '' }))}><b>{t('Own training')}</b></button></li>
                  </ul>
                  <button type="button" class="more" onclick={() => (addDay = null)}>{t('Close|pick')}</button>
                </div>
              {:else}
                <button type="button" class="more" onclick={() => (addDay = d.day)} data-add-training={d.day}><Plus size={16} aria-hidden="true" />{t('Add|day')}</button>
              {/if}
            {/if}
          </div>
        </div>
      {/each}
    </section>
    <aside class="pal card" aria-label={t('My activities')} data-plan-palette>
      <h2>{t('My activities')}</h2>
      <p class="why sm">{t('Pull one onto a day, or tap it. Your most frequent come first.')}</p>
      <ul class="pcs">
        {#each palShown as a (a.actId)}
          <li>
            <button
              type="button"
              class="pc"
              class:td-lift={lift?.id === a.actId}
              style:transform={lift?.id === a.actId ? `translate(${lift.dx}px, ${lift.dy}px)` : undefined}
              data-palette-act={a.actId}
              use:timedrag={{ day: '', whole: true, onpreview: (g) => ((lift = g ? { id: a.actId, dx: g.dx, dy: g.dy } : null), (overDay = g?.over ?? null)), oncommit: (g) => g.over && openAct(a, g.over) }}
              onclick={() => openAct(a)}
            >
              <b>{a.name}</b><small>{hours(a.mins)}</small>
            </button>
          </li>
        {/each}
      </ul>
      {#if palette.length > PAL_FIRST}<button type="button" class="more" onclick={() => (palAll = !palAll)} data-palette-all>{palAll ? t('Fewer') : t('All {n}', { n: palette.length })}</button>{/if}
    </aside>
    </div>

    {#if zRows.length}<MeineZiele rows={zRows} onstep={stepGoal} />{/if}

    {#if weather.length}
      <section class="card wc" data-plan-weather>
        <h2>{t('The weather')}</h2>
        <ul class="rows">
          {#each weather as s (s.ref)}
            <li data-sugg={s.ref}>
              <span class="d">{dayName(s.day)}</span>
              <span class="tx k-sport"><b>{titleOf(s)}</b>{#if subOf(s)}<small>{subOf(s)}</small>{/if}</span>
              <span class="acts">
                <button type="button" class="ib" aria-label={t('Leave out {name}', { name: titleOf(s) })} onclick={() => skip(s)}><X size={20} aria-hidden="true" /></button>
                <button type="button" class="ib ok" aria-label={t('Take {name}', { name: titleOf(s) })} onclick={() => takeWeather(s)}><Check size={20} aria-hidden="true" /></button>
              </span>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <section class="card wc" data-plan-open>
      <h2>{t('Still without a day')}</h2>
      <p class="why">{t('To-dos and bike service. The app proposes a day with room, never more than two a day; a tap takes it.')}</p>
      <ul class="rows">
        {#each openShown as s (s.ref)}
          <li data-sugg={s.ref}>
            <span class="d">{dayName(dayOf[s.ref])}</span>
            <span class="tx k-{s.kind}"><b>{titleOf(s)}</b>{#if subOf(s)}<small>{subOf(s)}</small>{/if}</span>
            <span class="acts">
              <button type="button" class="ib" aria-label={t('Leave out {name}', { name: titleOf(s) })} onclick={() => skip(s)}><X size={20} aria-hidden="true" /></button>
              <button type="button" class="ib" aria-label={t('Move {name} to the next day', { name: titleOf(s) })} onclick={() => other(s)}><ArrowRight size={20} aria-hidden="true" /></button>
              <button type="button" class="ib ok" aria-label={t('Take {name}', { name: titleOf(s) })} onclick={() => take(s)}><Check size={20} aria-hidden="true" /></button>
            </span>
          </li>
        {/each}
      </ul>
      {#if open.length > OPEN_SHOWN && !openAll}<ShowMore n={open.length - OPEN_SHOWN} data-plan-open-more onclick={() => (openAll = true)} />{/if}
      {#if !open.length}<p class="none">{src?.bikeCount === 0 ? t('No to-dos without a day, and no bikes yet.') : t('No to-dos and no bike service without a day.')}</p>{/if}
      <form class="fx one" onsubmit={addTodo} data-plan-todo>
        <label>{t('New to-do')}<input type="text" bind:value={todo} maxlength="80" placeholder={t('e.g. Order a tube')} /></label>
        <button type="submit" class="btn"><Plus size={16} aria-hidden="true" />{t('Add')}</button>
      </form>
    </section>

    <section class="card wc" data-plan-fixed>
      <h2>{t('Dates and holidays')}</h2>
      {#if form}
        <form class="fx" onsubmit={addDate} data-plan-date>
          <label>{t('Date|week')}<input type="text" bind:value={form.title} required maxlength="80" placeholder={t('e.g. Dentist')} /></label>
          <label>{t('Day')}<select bind:value={form.day}>{#each week7 as d (d)}<option value={d}>{dayName(d, true)}</option>{/each}</select></label>
          <label>{t('Time')}<input type="time" bind:value={form.time} /></label>
          <div class="fb"><button type="submit" class="btn">{t('Save')}</button><button type="button" class="btn" onclick={() => (form = null)}>{t('Cancel')}</button></div>
        </form>
      {:else}
        <div class="fb">
          <button type="button" class="btn" onclick={() => (form = { title: '', day: week7.find((d) => d >= today) ?? monday, time: '' })}><Plus size={16} aria-hidden="true" />{t('Date|week')}</button>
          <a class="btn" href="#/week/away"><Palmtree size={16} aria-hidden="true" />{t('Enter holidays')}</a>
        </div>
      {/if}
      <p class="why sm"><a href="#/flow/training">{t('Open the training plan')} ›</a></p>
      <p class="why sm" data-gcal-line={calOn ? 'on' : 'off'}>{#if !calOn}{t('Dates from Google Calendar come here by themselves once it is connected.')} <a href="#/me/agenda">{t('Connect Google ›')}</a>{:else if calCount}{tn(calCount, 'From your Google Calendar: {n} date this week.', 'From your Google Calendar: {n} dates this week.')}{:else}{t('From your Google Calendar: no dates this week.')}{/if}</p>
      <p class="why sm" data-sp-line={spOn ? 'on' : 'off'}>{#if !spOn}{t('Team dates from Spielerplus come here too.')} <a href="#/me/connections">{t('Add team link ›')}</a>{:else if spCount}{tn(spCount, 'From Spielerplus: {n} team date this week.', 'From Spielerplus: {n} team dates this week.')}{:else}{t('From Spielerplus: no team dates this week.')}{/if}</p>
    </section>

    {#each week.hints as h (h.key + (h.day ?? ''))}<p class="why hint" data-load-hint={h.key}><Info size={16} aria-hidden="true" /><span>{hintText(h)}</span></p>{/each}
    {#if lastLine}<p class="why sm" data-review>{lastLine}</p>{/if}
    {#if neverList.length}
      <details class="nv" data-never-list>
        <KlappZeile>{t('Not suggested any more ({n})', { n: neverList.length })}</KlappZeile>
        <ul>
          {#each neverList as k (k)}
            <li><span>{neverText(k)}</span><button type="button" class="more" data-never-back={k} onclick={() => bringBack(k)}>{t('Suggest again')}</button></li>
          {/each}
        </ul>
      </details>
    {/if}

    <!-- the question sits in the bar at the bottom, so it is never under it (Noah «alle lösen» 02.01.2027) -->
    <div class="nav">
      {#if warnAll}
        <div class="card wc warn" role="alert" data-take-warn>
          <p><b>{t('Together that is {total}, your weekly plan is {goal}. Take them all anyway?', { total: hours(plannedMins + extraMins), goal: hours(goalMins ?? 0) })}</b></p>
          <div class="fb">
            <button type="button" class="btn hi" onclick={() => takeAll()} data-take-warn-all>{t('Take all anyway')}</button>
            {#if fitting.length || tpOn.length}<button type="button" class="btn" onclick={() => takeAll(fitting)} data-take-warn-fit>{t('Only what fits')} ({fitting.length + tpOn.length})</button>{/if}
            <button type="button" class="btn" onclick={() => (warnAll = false)}>{t('Cancel')}</button>
          </div>
        </div>
      {:else}
        {#if proposals.length || tpOn.length}<button type="button" class="btn hi" onclick={askTakeAll} data-take-all>{t('Take all')}</button>{/if}
        <button type="button" class={proposals.length || tpOn.length ? 'btn' : 'btn hi'} onclick={finish} data-finish>{t('Finish|week')}</button>
      {/if}
    </div>
  {/if}
</div>

{#if sheet}
  {@const p = sheet.p}
  {@const s = sheet.s}
  {@const a = sheet.a}
  {@const o = sheet.o}
  <PlanSheet
    title={o ? o.o.name : a ? a.name : p ? p.name || sessName(sessionOfProposal(p) ?? {}) : sessName(s)}
    days={sheetDays}
    day={o ? o.day : a ? sheet.day : p ? p.day : s.day}
    time={o ? o.time : a ? a.time : p ? p.time : (s.time ?? '')}
    mins={o ? o.mins : a ? a.mins : p ? p.mins : s.mins}
    why={o ? t('TrainingPeaks says {day}, {hours}.', { day: dayName(o.o.day), hours: hours(o.o.mins) }) : p?.src === 'usual' ? tn(p.weeks, 'You did this on this weekday in {n} of the last 4 weeks.', 'You did this on this weekday in {n} of the last 4 weeks.') : p?.src === 'tag' ? whyText(p.why) : ''}
    never={p?.src === 'tag' ? { label: neverText(neverKey(p.day, p.kind)) } : null}
    onnever={p?.src === 'tag' ? () => neverSuggest(p) : undefined}
    saveLabel={o ? t('Use this') : p || a ? t('Plan it') : t('Save')}
    fit={o || p || a ? fit : () => null}
    swaps={o ? palette.slice(0, 8).map((x) => ({ id: x.actId, name: x.name, a: x })) : []}
    onswap={o ? (x) => swapOffer(o, x.a) : undefined}
    leaveReasons={o ? LEAVE : []}
    onleave={o ? (reason) => leaveOffer(o, reason) : undefined}
    onsave={sheetSave}
    onclose={() => (sheet = null)}
  />
{/if}

<style>
  .sub {
    margin: 14px 0 4px;
    font-size: var(--fs-small);
  }
  .hint {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }
  .hint :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .wpl {
    max-width: 760px;
  }
  .seg {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 6px;
  }
  .seg button {
    min-height: var(--tap);
    padding: 0 14px;
    border: 0;
    border-radius: var(--r-pill);
    background: var(--paper-2);
    color: var(--ink-2);
    font: 500 var(--fs-small) / 1.2 var(--font-body);
    cursor: pointer;
  }
  .seg button.on {
    background: var(--ink);
    color: var(--paper);
  }
  .body {
    display: block;
  }
  .pal {
    margin: 0 0 12px;
    padding: 12px 16px;
  }
  .pal h2 {
    margin: 0 0 2px;
    font-size: var(--fs-card);
    font-weight: 600;
  }
  .pcs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pc {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: grab;
    touch-action: manipulation;
  }
  .pal .why.sm {
    margin: 2px 0 10px;
  }
  .pc small {
    color: var(--ink-2);
  }
  .day.over {
    outline: 2px solid var(--hi);
  }
  /* on a computer the activities stand beside the days and stay in view while you pull */
  @media (min-width: 900px) {
    .wpl {
      max-width: 1040px;
    }
    .body {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 280px;
      gap: 12px;
      align-items: start;
    }
    .pal {
      grid-column: 2;
      grid-row: 1;
      position: sticky;
      top: 12px;
      margin: 0;
    }
    .days {
      grid-column: 1;
      grid-row: 1;
    }
  }
  .days {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0 0 12px;
  }
  .day {
    padding: 12px 16px;
  }
  .day.past {
    opacity: 0.6;
  }
  .day.today {
    border-color: var(--hi);
  }
  .dn {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin: 0 0 6px;
    font-size: var(--fs-card);
    font-weight: 600;
  }
  .ses {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ses .tx {
    flex: 1;
    text-align: left;
    border: 0;
    border-left: 3px solid var(--k);
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  .ses.prop .tx {
    border-left-style: dashed;
  }
  .erh {
    margin: var(--sp-1) 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nv ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .nv li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--tap);
    font-size: var(--fs-small);
  }
  .tp .tx {
    text-align: left;
    border: 0;
    border-left: 3px solid var(--k);
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
    min-height: var(--tap);
  }
  .tp li[data-tp-on='no'] .tx {
    opacity: 0.75;
  }
  /* the TrainingPeaks block is one calm line while nothing is ticked (Noah «alle lösen» 02.01.2027) */
  details.tp:not([open]) {
    padding-block: 6px;
  }
  details.tp > :global(summary + *) {
    margin-top: 6px;
  }
  .pick {
    margin-top: 6px;
  }
  .pick .why {
    margin: 0 0 6px;
  }
  .card.warn {
    border: 1px solid var(--warn);
    background: var(--warn-soft);
  }
  .card.warn p {
    margin: 0 0 4px;
  }
  .nav .card.warn {
    margin: 0;
  }
  .more {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .wc {
    padding: 18px 20px;
    margin: 0 0 12px;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 4px;
    font-size: var(--fs-section); font-weight: 700;
  }
  .why {
    margin: 0 0 12px;
    color: var(--ink-2);
  }
  .why.sm {
    margin: 12px 0 0;
    font-size: var(--fs-small);
  }
  .wc .why.sm a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
  .none {
    color: var(--ink-2);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li,
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .d {
    flex: none;
    width: 70px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .ens {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .tx {
    --k: var(--wk-sport);
    flex: 1;
    min-width: 0;
    padding-left: 10px;
    border-left: 3px solid var(--k);
  }
  .tx.k-todo {
    --k: var(--wk-todo);
  }
  .tx.k-bike {
    --k: var(--wk-bike);
  }
  .tx b {
    display: block;
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .tx small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .prop .tx {
    border-left-style: dashed;
  }
  .acts {
    display: flex;
    gap: 6px;
  }
  .ib {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--paper);
    color: var(--ink-2);
    cursor: pointer;
  }
  .ib.ok {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .fb,
  .nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
  }
  .nav {
    margin-top: 20px;
  }
  /* Impeccable P5: on a phone «Next» stays above the bottom bar instead of under it */
  @media (max-width: 899px) {
    .nav {
      position: sticky;
      bottom: calc(80px + env(safe-area-inset-bottom));
      z-index: 2;
      padding: 16px 0 8px;
      /* a soft edge above and a cover below, so no row peeks out between the bar and the tabs (Noah «alle lösen» 02.01.2027) */
      background: linear-gradient(to bottom, transparent, var(--paper) 12px);
    }
    .nav::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 100%;
      height: 18px;
      background: var(--paper);
    }
  }
  .fx {
    display: grid;
    grid-template-columns: 2fr 1.4fr 1fr;
    gap: 10px;
    margin-top: 12px;
    align-items: end;
  }
  .fx .fb {
    grid-column: 1 / -1;
    margin: 0;
  }
  .fx.one {
    grid-template-columns: 1fr auto;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
    font-weight: 600;
  }
  input,
  select {
    min-height: var(--tap);
    font: inherit;
    font-weight: 400;
  }
  .fin .btn.hi {
    margin-top: 8px;
  }
  @media (max-width: 719px) {
    .rows li,
    .row {
      flex-wrap: wrap;
    }
    .d {
      width: 100%;
    }
    .rows li .tx {
      flex: 1 1 150px;
    }
    .fx {
      grid-template-columns: 1fr;
    }
    .fx.one {
      grid-template-columns: 1fr;
    }
  }
</style>
