/**
 * Hobby pages, package 1 (mockups A and A2, Noah 10.10.2026, H16a, H17a): the milestones. Pure
 * functions; the stars reached are kept in the table flowStars (db.js v8) and never get lost, even
 * when a streak breaks. Only the next star of a milestone is shown.
 *
 * A milestone: { id, key (for flow.msTune), actId|null, name, what, unit?, steps[≤7], opt?, sugg?, series }
 *   series(ctx) → one value per day of ctx.days (oldest first). A star is reached on the first day the
 *   value meets its threshold; `now` is the value shown today (for a streak: the running streak, kept
 *   until the day after the last entry has passed).
 * Stages (fixed names): 1 Beginning · 2 Habit · 3 Devotion · 4 Depth · 5 Calm · 6 Mastery · 7 Path
 * (Anfang · Gewohnheit · Hingabe · Tiefe · Ruhe · Meisterschaft · Weg).
 * Days are calendar days (YYYY-MM-DD, Europe/Zurich on the device), weeks start on Monday.
 */
import { weekdayOf } from './daymath.js';
import { paceForecast } from './flow/msprognose.js';
import { addDays, normAct, actState } from './flow.js';
import { localDay } from './localday.js';

export const STAGES = ['Beginning|stage', 'Habit|stage', 'Devotion|stage', 'Depth|stage', 'Calm|stage', 'Mastery|stage', 'Path|stage'];
export const TUNE_KEY = 'flow.msTune';
export const REWARD_KEY = 'flow.reward';
/** From this share of the next threshold on a milestone is «soon» (Bald erreichbar). */
export const SOON = 0.8;

/**
 * «Belohnung: nur Wünsche» (Noah «Ja» 01.01.2027, Impeccable-Test Auswerten): the wishlist also holds parts the app put there itself
 * (a problem that needs a part, a worn part from Bike care: «Kette kaputt, ersetzen»). Those are repairs, not rewards: the
 * reward picker leaves them out. Read-only: nothing is changed or deleted, the items stay on the wishlist.
 */
export const isRepairWish = (item) => /^(From a problem on the |From Bike care:|Aus der Velopflege:)/.test(item?.note ?? '');
/** Activities that happen outside unless the activity says otherwise (act.outdoor). A suggestion. */
export const OUTDOOR = ['bike', 'run', 'walk'];

/* ---------- days ---------- */
const dow = (day) => weekdayOf(day); // Tempo (29.11.2026): remembered (daymath.js)
/** The Monday of the day's week. */
export const weekStart = (day) => addDays(day, -((dow(day) + 6) % 7));
/** The hour (0–23) of an ISO time in Zurich, null without a time. */
const hourCache = new Map();
export function zurichHour(at) {
  if (!at) return null;
  if (hourCache.has(at)) return hourCache.get(at);
  const d = new Date(at);
  const h = Number.isNaN(d.getTime()) ? null : Number(d.toLocaleString('en-GB', { timeZone: 'Europe/Zurich', hour: '2-digit', hourCycle: 'h23' }));
  if (hourCache.size > 5000) hourCache.clear();
  hourCache.set(at, h);
  return h;
}

/* ---------- the context: everything computed once per query ---------- */
/**
 * acts, log (the WHOLE flowLog), sessions (flowSessions), today, tripDays.
 * → { days, idx (day → index), byDay (day → entries), acts, actOf, today, ... }
 */
export function msContext({ acts = [], log = [], sessions = [], today, tripDays = [], extra = null, challenges = [] }) {
  const list = acts.map(normAct);
  const actOf = new Map(list.map((a) => [a.id, a]));
  const known = log.filter((e) => e?.day && e.day <= today && actOf.has(e.actId));
  let first = known.reduce((m, e) => (e.day < m ? e.day : m), today);
  const ex = extra ? extraOf(extra, today) : null;
  if (ex?.first && ex.first < first) first = ex.first;
  const days = [];
  for (let d = first; d <= today; d = addDays(d, 1)) days.push(d);
  const idx = new Map(days.map((d, i) => [d, i]));
  const byDay = new Map(days.map((d) => [d, []]));
  for (const e of known) byDay.get(e.day).push(e);
  return { acts: list, actOf, log: known, sessions, days, idx, byDay, today, tripDays, extra: ex, challenges: Array.isArray(challenges) ? challenges : [] };
}

