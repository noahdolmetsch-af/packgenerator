/**
 * v0.51.0 «Im Flow»: what the flow windows share across pages: the tick sheet (long press), the
 * countdown sheet and its small floating version, the daily check and the «Rückgängig» toast.
 * FlowLayer.svelte (in App.svelte) draws them, so the countdown keeps running when the page changes.
 */
import { UNDO_MS } from '../ui/undo.js';
import { db } from '../db.js';
import { lang, t, locale } from '../i18n.svelte.js';
import { localDay } from '../localday.js';
import { tick, removeEntry, dayEntries, removeEntries, putEntries } from '../flowdb.js';
import { tapSub, addDays } from '../flow.js';
import { TIMER_KEY, timerOf, startTimer, pauseTimer, resumeTimer, dueBowls, isDone, loggedMinutes, elapsedSec, sinceStart, topUpOpen, forgottenSince } from '../flowtimer.js';
import { strike, wakeAudio } from '../flowbowl.js';
import { strokesOf, soundAt, playSound, vibrate, schedulePlan, cancelPlan, playedByPlan, setVolume, wakeSounds } from '../flowsounds.js';
import { endSessionAudio, pauseSessionAudio } from '../med/ownaudio.svelte.js';
import { sessionRecords, CLOCK_KEY, OPEN_FORGOT_MIN } from '../flowmed.js';
import { saveSession, putSetting } from '../flowdb.js';
import { applyEnd, undoEnd, canSitLonger, clockOf, MIN_EXTRA_SEC } from './laenger.js';
import { offerActivity, offerActivityById } from '../remind/ask.svelte.js';
import { starsAfterTick } from './starcheck.js';
import { almostOf } from './almost.js';
import { actFacts } from './satz.js';
import { zeileFuer } from '../rueckmeldung/zeile.js';
import { UNITACTS_KEY, actForUnit, setUnitTick } from './unitdone.js';

// sessionOpen: hobby pages 2, the running session in full (B7)
// unit: «Plan zuerst» (T4), the unit whose sheet is open
// star: «Meilensteine als Belohnung» (Noah 22.10.2026 «4a»): the new star of the last tick, shown in its own small window
/** The clock a session was started with (the template's): the running view takes it at once, before the setting is written. */
export const clockPick = $state({ v: null });
/** «Zeit ausblenden» is on (the choice of the clock, `flow.medClock`): the session view and the small floating clock read it, so every time can be hidden */
export const clockHide = $state({ v: false });
export const ui = $state({ tick: null, tickDay: null, timerOpen: false, toast: null, sessionOpen: false, star: null, unit: null, note: null });
/** «Notiz zu jedem Haken» (Noah 23.12.2026 «1d»): the small window for the note of one tick (lib/flow/NotizSheet.svelte, mounted in FlowLayer). id: the flowLog entry. */
export const openNote = (id) => {
  closeToast();
  ui.note = id;
};
/** «Plan zuerst» (T4): the short sheet after «Done» on a unit of the weekly plan (lib/flow/UnitDoneSheet.svelte). st: { id, type, mins, monday, units, hours, today, done? } */
export const openUnitDone = (st) => (ui.unit = st);

/**
 * «Plan zuerst» (T4, Noah 21.11.2026 «blatt nur beim ersten mal pro sportart»): «Done» on a unit. The first time for a kind of unit the
 * sheet opens (which sport, how long, how it was). Once the sport is kept (training.unitacts) one tap is enough: the unit is ticked in the
 * plan and in the history with the minutes from the plan, and the toast holds «Undo» (it takes both back).
 */
export async function startUnitDone(st) {
  const [acts, set] = await Promise.all([db.flowActs.toArray(), db.settings.get(UNITACTS_KEY)]);
  const f = actForUnit(st.type, acts, set?.value ?? null, actName);
  if (!f.remembered || !f.act) return openUnitDone(st);
  await setUnitTick(db, { monday: st.monday, id: st.id, on: true, today: st.today, units: st.units, hours: st.hours });
  const mins = Math.round(Number(st.mins));
  const e = await tickWith(f.act, { day: st.today, via: 'plan', unit: st.id, min: mins >= 1 && mins <= 1440 ? mins : undefined });
  const tk = ui.toast;
  const first = tk?.undo;
  if (tk && first) tk.undo = async () => {
    await first();
    await setUnitTick(db, { monday: st.monday, id: st.id, on: false, today: st.today });
  };
  return e;
}

