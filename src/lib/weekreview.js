/**
 * «Wochenrückblick» (mockups W1–W6, Noah 15.10.2026 «1-5 a»): one week, Monday to Sunday, looked back at.
 * Pure rules, no database, no clock: every function gets the days it needs (YYYY-MM-DD, calendar days).
 * The page is src/lib/flow/WochenRueckblick.svelte (#/auswerten/woche, ?w=<Monday> for an older week).
 *
 *   W1 weekFive      the week in five numbers, each with its change against the week before
 *   W2 weekStrip     Monday to Sunday: training, recovery, meditation, and sleep and mood when answered
 *   W3 weekNotes     two or three calm sentences from fixed rules (observation only, never a rating)
 *   W4 weekHighs     longest ride, best 20 minutes, most climbing, new best values
 *   W5 weekAhead     one suggestion for next week from the load of the last weeks
 *
 * Health data (sleep, mood, heart rate) is observation only: the sentences say what was, never what is good.
 */
import { shiftDay, mondayOf, isoWeek, zoneSecs, doneBy } from './training.js';
import { dauerSek } from './dauer.js';
import { flowStates } from './flow.js';
import { weekGoals } from './flowweek.js';
import { loadsOf } from './training/week/weeks.js';
import { weekCalcAll, moveLog } from './weekcalc.js';
import { usualWeek } from './weekrhythm.js'; // the one «usual» (Noah «3a» 13.12.2026)
import { pulsZahlen, sumSecs } from './flow/pulszahlen.js';

/** The two «Wi gaht's?» questions the strip shows (abfragen.js), and their field in the old daily check. */
export const SLEEP_Q = 'erholung.schlaf';
export const MOOD_Q = 'spass.stimmung';
/** How many weeks before the shown one make «your usual» (the means). */
export const USUAL_WEEKS = 4;
/** At most this many sentences in «Gut gelaufen · gefehlt». */
export const MAX_NOTES = 3;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const dow = (day) => new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 Sunday … 6 Saturday
export const weekDays = (monday) => Array.from({ length: 7 }, (_, i) => shiftDay(monday, i));
const inWeek = (day, monday) => !!day && day >= monday && day < shiftDay(monday, 7);
const round1 = (x) => Math.round(x * 10) / 10;
const mean = (list) => (list.length ? list.reduce((s, x) => s + x, 0) / list.length : null);

/**
 * The week shown when no ?w= is given. On a Monday the new week has hardly begun, so the page shows the
 * week just finished; from Tuesday on it shows the running week (until today). The ‹ › arrows reach the other.
 */
export const defaultMonday = (today) => (dow(today) === 1 ? shiftDay(mondayOf(today), -7) : mondayOf(today));

/** The Monday of ?w= (any day counts as its week), never later than this week; else the default. */
export function weekParam(w, today) {
  if (!DAY_RE.test(String(w ?? '')) || Number.isNaN(Date.parse(`${w}T12:00:00Z`))) return defaultMonday(today);
  const m = mondayOf(w);
  return m > mondayOf(today) ? mondayOf(today) : m;
}

/** The address of a week; the default week has no ?w=. */
export const weekHref = (monday, today) => (monday === defaultMonday(today) ? '#/auswerten/woche' : `#/auswerten/woche?w=${monday}`);

/** The last day that counts: Sunday, or today in the running week. */
export const weekEnd = (monday, today) => (shiftDay(monday, 6) < today ? shiftDay(monday, 6) : today);

/* ---------------------------------------------------------------- the Aktiv log */

/** The rings of the Aktiv activities: Map actId → 'move' | 'mind' | 'rest'. */
const ringsOf = (flowActs = []) => new Map(flowActs.map((a) => [a.id, a.ring ?? 'move']));

/* ---------------------------------------------------------------- W1 the week in five numbers */