/* ---------- package G «Daten kommen von selbst» (#231–#233): the data milestones ---------- */
/**
 * The other sources the data milestones read (flow/msdata.js builds them from the database; every
 * field optional, a missing one drops its milestones):
 *   rideHm  Map day → metres climbed by bike (Strava rides, msdata.js rideHmByDay)
 *   rideKm  Map day → km ridden (the counted rides of the ledger, rides inside a bike's start value, rides that wait in «Zum Prüfen» and
 *           Strava rides without a ledger entry: the list of «Diese Woche»); rideWait the part of it that waits in «Zum Prüfen»
 *   unitMin Map day → minutes of movement of the shared units (Strava, ticks and the watch, flow/einheiten.js: the numbers of Auswerten)
 *   steps, azm, sleepMin  Map day → Fitbit value (observation only)
 *   checkDays  Set of days with a Tages-Check answer
 *   packOk     days of trips whose debrief says nothing was missing (one entry per trip)
 *   careOnTime days of a bike service done at or before its interval (one entry per service)
 * Made safe: only valid days up to today; `first` is the earliest day of any source.
 */
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
function extraOf(x, today) {
  let first = null;
  const see = (d) => {
    if (!first || d < first) first = d;
  };
  const map = (m) => {
    if (!m) return null;
    const out = new Map();
    for (const [d, v] of m instanceof Map ? m : Object.entries(m)) if (isDay(d) && d <= today && Number(v) > 0) (out.set(d, (out.get(d) ?? 0) + Number(v)), see(d));
    return out.size ? out : null;
  };
  const days = (l) => {
    if (l == null) return null;
    const out = new Map();
    for (const d of l) if (isDay(d) && d <= today) (out.set(d, (out.get(d) ?? 0) + 1), see(d));
    return out;
  };
  const out = {
    rideKm: map(x.rideKm),
    rideHm: map(x.rideHm),
    rideWait: map(x.rideWait),
    unitMin: map(x.unitMin),
    steps: map(x.steps),
    azm: map(x.azm),
    sleepMin: map(x.sleepMin),
    checkDays: x.checkDays ? new Set([...days(x.checkDays).keys()]) : null,
    packOk: days(x.packOk),
    careOnTime: days(x.careOnTime),
    planWeeks: map(x.planWeeks),
    planRuns: map(x.planRuns),
  };
  return { ...out, first };
}
/** The areas of the data milestones (Trophäen-Vitrine, Meilensteine): bike, Fitbit, everyday. */
export const DATA_AREAS = ['bike', 'fitbit', 'daily'];
/** The running sum of a day map (from a day on: 0 before it). */
function cumMap(ctx, m, from = null) {
  let n = 0;
  return ctx.days.map((d) => {
    if (from && d < from) return 0;
    n += m.get(d) ?? 0;
    return Math.round(n * 10) / 10;
  });
}
/** The running maximum of a day map (the best value so far, from the first day on). */
function cumMax(ctx, m) {
  let n = 0;
  return ctx.days.map((d) => (n = Math.max(n, m.get(d) ?? 0)));
}
/** The stars of the km stone (every 5 000 km, up to 40 000) and the climb of the year (1, 2, 3, 5, 8, 10 and 12 times the Everest, 8 849 m). */
export const KM_STEPS = [10000, 15000, 20000, 25000, 30000, 35000, 40000];
export const EVEREST_M = 8849;
export const CLIMB_STEPS = [1, 2, 3, 5, 8, 10, 12].map((n) => n * EVEREST_M);
/** The hours stone (every 500 hours, up to 3 500). */
export const HOUR_STEPS = [500, 1000, 1500, 2000, 2500, 3000, 3500];
/**
 * The data milestones (group 'data'): only on Aktiv, Meilensteine and the Vitrine, never on Heute
 * (Noah 19.10.2026; forHeute). Fitbit ones are observations: neutral words, suggested and optional.
 */