/* ---------- names in the current language ---------- */
export const actName = (a) => (a ? (lang.v === 'de' && a.nameDe ? a.nameDe : a.name) || t('Activity') : '');
/** The name for a row of the week (Noah 08.12.2026, «act-mv3pdnk7» stood as a title): an activity that is gone but still has ticks shows «Gelöschte Aktivität», never its raw id. */
export const actNameOr = (a) => actName(a) || t('Deleted activity');
export const goalName = (q) => (q ? (lang.v === 'de' && q.labelDe ? q.labelDe : q.label) || '' : '');
export const qText = (q, f = 'text') => (q ? (lang.v === 'de' && q[`${f}De`] ? q[`${f}De`] : q[f]) || '' : '');

/** The address of the tick history: Auswerten › Woche opens the card «Haken-Verlauf» and jumps there (`teil=verlauf`). */
export const VERLAUF_HREF = '#/auswerten/woche?teil=verlauf';

/* ---------- the toast with «Rückgängig» (8 s) ---------- */
let toastTimer = null;
// link { href, text }: a message with a link (rule A, Noah 14.10.2026 «a a»: nothing jumps by itself);
// it stays until it is tapped or closed
// hint { m, k, left }: «Fast geschafft» under the message, the next star is near (PR 4)
// next [{ href, text }]: «Als Nächstes» under the message (Aktiv und Auswerten 7): where one tap goes on after a tick
// satz: «Der Satz nach dem Haken» (Noah 27.11.2026 «2a»), the first line of the page «Geschafft» as a short line under the message
// act { label, text, run }: a button in the second line («Länger gesessen? [Jetzt aufgestanden]», Noah 23.12.2026), the toast stays until it is tapped or closed
export function toast(text, undo = null, link = null, hint = null, next = null, satz = '', act = null) {
  clearTimeout(toastTimer);
  ui.toast = { text, undo, link, hint, next, satz, act, id: Date.now() };
  toastLeft = null;
  toastEnd = Date.now() + UNDO_MS;
  if (!link && !act) toastTimer = setTimeout(() => (ui.toast = null), UNDO_MS);
}
let toastEnd = 0;
let toastLeft = null;
/** The note of the flow pages: its time stands still while a finger, the mouse or the focus is on it. */
export function pauseFlowToast() {
  if (!ui.toast || ui.toast.link || ui.toast.act || toastLeft != null) return;
  clearTimeout(toastTimer);
  toastLeft = Math.max(0, toastEnd - Date.now());
}
export function resumeFlowToast() {
  if (toastLeft == null) return;
  const ms = toastLeft;
  toastLeft = null;
  toastEnd = Date.now() + ms;
  toastTimer = setTimeout(() => (ui.toast = null), ms);
}
export function closeToast() {
  clearTimeout(toastTimer);
  toastLeft = null;
  ui.toast = null;
}
export async function runUndo() {
  const u = ui.toast?.undo;
  ui.toast = null;
  clearTimeout(toastTimer);
  if (u) await u();
}
/** The button of a message with an action (`act`): the message closes, the action runs. */
export async function runAct() {
  const a = ui.toast?.act;
  ui.toast = null;
  clearTimeout(toastTimer);
  if (a?.run) await a.run();
}

/* ---------- one tap ---------- */
/**
 * A tap on an activity button: ticks it (the amount of the goal, the sub-goal still open); a second
 * tap on the same day takes today's ticks back. Both with «Rückgängig».
 * Fix 14.10.: the shown state lags a moment behind the database, so a quick second tap ticked a second
 * time; the next tap took only one back and the tile stayed ticked (and «Rückgängig» seemed to do
 * nothing). Now a tap waits for the one before, decides from the saved ticks and takes all of today's back.
 * → the new entry of a tick, null when the tap took ticks back (or waited): «Haken zuerst» (T2) opens «Geschafft» with it.
 */