/**
 * Hours, km, Hm and sessions of one week, up to a day (default: Sunday; the running week is compared with the
 * same days of the weeks before). One shared calculation for the card, the review and the comparisons: weekcalc.js
 * (Noah 22.11.2026 «1a-5a»). Time = measured + «ca.» (the usual duration of the sport), kept apart as measuredSecs
 * and caSecs; km and Hm of the rides (each Strava ride once; rides in «Zum Prüfen» count and are named in `waiting`);
 * `other` = running, hiking …; `watch` = the watch's workouts nobody ticked (only a hint, never counted).
 */
export const weekSums = (data, monday, upto = shiftDay(monday, 6)) => weekCalcAll(data, monday, upto);

/** The goals of the Aktiv page reached at the end of the week (rolling, as on Aktiv › Woche): { met, of } or null without goals. */
export function weekGoalsMet({ flowActs = [], log = [], tripDays = [] }, monday, today) {
  if (!flowActs.length) return null;
  const end = weekEnd(monday, today);
  const goals = weekGoals(flowStates(flowActs, log, end, tripDays));
  return goals.length ? { met: goals.filter((g) => g.met).length, of: goals.length } : null;
}

/**
 * The goals of the week one by one (for the ring «Wochenziele», Noah «D» 13.12.2026): [{ id, act, n, of, met, daily }], the same goals and the same
 * stand as `weekGoalsMet` counts. [] without goals.
 */
export function weekGoalRows({ flowActs = [], log = [], tripDays = [] }, monday, today) {
  if (!flowActs.length) return [];
  const end = weekEnd(monday, today);
  return weekGoals(flowStates(flowActs, log, end, tripDays)).map((g) => ({ id: g.act.id, act: g.act, n: g.n, of: g.of, met: !!g.met, daily: !!g.daily }));
}

/**
 * «Serie» (Noah «5a» 13.12.2026, Paket 2b): how many weeks in a row ALL goals of one ring (standard «move» = Bewegen) were reached, ending with the shown week.
 * A shown week that is not complete yet and still runs does not break the series: it counts the weeks before it. A finished week that missed a goal ends it.
 * Reads the same goals as weekGoalRows. → { ring, n } or null when the ring has no goal in the shown week.
 */
export function weekStreak(data, monday, today, ring = 'move', max = 26) {
  const rowsAt = (m) => weekGoalRows(data, m, today).filter((r) => r.act?.ring === ring);
  const doneAt = (m) => {
    const r = rowsAt(m);
    return r.length > 0 && r.every((x) => x.met);
  };
  if (!rowsAt(monday).length) return null;
  const running = monday === mondayOf(today);
  let from = doneAt(monday) ? monday : running ? shiftDay(monday, -7) : null;
  let n = 0;
  for (let i = 0; from && i < max && doneAt(from); i++) {
    n += 1;
    from = shiftDay(from, -7);
  }
  return { ring, n };
}

/** Weeks in «Die letzten 12 Wochen». */
export const TREND_WEEKS = 12;
/**
 * «Die letzten 12 Wochen» (Noah «4a» 13.12.2026, Paket 2b): the hours of each week, oldest first, ending with the running week (or, when an older week is shown,
 * 11 weeks after it, so the shown week stays in the strip). A week that still runs counts up to today. → [{ monday, secs, shown, running, future }]
 */
export function weekTrend(data, monday, today, count = TREND_WEEKS) {
  const thisMon = mondayOf(today);
  let end = shiftDay(monday, 7 * (count - 1));
  if (end > thisMon) end = thisMon;
  if (end < monday) end = monday;
  return Array.from({ length: count }, (_, i) => {
    const m = shiftDay(end, -7 * (count - 1 - i));
    return { monday: m, secs: m > thisMon ? 0 : weekSums(data, m, weekEnd(m, today)).secs, shown: m === monday, running: m === thisMon, future: m > thisMon };
  });
}

/**
 * W1: five numbers and their change against the week before.
 * → [{ key: 'hours' | 'km' | 'hm' | 'n' | 'goals', value, prev, diff }] (goals: value = met, of; hours also
 * measured, ca (secs) and nCa; km also waiting (rides in «Zum Prüfen»), other = { km, n } of the sports that are no ride,
 * watch = { n, min } of the watch's workouts nobody ticked).
 */