export function dataMilestones(ctx) {
  const x = ctx.extra;
  if (!x) return [];
  const year = ctx.today.slice(0, 4);
  const from = `${year}-01-01`;
  const d = (o) => ms({ group: 'data', ...o });
  const out = [];
  const waitKm = x.rideWait ? Math.round([...x.rideWait].filter(([day]) => day >= from).reduce((a, [, v]) => a + v, 0)) : 0;
  if (x.rideKm) out.push(d({ id: `d.bikeKm.${year}`, key: 'd.bikeKm', area: 'bike', name: 'Bike km {year}', vars: { year }, what: 'km by bike this year', unit: 'km', counts: waitKm > 0 ? 'every ride; {n} km of it wait in «Zum Prüfen»' : 'every ride', countsVars: { n: waitKm }, steps: [500, 1000, 2500, 5000, 7500, 10000], series: (c) => cumMap(c, c.extra.rideKm, from) }));
  // «Kilometer-Stein» (Noah «18» 09.12.2026): all km by bike since the first ride in the app, a star every 5 000 km, with the day «at your pace»
  if (x.rideKm) out.push(d({ id: 'd.kmTotal', area: 'bike', name: 'Bike km in total', what: 'km by bike since the first ride in the app', unit: 'km', counts: 'every ride', steps: KM_STEPS, pace: (c) => c.extra.rideKm, series: (c) => cumMap(c, c.extra.rideKm) }));
  // «Höhenmeter-Jahr» (Noah «20» 09.12.2026): the metres climbed this year, the Everest (8 849 m) as stages
  if (x.rideHm) out.push(d({ id: `d.climb.${year}`, key: 'd.climb', area: 'bike', name: 'Climbing {year}', vars: { year }, what: 'metres climbed by bike this year', unit: 'm', counts: 'the climb of every ride; one Everest is 8 849 m', steps: CLIMB_STEPS, series: (c) => cumMap(c, c.extra.rideHm, from).map(Math.round) }));
  if (x.steps) out.push(d({ id: 'd.steps10k', area: 'fitbit', name: 'Step days', what: 'days with 10 000 steps or more', sugg: true, opt: true, steps: [10, 50, 100, 250, 500, 1000], series: (c) => cumDays(c, (_, day) => (c.extra.steps.get(day) ?? 0) >= 10000) }));
  if (x.azm) out.push(d({ id: `d.azm.${year}`, key: 'd.azm', area: 'fitbit', name: 'Active zone minutes {year}', vars: { year }, what: 'active zone minutes this year', unit: 'min', sugg: true, opt: true, steps: [1000, 2500, 5000, 7500, 10000], series: (c) => cumMap(c, c.extra.azm, from) }));
  if (x.sleepMin) out.push(d({ id: 'd.sleep7', area: 'fitbit', name: 'Nights of 7 hours', what: 'nights with 7 h of sleep or more', sugg: true, opt: true, steps: [10, 50, 100, 200, 365], series: (c) => cumDays(c, (_, day) => (c.extra.sleepMin.get(day) ?? 0) >= 420) }));
  const bestCheck = x.checkDays ? Math.max(0, ...streak(ctx, (_, day) => x.checkDays.has(day))) : 0;
  if (x.checkDays) out.push(d({ id: 'd.checkStreak', area: 'daily', name: 'Check in a row', what: 'days in a row with the daily check', counts: 'days in a row with an answer; your best run: {n}', countsVars: { n: bestCheck }, steps: [3, 7, 14, 30, 60, 100, 365], series: (c) => streak(c, (_, day) => c.extra.checkDays.has(day)), now: streakNow }));
  if (x.packOk) out.push(d({ id: 'd.packOk', area: 'daily', name: 'Nothing forgotten', what: 'trips without anything missing', steps: [1, 3, 5, 10, 25, 50], series: (c) => cumMap(c, c.extra.packOk) }));
  if (x.careOnTime) out.push(d({ id: 'd.careOnTime', area: 'bike', name: 'Care on time', what: 'bike services done on time', steps: [1, 5, 10, 25, 50, 100], series: (c) => cumMap(c, c.extra.careOnTime) }));
  // «Wochenplan» part 5: a week with every unit of the weekly plan ticked is a week star; in a row is a series
  if (x.planWeeks) out.push(d({ id: 'd.planWeeks', area: 'daily', name: 'Weeks with a star', what: 'weeks with every unit of the weekly plan ticked', steps: [1, 4, 12, 26, 52], series: (c) => cumMap(c, c.extra.planWeeks) }));
  if (x.planRuns) out.push(d({ id: 'd.planRuns', area: 'daily', name: 'Star weeks in a row', what: 'weeks in a row with every unit ticked', steps: [2, 4, 8, 12, 26], series: (c) => cumMax(c, c.extra.planRuns) }));
  return out;
}
/** Heute never shows the data milestones (Noah 19.10.2026: new stars only on Aktiv and Meilensteine). */
export const forHeute = (list) => list.filter((r) => (r.m ?? r).group !== 'data');
const ringOf = (ctx, e) => ctx.actOf.get(e.actId)?.ring;
const outdoor = (a) => (a?.outdoor != null ? !!a.outdoor : OUTDOOR.includes(a?.id));