const tapping = new Set();
export async function tapAct(state, today = localDay()) {
  const a = state.act;
  if (tapping.has(a.id)) return null;
  tapping.add(a.id);
  try {
    const mine = await dayEntries(db, a.id, today);
    if (mine.length) {
      await removeEntries(db, mine);
      toast(t('{name} · taken back', { name: actName(a) }), () => putEntries(db, mine));
      return null;
    }
    return await tickWith(a, { day: today, sub: tapSub(state) });
  } finally {
    tapping.delete(a.id);
  }
}
/** Fix 14.10.: the commute on Today can be taken back too (never only one way), with «Rückgängig». */
export async function untickCommute(a, today = localDay()) {
  const mine = await dayEntries(db, a.id, today, (e) => e.via === 'commute');
  if (!mine.length) return;
  await removeEntries(db, mine);
  toast(t('{name} · taken back', { name: actName(a) }), () => putEntries(db, mine));
}
/** The «Rückgängig» of the ticks of this visit, by entry id: the page «Geschafft» uses the same one as the toast (it also takes back a star won with the tick). */
const undone = new Map();
/** «Rückgängig» on «Geschafft»: the same as in the toast; after a reload only the tick goes (stars stay, they never get lost). → true when something was taken back. */
export async function undoTick(entryId) {
  const u = undone.get(entryId);
  if (u) {
    await u();
    if (ui.toast?.id && ui.toast.undo === u) closeToast();
    return true;
  }
  if (!(await db.flowLog.get(entryId))) return false;
  await removeEntry(db, entryId);
  return true;
}
/** «yesterday» or «Fri 20 Nov» for the message of a tick on an earlier day. */
export const dayWord = (day, today) => (day === addDays(today, -1) ? t('yesterday') : new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }));
/** Tick with choices (the sheet): amount, place, minutes, a commute, and since «Gestern nachtragen» the day. */
export async function tickWith(a, opts) {
  const today = localDay();
  // «Gestern nachtragen» (Noah 21.11.2026): opts.day is an earlier day; the entry counts there, the message says which day
  const day = opts.day ?? today;
  const e = await tick(db, a, { ...opts, day });
  const base = opts.via === 'commute' ? t('{name} · commute ticked', { name: actName(a) }) : a.perTap > 1 || e.n > 1 ? t('{name} · {n} ticked', { name: actName(a), n: e.n }) : t('{name} ticked', { name: actName(a) });
  const what = day === today ? base : t('{what} · for {day}', { what: base, day: dayWord(day, today) });
  // a new star from this tick: its own small window (no confetti); «Rückgängig» takes the tick and that star back
  let won = [];
  let near = null;
  try {
    const res = await starsAfterTick(db, a, today);
    won = res.fresh;
    if (!won.length) near = almostOf(res.list); // no new star: is the next one close?
  } catch {
    won = []; // a star is a bonus: the tick itself is saved
  }
  const undo = async () => {
    await removeEntry(db, e.id);
    if (won.length) await db.flowStars.bulkDelete(won.map((s) => s.id));
    if (ui.star?.entryId === e.id) ui.star = null;
    undone.delete(e.id);
  };
  undone.set(e.id, undo);
  // «Der Satz nach dem Haken» (Noah 27.11.2026 «2a»): the strongest line about this tick, short, under the message (the page «Geschafft» has two lines)
  let satz = '';
  if (opts.via !== 'commute') {
    try {
      satz = zeileFuer(actFacts({ act: a, acts: [], log: await db.flowLog.toArray(), entry: e }), actName(a))?.text ?? '';
    } catch {
      satz = ''; // a line is a bonus: the tick itself is saved
    }
  }
  // «Geschafft» (Noah 19.11.2026 «1-5a», T1): the page after a tick holds what the two links «Dein Verlauf» and «Meilensteine» held; nothing jumps by itself
  // «Haken-Verlauf nach dem Abhaken» (Noah 09.12.2026 «b»): a second, optional link to the tick history (Auswerten › Woche opens its card and jumps there)
  toast(what, undo, null, near ? { m: near.r.m, k: near.k, left: near.left } : null, [{ href: `#/flow/geschafft?e=${encodeURIComponent(e.id)}`, text: t('What you did|next') }, { text: t('Note|next'), onclick: () => openNote(e.id), key: 'note' }, { href: VERLAUF_HREF, text: t('Tick history') }], satz);
  if (won.length) ui.star = { entryId: e.id, actId: a.id, act: actName(a), icon: a.icon, stars: won.map((s) => ({ id: s.id, msId: s.msId, star: s.star, m: s.r?.m ?? null, value: s.r?.value ?? null, target: s.r?.steps?.[s.star - 1] ?? null, next: s.r?.next ?? null, nextTarget: s.r?.next ? (s.r.steps?.[s.r.next - 1] ?? null) : null, left: s.r?.next && s.r.steps?.[s.r.next - 1] != null ? Math.max(0, Math.round((s.r.steps[s.r.next - 1] - s.r.value) * 10) / 10) : null })) };
  // ER1 (Noah 14.10.2026 «er1-er3 freigabe»): once per activity «Soll ich dich in Zukunft erinnern?»
  if (opts.via !== 'commute') offerActivity(a, actName(a));
  return e;
}

