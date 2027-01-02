<script>
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  import PasstHier from '../lib/ui/PasstHier.svelte'; // Wegweiser 8: «Fits here»
  /**
   * «Woche planen» WP1 (mockup, Noah 15.10.2026 21:11 «1a 2a 3b 4a 5a»): #/week, the place «Woche».
   * Monday to Sunday with sport and the training plan, dates, to-dos, holidays and bike service, each
   * kind in its colour and deselectable (chips). Right: «Still to plan», the suggestions (take or skip),
   * the button «Plan the week» and a small form to add a date or a to-do. On a phone the days fold to
   * one line each (Noah «2a»), today open. Rules: lib/woche.js; data: lib/woche/load.js.
   */
  import { KIND_ICON, MAX_GLYPHS } from '../lib/woche/kindicons.js'; // «Woche mit Symbolen» (Noah «1-5a» 13.12.2026)
  import { Plus, Move, ChevronDown, ChevronUp, CalendarCheck, ChevronRight, Palmtree, Bike, Sun, CloudRain, CloudSun, Info, History, Check } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { usualWeekMins } from '../lib/training/wiemeistens.js'; // «üblich»: the usual week of the last four full weeks, the base of «more than usual»
  import { loadWeekData, doneWeek, geplantWeek, weekShareOf } from '../lib/training/wochenzahlen.js'; // «Eine Wochenrechnung»: done and planned of the week, ONE place
  import PageHead from '../lib/ui/PageHead.svelte';
  import Stat from '../lib/ui/Stat.svelte';
  import { statParts } from '../lib/ui/stat.js';
  import AreaIntro from '../lib/intro/AreaIntro.svelte'; // «Einstieg» for the place «Woche» (key weekplan)
  import FreeSlotCard from '../lib/freiezeit/FreeSlotCard.svelte'; // Idee A3: free time plus good weather
  import WeekNav from '../lib/woche/WeekNav.svelte'; // «Woche beliebig blättern»: any week, back and forward
  import Entry from '../lib/woche/Entry.svelte';
  import MoveSheet from '../lib/ui/MoveSheet.svelte';
  import ShiftSheet from '../lib/ui/ShiftSheet.svelte';
  import PlanSheet from '../lib/ui/PlanSheet.svelte'; // «Vorschläge in den Wochenplan übernehmen»: day, time and a full week in one window
  import { dueActs, fitWeek } from '../lib/training/einplanen.js';
  import { tripDayQuery } from '../lib/flow/tripdaylist.js';
  import { timedrag } from '../lib/ui/timedrag.js';
  import WeekPeople from '../lib/alltag/WeekPeople.svelte'; // «Alles finden»: people to see again this week
  import WeekGoals from '../lib/flow/WeekGoals.svelte'; // «Woche» (Schritt V1): the goals of the week stand here, not only on Aktiv
  import { flowQuery } from '../lib/flow/data.svelte.js';
  import WeekClose from '../lib/woche/WeekClose.svelte'; // «Planen 2b»: the Sunday wrap-up
  import { weekClose, closeWithShare, moveItems, isSunday } from '../lib/woche/abschluss.js';
  import WeekDreams from '../lib/dreams/WeekDreams.svelte'; // Paket N idea 5: dreams and race deadlines of the week
  import { weekQuery, putWeek, BROWSE_WEEKS } from '../lib/woche/load.js';
  import { weekTitle, titleOf, subOf, dayName, shortDate, hours, holidayName, wxWords, lastWeekLine, hintText, shareStat } from '../lib/woche/words.js';
  import { ITEMS_KEY, HIDE_KEY, NO_KEY, SG_OPEN_KEY, SG_OFF_KEY, SG_NEVER_KEY, SEASON_KEY, SUGG_SOURCES, TRAIN_NOTE, KINDS, KIND_NAMES, buildWeek, loadHints, cleanItem, pruneItems, skipFor, planMonday, dotsOf, takeSuggestion } from '../lib/woche.js';
  import { homeForecast } from '../lib/home-weather.js';
  import { db } from '../lib/db.js';
  import { PLAN_KEY as TRAIN_KEY, mondayOf, shiftDay, isoWeek, prunePlan } from '../lib/training.js';
  import { actNameOr } from '../lib/flow/ui.svelte.js';
  import { localDay } from '../lib/localday.js';
  import { dayNum } from '../lib/daymath.js';
  import { phone } from '../lib/media.svelte.js';
  import { PHONE_ROWS } from '../lib/touren/kurz.js';
  import { t, tn, locale } from '../lib/i18n.svelte.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { askDelete, deleteWithUndo } from '../lib/ui/ask.js';
  import { trashItem, forgetItem } from '../lib/trash/trash.js'; // «Zuletzt gelöscht»

  const today = localDay();
  const q = weekQuery(today);
  // «Eine Wochenrechnung» (Noah 06.12.2026 «ja»): «k of n units done · hours (Plan: hours)» are the numbers of Training and Heute (training/wochenzahlen.js), for any week shown
  const wdQ = liveQuery(() => loadWeekData(db, today));
  const wdata = $derived($wdQ ?? null);
  const fq = flowQuery(today); // the activities and ticks for the goals of the week
  const fdata = $derived($fq);
  const src = $derived($q);
  // «Woche beliebig blättern» (Noah 30.11.2026): weeks from this one (0): -1 last week, 1 next week, any other too
  // «Zur Woche» after planning (Noah «alle lösen» 02.01.2027, `docs/decisions/woche-planen-funde.md`): the address may name the week to show (`#/week?w=YYYY-MM-DD`, any day of it)
  const startOffset = () => {
    const w = new URLSearchParams(location.hash.split('?')[1] ?? '').get('w');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(w ?? '')) return 0;
    const n = Math.round((dayNum(mondayOf(w)) - dayNum(mondayOf(today))) / 7);
    return Math.abs(n) <= 53 ? n : 0;
  };
  let offset = $state(startOffset());
  const monday = $derived(shiftDay(mondayOf(today), offset * 7));
  const here = $derived(offset === 0);
  const pastWeek = $derived(offset < 0);
  const title = $derived(weekTitle(offset, monday));
  const actOf = $derived(new Map((src?.flowActs ?? []).map((a) => [a.id, a])));
  // the home weather (Noah 18.10 «1a»): fetched at most every 3 hours, offline the saved one
  let forecast = $state(null);
  $effect(() => {
    homeForecast(db)
      .then((f) => (forecast = f))
      .catch(() => (forecast = null));
  });
  // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «5»): every activity you tick in Aktiv that is due this week by your own rhythm is a suggestion
  const tq = tripDayQuery(today);
  const nameOfAct = (id) => actNameOr(actOf.get(id));
  const dueList = $derived(src && offset >= 0 ? dueActs({ acts: src.flowActs, log: src.flowLog, tripDayList: $tq ?? [], sessions: src.sessions, usual: src.usual, monday, today, nameOf: nameOfAct }) : []);
  const week = $derived(src ? buildWeek({ ...src, forecast, monday, today, due: dueList, goalHours: src.goalHours ?? null, actName: nameOfAct }) : null);
  // «Planen als verbindende Mitte» 5a: «For 2.–8. Nov.» instead of a bare number range
  const rangeLong = $derived(`${new Date(`${monday}T12:00:00Z`).getUTCDate()}.–${new Date(`${shiftDay(monday, 6)}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short' })}`);
  const range = $derived(`${shortDate(monday)}–${shortDate(shiftDay(monday, 6))}`);
  // «Planen 2a»: the best free and dry window of the shown week; its day carries a small mark
  let win = $state(null);
  const winMins = (w) => `${new Date(w.start).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}–${new Date(w.end).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}`;
  const due = $derived(src && src.planned !== planMonday(today));

  async function saveItems(list) {
    await putWeek(ITEMS_KEY, pruneItems(list, today));
  }
  const items = () => src?.rawItems ?? [];
  const toggleDone = (e) => saveItems(items().map((x) => (x.id === e.id ? { ...x, done: !x.done } : x)));
  // Delete rule: «Remove» on a date or to-do asks first (Warteliste F4), then offers Undo
  const remove = async (e) => {
    const gone = items().find((x) => x.id === e.id);
    const ok = await askDelete({ title: t('Delete «{name}»?', { name: titleOf(e) }), text: t('It leaves this week. Right after, you can undo it.') });
    if (ok !== 'delete') return false;
    return deleteWithUndo({ run: () => saveItems(items().filter((x) => x.id !== e.id)), undo: () => saveItems([...items().filter((x) => x.id !== e.id), gone]), text: t('"{name}" deleted.', { name: titleOf(e) }), name: titleOf(e), item: gone ? { store: ITEMS_KEY, row: gone, kind: 'plan' } : null });
  };
  // «Termine ziehen» (Noah 24.11.2026 «1a 2b 3a 4a»): an own date or to-do is pulled onto another day, or moved with «Move …» (day and time); Undo takes it back
  let overDay = $state(null); // the day that lights up while something is pulled over it
  let moving = $state(null); // { e } while the «Move …» window is open
  // what can move: an own date, to-do or bike job, and a session of the training plan
  const movable = (e) => !!(e.own || e.sid);
  async function moveEntry(e, day, time) {
    if (e.sid) {
      const before = src.sessions;
      if (before.find((x) => x.id === e.sid)?.day === day) return;
      await putWeek(TRAIN_KEY, { sessions: prunePlan(before.map((x) => (x.id === e.sid ? { ...x, day } : x)), today) });
      offerDone(t('«{name}» moved to {day}.', { name: titleOf(e), day: dayName(day) }), () => putWeek(TRAIN_KEY, { sessions: before }));
      return;
    }
    const before = items();
    const was = before.find((x) => x.id === e.id);
    if (!was || (was.day === day && (time == null || (was.time ?? '') === time))) return;
    await saveItems(before.map((x) => (x.id === e.id ? cleanItem({ ...x, day, ...(time == null ? {} : { time }) }) : x)));
    offerDone(t('«{name}» moved to {day}.', { name: titleOf(e), day: dayName(day) }), () => saveItems(before));
  }
  // «Copy»: an own date or to-do is made again on another day; the first one stays
  async function copyEntry(e, day, time) {
    const was = items().find((x) => x.id === e.id);
    if (!was) return;
    const before = items();
    const { id, done, ...rest } = was;
    await saveItems([...before, cleanItem({ ...rest, day, time: time ?? was.time ?? '' })]);
    offerDone(t('«{name}» copied to {day}.', { name: titleOf(e), day: dayName(day) }), () => saveItems(before));
  }
  // «Move all …»: everything that can move on one day goes to another day together, with one Undo
  let shifting = $state(null); // { day } while the window is open
  const shiftable = (day) => (week?.days.find((x) => x.day === day)?.entries ?? []).filter((e) => movable(e) && !e.done);
  async function shiftAll(day, ids, to) {
    const beforeItems = items();
    const beforeSessions = src.sessions;
    const list = shiftable(day).filter((e) => ids.includes(e.id));
    const own = new Set(list.filter((e) => e.own).map((e) => e.id));
    const sess = new Set(list.filter((e) => e.sid).map((e) => e.sid));
    if (own.size) await saveItems(beforeItems.map((x) => (own.has(x.id) ? cleanItem({ ...x, day: to }) : x)));
    if (sess.size) await putWeek(TRAIN_KEY, { sessions: prunePlan(beforeSessions.map((x) => (sess.has(x.id) ? { ...x, day: to } : x)), today) });
    offerDone(tn(list.length, '{n} entry moved to {day}.', '{n} entries moved to {day}.', { day: dayName(to) }), async () => {
      if (own.size) await saveItems(beforeItems);
      if (sess.size) await putWeek(TRAIN_KEY, { sessions: beforeSessions });
    });
  }
  const pullSuggestion = (s) => ({ day: '', whole: true, enabled: s.act !== 'drop' && (s.act === 'move' || !!s.day), onpreview: (d) => (overDay = d?.over ?? null), oncommit: (g) => g.over && g.over >= today && take(s, g.over) });
  const toggleKind = (k) => putWeek(HIDE_KEY, src.hide.includes(k) ? src.hide.filter((x) => x !== k) : [...src.hide, k]);

  // Impeccable P5: every suggestion button says what it did and offers Undo
  async function take(s, day = s.day, extra = {}) {
    const before = { items: items(), sessions: src.sessions };
    const ch = takeSuggestion(s, { items: items(), sessions: src.sessions }, day, titleOf(s), extra);
    if (ch.items) await saveItems(ch.items);
    if (ch.sessions) await putWeek(TRAIN_KEY, { sessions: prunePlan(ch.sessions, today) });
    offerDone(t('«{name}» planned for {day}.', { name: titleOf(s), day: extra.time ? `${dayName(day)} ${extra.time}` : dayName(day) }), async () => {
      if (ch.items) await saveItems(before.items);
      if (ch.sessions) await putWeek(TRAIN_KEY, { sessions: before.sessions });
    });
  }
  // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «2b 3b 4a»): the app proposes the day, the window asks day and time and says when the week is full
  let planning = $state(null); // the suggestion while the window is open
  const planDays = $derived(Array.from({ length: 7 }, (_, i) => shiftDay(monday, i)).map((d) => ({ day: d, past: d < today })));
  const planMins = (s) => (s.act === 'move' ? (src?.sessions.find((x) => x.id === s.id)?.mins ?? 0) : (s.mins ?? s.sub?.mins ?? 0));
  const planWhy = (s) => (s.source === 'haken' ? subOf(s) : '');
  // the open sessions of the shown week that could give way (still ahead, not done) and the weekly plan: 4a
  const openSessions = $derived((week?.days ?? []).flatMap((d) => (d.past ? [] : d.entries.filter((e) => e.sid && !e.done).map((e) => ({ id: e.sid, title: titleOf(e), day: d.day, mins: e.mins ?? 0 })))));
  const fitFor = (s) => (day, mins) => {
    if (!mins || !week) return null;
    const r = fitWeek({ plannedMins: (wkPlan?.mins ?? week.sums.mins) - (s.act === 'move' ? planMins(s) : 0), goalMins: week.sums.goalMins, addMins: mins, open: openSessions.filter((x) => x.id !== s.id) });
    return r.full ? r : null;
  };
  async function drop(s) {
    // a session paused by holidays: «leave it out» takes it out of the training plan
    const id = s.ref.slice('drop:'.length);
    const before = src.sessions;
    const gone = before.find((x) => x.id === id);
    await putWeek(TRAIN_KEY, { sessions: prunePlan(src.sessions.filter((x) => x.id !== id), today) });
    // «Zuletzt gelöscht»: the session waits 30 days
    const trashId = gone ? await trashItem(db, titleOf(s), { store: TRAIN_KEY, path: 'sessions', row: gone, kind: 'week' }) : null;
    offerDone(t('«{name}» left out of the training plan.', { name: titleOf(s) }), async () => {
      await putWeek(TRAIN_KEY, { sessions: before });
      await forgetItem(db, trashId);
    });
  }
  async function skip(s) {
    const before = src.no;
    await putWeek(NO_KEY, skipFor(src.no, s.ref, monday));
    offerDone(t('«{name}» waits until next week.', { name: titleOf(s) }), () => putWeek(NO_KEY, before));
  }

  /* add a date or a to-do */
  let form = $state(null);
  const inShown = (d) => d >= monday && d < shiftDay(monday, 7);
  const startAdd = (kind) => (form = { kind, title: '', day: kind === 'date' ? (inShown(today) ? today : monday) : '', time: '', mins: '' });
  // «Planen als verbindende Mitte» 3a (Noah 1.11.2026): «+ Einplanen» in every day opens the add form with that day
  const planDay = (day) => {
    form = { kind: 'todo', title: '', day, time: '', mins: '' };
    queueMicrotask(() => document.getElementById('wk-add')?.scrollIntoView({ block: 'center' }));
  };
  // «Planen als verbindende Mitte» 5a (Noah 1.11.2026): close the week - open to-dos of past days: move, drop or keep without a day
  let closeLater = $state(false);
  const openOld = $derived(
    !here || closeLater ? [] : items().filter((x) => x.kind === 'todo' && !x.done && x.day && x.day < today && x.day >= shiftDay(today, -21)),
  );
  async function closeOne(x, how) {
    const before = items();
    const list = how === 'drop' ? before.filter((y) => y.id !== x.id) : before.map((y) => (y.id === x.id ? { ...y, day: how === 'move' ? today : null } : y));
    await saveItems(list);
    const msg = how === 'drop' ? t('«{name}» dropped.', { name: x.title }) : how === 'move' ? t('«{name}» moved to today.', { name: x.title }) : t('«{name}» kept without a day.', { name: x.title });
    offerDone(msg, () => saveItems(before));
  }
  // «Planen 2b» (Noah 05.11.2026): Sunday wrap-up of the shown week: done, still open, slides to next Monday
  let wrapOpen = $state(false); // asked for by hand on any day
  let wrapLater = $state(false);
  const wrapShown = $derived(!!week && here && !wrapLater && (wrapOpen || isSunday(today)));
  // the sums under the title as one number style (Stat): the number big, the rest of the counted sentence small
  const wkDone = $derived(doneWeek(wdata, monday));
  const wkPlan = $derived(geplantWeek(wdata, monday, today));
  const wkShare = $derived(weekShareOf(wdata, monday, today));
  // the hints on the load («more than a usual week», «1 h 07 more than your weekly plan»; no percentage against last week's few rides, «1242 %») compare the same planned hours that the line above says (Geplant), not their own sum
  // «Letzte Woche»: the same numbers as the header of the week before (one place), not the few rides alone
  const lastLine = $derived.by(() => {
    if (!wdata || !week) return '';
    const prev = shiftDay(monday, -7);
    const d = doneWeek(wdata, prev);
    return d ? lastWeekLine({ done: d.n, units: geplantWeek(wdata, prev, today)?.units ?? 0, mins: d.mins, km: week.review?.km ?? 0, todos: week.review?.todos ?? 0 }) : '';
  });
  const usualMins = $derived(wdata ? usualWeekMins(wdata, { monday, today }).mins : null);
  const hints = $derived(week ? (wkPlan ? loadHints(week.days, wkPlan.mins, week.review, week.sums.goalMins, usualMins) : week.hints) : []);
  const sumParts = $derived.by(() => {
    const u = week?.sums;
    if (!u) return { trips: ['', ''], units: ['', ''], dates: ['', ''], todos: ['', ''], bike: ['', ''] };
    return {
      trips: statParts(tn(u.trips, '{n} trip|week', '{n} trips|week')),
      // the done units are the shared Erledigt of the week; the ones still open are the sessions and dates of the week that are not done yet
      // «x von y geplanten Einheiten» (Noah «a» 14.12.2026): the done units against the planned ones (one place, wochenzahlen.js), what was done beyond the plan stands behind it
      units: shareStat(wkShare),
      dates: statParts(tn(u.dates, '{n} date', '{n} dates')),
      todos: statParts(tn(u.todos, '{n} to-do', '{n} to-dos')),
      bike: statParts(tn(u.bike, '{n} bike job open', '{n} bike jobs open')),
    };
  });
  const wrap = $derived(week ? closeWithShare(weekClose(week.days, monday, today, week.sums.trips, (week.suggestions ?? []).filter((x) => x.kind === 'bike').length), wkShare) : null);
  async function wrapMove(ids) {
    const before = items();
    const day = wrap.next;
    await saveItems(moveItems(before, ids, day));
    offerDone(tn(ids.length, '{n} task moved to Monday.', '{n} tasks moved to Monday.'), () => saveItems(before));
  }
  const emptyWeek = $derived(!!week && week.days.every((d) => !d.entries.length));
  async function add(ev) {
    ev.preventDefault();
    const it = cleanItem(form);
    if (!it || (it.kind === 'date' && !it.day)) return;
    const extra = bufferItems(it, buf, (side, title, min) => t(side === 'before' ? 'Before: {title} ({n} min)' : 'After: {title} ({n} min)', { title, n: min })).map(cleanItem).filter(Boolean);
    await saveItems([...items(), it, ...extra]);
    form = null;
    buf = { before: 0, after: 0 };
  }
  // «Handy kürzer» (Noah 20.10.2026 «4b»): on a phone «Still to plan» shows PHONE_ROWS suggestions, then «Show n more»
  let sgAll = $state(false);
  const sgShown = $derived(week ? (phone.matches && !sgAll ? week.suggestions.slice(0, PHONE_ROWS) : week.suggestions) : []);
  const sgMore = $derived(week ? week.suggestions.length - sgShown.length : 0);
  const sgOpen = $derived(!!src?.sgOpen);
  // «Where do the suggestions come from?» (Noah 2.11.2026 «a»): each source on or off; Undo
  const SOURCE_NAMES = { todo: 'Own to-dos without a day', google: 'Google tasks', bike: 'Bike care', tour: 'Before a trip: packing list, weather, bike check', season: 'Season ideas', sport: 'Sport: rainy days and holidays', haken: 'Your activities from Aktiv' };
  async function toggleSource(k) {
    const before = src.sgOff;
    const on = before.includes(k);
    await putWeek(SG_OFF_KEY, on ? before.filter((x) => x !== k) : [...before, k]);
    offerDone(on ? t('«{name}» is suggested again.', { name: t(SOURCE_NAMES[k]) }) : t('«{name}» is no longer suggested.', { name: t(SOURCE_NAMES[k]) }), () => putWeek(SG_OFF_KEY, before));
  }
  // the source fold keeps its own state: a reload of the week data must not close what was opened
  let srcOpen = $state(null); // null = follow the data (open while a source is off)
  // the folds are switched by the tap itself (not by the later «toggle» event): when the week data reloads a moment after a tap, they must stay as tapped
  let fltOpen = $state(null); // null = follow the data (open while a kind is hidden)
  let neverOpen = $state(false);
  // «Never suggest again» (Noah 2.11.2026 «b»): one suggestion away for good; the list «Put away» brings it back
  async function never(s) {
    const before = src.sgNever;
    const name = titleOf(s);
    await putWeek(SG_NEVER_KEY, [...before.filter((x) => x.ref !== s.ref), { ref: s.ref, title: name }]);
    offerDone(t('«{name}» is no longer suggested.', { name }), () => putWeek(SG_NEVER_KEY, before));
  }
  const showAgain = (n) => putWeek(SG_NEVER_KEY, src.sgNever.filter((x) => x.ref !== n.ref));
  const seasonSettings = $derived(seasonCfg(src?.seasons));
  const saveSeasons = (cfg) => putWeek(SEASON_KEY, cfg);
  let ideasOpen = $state(false);
  const toggleSg = () => putWeek(SG_OPEN_KEY, !sgOpen);
  const hidden = (k) => src?.hide.includes(k);
  import SeasonIdeas from '../lib/woche/SeasonIdeas.svelte'; // Noah 2.11.2026 «c»
  import { seasonCfg } from '../lib/woche/kalender.js';
  import BufferPick from '../lib/stand/BufferPick.svelte'; // Paket A part 3: buffer before and after a date
  import { bufferItems } from '../lib/stand/stand.js';
  import KoerperZeile from '../lib/koerper/KoerperZeile.svelte'; // «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden)
  import AllHere from '../lib/ui/AllHere.svelte'; // «Alles hier»: every Planen function one tap away (Noah 03.11.2026 «1a»)
  let buf = $state({ before: 0, after: 0 });
</script>

<div class="wkp">
  <PageHead {title} place="week" text={t('For {range} · week {n}. Your dates and planned tasks. You accept new suggestions yourself.', { n: isoWeek(monday), range: rangeLong })} />
  <!-- Diese Woche aufräumen (23.11.2026): one help line «Was du hier tun kannst»; «So geht's» does not stand a second time under it -->
  <AreaIntro place="weekplan" quiet />

  {#if week}
    <div class="top">
      <WeekNav {offset} {title} range={rangeLong} limit={BROWSE_WEEKS} onchange={(n) => (offset = n)} />
      <!-- Impeccable P5: the filter chips fold away, so the days come right under the title -->
      <details class="wfold" data-week-filters open={fltOpen ?? src.hide.length > 0}>
        <KlappZeile onclick={(e) => { e.preventDefault(); fltOpen = !(fltOpen ?? src.hide.length > 0); }}>{src.hide.length ? tn(src.hide.length, 'Filter · {n} hidden', 'Filter · {n} hidden|pl') : t('Filter|week')}</KlappZeile>
        <div class="chips" role="group" aria-label={t('Show in the week')}>
          {#each KINDS as k (k)}
            <button type="button" class="chip k-{k}" aria-pressed={!hidden(k)} data-filter={k} onclick={() => toggleKind(k)}><span class="dot" aria-hidden="true"></span>{t(KIND_NAMES[k])}</button>
          {/each}
        </div>
      </details>
    </div>

    <div class="sum" data-week-sum>
      {#if week.sums.trips}<Stat size="s" value={sumParts.trips[0]} label={sumParts.trips[1]} data-week-trips />{/if}
      {#if wkDone}<Stat size="s" value={sumParts.units[0]} label={sumParts.units[1] + (wkDone?.mins ? ' · ' + hours(wkDone.mins) : '') + (wkPlan?.mins ? ' ' + t('(plan: {h})', { h: hours(wkPlan.mins) }) : '')} data-week-units />{/if}
      <Stat size="s" value={sumParts.dates[0]} label={sumParts.dates[1]} />
      <Stat size="s" value={sumParts.todos[0]} label={sumParts.todos[1]} />
      {#if week.sums.away.length}<span class="away"><Palmtree size={14} aria-hidden="true" /> {t('Away|week')}: {week.sums.away.length === 1 ? dayName(week.sums.away[0]) : `${dayName(week.sums.away[0])}–${dayName(week.sums.away.at(-1))}`}</span>{/if}
      {#if week.sums.bike}<Stat size="s" value={sumParts.bike[0]} label={sumParts.bike[1]} />{/if}
      {#if here && !wrapShown}<button type="button" class="btn sm" data-wrap-open-btn onclick={() => { wrapLater = false; wrapOpen = true; }}>{t('Show the week wrap-up')}</button>{/if}
    </div>
    {#if emptyWeek}
      {#if offset === 0 || offset === 1}
        <p class="emptytop" data-week-empty><a class="btn hi" href="#/week/plan" data-plan-week-top><CalendarCheck size={20} aria-hidden="true" />{due ? t('Plan the week (10 min)') : t('Plan the week again')}</a><span class="why">{t('Nothing planned yet. Plan the week or add a day yourself.')}</span></p>
      {:else}
        <p class="emptytop" data-week-empty><span class="why">{pastWeek ? t('Nothing was planned in this week.') : t('Nothing planned in this week yet. Add a date or a to-do yourself.')}</span></p>
      {/if}
    {/if}
    <div class="lay">
      <section class="days" class:slim={emptyWeek} aria-label={t('The days of the week')}>
        {#each week.days as d (d.day)}
          {#if phone.matches}
            <details class="dr" class:today={d.today} class:drop={overDay === d.day} open={d.today || undefined} data-day={d.day}>
              <summary>
                <b>{dayName(d.day)}</b>
                {#if d.wx}{@render wxMark(d.wx)}{/if}
                {#if win?.date === d.day}{@render winMark(win)}{/if}
                <span class="dots" aria-hidden="true">{#each dotsOf(d).slice(0, MAX_GLYPHS) as k (k)}{@const KIcon = KIND_ICON[k]}<i class="k-{k}" data-kind-glyph={k}>{#if KIcon}<KIcon size={14} strokeWidth={2} />{/if}</i>{/each}</span>
                <!-- «Woche mit Symbolen» (Noah «1-5a» 13.12.2026): a day with entries shows its symbols and the number; the words stay for screen readers; an empty day keeps «0 entries» -->
                <span class="cnt">{#if d.holiday}{holidayName(d.holiday)}{:else if d.today}{t('today')}{:else if d.entries.length}<span class="n num" aria-hidden="true">{d.entries.length}</span><span class="sr">{tn(d.entries.length, '{n} entry', '{n} entries')}</span>{:else}{tn(0, '{n} entry', '{n} entries')}{/if}</span>
                <ChevronRight size={20} aria-hidden="true" />
              </summary>
              <div class="ens">
                {#each d.entries as e (e.id)}<Entry {e} day={d.day} quiet ondone={toggleDone} onremove={remove} ondrop={moveEntry} onover={(x) => (overDay = x)} onmove={(x) => (moving = { e: x })} />{:else}<p class="none">{t('Nothing planned')}</p>{/each}
                {#if !d.past}<button type="button" class="dayadd" onclick={() => planDay(d.day)} data-day-add={d.day}><Plus size={16} aria-hidden="true" />{t('Add to plan')}</button>{/if}
                {#if !d.past && shiftable(d.day).length > 1}<button type="button" class="dayadd" onclick={() => (shifting = { day: d.day })} data-day-shift={d.day}><Move size={16} aria-hidden="true" />{t('Move all …')}</button>{/if}
              </div>
            </details>
          {:else}
            <div class="dc" class:today={d.today} class:past={d.past} class:drop={overDay === d.day} data-day={d.day}>
              <h3><span>{dayName(d.day).split(' ')[0]}</span> <b class="num">{dayName(d.day).split(' ').slice(1).join(' ')}</b></h3>
              {#if d.wx || d.holiday || win?.date === d.day}<p class="dm">{#if d.wx}{@render wxMark(d.wx)}{/if}{#if win?.date === d.day}{@render winMark(win)}{/if}{#if d.holiday}<span class="hol" data-holiday={d.holiday}>{holidayName(d.holiday)}</span>{/if}</p>{/if}
              {#each d.entries as e (e.id)}<Entry {e} day={d.day} quiet ondone={toggleDone} onremove={remove} ondrop={moveEntry} onover={(x) => (overDay = x)} onmove={(x) => (moving = { e: x })} />{/each}
              {#if !d.past}<button type="button" class="dayadd" onclick={() => planDay(d.day)} data-day-add={d.day}><Plus size={16} aria-hidden="true" />{t('Add to plan')}</button>{/if}
                {#if !d.past && shiftable(d.day).length > 1}<button type="button" class="dayadd" onclick={() => (shifting = { day: d.day })} data-day-shift={d.day}><Move size={16} aria-hidden="true" />{t('Move all …')}</button>{/if}
            </div>
          {/if}
        {/each}
      </section>
      {#if week.days.some((d) => d.entries.some((e) => e.sub?.aktiv))}<div class="notes"><p class="why" data-week-aktiv-note><Check size={16} aria-hidden="true" /><span>{t('Struck through: done in Aktiv')}</span></p></div>{/if}
      <!-- Noah «3a» 07.12.2026 (Browser-Rundgang): the days come right under the title; the wrap-up and the hint «Free time» stand below them -->
    {#if wrapShown}<WeekClose close={wrap} onmove={wrapMove} onnext={() => (offset = 1)} onlater={() => { wrapOpen = false; wrapLater = true; }} />{/if}
    {#if openOld.length && !wrapShown}
      <!-- Diese Woche aufräumen (23.11.2026): the old items are one closed row «Close the week · 4 old items» -->
      <details class="wclose" data-week-close>
        <KlappZeile><b>{t('Close the week')}</b><small>{tn(openOld.length, '{n} old item', '{n} old items')}</small></KlappZeile>
        <p class="why">{t('Still open from earlier days ({n}). You decide on each one.', { n: openOld.length })}</p>
        {#each openOld as x (x.id)}
          <div class="wc-row" data-close-row>
            <span class="wc-t">{x.title}<small>{dayName(x.day)}</small></span>
            <span class="wc-b">
              <button type="button" class="btn" data-close-move onclick={() => closeOne(x, 'move')}>{t('Move to today')}</button><button type="button" class="btn" data-close-drop onclick={() => closeOne(x, 'drop')}>{t('Drop|week')}</button><button type="button" class="btn" data-close-keep onclick={() => closeOne(x, 'keep')}>{t('Keep without a day')}</button>
            </span>
          </div>
        {/each}
        <button type="button" class="btn" data-close-later onclick={() => (closeLater = true)}>{t('Later')}</button>
      </details>
    {/if}
      {#if !pastWeek}<FreeSlotCard {monday} onfound={(w) => (win = w)} />{/if}
    {#if lastLine || hints.length}
      <div class="notes">
        {#if lastLine}<p class="why" data-review><History size={16} aria-hidden="true" /><span>{lastLine}</span></p>{/if}
        {#each hints as h (h.key + (h.day ?? ''))}<p class="why" data-load-hint={h.key}><Info size={16} aria-hidden="true" /><span>{hintText(h)}</span></p>{/each}
      </div>
    {/if}
    <KoerperZeile where="week" {today} />

      <aside class="side">
        {#if here && fdata}<div data-week-goals><WeekGoals acts={fdata.acts} log={fdata.log} tripDays={fdata.tripDays} {today} /></div>{/if}
        {#if !pastWeek}
        <section class="card wc sg" aria-labelledby="wk-sg">
          <h2 id="wk-sg"><button type="button" class="sgh" aria-expanded={sgOpen} aria-controls="wk-sg-body" data-sg-toggle onclick={toggleSg}>
            <span>{t('Still to plan')}<small>{tn(week.suggestions.length, '{n} suggestion', '{n} suggestions')}</small></span>
            {#if sgOpen}<ChevronUp size={20} aria-hidden="true" />{:else}<ChevronDown size={20} aria-hidden="true" />{/if}
          </button></h2>
          {#if sgOpen}
          <div id="wk-sg-body">
          <p class="why">{t('The app suggests, you decide. Take puts it on the day shown.')}</p>
          <details class="srcs" data-sg-sources open={srcOpen ?? src.sgOff.length > 0}>
            <KlappZeile onclick={(e) => { e.preventDefault(); srcOpen = !(srcOpen ?? src.sgOff.length > 0); }}>{src.sgOff.length ? tn(src.sgOff.length, 'Sources · {n} off', 'Sources · {n} off|pl') : t('Where do the suggestions come from?')}</KlappZeile>
            <ul class="srclist">
              {#each SUGG_SOURCES as k (k)}
                <li><label><input type="checkbox" checked={!src.sgOff.includes(k)} data-sg-source={k} onchange={() => toggleSource(k)} /><span>{t(SOURCE_NAMES[k])}<small>{tn(week.sources[k], '{n} suggestion', '{n} suggestions')}</small></span></label></li>
              {/each}
            </ul>
            <p class="why">{t('Switch off what you do not want to see. Your own to-dos and Google stay as they are.')}</p>
            <details class="srcs" data-sg-ideas open={ideasOpen}>
              <KlappZeile onclick={(e) => { e.preventDefault(); ideasOpen = !ideasOpen; }}>{t('Change season ideas')}</KlappZeile>
              <SeasonIdeas cfg={seasonSettings} onsave={saveSeasons} />
            </details>
          </details>
          <ul>
            {#each sgShown as s (s.ref)}
              <li class="k-{s.kind}" data-sugg={s.ref} use:timedrag={pullSuggestion(s)}>
                <span class="dot" aria-hidden="true"></span>
                <span class="st"><b>{titleOf({ ...s, sessionKind: s.sessionKind })}</b><small>{[subOf(s), s.day && s.act === 'take' ? (s.source === 'todo' ? t('Your to-do, no day yet · fits {day}', { day: dayName(s.day) }) : t('suggested: {day}', { day: dayName(s.day) })) : ''].filter(Boolean).join(' · ')}</small></span>
                <span class="sb">
                  {#if s.act === 'drop'}<button type="button" class="btn sm" onclick={() => drop(s)}>{t('Leave out')}</button>
                  {:else if s.act === 'move'}<button type="button" class="btn sm" data-sg-take onclick={() => (planning = s)}>{t('Move|week')}</button>
                  {:else if s.day}<button type="button" class="btn sm" data-sg-take onclick={() => (planning = s)}>{t('Take')}</button>{/if}
                  <button type="button" class="btn sm" onclick={() => skip(s)}>{t('Not this week')}</button>
                  {#if s.source === 'todo'}<button type="button" class="btn sm" data-sg-remove onclick={() => remove(s)}>{t('Remove|to-do')}</button>
                  {:else}<button type="button" class="btn sm" data-sg-never onclick={() => never(s)}>{t('Never suggest')}</button>{/if}
                </span>
              </li>
            {:else}
              <li class="none">{t('Nothing left to plan.')}</li>
            {/each}
          </ul>
          {#if src.sgNever.length}
            <details class="srcs" data-sg-never-list open={neverOpen}>
              <KlappZeile onclick={(e) => { e.preventDefault(); neverOpen = !neverOpen; }}>{tn(src.sgNever.length, 'Put away · {n}', 'Put away · {n}|pl')}</KlappZeile>
              <ul class="srclist">
                {#each src.sgNever as n (n.ref)}
                  <li class="nv"><span>{n.title || n.ref}</span><button type="button" class="btn sm" data-sg-again={n.ref} onclick={() => showAgain(n)}>{t('Show again')}</button></li>
                {/each}
              </ul>
              <p class="why">{t('The app does not suggest these any more.')}</p>
            </details>
          {/if}
          {#if sgMore > 0}
            <button type="button" class="phone-more" onclick={() => (sgAll = true)} data-sugg-more><ChevronDown size={16} aria-hidden="true" />{tn(sgMore, 'Show {n} more suggestion', 'Show {n} more suggestions')}</button>
          {/if}
          </div>
          {/if}
          {#if offset <= 1}<a class="btn hi" href="#/week/plan" data-plan-week><CalendarCheck size={20} aria-hidden="true" />{due ? t('Plan the week (10 min)') : t('Plan the week again')}</a>{/if}
        </section>
        {/if}

        {#if !pastWeek}
          <WeekDreams {monday} {today} />
          <WeekPeople {monday} {today} />
        {/if}

        <section class="card wc add" aria-labelledby="wk-add">
          <h2 id="wk-add">{t('Add')}</h2>
          {#if form}
            <form onsubmit={add} data-week-form>
              <label>{form.kind === 'date' ? t('Date|week') : t('To-do')}<input type="text" bind:value={form.title} required maxlength="80" placeholder={form.kind === 'date' ? t('e.g. Dentist') : t('e.g. Order a tube')} /></label>
              <div class="two">
                <label>{t('Day')}<input type="date" bind:value={form.day} required={form.kind === 'date'} /></label>
                {#if form.kind === 'date'}<label>{t('Time')}<input type="time" bind:value={form.time} /></label>{/if}
              </div>
              {#if form.kind === 'date'}<BufferPick bind:before={buf.before} bind:after={buf.after} />{/if}
              {#if form.kind === 'todo'}<label>{t('Time needed (minutes, optional)')}<input type="number" min="5" max="480" step="5" bind:value={form.mins} placeholder="30" data-todo-mins /></label>{/if}
              {#if form.kind === 'todo'}<p class="why">{t('Without a day it waits under «Still to plan».')}</p>{/if}
              <div class="fb"><button type="submit" class="btn">{t('Save')}</button><button type="button" class="btn" onclick={() => (form = null)}>{t('Cancel')}</button></div>
            </form>
          {:else}
            <div class="fb">
              <button type="button" class="btn" onclick={() => startAdd('date')} data-add="date"><Plus size={16} aria-hidden="true" />{t('Date|week')}</button>
              <button type="button" class="btn" onclick={() => startAdd('todo')} data-add="todo"><Plus size={16} aria-hidden="true" />{t('To-do')}</button>
              <a class="btn" href="#/week/away"><Palmtree size={16} aria-hidden="true" />{t('Holidays|tab')}</a>
            </div>
          {/if}
          <p class="why">{t(TRAIN_NOTE)}</p>
          <!-- «Wochenplan» (Noah 09.11.2026): the plan of your training hours; the way to it starts where the week is planned -->
          <a class="btn btn-link sm" href="#/flow/wochenplan" data-to-wochenplan>{t('Weekly plan for your training')}<ChevronRight size={16} aria-hidden="true" /></a>
        </section>
      </aside>
    </div>
  {/if}
  <!-- Wegweiser 8: fewer things at once while planning the week, and the evening -->
  <PasstHier place="woche" fold />
  <!-- Hilfen neu 1b (Noah 21.11.2026): «Alles hier» at the end of the page, as one line -->
  <AllHere area="plan" />
</div>

{#snippet winMark(w)}
  <span class="win" data-win-day title={t('Here a {n}-hour round fits: about {km} km.', { n: w.hours, km: w.km })}><Bike size={14} aria-hidden="true" />{winMins(w)}</span>
{/snippet}

{#snippet wxMark(wx)}
  <span class="wx" class:wet={wx.wet} data-wx={wx.wet ? 'wet' : wx.dry ? 'dry' : 'showers'}>
    {#if wx.wet}<CloudRain size={16} aria-hidden="true" />{:else if wx.dry}<Sun size={16} aria-hidden="true" />{:else}<CloudSun size={16} aria-hidden="true" />{/if}
    <span class="sr">{wxWords(wx)}</span>{#if wx.max != null}<span class="num" aria-hidden="true">{Math.round(wx.max)}°</span>{/if}
  </span>
{/snippet}

{#if moving}
  {@const it = items().find((x) => x.id === moving.e.id)}
  <MoveSheet
    title={titleOf(moving.e)}
    day={it?.day ?? ''}
    time={it?.time ?? ''}
    timeless
    onsave={({ day, time }) => moveEntry(moving.e, day, time)}
    oncopy={moving.e.own ? ({ day, time }) => copyEntry(moving.e, day, time) : null}
    onclose={() => (moving = null)}
  />
{/if}
{#if planning}
  <PlanSheet
    title={titleOf(planning)}
    days={planDays}
    day={planning.day ?? ''}
    mins={planMins(planning)}
    noMins={planning.source !== 'haken' && planning.act !== 'move' && !planMins(planning)}
    why={planWhy(planning)}
    fit={fitFor(planning)}
    onsave={({ day, time, mins }) => take(planning, day, { time, mins })}
    onclose={() => (planning = null)}
  />
{/if}
{#if shifting}
  <ShiftSheet
    day={shifting.day}
    to={shiftDay(shifting.day, 1)}
    entries={shiftable(shifting.day).map((e) => ({ id: e.id, title: titleOf(e), sub: e.time || '' }))}
    onsave={({ ids, day }) => shiftAll(shifting.day, ids, day)}
    onclose={() => (shifting = null)}
  />
{/if}

<style>
  .wkp {
    max-width: 1240px;
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin: 0 0 12px;
  }
  /* closed, the chips are not there at all: the fold sits in a row at the width of its word «Filter», and the hidden chips would stand out of the screen at 320 px (Nachtlauf 05.12.2026) */
  .wfold:not([open]) > .chips {
    display: none;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    --k: var(--wk-sport);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 40px;
    padding: 6px 12px;
    border: 1px solid var(--line-strong);
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.2 var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='false'] {
    border-style: dashed;
    color: var(--ink-2);
  }
  .chip[aria-pressed='false'] .dot {
    background: transparent;
    box-shadow: inset 0 0 0 2px var(--k);
  }
  .k-date {
    --k: var(--wk-date);
  }
  .k-todo {
    --k: var(--wk-todo);
  }
  .k-away {
    --k: var(--wk-away);
  }
  .k-bike {
    --k: var(--wk-bike);
  }
  .k-sport {
    --k: var(--wk-sport);
  }
  .dot,
  .dots i {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: var(--r-2);
    background: color-mix(in srgb, var(--k) 16%, transparent);
    color: var(--k);
  }
  .sum {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 8px 22px;
    margin: 0 0 16px;
    color: var(--ink-2);
  }
  .sum .away {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  /* the seven days take the full width; «Still to plan» and «Add» sit beneath them, beside only on very wide screens */
  .notes {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: -4px 0 14px;
  }
  .lay > .notes {
    margin: 0;
  }
  .notes p {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 0;
  }
  .notes :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .dm {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin: -2px 0 2px;
    font-size: var(--fs-tiny);
    color: var(--ink-2);
  }
  .wx {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: var(--fs-tiny);
    color: var(--ink-2);
  }
  .wx.wet {
    color: var(--wk-date);
  }
  .win {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--hi-soft);
    color: var(--hi);
    font-size: var(--fs-tiny);
  }
  .hol {
    padding: 1px 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--wk-away) 16%, var(--paper));
    color: var(--ink);
    overflow-wrap: break-word;
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
  }
  .dc {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    min-height: 320px;
    container: daycol / inline-size; /* the entries ask how wide their day is (src/lib/woche/Entry.svelte) */
    padding: 10px 8px;
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .days.slim .dc {
    min-height: 120px;
  }
  /* «Platz am Computer» (Noah «1-5a» 05.12.2026, Seite Woche): with a mouse an empty day is not 320 px tall; a full day still grows with its entries */
  @media (min-width: 900px) and (pointer: fine) {
    .dc {
      min-height: 240px;
    }
    .days.slim .dc {
      min-height: 120px;
    }
  }
  .dayadd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: var(--tap);
    margin-top: auto;
    border: 1px dashed var(--line-strong);
    border-radius: 8px;
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .emptytop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 40px;
    margin: 0 0 12px;
  }
  .dc.today {
    outline: 2px solid var(--pc);
    outline-offset: 1px;
  }
  .dc.past {
    opacity: 0.8;
  }
  .dc h3 {
    display: flex;
    justify-content: space-between;
    margin: 0 2px 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .dc h3 b {
    color: var(--ink);
    font-size: var(--fs-body);
  }
  .side {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    align-items: start;
  }
  @media (min-width: 1800px) {
    .lay {
      grid-template-columns: minmax(0, 1fr) 300px;
    }
    .side {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .wc {
    padding: 16px;
  }
  h2 {
    margin: 0 0 4px;
    font-size: var(--fs-section); font-weight: 700;
  }
  .why {
    margin: 0 0 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sg .srclist li {
    border-top: 0;
    padding: 2px 0;
  }
  .sg .srclist label {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    min-height: var(--tap);
    width: 100%;
    text-align: left;
  }
  .sg .srclist input {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
  }
  .sg .srclist li.nv {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 0;
  }
  .srclist span {
    flex: 1;
    min-width: 0;
    text-align: left;
  }
  .srclist small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sgh {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .sgh small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .sg ul {
    margin: 0 0 14px;
    padding: 0;
    list-style: none;
  }
  .sg li {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .sg li .dot {
    margin-top: 6px;
  }
  .st {
    flex: 1;
    min-width: 0;
  }
  .st b {
    display: block;
    font-weight: 600;
  }
  .st small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sb {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    width: 100%;
    padding-left: 18px;
  }
  .none {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sg .btn.hi {
    width: 100%;
    justify-content: center;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
    font-weight: 600;
  }
  input {
    min-height: var(--tap);
    font: inherit;
    font-weight: 400;
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .fb {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 6px 0 10px;
  }
  /* phone: one line per day (summary), today open */
  .dr {
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .dr.today {
    outline: 2px solid var(--pc);
  }
  summary {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row-m);
    padding: 0 14px;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary b {
    width: 64px;
    flex: none;
  }
  summary .dots {
    display: flex;
    gap: 4px;
  }
  summary .cnt {
    flex: 1;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .dr[open] summary > :global(svg) {
    transform: rotate(90deg);
  }
  .ens {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 0 14px 14px;
  }
  @media (max-width: 1100px) {
    .side {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 719px) {
    .days {
      grid-template-columns: minmax(0, 1fr);
    }
    .chip {
      min-height: var(--tap);
    }
  }
  /* «Handy kürzer» (Noah 20.10.2026 «4b»): the rest of «Still to plan» after one tap */
  .phone-more {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: var(--tap);
    margin: var(--sp-2) 0 var(--sp-3);
    padding: 10px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  .wclose{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0}
  .wc-row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;padding:10px;margin:6px 0}
  .wc-t{display:flex;flex-direction:column;font-weight:600}.wc-t small{font-weight:400;color:var(--muted)}
  .wc-b{display:flex;gap:6px;flex-wrap:wrap}
  /* «Termine ziehen»: the day an entry is pulled over lights up; a suggestion pulled out of the list lifts */
  .dc:has(:global(.td-lift)),
  .dr:has(:global(.td-lift)) {
    position: relative;
    z-index: 7;
    opacity: 1;
  }
  .dc.drop,
  .dr.drop {
    outline: 2px dashed var(--accent);
    outline-offset: -2px;
  }
  .sg li {
    -webkit-touch-callout: none;
  }
</style>