/* ---------- series builders ---------- */
/** Days so far on which an entry matches (or the day matches dayPred). */
function cumDays(ctx, dayPred) {
  let n = 0;
  return ctx.days.map((d) => (dayPred(ctx.byDay.get(d), d) ? ++n : n));
}
/** The running sum of w(e) over the entries that match. */
function cumSum(ctx, pred, w = () => 1, from = null) {
  let n = 0;
  return ctx.days.map((d) => {
    if (from && d < from) return 0;
    for (const e of ctx.byDay.get(d)) if (pred(e)) n += w(e);
    return Math.round(n * 1000) / 1000; // 3 places: whole minutes of hours stay exact (Klicktest 21.12.2026 A5: 280 and 284 min both read «4 h 42» at 0.1 h)
  });
}
/** The running maximum of w(e). */
function runMax(ctx, pred, w) {
  let m = 0;
  return ctx.days.map((d) => {
    for (const e of ctx.byDay.get(d)) if (pred(e)) m = Math.max(m, Number(w(e)) || 0);
    return m;
  });
}
/** Days in a row on which dayPred holds, ending on each day. */
function streak(ctx, dayPred) {
  let s = 0;
  return ctx.days.map((d) => (dayPred(ctx.byDay.get(d), d) ? ++s : (s = 0)));
}
/** Per week (Monday on): f(entries of the week up to that day). */
function weekly(ctx, f) {
  let wk = null;
  let acc = [];
  return ctx.days.map((d) => {
    const w = weekStart(d);
    if (w !== wk) (wk = w), (acc = []);
    acc.push(...ctx.byDay.get(d));
    return f(acc);
  });
}
/** Weeks in a row in which weekPred(entries of the week) holds; the running week counts once it holds. */
function weekStreak(ctx, weekPred) {
  const out = [];
  let done = 0; // complete weeks in a row before the running one
  let wk = null;
  let acc = [];
  let last = false;
  ctx.days.forEach((d) => {
    const w = weekStart(d);
    if (w !== wk) {
      if (wk) done = last ? done + 1 : 0;
      if (wk && addDays(wk, 7) !== w) done = 0; // a week without any day in the list (cannot happen) breaks it
      wk = w;
      acc = [];
    }
    acc.push(...ctx.byDay.get(d));
    last = weekPred(acc);
    out.push(last ? done + 1 : done);
  });
  return out;
}
/** Minutes of the most recent Saturday + Sunday (Saturday on or before the day). */
function weekendMin(ctx, pred) {
  return ctx.days.map((d) => {
    const k = dow(d);
    const sat = addDays(d, k === 6 ? 0 : k === 0 ? -1 : -(k + 1));
    let n = 0;
    for (const day of [sat, addDays(sat, 1)]) if (day <= d) for (const e of ctx.byDay.get(day) ?? []) if (pred(e)) n += Number(e.min) || 0;
    return n;
  });
}
/** Streak now: today counts, but a streak is not broken before today has passed. */
const streakNow = (s) => (s.length > 1 && s.at(-1) === 0 ? s.at(-2) : s.at(-1) ?? 0);
/** A week streak now: the running week may still come. */
const weekStreakNow = (s) => s.at(-1) ?? 0;

/* ---------- the milestones ---------- */
const own = (id) => (e) => e.actId === id;
const ms = (o) => ({ actId: null, unit: '', opt: false, sugg: false, now: (s) => s.at(-1) ?? 0, ...o, key: o.key ?? o.id });

/** The milestones over all activities (A, A2 «Über alle»). */
export function crossMilestones(ctx) {
  const year = ctx.today.slice(0, 4);
  const has = (ring) => (list) => list.some((e) => ringOf(ctx, e) === ring);
  const rings = new Set(ctx.acts.map((a) => a.ring));
  const out = [
    ms({ id: 'x.activeDay', name: 'Active day', what: 'days with movement', steps: [7, 30, 100, 200, 365], series: (c) => cumDays(c, has('move')) }),
    ms({ id: 'x.allround', name: 'All-rounder', what: 'sports in one week', steps: [3, 4, 5, 6], series: (c) => weekly(c, (l) => new Set(l.filter((e) => ringOf(c, e) === 'move').map((e) => e.actId)).size) }),
    ms({ id: 'x.wholeWeek', name: 'Whole week', what: 'weeks with all goals', steps: [1, 4, 12, 26], series: (c) => wholeWeeks(c) }),
    ms({ id: 'x.threeRings', name: 'Day in balance', what: 'move, mindful and recovery on one day', sugg: true, steps: [1, 7, 30, 100], series: (c) => cumDays(c, (l) => rings.size > 0 && [...rings].every((r) => has(r)(l))) }),
    ms({ id: 'x.recovery', name: 'Recovery pro', what: 'days with recovery', sugg: true, steps: [10, 25, 50, 100], series: (c) => cumDays(c, has('rest')) }),
    ms({ id: 'x.outdoor', name: 'Outdoor person', what: 'days with sport outside', sugg: true, steps: [10, 50, 100, 250], series: (c) => cumDays(c, (l) => l.some((e) => outdoor(c.actOf.get(e.actId)))) }),
    ms({ id: 'x.early', name: 'Early start', what: 'active before 8', sugg: true, steps: [10, 25, 50, 100], series: (c) => cumDays(c, (l) => l.some((e) => (zurichHour(e.at) ?? 24) < 8)) }),
    ms({ id: 'x.newTried', name: 'Tried something new', what: 'new activity', sugg: true, steps: [1, 3, 5, 10], series: (c) => newTried(c) }),
    ms({ id: `x.hours.${year}`, key: 'x.hours', name: 'Hours moving {year}', vars: { year }, what: 'all sports', unit: 'h', sugg: true, counts: 'Strava, the watch and your ticks, like Auswerten', steps: [50, 100, 200, 250, 400], series: (c) => (c.extra?.unitMin ? cumMap(c, c.extra.unitMin, `${year}-01-01`).map((m) => Math.round(m / 0.06) / 1000) : cumSum(c, (e) => ringOf(c, e) === 'move', (e) => (Number(e.min) || 0) / 60, `${year}-01-01`) )}),
  ];
  // «Stunden-Stein» (Noah «22» 09.12.2026): all hours of movement since the first entry, a star every 500 hours, with the day «at your pace»
  if (ctx.extra?.unitMin) out.push(ms({ id: 'x.hoursTotal', name: 'Hours in total', what: 'all sports since the first entry', unit: 'h', sugg: true, counts: 'Strava, the watch and your ticks, like Auswerten', steps: HOUR_STEPS, pace: (c) => c.extra.unitMin, paceScale: 1 / 60, series: (c) => cumMap(c, c.extra.unitMin).map((m) => Math.round(m / 0.06) / 1000) }));
  return out;
}
function newTried(ctx) {
  const seen = new Set();
  return ctx.days.map((d) => {
    for (const e of ctx.byDay.get(d)) seen.add(e.actId);
    return seen.size;
  });
}
/** Complete weeks (to Sunday) in which every activity with a goal had it met on Sunday. */
function wholeWeeks(ctx) {
  const live = ctx.acts.filter((a) => !a.paused);
  let n = 0;
  return ctx.days.map((d) => {
    if (dow(d) === 0) {
      const states = live.map((a) => actState(a, ctx.log, d, ctx.tripDays)).filter((s) => !s.resting);
      if (states.length && states.every((s) => s.met)) n++;
    }
    return n;
  });
}