/**
 * «Mehrere Tage in einem Rutsch» (Noah 21.11.2026, Festlegung Abhaken, Punkt 5): the same tick for several days, one entry for
 * each (days: the newest first, at(day): its moment). One message, one «Rückgängig» for all of them.
 */
export async function tickMany(a, opts, days, at) {
  const today = localDay();
  const [first, ...more] = days;
  await tickWith(a, { ...opts, day: first === today ? undefined : first, at: at(first) });
  const extra = [];
  for (const d of more) extra.push(await tick(db, a, { ...opts, day: d, at: at(d) }));
  const tk = ui.toast;
  if (tk) {
    const one = tk.undo;
    tk.text = t('{name} · for {n} days ticked', { name: actName(a), n: days.length });
    tk.undo = async () => {
      await removeEntries(db, extra);
      await one?.();
    };
  }
  return extra;
}

/* ---------- the countdown ---------- */
const load = () => {
  try {
    return timerOf(JSON.parse(localStorage.getItem(TIMER_KEY) ?? 'null'));
  } catch {
    return null;
  }
};
export const clockState = $state({ tm: typeof window === 'undefined' ? null : load(), now: Date.now(), pick: null, sub: null, forgot: null });
const keep = () => {
  try {
    if (clockState.tm) localStorage.setItem(TIMER_KEY, JSON.stringify(clockState.tm));
    else localStorage.removeItem(TIMER_KEY);
  } catch {
    /* private mode: the countdown lives only in this page */
  }
};

let wake = null;
/** Whether the screen is held on (B7 «Bildschirm bleibt an»). */
export const screen = $state({ held: false });
async function holdScreen(on) {
  try {
    if (on && !wake && navigator.wakeLock) {
      wake = await navigator.wakeLock.request('screen');
      screen.held = true;
      wake.addEventListener?.('release', () => ((wake = null), (screen.held = false)));
    } else if (!on && wake) {
      await wake.release();
      wake = null;
      screen.held = false;
    }
  } catch {
    wake = null; // no wake lock: the time is still right, it is computed from the start
    screen.held = false;
  }
}

/**
 * A session without an end (Noah 01.12.2026 «Ohne Ende»): while it runs the page notes every 30 s that it was there («seenAt»), tops up the planned
 * gongs when the plan runs short, and, when the page was away for more than 90 minutes (locked phone, tab asleep), asks «Läuft noch?»
 * instead of counting the time as meditated.
 */