export function weekFive(data, monday, today) {
  const upto = weekEnd(monday, today); // the running week counts up to today …
  const now = weekSums(data, monday, upto);
  const before = weekSums(data, shiftDay(monday, -7), shiftDay(upto, -7)); // … and meets the same days of the week before
  const g = weekGoalsMet(data, monday, today);
  const gb = weekGoalsMet(data, shiftDay(monday, -7), today);
  const row = (key, value, prev) => ({ key, value, prev, diff: key === 'km' ? round1(value - prev) : value - prev });
  const out = [{ ...row('hours', now.secs, before.secs), measured: now.measuredSecs, ca: now.caSecs, nCa: now.nCa }, { ...row('km', now.km, before.km), waiting: now.waiting, other: now.other, watch: now.watch }, row('hm', now.hm, before.hm), row('n', now.n, before.n)];
  if (g) out.push({ ...row('goals', g.met, gb?.met ?? 0), of: g.of });
  return out;
}

/** Weeks listed under «Older weeks». */
export const OLDER_WEEKS = 8;
/**
 * «Ältere Wochen» (Noah 02.11.2026 «3a»): the five numbers of each of the weeks before the shown one, newest first.
 * A finished week counts whole; a week that still runs counts up to today (it can only be the shown week, so this is
 * for a past shown week). → [{ monday, secs, km, hm, n, goals: { met, of } | null, empty }]; empty = nothing recorded.
 */
export function olderWeeks(data, monday, today, count = OLDER_WEEKS) {
  return Array.from({ length: count }, (_, i) => {
    const m = shiftDay(monday, -7 * (i + 1));
    const sums = weekSums(data, m, weekEnd(m, today));
    const g = weekGoalsMet(data, m, today);
    return { monday: m, secs: sums.secs, km: sums.km, hm: sums.hm, n: sums.n, goals: g ? { met: g.met, of: g.of } : null, empty: !hasAnything(data, m) };
  });
}

/** True when the week has anything to show at all (an activity, an Aktiv entry or an answer). */
export const hasAnything = (data, monday) =>
  (data.acts ?? []).some((a) => inWeek(a.day, monday)) || (data.log ?? []).some((e) => inWeek(e.day, monday)) || (data.answers ?? []).some((r) => inWeek(r.day, monday)) || (data.checks ?? []).some((c) => inWeek(c.day, monday));

/** A change as people read it: «+1:20», «−0:45», «+12», «±0» (the unit is the caller's). seconds: as h:mm. */
export function diffText(diff, { seconds = false, fmt = (x) => String(x) } = {}) {
  if (!diff) return '±0';
  const sign = diff > 0 ? '+' : '−';
  return `${sign}${seconds ? dauerSek(Math.abs(diff)) : fmt(Math.abs(diff))}`;
}

/* ---------------------------------------------------------------- W2 the strip */

/** One scale answer per day and question (1–10): the «Wi gaht's?» answers first, else the old daily check. */
export function dayValues({ answers = [], checks = [] }, qid) {
  const field = qid === SLEEP_Q ? 'sleep' : qid === MOOD_Q ? 'mood' : null;
  const by = new Map();
  for (const r of answers) {
    if (r?.qid !== qid || typeof r.value !== 'number' || !r.day) continue;
    const l = by.get(r.day) ?? [];
    l.push(r.value);
    by.set(r.day, l);
  }
  const out = new Map([...by].map(([d, l]) => [d, round1(mean(l))]));
  if (field) for (const c of checks) if (c?.day && !out.has(c.day) && Number.isFinite(c[field])) out.set(c.day, c[field]);
  return out;
}