/** The meditation milestones (B1): six, plus four optional ones (suggestions). */
function meditationMilestones(a) {
  const p = own(a.id);
  const id = (k) => `${a.id}.${k}`;
  const sess = (c) => c.sessions.filter((s) => s.actId === a.id);
  const target = (() => {
    const q = a.goals.find((x) => x.count > 0);
    return q ? Math.max(1, Math.min(7, Math.round((q.count * 7) / q.days))) : 7;
  })();
  return [
    ms({ id: id('daily'), actId: a.id, name: 'Daily|ms', what: 'days in a row', steps: [3, 7, 14, 30, 60, 100, 365], series: (c) => streak(c, (l) => l.some(p)), now: streakNow }),
    ms({ id: id('devoted'), actId: a.id, name: 'Devoted', what: 'sessions', steps: [10, 25, 50, 100, 250, 500, 1000], series: (c) => cumSum(c, p) }),
    ms({ id: id('deeper'), actId: a.id, name: 'Deeper', what: 'longest session', unit: 'min', steps: [20, 30, 45, 60, 90, 120, 180], series: (c) => runMax(c, p, (e) => e.min) }),
    ms({ id: id('weekend'), actId: a.id, name: 'Weekend|ms', what: 'minutes on one Saturday + Sunday', unit: 'min', steps: [30, 60, 120, 180, 240, 360, 480], series: (c) => weekendMin(c, p), best: true }),
    ms({ id: id('practised'), actId: a.id, name: 'Practised', what: 'sessions of 60 min or more', steps: [1, 5, 10, 25, 50, 100, 250], series: (c) => cumSum(c, (e) => p(e) && Number(e.min) >= 60) }),
    ms({ id: id('intense'), actId: a.id, name: 'Intense', what: 'days in a row with 2 sessions', steps: [2, 3, 5, 7, 10, 14, 21], series: (c) => streak(c, (l) => l.filter(p).length >= 2), now: streakNow }),
    ms({ id: id('hours'), actId: a.id, name: 'Hours on the cushion', what: 'all sessions', unit: 'h', opt: true, sugg: true, steps: [10, 25, 50, 100, 250, 500, 1000], series: (c) => cumSum(c, p, (e) => (Number(e.min) || 0) / 60) }),
    ms({ id: id('morning'), actId: a.id, name: 'Morning', what: 'sessions before 8', opt: true, sugg: true, steps: [10, 25, 50, 100, 250, 500, 1000], series: (c) => cumSum(c, (e) => p(e) && (zurichHour(e.at) ?? 24) < 8) }),
    ms({ id: id('week'), actId: a.id, name: 'Faithful week', what: 'weeks in a row with your goal', opt: true, sugg: true, steps: [1, 4, 12, 26, 52, 104, 156], series: (c) => weekStreak(c, (l) => new Set(l.filter(p).map((e) => e.day)).size >= target), now: weekStreakNow }),
    ms({ id: id('variety'), actId: a.id, name: 'Variety', what: 'kinds of meditation', opt: true, sugg: true, steps: [2, 3, 5, 7, 9, 12], series: (c) => kinds(c, sess(c)) }),
  ];
}
function kinds(ctx, sessions) {
  const seen = new Set();
  const byDay = new Map();
  for (const s of sessions) if (s.art && s.day) byDay.set(s.day, [...(byDay.get(s.day) ?? []), s.art]);
  return ctx.days.map((d) => {
    for (const k of byDay.get(d) ?? []) seen.add(k);
    return seen.size;
  });
}