function openTick(now) {
  const tm = clockState.tm;
  if (!tm?.open || tm.pausedAt || clockState.forgot) return;
  const gone = forgottenSince(tm, now, OPEN_FORGOT_MIN);
  if (gone != null) {
    clockState.forgot = { seenAt: gone };
    ui.sessionOpen = true;
    return;
  }
  const up = topUpOpen(tm, now);
  const seen = !Number.isFinite(tm.seenAt) || now - tm.seenAt >= 30000;
  if (up !== tm || seen) {
    clockState.tm = { ...up, seenAt: seen ? now : tm.seenAt };
    keep();
    if (up !== tm && tm.session) planAhead();
  }
}
/** «Läuft noch?» answered with «Ja, weiter»: the time between counts as meditated. */
export function forgotContinue() {
  clockState.forgot = null;
  if (clockState.tm) {
    clockState.tm = { ...clockState.tm, seenAt: Date.now() };
    keep();
    planAhead();
  }
}

let loop = null;
function step() {
  clockState.now = Date.now();
  const tm = clockState.tm;
  if (!tm) return;
  const { play, timer } = dueBowls(tm, clockState.now);
  if (timer !== tm) {
    clockState.tm = timer;
    keep();
  }
  if (play != null && tm.session) {
    // a session (B7): the stroke was planned on the audio clock; play it now only when the clock missed it
    const sound = soundAt(tm, play);
    if (sound === 'vibrate') vibrate();
    else if (!playedByPlan(play)) playSound(sound, 0, play === tm.targetSec ? 0.45 : 0.38);
  } else if (play != null) strike({ f0: play === 0 || play === tm.targetSec ? 196 : 262, gain: 0.32 });
  if (isDone(tm, clockState.now) || tm.pausedAt) holdScreen(false);
  if (tm.session && !tm.saved && isDone(tm, clockState.now)) saveDone();
  if (tm.open) openTick(clockState.now);
}
function run() {
  if (loop) return;
  loop = setInterval(step, 250);
  step();
}
if (typeof window !== 'undefined') {
  if (clockState.tm) run();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    step(); // after the screen lock: the time is computed again from the start
    if (clockState.tm && !clockState.tm.pausedAt && !isDone(clockState.tm, Date.now())) {
      holdScreen(true);
      if (clockState.tm.session) planAhead(); // the audio clock may have slept: plan the rest again
    }
  });
}

export function openTimer(actId = null) {
  if (actId && !clockState.tm) clockState.pick = actId;
  ui.timerOpen = true;
}
/** Start (from a tap: the audio may start now). */
export function startClock(actId, minutes, bowl, sub = null, extra = null, opts = {}) {
  wakeAudio();
  clockState.forgot = null;
  clockState.tm = { ...startTimer({ actId, minutes, bowl, now: Date.now(), open: opts.open === true, lead: opts.lead ?? 0 }), ...(sub ? { sub } : {}), ...(extra ?? {}) };
  keep();
  holdScreen(true);
  run();
}
export function togglePause() {
  wakeAudio();
  const now = Date.now();
  clockState.tm = clockState.tm?.pausedAt ? resumeTimer(clockState.tm, now) : pauseTimer(clockState.tm, now);
  keep();
  holdScreen(!clockState.tm?.pausedAt);
  pauseSessionAudio(!!clockState.tm?.pausedAt); // an own audio of the session pauses and goes on with the timer
  if (clockState.tm?.open && !clockState.tm.pausedAt) clockState.tm = { ...clockState.tm, seenAt: now }; // a long pause is no «forgotten» session
  if (clockState.tm?.session) {
    if (clockState.tm.pausedAt) cancelPlan();
    else planAhead();
  }
  step();
}
export function stopClock() {
  endSessionAudio();
  clockState.tm = null;
  clockState.forgot = null;
  keep();
  holdScreen(false);
  cancelPlan();
  ui.sessionOpen = false;
  clearInterval(loop);
  loop = null;
}
/** «Fertig · abhaken»: the activity ticked with the minutes that ran, the countdown ends. */
export async function finishClock(states = []) {
  const tm = clockState.tm;
  if (!tm) return;
  if (tm.session) return endSession();
  const s = states.find((x) => x.act.id === tm.actId);
  const min = loggedMinutes(tm, Date.now());
  stopClock();
  ui.timerOpen = false;
  if (s) await tickWith(s.act, { min, via: 'timer', sub: tm.sub ?? tapSub(s) });
}