/** What happened on each day: kinds 'train' | 'rest' | 'mind' (in that order), [] = nothing. */
function kindsByDay({ acts = [], log = [], flowActs = [], tripDays = [] }) {
  const ring = ringsOf(flowActs);
  const by = new Map();
  const add = (d, k) => (by.get(d) ?? by.set(d, new Set()).get(d)).add(k);
  for (const a of acts) if (a.day) add(a.day, 'train');
  for (const d of tripDays) add(d, 'train');
  const own = new Set(moveLog(log, flowActs)); // daily habits are no training day (the same rule as the numbers, Noah 05.12.2026 «1a»)
  for (const e of log) {
    const r = ring.get(e.actId);
    if (r === 'move') own.has(e) && add(e.day, 'train');
    else if (r === 'rest') add(e.day, 'rest');
    else if (r === 'mind') add(e.day, 'mind');
  }
  return by;
}
const ORDER = ['train', 'rest', 'mind'];

/** W2: Monday to Sunday → [{ day, kinds, sleep, mood, future }]. */
export function weekStrip(data, monday, today) {
  const by = kindsByDay(data);
  const sleep = dayValues(data, SLEEP_Q);
  const mood = dayValues(data, MOOD_Q);
  return weekDays(monday).map((day) => ({ day, kinds: ORDER.filter((k) => by.get(day)?.has(k)), sleep: sleep.get(day) ?? null, mood: mood.get(day) ?? null, future: day > today }));
}

/* ---------------------------------------------------------------- W3 the sentences */

/** Share of Z1–Z2 in % of the heart rate time of a span (activities with a histogram), or null. */
export function baseShare(acts, from, to, bounds) {
  const list = [];
  for (const a of acts) {
    if (!a.day || a.day < from || a.day >= to) continue;
    list.push(zoneSecs(a.hist, bounds));
  }
  // the one place that turns zone seconds into «Locker» (flow/pulszahlen.js); Z1–Z2 is its part «locker»
  return pulsZahlen(sumSecs(list))?.parts.locker ?? null;
}

/** The longest run of training days in a row that ends inside the week (it may start before Monday). */
export function trainStreak(data, monday, today) {
  const by = kindsByDay(data);
  const trained = (d) => by.get(d)?.has('train');
  let best = 0;
  for (const d of weekDays(monday)) {
    if (d > today || !trained(d)) continue;
    let n = 0;
    for (let x = d; trained(x); x = shiftDay(x, -1)) n++;
    best = Math.max(best, n);
  }
  return best;
}

/**
 * W3: two or three calm sentences, by these rules in this order (each only when it says something):
 *   plan      «x of y planned sessions» (planShare: training/wochenzahlen.js weekShareOf, the one place; without it the sessions of Training › Plan alone): all done, or which stayed open (past days only)
 *   sleep     the week's sleep against your own mean of the four weeks before (a point or more apart)
 *   streak    five or more days of training in a row without a day off
 *   hours     a fifth more or less time than the mean of the four weeks before
 *   base      the share in Z1–Z2 ten points or more apart from its mean of the four weeks before
 * → [{ key, kind: 'good' | 'gap' | 'note', vars }] (at most MAX_NOTES). Never a judgement on health.
 */