/** How many days a week the activity's goal asks for (1–7), from its first goal with a count; 2 without one. */
export function weekTarget(a) {
  const q = (a?.goals ?? []).find((x) => x.count > 0);
  return q ? Math.max(1, Math.min(7, Math.round((q.count * 7) / q.days))) : 2;
}
/**
 * The milestones of one activity (A2 «Pro Aktivität»). Meditation keeps its own set. Every other activity
 * (also an own, new one) gets the same base counters (Noah 22.10.2026 «2a»): times done (every tick counts 1,
 * «1a»), weeks in a row with its goal, times this year and, once it has a duration, its hours. Extras where
 * they fit: push-ups all together, rides to work. Each one says what counts (`counts`, «5a»).
 */
export function actMilestones(act, today = null) {
  const a = normAct(act);
  const year = (typeof today === 'string' && today ? today : localDay()).slice(0, 4);
  if (a.id === 'meditation' || a.page === 'meditation') return meditationMilestones(a).map((m) => ({ counts: 'every meditation you tick', ...m }));
  const p = own(a.id);
  const target = weekTarget(a);
  const out = [];
  out.push(ms({ id: `${a.id}.sessions`, actId: a.id, name: 'Times done', what: 'times done', counts: 'every tick', steps: [5, 10, 25, 50, 100, 250, 500], series: (c) => cumSum(c, p) }));
  out.push(ms({ id: `${a.id}.weeks`, actId: a.id, name: 'Weeks in a row', what: 'weeks in a row with your goal', counts: 'a week with {n} days ticked', countsVars: { n: target }, steps: [2, 4, 8, 12, 26, 52, 104], series: (c) => weekStreak(c, (l) => new Set(l.filter(p).map((e) => e.day)).size >= target), now: weekStreakNow }));
  out.push(ms({ id: `${a.id}.year.${year}`, key: `${a.id}.year`, actId: a.id, name: 'Times in {year}', vars: { year }, what: 'times this year', counts: 'every tick since 1 January', steps: [10, 25, 50, 100, 150, 200, 300], series: (c) => cumSum(c, p, () => 1, `${year}-01-01`) }));
  out.push(ms({ id: `${a.id}.hours`, actId: a.id, name: 'Hours', what: 'with a duration', unit: 'h', counts: 'the minutes you enter when ticking', needsMin: true, steps: [5, 10, 25, 50, 100, 250, 500], series: (c) => cumSum(c, p, (e) => (Number(e.min) || 0) / 60) }));
  if (a.id === 'pushups' || a.perTap > 1) out.push(ms({ id: `${a.id}.total`, actId: a.id, name: 'Total|ms', what: 'all together', counts: 'the number of each tick', steps: [100, 500, 1000, 2500, 5000, 10000, 25000], series: (c) => cumSum(c, p, (e) => Number(e.n) || 1) }));
  if (a.counts.includes('commute')) out.push(ms({ id: `${a.id}.commute`, actId: a.id, name: 'Commute pro', what: 'rides to work', counts: 'every ride to work', steps: [10, 25, 50, 100, 250, 500, 1000], series: (c) => cumSum(c, (e) => p(e) && e.via === 'commute') }));
  return out;
}
/** Drop the milestones that have nothing to count yet in this context (hours without any minutes). */
const usableIn = (ctx) => (m) => !m.needsMin || ctx.log.some((e) => e.actId === m.actId && Number(e.min) > 0);

/* ---------- challenges per activity (Noah 22.10.2026 «3a») ---------- */
/**
 * A challenge of an activity (challenge.js, area `act:<id>`) as a milestone with one star: it counts the
 * ticks of the activity from its first to its last day. Reached = a star that stays (Vitrine), even when
 * the challenge is stopped later. A stopped one that was not reached drops out.
 */
export function challengeMilestones(ctx) {
  const out = [];
  for (const c of ctx.challenges ?? []) {
    if (!c?.actId || !ctx.actOf.has(c.actId)) continue;
    const series = (cx) => {
      let n = 0;
      return cx.days.map((d) => {
        if (d >= c.from && d <= c.until) for (const e of cx.byDay.get(d)) if (e.actId === c.actId) n++;
        return n;
      });
    };
    const reached = (series(ctx).at(-1) ?? 0) >= c.times;
    if (c.stopped && !reached) continue;
    out.push(ms({ id: `ch.${c.id}`, actId: c.actId, group: 'challenge', challenge: c, name: '{n}× by {until}', vars: { n: c.times, until: c.until }, what: 'ticks in the challenge', counts: 'every tick from {from} to {until}', countsVars: { from: c.from, until: c.until }, steps: [c.times], series }));
  }
  return out;
}

/* ---------- evaluating ---------- */
/** The thresholds of a milestone after the user's own numbers (flow.msTune), ascending, at most 7. */
export function stepsOf(m, tune = {}) {
  const own = tune?.[m.key]?.steps;
  const list = Array.isArray(own) && own.length ? own : m.steps;
  return [...new Set(list.map((x) => Math.round(Number(x) * 10) / 10).filter((x) => x > 0))].sort((a, b) => a - b).slice(0, 7);
}
/** Whether the user switched a milestone off (everything stays changeable and deselectable). */
export const isOff = (m, tune = {}) => !!tune?.[m.key]?.off;