/* ---------- hobby pages 2 «Kissenzeit»: a meditation session (B7) ---------- */
/** Plan every coming stroke on the audio clock (start, «Weiter», back from the lock screen). */
function planAhead() {
  const tm = clockState.tm;
  if (!tm?.session || tm.pausedAt) return;
  const rel = sinceStart(tm, Date.now()); // negative during the «Vorlauf»: the start gong is planned after it
  schedulePlan(strokesOf(tm, rel), rel);
}
/**
 * Start a session (from a tap: the audio may start now). plan: flowmed.js sessionPlan. The full view
 * (B7) opens; on a phone the navigation steps back (H26a).
 */
export function startSession(actId, plan) {
  wakeSounds();
  setVolume(plan.extra.vol ?? 0.8);
  startClock(actId, plan.minutes, plan.bowl, null, { ...plan.extra, vol: plan.extra.vol ?? 0.8 }, { open: plan.open, lead: plan.lead });
  // the clock of the template (Ring · Sanduhr · Mond · Zahl) becomes the one shown
  if (plan.clock) {
    clockPick.v = { ...plan.clock };
    putSetting(db, CLOCK_KEY, plan.clock).catch(() => {});
  }
  planAhead();
  ui.timerOpen = false;
  ui.sessionOpen = true;
}
/** The volume of the gong (B7): 0…1, also for the strokes already planned. */
export function sessionVolume(v) {
  if (!clockState.tm) return;
  clockState.tm = { ...clockState.tm, vol: Math.max(0, Math.min(1, v)) };
  setVolume(clockState.tm.vol);
  keep();
}
let saving = false;
/** The session's time is up: save it once (the same rows when saved twice), tell the locked phone. */
async function saveDone() {
  const tm = clockState.tm;
  if (!tm || saving) return;
  saving = true;
  try {
    const rec = sessionRecords(tm, tm.targetSec, Date.now(), (ms) => localDay(new Date(ms)));
    if (rec) await saveSession(db, rec);
    if (rec) offerActivityById(tm.actId, lang.v); // ER1: after a meditation
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') notifyEnd(rec?.entry.min ?? 0);
    if (clockState.tm && clockState.tm.startedAt === tm.startedAt) {
      if (rec) {
        // hobby pages 3 (H11a): after the gong the evaluation is offered (B3); the end gong rings out.
        // Rule A (Noah 14.10.2026 «a a»): no jump by itself, a message with a link instead
        leaveSession();
        // «Länger gesessen» (Noah 23.12.2026 «1a»): one tap when you get up, the app counts the time since the gong
        toast(t('Done · {n} min saved', { n: rec.entry.min }), null, { href: doneHref(tm.actId, rec.entry.id), text: t('How was it?|med') }, null, null, '', { label: t('Sat longer?'), text: t('Stood up now'), run: () => sitLonger(rec.entry.id) });
      } else {
        clockState.tm = { ...clockState.tm, saved: 'none', savedMin: 0 };
        keep();
      }
    }
  } finally {
    saving = false;
  }
}
/**
 * «Jetzt aufgestanden» (Noah 23.12.2026 «1a»): the time from the gong to this tap is added to the session that the gong saved (minutes and seconds), its pulse is asked
 * from the watch again for the whole time. The message says what was added and holds «Rückgängig». → true when the session grew.
 */
export async function sitLonger(id) {
  const now = Date.now();
  const s = await db.flowSessions.get(id).catch(() => null);
  if (!canSitLonger(s, now)) {
    toast(t('Nothing to add: the gong was too long ago. Change the end on the page of the session.'));
    return false;
  }
  if ((now - Date.parse(s.endAt)) / 1000 < MIN_EXTRA_SEC) {
    toast(t('Less than 10 seconds after the gong: nothing added.'));
    return false;
  }
  const res = await applyEnd(db, id, now, now);
  if (!res) {
    toast(t('Nothing changed.'));
    return false;
  }
  toast(t('Sat {extra} longer · {n} min saved', { extra: clockOf(res.extra), n: res.after.entry.min }), () => undoEnd(db, res), null, null, [{ href: doneHref(s.actId, id), text: t('How was it?|med') }]);
  return true;
}
/**
 * «Beenden»: save what ran (from one minute on) and close. When the time was up the session is saved
 * already. Returns the minutes saved (0: under a minute, nothing saved).
 */