export function weekNotes(data, monday, today, bounds, planShare = null) {
  const out = [];
  const end = shiftDay(monday, 7);
  const before = shiftDay(monday, -7 * USUAL_WEEKS);
  // plan
  const sessions = (data.sessions ?? []).filter((s) => inWeek(s.day, monday) && s.day <= today);
  const acts0 = data.acts ?? [];
  const openSess = sessions.filter((s) => s.day < today && !doneBy(s, acts0, sessions)).sort((a, b) => a.day.localeCompare(b.day));
  if (planShare) {
    // «x von y geplanten Einheiten» (Noah «a» 14.12.2026): the numbers are the shared ones, as on Aktiv, Woche and Training; a running week speaks only once a past day stayed open
    const over = shiftDay(monday, 6) < today;
    // a past plan entry that was not done stays named, even when other sessions brought the count up to the plan («2 of 2 + 3 more done; Thursday stayed open»)
    if (planShare.of > 0 && openSess.length) out.push({ key: 'plan-open', kind: 'gap', vars: { share: planShare, day: openSess[0].day, covered: planShare.done >= planShare.of } });
    else if (planShare.of > 0 && planShare.done >= planShare.of) out.push({ key: 'plan-all', kind: 'good', vars: { n: planShare.of } });
    else if (planShare.of > 0 && over) out.push({ key: 'plan-open', kind: 'gap', vars: { share: planShare, day: null } });
  } else if (sessions.length) {
    const done = sessions.length - sessions.filter((s) => !doneBy(s, acts0, sessions)).length;
    if (!openSess.length && done === sessions.length) out.push({ key: 'plan-all', kind: 'good', vars: { n: sessions.length } });
    else if (openSess.length) out.push({ key: 'plan-open', kind: 'gap', vars: { n: done, m: sessions.length, day: openSess[0].day } });
  }
  // sleep
  const sleep = dayValues(data, SLEEP_Q);
  const wk = [...sleep].filter(([d]) => inWeek(d, monday)).map(([, v]) => v);
  const prev = [...sleep].filter(([d]) => d >= before && d < monday).map(([, v]) => v);
  if (wk.length >= 3 && prev.length >= 5) {
    const a = round1(mean(wk));
    const b = round1(mean(prev));
    if (a <= b - 1) out.push({ key: 'sleep-low', kind: 'gap', vars: { a, b } });
    else if (a >= b + 1) out.push({ key: 'sleep-high', kind: 'good', vars: { a, b } });
  }
  // streak
  const streak = trainStreak(data, monday, today);
  if (streak >= 5) out.push({ key: 'streak', kind: 'note', vars: { n: streak } });
  // hours against the usual
  const upto = weekEnd(monday, today);
  const secs = weekSums(data, monday, upto).secs;
  const usualRow = usualWeek(data, monday, upto); // the middle of the weeks before, the same value as everywhere on the page (weekrhythm.js)
  const usual = usualRow?.secs ?? 0;
  // «üblich» says its window (Noah «5a», «D6» 10.12.2026): n weeks before, each up to the same weekday while the week runs (upto)
  const win = { n: usualRow?.weeks ?? 0, ...(upto < shiftDay(monday, 6) ? { upto } : {}) };
  if (usual > 0 && secs > 0 && Math.abs(secs - usual) >= usual * 0.2) out.push({ key: secs > usual ? 'hours-more' : 'hours-less', kind: secs > usual ? 'good' : 'note', vars: { a: secs, b: Math.round(usual), ...win } });
  else if (usual > 0 && !secs && monday < mondayOf(today)) out.push({ key: 'hours-none', kind: 'note', vars: { b: Math.round(usual), ...win } });
  // Z1–Z2
  const share = baseShare(data.acts ?? [], monday, end, bounds);
  const shares = Array.from({ length: USUAL_WEEKS }, (_, i) => shiftDay(monday, -7 * (i + 1))).map((m) => baseShare(data.acts ?? [], m, shiftDay(m, 7), bounds)).filter((x) => x != null);
  if (share != null && shares.length >= 2) {
    const m = Math.round(mean(shares));
    if (Math.abs(share - m) >= 10) out.push({ key: share > m ? 'base-more' : 'base-less', kind: 'note', vars: { n: share, m } });
  }
  return out.slice(0, MAX_NOTES);
}

/* ---------------------------------------------------------------- W4 the highlights */

const maxBy = (list, f) => list.reduce((b, a) => (f(a) > 0 && (!b || f(a) > f(b)) ? a : b), null);
const BEST_FIELDS = [
  ['km', (a) => Number(a.km) || 0],
  ['hm', (a) => Number(a.hm) || 0],
  ['time', (a) => Number(a.movingS) || 0],
  ['w20', (a) => (a.wDevice ? Number(a.w20) || 0 : 0)],
];