/**
 * One milestone today: { m, id, steps, value, best, reached: [{ star, day }], next (1-based) | null,
 * target, progress 0…1, forecast ({ day, perWeek } | null), soon, done (all stars: «Path») }. stored: Map id → day of flowStars.
 */
export function evaluate(m, ctx, stored = new Map(), tune = {}) {
  const series = m.series(ctx);
  const steps = stepsOf(m, tune);
  const value = m.now(series);
  const best = series.reduce((x, v) => Math.max(x, v), 0);
  const reached = [];
  steps.forEach((th, i) => {
    const star = i + 1;
    const sid = `${m.id}:${star}`;
    const k = series.findIndex((v) => v >= th);
    const day = stored.get(sid) ?? (k >= 0 ? ctx.days[k] : null);
    if (day) reached.push({ star, day, id: sid });
  });
  const got = new Set(reached.map((r) => r.star));
  const nextI = steps.findIndex((_, i) => !got.has(i + 1));
  const next = nextI < 0 ? null : nextI + 1;
  const target = next ? steps[nextI] : steps.at(-1);
  const progress = next ? Math.min(1, Math.max(0, value / target)) : 1;
  // «Bei deinem Tempo am …» (Noah «18» 09.12.2026): only a milestone that names its day map (`pace`) has it, and only for the next star
  const forecast = next && m.pace ? paceForecast(m.pace(ctx), ctx.today, target - value, m.paceScale ?? 1) : null;
  return { m, id: m.id, steps, value, best, reached, next, target, progress, forecast, soon: !!next && progress >= SOON && progress < 1, done: !next };
}

/** All milestones (cross + per activity), evaluated. Paused activities keep their stars but drop out. */
export function allMilestones(ctx, stored = new Map(), tune = {}) {
  const defs = [...crossMilestones(ctx), ...dataMilestones(ctx), ...ctx.acts.filter((a) => !a.paused).flatMap((a) => actMilestones(a, ctx.today)).filter(usableIn(ctx)), ...challengeMilestones(ctx)];
  return defs.map((m) => ({ ...evaluate(m, ctx, stored, tune), off: isOff(m, tune) }));
}

/** The stars that are reached but not yet stored: the flowStars rows to write. */
export function newStars(list, stored = new Map()) {
  return list.flatMap((r) => r.reached.filter((s) => !stored.has(s.id)).map((s) => ({ id: s.id, msId: r.id, star: s.star, day: s.day })));
}

/** «Bald erreichbar»: from 80 % of the next threshold on, the closest first. */
export const soonList = (list, n = 3) => list.filter((r) => !r.off && r.soon).sort((a, b) => b.progress - a.progress || a.target - b.target).slice(0, n);
/** «Zuletzt erreicht»: the newest stars (one per milestone, its highest), newest first. */
export function recentStars(list, n = 3) {
  return list
    .filter((r) => !r.off && r.reached.length)
    .map((r) => ({ r, star: r.reached.at(-1) }))
    .sort((a, b) => b.star.day.localeCompare(a.star.day) || b.star.star - a.star.star)
    .slice(0, n);
}
/** «Dein Jahr bisher»: stars reached this year and this month, and how many are soon. */
export function yearSummary(list, today) {
  const y = today.slice(0, 4);
  const m = today.slice(0, 7);
  const stars = list.filter((r) => !r.off).flatMap((r) => r.reached);
  return { year: stars.filter((s) => s.day.startsWith(y)).length, month: stars.filter((s) => s.day.startsWith(m)).length, soon: list.filter((r) => !r.off && r.soon).length, all: stars.length };
}
/** The next star of each activity: its milestone that is closest to the next star. */
export function nextPerAct(list) {
  const by = new Map();
  for (const r of list) {
    if (r.off || !r.m.actId) continue;
    const was = by.get(r.m.actId);
    const better = !was || (was.done && !r.done) || (!r.done && !was.done && r.progress > was.progress);
    if (better) by.set(r.m.actId, r);
  }
  return by;
}

/* ---------- the trophy showcase (TV1, Noah 13.10.2026 «tv1-tv2 freigeben») ---------- */
/**
 * All stars reached, by area and year. Area = 'cross' (over all), a data area (DATA_AREAS) or the activity's id. year: 'YYYY' to
 * keep only the stars of that year, or null. → { groups: [{ key, items: [{ id, r, star, day }] (per
 * milestone its highest star, newest first), count (stars), next (the closest open milestone) }],
 * years: [{ year, count, top (the area with most stars) }] newest first, soon: the 3 closest open ones,
 * waiting: the areas without a star yet (their keys) }. An area shows only once it has a star.
 * Only what is reached today; nothing is made up. Hidden milestones (off) drop out.
 */