export async function endSession(atMs = null) {
  const tm = clockState.tm;
  if (!tm) return 0;
  let min = tm.savedMin ?? 0;
  let id = tm.saved && tm.saved !== 'none' ? tm.saved : null;
  if (!tm.saved) {
    // atMs: «Beenden bei …» after a forgotten session: only what ran until the page was last seen counts
    const at = atMs ?? Date.now();
    const rec = sessionRecords(tm, elapsedSec(tm, at), at, (ms) => localDay(new Date(ms)));
    if (rec) await saveSession(db, rec);
    if (rec) offerActivityById(tm.actId, lang.v); // ER1: after a meditation
    min = rec?.entry.min ?? 0;
    id = rec?.entry.id ?? null;
  }
  stopClock();
  ui.timerOpen = false;
  // hobby pages 3 (H11a): a saved session opens its evaluation (B3); under a minute only a short line
  if (min && id) openDone(tm.actId, id);
  else toast(t('Under a minute: not saved'));
  return min;
}
/**
 * «Nicht speichern» (Noah 13.12.2026 «1-4a»): ends the session without saving anything (it was not a real one). Only for a session that is not saved yet;
 * a saved one is deleted from its page, the log or the end screen, with Undo.
 */
export function discardSession() {
  const tm = clockState.tm;
  if (!tm || tm.saved) return false;
  stopClock();
  ui.timerOpen = false;
  toast(t('Session not saved'));
  return true;
}
/**
 * «Stimmung vorher» (Noah 13.12.2026): the mood before the start, kept with the running session (it survives a reload) and saved with it
 * as `moodBefore`; the end screen shows before and after. The same id again takes it back.
 */
export function setMoodBefore(id) {
  const tm = clockState.tm;
  if (!tm?.session) return;
  const { moodBefore, ...rest } = tm;
  clockState.tm = id && id !== moodBefore ? { ...rest, moodBefore: id } : rest;
  keep();
}
/** The address of a session's evaluation after the gong (B3). */
export const doneHref = (actId, id) => `#/flow/act/${encodeURIComponent(actId)}/done/${encodeURIComponent(id)}`;
function openDone(actId, id) {
  if (typeof location !== 'undefined') location.hash = doneHref(actId, id);
}
/** The session is over and saved: close the full view, but let the end gong ring out (no cancelPlan). */
function leaveSession() {
  endSessionAudio();
  clockState.tm = null;
  clockState.forgot = null;
  keep();
  holdScreen(false);
  ui.sessionOpen = false;
  ui.timerOpen = false;
  clearInterval(loop);
  loop = null;
}

/* the end gong as a notification when the phone was locked (H27a): only where the browser can and allowed it */
export const NOTIFY_KEY = 'flow.notifyEnd';
export const notifyState = () => (typeof Notification === 'undefined' ? 'none' : Notification.permission);
export function notifyWanted() {
  try {
    return localStorage.getItem(NOTIFY_KEY) === '1';
  } catch {
    return false;
  }
}
/** Ask once (from a tap); keeps the wish on this device. Returns the permission. */
export async function askNotify(on) {
  try {
    localStorage.setItem(NOTIFY_KEY, on ? '1' : '0');
  } catch {
    /* private mode */
  }
  if (!on || typeof Notification === 'undefined') return notifyState();
  if (Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      /* an older browser */
    }
  }
  return notifyState();
}
function notifyEnd(min) {
  if (notifyState() !== 'granted' || !notifyWanted()) return;
  const title = t('Meditation ended');
  const body = min ? t('Meditation saved · {n} min', { n: min }) : t('Time is up ✓');
  try {
    const sw = navigator.serviceWorker;
    if (sw?.controller) sw.ready.then((r) => r.showNotification(title, { body, tag: 'flow-end', silent: false }));
    else new Notification(title, { body, tag: 'flow-end' });
  } catch {
    /* no notification: the gong sounds when the page wakes up */
  }
}