/**
 * W4: { longest, w20, hm, bests: [{ key: 'km' | 'hm' | 'time' | 'w20', act, value, was }] } of the week; null
 * without an activity. Longest = the longest moving time; a best value counts only when there were activities
 * before (the first week ever has no «new best»).
 */
export function weekHighs(acts = [], monday) {
  const list = acts.filter((a) => inWeek(a.day, monday));
  if (!list.length) return null;
  const earlier = acts.filter((a) => a.day && a.day < monday);
  const bests = [];
  if (earlier.length) {
    for (const [key, f] of BEST_FIELDS) {
      const top = maxBy(list, f);
      const was = Math.max(0, ...earlier.map(f));
      if (top && f(top) > was && was > 0) bests.push({ key, act: top, value: f(top), was });
    }
  }
  return { longest: maxBy(list, (a) => Number(a.movingS) || 0), w20: maxBy(list, (a) => (a.wDevice ? Number(a.w20) || 0 : 0)), hm: maxBy(list, (a) => Number(a.hm) || 0), bests };
}

/* ---------------------------------------------------------------- W5 next week */

/**
 * W5: one suggestion for the week after the shown one, from the load (power, else Relative Effort, else the
 * moving time) of the shown week and the three before it.
 *   calmer   the load rose three weeks in a row → «a calmer week»
 *   back     the shown week had less than half the usual → «your usual rhythm again»
 *   keep     otherwise → «keep your rhythm», about as many hours as the shown week
 *   running  the shown week is not over: only what is usual, no «quiet week»
 * plan: the sessions already planned for the week after. → { key, hours, plan: { n, mins } } or null without any activity.
 */
export function weekAhead(acts = [], sessions = [], monday, today = null, secsOfWeek = null, usualRow = null) {
  const ms = Array.from({ length: USUAL_WEEKS }, (_, i) => shiftDay(monday, (i - USUAL_WEEKS + 1) * 7));
  const loads = loadsOf(acts);
  const sum = (m, f) => acts.filter((a) => inWeek(a.day, m)).reduce((s, a) => s + f(a), 0);
  const byLoad = ms.map((m) => sum(m, (a) => loads.get(a.id) ?? 0));
  // secsOfWeek: the time of a week from the shared calculation (weekcalc.js), so «your usual week» says the same here as in the numbers above (Noah 05.12.2026 «1a»)
  const bySecs = ms.map((m) => (secsOfWeek ? secsOfWeek(m) : sum(m, (a) => Number(a.movingS) || 0)));
  const series = byLoad.some((x) => x > 0) ? byLoad : bySecs;
  if (!series.some((x) => x > 0)) return null;
  const next = shiftDay(monday, 7);
  const planned = sessions.filter((s) => inWeek(s.day, next));
  const plan = { n: planned.length, mins: planned.reduce((s, x) => s + x.mins, 0) };
  const [, a, b, c] = series;
  // usualRow: the one usual week of the page (weekrhythm.js usualWeek, the middle of up to 12 months); without it the mean of the weeks shown here
  const usualSecs = usualRow ? usualRow.secs : Math.round(mean(bySecs.slice(0, -1)) ?? 0);
  const usualWeeks = usualRow ? usualRow.weeks : USUAL_WEEKS - 1;
  const usual = series === bySecs && usualRow ? usualRow.secs : mean(series.slice(0, -1));
  let key = 'keep';
  // the week is still running: nothing «lies behind you» yet, say what is usual instead
  if (today && monday === mondayOf(today)) return { key: 'running', secs: bySecs.at(-1), usualSecs, usualWeeks, plan, next, kw: isoWeek(next) }; // usualWeeks: the whole weeks the usual week is the mean of (Noah «5a» 10.12.2026)
  if (a > 0 && b > a && c > b) key = 'calmer';
  else if (usual > 0 && c < usual * 0.5) key = 'back';
  return { key, secs: bySecs.at(-1), usualSecs, plan, next, kw: isoWeek(next) };
}