export function showcase(list, year = null) {
  const shown = list.filter((r) => !r.off);
  const inYear = (s) => !year || s.day.startsWith(year);
  const keyOf = (r) => r.m.actId ?? r.m.area ?? 'cross';
  const by = new Map();
  for (const r of shown) {
    const k = keyOf(r);
    if (!by.has(k)) by.set(k, { key: k, items: [], count: 0, next: null });
    const g = by.get(k);
    const got = r.reached.filter(inYear);
    g.count += got.length;
    if (got.length) {
      const top = got.reduce((a, b) => (b.star > a.star ? b : a));
      g.items.push({ id: top.id, r, star: top.star, day: top.day });
    }
    if (r.next && (!g.next || r.progress > g.next.progress)) g.next = r;
  }
  const groups = [...by.values()].filter((g) => g.count);
  const waiting = [...by.values()].filter((g) => !g.count && !year).map((g) => g.key);
  for (const g of groups) g.items.sort((a, b) => b.day.localeCompare(a.day) || b.star - a.star);
  groups.sort((a, b) => (a.key === 'cross' ? -1 : b.key === 'cross' ? 1 : b.count - a.count));
  const ys = new Map();
  for (const r of shown)
    for (const s of r.reached) {
      const y = s.day.slice(0, 4);
      if (!ys.has(y)) ys.set(y, { year: y, count: 0, per: new Map() });
      const e = ys.get(y);
      e.count++;
      e.per.set(keyOf(r), (e.per.get(keyOf(r)) ?? 0) + 1);
    }
  const years = [...ys.values()]
    .sort((a, b) => b.year.localeCompare(a.year))
    .map((e) => ({ year: e.year, count: e.count, top: [...e.per.entries()].sort((a, b) => b[1] - a[1])[0][0] }));
  const soon = shown.filter((r) => r.next).sort((a, b) => b.progress - a.progress || a.target - b.target).slice(0, 3);
  return { groups, years, soon, waiting };
}

/* ---------- the record wall ---------- */
/**
 * The personal bests that have data: [{ id, value, unit, what, day? }]. rides: the uploaded rides
 * (km). Only what the data can say; nothing is made up.
 */
export function records(ctx, rides = []) {
  const out = [];
  const maxBy = (list, w) => list.reduce((b, e) => (Number(w(e)) > (b ? Number(w(b)) : 0) ? e : b), null);
  const med = maxBy(ctx.log.filter((e) => e.actId === 'meditation' && e.min), (e) => e.min);
  if (med) out.push({ id: 'med', value: med.min, unit: 'min', what: 'longest meditation', day: med.day });
  const push = maxBy(ctx.log.filter((e) => e.actId === 'pushups'), (e) => e.n);
  if (push && push.n > 1) out.push({ id: 'push', value: push.n, unit: '', what: 'push-ups in one go', day: push.day });
  const ride = maxBy(rides.filter((r) => Number(r?.km) > 0), (r) => r.km);
  if (ride) out.push({ id: 'ride', value: Math.round(ride.km), unit: 'km', what: 'longest ride', day: ride.date });
  const s = streak(ctx, (l) => l.length > 0).reduce((m, v) => Math.max(m, v), 0);
  if (s > 1) out.push({ id: 'streak', value: s, unit: 'days', what: 'longest activity streak' });
  const weeks = new Map();
  // the minutes of a week are the shared units (Strava, ticks and the watch) like in Auswerten; without them only the ticks with minutes
  if (ctx.extra?.unitMin) for (const [day, min] of ctx.extra.unitMin) weeks.set(weekStart(day), (weeks.get(weekStart(day)) ?? 0) + min);
  else for (const e of ctx.log) if (e.min) weeks.set(weekStart(e.day), (weeks.get(weekStart(e.day)) ?? 0) + Number(e.min));
  const wk = Math.max(0, ...weeks.values());
  if (wk > 0) out.push({ id: 'week', value: Math.round(wk), unit: 'min', what: 'most minutes in one week' });
  return out;
}

/* ---------- the reward (H17a) ---------- */
/** The reward made safe: { msId, star, itemId } or null. */
export function rewardOf(v) {
  if (!v || typeof v !== 'object' || !v.msId || !v.itemId) return null;
  const star = Math.max(1, Math.min(7, Math.round(Number(v.star) || 1)));
  return { msId: String(v.msId), star, itemId: String(v.itemId) };
}
/** How far the reward's star is: { r (the milestone), threshold, left, reached } or null. */
export function rewardState(reward, list) {
  const rw = rewardOf(reward);
  if (!rw) return null;
  const r = list.find((x) => x.id === rw.msId);
  if (!r) return null;
  const star = Math.min(rw.star, r.steps.length);
  const threshold = r.steps[star - 1];
  const reached = r.reached.some((s) => s.star === star);
  return { r, star, threshold, left: reached ? 0 : Math.max(0, Math.round((threshold - r.value) * 10) / 10), reached };
}
