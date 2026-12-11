/**
 * Paket M «Aus Touren lernen» · «3 Beobachtungen pro Woche» (#294) with «Alles klug auswerten, z. B. Schlaf
 * und Tour» (#14) and «Nachwirkungen von Touren erkennen» (#247). Noah 19.10.2026: every Sunday three
 * observations in the Wochenrückblick, each a plain sentence with a small chart.
 *
 * On the device only: no KI, no network. Pure rules (tests/beobachtungen.test.js); the cards are
 * src/lib/lernen/Beobachtungen.svelte on the week review (#/flow/review).
 *
 * Kinds (each gives at most one candidate; the top three by score are shown, all of different kinds):
 *   week    this week against your usual (hours, km or active days; the four weeks before)
 *   sleep   sleep in the night after a ride or tour day against the other nights (Fitbit, else «Wi gaht's?»)
 *   after   the 1–3 days after a long tour or ride: resting heart rate, sleep or mood against normal days
 *   time    the weekday or time of day you ride most
 *   streak  active days in a row this week, or a long gap while you are usually active
 *   mind    mood on days with meditation against days without
 *   body    resting heart rate, HRV or steps of the week against the same days of the four weeks before (Fitbit)
 *   weather days you were active when it was dry against rainy days (the weather kept on this device)
 *   often   a sport on more days this week than for many weeks («3 times tennis, as often as not since August»), every sport incl. ski tours
 *   record  the longest ride or the most climbing in one ride for many weeks
 *   rest    sleep in the nights before training days against the nights before rest days (twelve weeks)
 *   bed     the time you go to bed after training days against after rest days
 *   effect  sleep or HRV on the morning after a sport (gym, tennis, sauna, cold water …) against other mornings
 * A candidate needs enough data (MIN_DAYS per group, at least two long efforts, …); without it the kind is
 * listed as «noch zu wenig Daten», never guessed. score = effect (0–1) × enough data (0–1).
 *
 * Frozen per week (db.settings 'beobachtungen' = { on, weeks: { 'YYYY-Www': [obs] }, offKinds }): the three of
 * a week are worked out on its Sunday (from the morning, for the running week) or on the first visit after
 * it, and then stay as they are. An observation stores its sentence as a key with numbers (any language).
 * Health values are observation only: what was, never what is good.
 *
 * Calm over the weeks (Noah 09.12.2026): the same sentence with nearly the same numbers does not come again within
 * REPEAT_WEEKS weeks (`repeats`), the next best kind steps in; a stored week carries a signature of its numbers
 * (`weekSig`) and is worked out again when a late sync or a later tick changes them (a week frozen with «0 h»).
 */
import { shiftDay, mondayOf, isoWeek } from '../training.js';
import { dayValues, weekSums, SLEEP_Q, MOOD_Q, USUAL_WEEKS } from '../weekreview.js';
import { tripEnd } from '../tripstate.js';
import { isoWeek as isoWeekKey } from '../kmbook.js';
import { isTestTrip, isArchived } from '../testname.js';

export const OBS_KEY = 'beobachtungen';
export const KINDS = ['week', 'sleep', 'after', 'time', 'streak', 'mind', 'body', 'weather', 'often', 'record', 'effect', 'rest', 'bed', 'lastyear', 'balance', 'double', 'rhythm', 'friends'];
/** The words of the kinds (for «Diese Art nicht mehr zeigen» and the switches). */
export const KIND_NAMES = { week: 'Week against your usual|obs', sleep: 'Sleep after riding|obs', after: 'Days after a long tour|obs', time: 'When you ride|obs', streak: 'Streaks and gaps|obs', mind: 'Mood and meditation|obs', body: 'Body values|obs', weather: 'Weather and moving|obs', often: 'How often a sport|obs', record: 'Records|obs', effect: 'The morning after a sport|obs', rest: 'Sleep before rest days|obs', bed: 'Bedtime|obs', lastyear: 'The same week a year ago|obs', balance: 'Variety|obs', double: 'Two sports in a day|obs', rhythm: 'Hard days and rest|obs', friends: 'Friends and mood|obs' };
/**
 * The themes of the page «Alle Beobachtungen» (Noah «Eigene Seite» 09.12.2026): every kind sits under one theme.
 * A new kind goes into one of these lists (tests/beobachtungen.test.js checks that none is left out).
 */
export const THEMES = [
  { key: 'sport', name: 'Sport|obs', kinds: ['week', 'lastyear', 'often', 'record', 'balance', 'double', 'rhythm', 'streak', 'time'] },
  { key: 'body', name: 'Body and recovery|obs', kinds: ['sleep', 'after', 'effect', 'rest', 'bed', 'body'] },
  { key: 'mind', name: 'Mood and habits|obs', kinds: ['mind', 'friends', 'weather'] },
];
/** Three a week. */
export const PER_WEEK = 3;
/** At least this many days in each group before a comparison counts. */
export const MIN_DAYS = 4;
/** The days looked back on for the comparisons (twelve weeks up to the week's end). */
export const WINDOW_DAYS = 84;
/** A long effort: this much moving time or these km in one activity, or a trip of two days or more. */
export const LONG_S = 4 * 3600;
export const LONG_KM = 80;
/** Days after a long effort that count as «after». */
export const AFTER_DAYS = 3;
/** The same sentence with nearly the same numbers (within REPEAT_REL) does not come again for this many weeks. */
export const REPEAT_WEEKS = 4;
export const REPEAT_REL = 0.1;
/** Weeks kept in the record. */
export const KEEP_WEEKS = 52;
/** A week stored before its last day was over (older versions froze on Sunday morning) is worked out again for this many days. */
export const REDO_DAYS = 8;

const r1 = (x) => Math.round(x * 10) / 10;
const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const sd = (xs) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const dow0 = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 Monday … 6 Sunday
/** The Strava types that stand for a sport of its own (the same key as a sport ticked by hand: bike, spin, run, ski). */
const STRAVA_SPORT = { Ride: 'bike', MountainBikeRide: 'bike', GravelRide: 'bike', EMountainBikeRide: 'bike', EBikeRide: 'bike', VirtualRide: 'spin', Run: 'run', TrailRun: 'run', VirtualRun: 'run', BackcountrySki: 'ski', NordicSki: 'ski', AlpineSki: 'ski', Swim: 'swim' };
/** The words of a sport that no list of yours names (only Strava knows it), in English; `std` in the sentence's vars says to translate it. */
const STD_SPORT = { bike: 'Cycling', spin: 'Indoor cycling', run: 'Running', ski: 'Ski touring', swim: 'Swimming' };
const usableTrip = (x) => x?.startDate && !x.skipped && !x.idea && !isArchived(x) && !isTestTrip(x);

/* ---------------------------------------------------------------- weeks and the record */

/** 'YYYY-Www' of the week that starts on this Monday (the ISO year is the year of its Thursday). */
export const weekKey = (monday) => isoWeekKey(monday);

/**
 * The week whose observations are due on a day: on a Sunday the running week, on any other day the week that
 * ended last Sunday. → its Monday.
 */
export const dueMonday = (today) => (dow0(today) === 6 ? mondayOf(today) : shiftDay(mondayOf(today), -7));

/** Is the week (by its Monday) ready for its observations on this day? From its Sunday on. */
export const isReady = (monday, today) => shiftDay(monday, 6) <= today;

/** The stored record, cleaned. */
export function obsOf(value) {
  const v = value && typeof value === 'object' ? value : {};
  const weeks = {};
  for (const [k, list] of Object.entries(v.weeks ?? {})) if (/^\d{4}-W\d{2}$/.test(k) && Array.isArray(list)) weeks[k] = list.filter((o) => o && KINDS.includes(o.kind) && o.key);
  return { on: v.on !== false, weeks, done: (Array.isArray(v.done) ? v.done : []).filter((k) => /^\d{4}-W\d{2}$/.test(k)), offKinds: (Array.isArray(v.offKinds) ? v.offKinds : []).filter((k) => KINDS.includes(k)) };
}

/** The record with a week frozen (only the newest KEEP_WEEKS weeks stay). */
export function freeze(value, monday, list) {
  const c = obsOf(value);
  const weeks = { ...c.weeks, [weekKey(monday)]: list };
  const keep = Object.keys(weeks).sort().slice(-KEEP_WEEKS);
  return { ...c, weeks: Object.fromEntries(keep.map((k) => [k, weeks[k]])), done: [...new Set([...c.done, weekKey(monday)])].filter((k) => keep.includes(k)) };
}

/** Hide a kind or show it again. */
export const setKind = (value, kind, on) => {
  const c = obsOf(value);
  const off = new Set(c.offKinds);
  if (on) off.delete(kind);
  else if (KINDS.includes(kind)) off.add(kind);
  return { ...c, offKinds: KINDS.filter((k) => off.has(k)) };
};

/** The earlier frozen weeks before a Monday, newest first → [{ key, list }] (without hidden kinds). */
export function olderWeeks(value, monday, n = 8) {
  const c = obsOf(value);
  const here = weekKey(monday);
  return Object.keys(c.weeks).filter((k) => k < here).sort().reverse().slice(0, n).map((key) => ({ key, list: c.weeks[key].filter((o) => !c.offKinds.includes(o.kind)) })).filter((w) => w.list.length);
}

/* ---------------------------------------------------------------- the days from the data */

/**
 * The days the data knows → { active, ride, long, sleepMin, sleepFelt, rhr, mood, mind, minutes, times }.
 * data: { acts, rides, trips, health, answers, checks, log, flowActs }.
 */
export function daysOf(data = {}) {
  const acts = (data.acts ?? []).filter((a) => a?.day && ((Number(a.movingS) || 0) > 0 || (Number(a.km) || 0) > 0));
  const rides = (data.rides ?? []).filter((r) => r?.date);
  const trips = (data.trips ?? []).filter(usableTrip);
  const ring = new Map((data.flowActs ?? []).map((a) => [a.id, a.ring ?? 'move']));
  const active = new Set();
  const ride = new Set();
  const long = new Set();
  const minutes = new Map();
  for (const a of acts) {
    active.add(a.day);
    if (a.kind === 'bike') ride.add(a.day);
    if ((Number(a.movingS) || 0) >= LONG_S || (a.kind === 'bike' && (Number(a.km) || 0) >= LONG_KM)) long.add(a.day);
    minutes.set(a.day, (minutes.get(a.day) ?? 0) + Math.round((Number(a.movingS) || 0) / 60));
  }
  for (const r of rides) {
    const d = String(r.date).slice(0, 10);
    active.add(d);
    ride.add(d);
    if ((Number(r.km) || 0) >= LONG_KM || (Number(r.movingH) || 0) * 3600 >= LONG_S) long.add(d);
  }
  // the days of a ridden trip with a bike count as ride days; a trip of two days or more is a long effort (its last day)
  for (const tr of trips) {
    if (Array.isArray(tr.packs)) continue;
    const n = Math.max(1, Number(tr.days) || 1);
    for (let i = 0; i < n; i++) {
      const d = shiftDay(tr.startDate.slice(0, 10), i);
      active.add(d);
      ride.add(d);
    }
    if (n >= 2) long.add(tripEnd(tr));
  }
  for (const e of data.log ?? []) if (e?.day && ring.get(e.actId) === 'move') active.add(e.day);
  const mind = new Set((data.log ?? []).filter((e) => e?.day && ring.get(e.actId) === 'mind').map((e) => e.day));
  const sleepMin = new Map();
  const bedMin = new Map(); // the day you woke up → minutes after 18:00 you went to bed (the evening before)
  const rhr = new Map();
  for (const h of data.health ?? []) {
    if (!h?.date) continue;
    if (Number.isFinite(h.sleep?.asleepMin) && h.sleep.asleepMin > 0) sleepMin.set(h.date, h.sleep.asleepMin);
    const bed = /^(\d{1,2}):(\d{2})$/.exec(h.sleep?.start ?? '');
    if (bed && Number.isFinite(h.sleep?.asleepMin) && h.sleep.asleepMin > 0) {
      const m = Number(bed[1]) * 60 + Number(bed[2]);
      bedMin.set(h.date, (m < 12 * 60 ? m + 24 * 60 : m) - 18 * 60);
    }
    if (Number.isFinite(h.restingHr) && h.restingHr > 0) rhr.set(h.date, h.restingHr);
  }
  // every sport by the days it was done (a day counts once, however many sources know it: no double count)
  const sports = new Map();
  const sportName = new Map();
  const sportRing = new Map(); // 'move' or 'rest' (sauna, cold water, friends …)
  const addSport = (key, day, name, ring = 'move') => {
    if (!key || !day) return;
    if (!sports.has(key)) sports.set(key, new Set());
    sports.get(key).add(day);
    if (name && !sportName.has(key)) sportName.set(key, name);
    if (!sportRing.has(key) || ring === 'move') sportRing.set(key, ring);
  };
  const actById = new Map((data.flowActs ?? []).map((a) => [a.id, a]));
  const tickKey = (id) => (/\bski/i.test(String(actById.get(id)?.name ?? '')) ? 'ski' : id);
  for (const e of data.log ?? []) {
    const a = actById.get(e?.actId);
    if (!e?.day || !a || a.perTap > 1) continue; // counted amounts (push-ups) are no sport day
    if (a.ring === 'mind') continue; // meditation has its own kind
    addSport(tickKey(a.id), e.day, a.nameDe || a.name, a.ring === 'move' ? 'move' : 'rest');
  }
  for (const a of acts) addSport(STRAVA_SPORT[a.type] ?? null, a.day, null);
  const bikeActs = acts.filter((a) => a.kind === 'bike' && !a.trainer && a.type !== 'VirtualRide').map((a) => ({ day: a.day, km: Number(a.km) || 0, hm: Number(a.hm) || 0 }));
  const hrv = new Map();
  for (const h of data.health ?? []) if (h?.date && Number.isFinite(h.hrvMs) && h.hrvMs > 0) hrv.set(h.date, h.hrvMs);
  const vals = { answers: data.answers ?? [], checks: data.checks ?? [] };
  const times = acts.filter((a) => a.kind === 'bike' && /^\d{2}:\d{2}/.test(a.time ?? '')).map((a) => ({ day: a.day, hour: Number(a.time.slice(0, 2)) }));
  for (const r of rides) if (r.startAt) {
    const h = new Date(r.startAt);
    if (!Number.isNaN(h.getTime())) times.push({ day: String(r.date).slice(0, 10), hour: h.getHours() });
  }
  return { active, ride, long, minutes, sports, sportName, sportRing, bedMin, bikeActs, hrv, mind, health: data.health ?? [], weather: data.weather ?? {}, sleepMin, sleepFelt: dayValues(vals, SLEEP_Q), rhr, mood: dayValues(vals, MOOD_Q), times };
}

/** The days from `from` to `to` (both included). */
function span(from, to) {
  const out = [];
  for (let d = from; d <= to; d = shiftDay(d, 1)) out.push(d);
  return out;
}

/** Two groups of values compared: { a, b, na, nb, diff, d (effect in spreads), ok } (ok: MIN_DAYS in each). */
export function compare(as, bs, min = MIN_DAYS) {
  const ok = as.length >= min && bs.length >= min;
  const a = mean(as);
  const b = mean(bs);
  const spread = sd([...as, ...bs]) || 1;
  const diff = a == null || b == null ? 0 : a - b;
  return { a: a == null ? null : r1(a), b: b == null ? null : r1(b), na: as.length, nb: bs.length, diff: r1(diff), d: diff / spread, ok };
}

const enough = (n, full) => clamp01(n / full);

/* ---------------------------------------------------------------- the kinds */

/** week: this week against the mean of the four weeks before (the measure that moved most). */
function weekObs(data, days, monday, asOf) {
  const prev = Array.from({ length: USUAL_WEEKS }, (_, i) => shiftDay(monday, -7 * (i + 1)));
  // the running week meets the same days (Monday to today) of the weeks before, never a whole week (Noah 01.11.2026 «4a»)
  const off = Math.max(0, Math.min(6, Math.round((Date.parse(`${asOf}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5)));
  const sums = (m) => {
    const upto = shiftDay(m, off);
    const s = weekSums(data, m, upto);
    const n = span(m, upto).filter((d) => days.active.has(d)).length;
    return { hours: s.secs / 3600, km: s.km, days: n };
  };
  const before = prev.map(sums);
  const withData = before.filter((w) => w.days > 0).length;
  if (withData < 3) return { kind: 'week', few: true };
  const now = sums(monday);
  if (!now.days) return null; // a week with nothing recorded says nothing (it may only be a late sync): no «0 h, 100 % less»
  const best = [];
  for (const k of ['hours', 'km', 'days']) {
    const usual = mean(before.map((w) => w[k]));
    if (!usual) continue;
    // days were active but nothing measured (e.g. Aktiv ticks without minutes): no «100 % less»
    if (k !== 'days' && !now[k] && now.days > 0) continue;
    const rel = (now[k] - usual) / usual;
    if (k === 'days' ? Math.abs(now[k] - usual) < 1 : Math.abs(rel) < 0.2) continue;
    best.push({ k, rel, usual, value: now[k] });
  }
  if (!best.length) return null;
  const top = best.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel))[0];
  const round = (x) => (top.k === 'days' ? Math.round(x) : r1(x));
  const weeks = [...prev].reverse().concat(monday);
  const vals = [...before].reverse().concat(now);
  return {
    kind: 'week',
    key: `week-${top.k}-${top.rel > 0 ? 'more' : 'less'}`,
    vars: { a: round(top.value), b: round(top.usual), p: Math.round(Math.abs(top.rel) * 100), upto: off < 6 ? asOf : null },
    score: clamp01(Math.abs(top.rel)) * enough(withData, USUAL_WEEKS),
    chart: { type: 'bars', unit: top.k, upto: off < 6 ? off + 1 : null, bars: weeks.map((m, i) => ({ l: { kw: isoWeek(m) }, v: round(vals[i][top.k]), hi: m === monday })) },
  };
}

/** sleep: the night after a ride day (sleep counts to the day you wake up) against the other nights. */
function sleepObs(days, from, to) {
  const fit = [...days.sleepMin.keys()].filter((d) => d >= from && d <= to).length >= MIN_DAYS * 2;
  const vals = fit ? days.sleepMin : days.sleepFelt;
  const after = [];
  const other = [];
  for (const d of span(from, to)) {
    const v = vals.get(d);
    if (!Number.isFinite(v)) continue;
    (days.ride.has(shiftDay(d, -1)) ? after : other).push(v);
  }
  const c = compare(after, other);
  if (!c.ok) return { kind: 'sleep', few: true };
  const minDiff = fit ? 10 : 0.5;
  if (Math.abs(c.diff) < minDiff || Math.abs(c.d) < 0.3) return null;
  const unit = fit ? 'min' : 'pt';
  return {
    kind: 'sleep',
    key: `sleep-${fit ? 'min' : 'felt'}-${c.diff > 0 ? 'more' : 'less'}`,
    vars: { a: c.a, b: c.b, diff: r1(Math.abs(c.diff)), na: c.na, nb: c.nb },
    score: clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 10),
    chart: { type: 'two', unit, a: { l: { en: 'After riding|obs' }, v: c.a, n: c.na }, b: { l: { en: 'Other nights|obs' }, v: c.b, n: c.nb } },
  };
}

/** after: the 1–3 days after a long effort against normal days, for resting heart rate, sleep and mood. */
function afterObs(days, from, to) {
  const events = [...days.long].filter((d) => d >= shiftDay(from, -AFTER_DAYS) && d < to).sort();
  const offset = new Map(); // day → 1..3 (the nearest long effort before it)
  for (const e of events) for (let k = 1; k <= AFTER_DAYS; k++) {
    const d = shiftDay(e, k);
    if (!days.long.has(d) && (!offset.has(d) || offset.get(d) > k)) offset.set(d, k);
  }
  const measures = [
    ['rhr', days.rhr, 'bpm', 2],
    ['sleep', days.sleepMin, 'min', 10],
    ['mood', days.mood, 'pt', 0.5],
  ];
  if (events.filter((e) => e >= shiftDay(from, -AFTER_DAYS)).length < 2) return { kind: 'after', few: true };
  let best = null;
  let anyOk = false;
  for (const [m, map, unit, minDiff] of measures) {
    const after = [];
    const normal = [];
    const per = [[], [], []];
    for (const d of span(from, to)) {
      const v = map.get(d);
      if (!Number.isFinite(v) || days.long.has(d)) continue;
      const k = offset.get(d);
      if (k) {
        after.push(v);
        per[k - 1].push(v);
      } else normal.push(v);
    }
    const c = compare(after, normal);
    if (!c.ok) continue;
    anyOk = true;
    if (Math.abs(c.diff) < minDiff || Math.abs(c.d) < 0.4) continue;
    const score = clamp01(Math.abs(c.d) / 1.5) * enough(Math.min(c.na, c.nb), 8);
    if (!best || score > best.score) best = { m, unit, c, per, score };
  }
  if (!anyOk) return { kind: 'after', few: true };
  if (!best) return null;
  const { m, unit, c, per, score } = best;
  return {
    kind: 'after',
    key: `after-${m}-${c.diff > 0 ? 'more' : 'less'}`,
    vars: { a: c.a, b: c.b, n: events.length, na: c.na },
    score,
    chart: { type: 'bars', unit, bars: [{ l: { en: 'Normal|obs' }, v: c.b }, ...per.map((list, i) => ({ l: { en: 'Day {n}|after', vars: { n: i + 1 } }, v: list.length ? r1(mean(list)) : null, hi: true }))] },
  };
}

/** time: the weekday or the part of the day you ride most (from 8 rides in the twelve weeks). */
export const PARTS = [
  { key: 'morning', to: 10 },
  { key: 'midday', to: 14 },
  { key: 'afternoon', to: 18 },
  { key: 'evening', to: 24 },
];
function timeObs(days, from, to) {
  const list = days.times.filter((x) => x.day >= from && x.day <= to);
  if (list.length < 8) return { kind: 'time', few: true };
  const wd = Array(7).fill(0);
  const pt = Array(4).fill(0);
  for (const x of list) {
    wd[dow0(x.day)]++;
    pt[PARTS.findIndex((p) => x.hour < p.to)]++;
  }
  const excess = (arr) => {
    const top = Math.max(...arr);
    const u = 1 / arr.length;
    return { i: arr.indexOf(top), share: top / list.length, ex: (top / list.length - u) / (1 - u) };
  };
  const w = excess(wd);
  const p = excess(pt);
  const useDay = w.ex >= p.ex;
  const top = useDay ? w : p;
  if (top.ex < 0.15) return null;
  return {
    kind: 'time',
    key: useDay ? 'time-day' : 'time-part',
    vars: { i: top.i, part: useDay ? null : PARTS[top.i].key, p: Math.round(top.share * 100), n: list.length },
    score: clamp01(top.ex * 1.5) * enough(list.length, 20),
    chart: { type: 'bars', unit: 'n', bars: useDay ? wd.map((v, i) => ({ l: { day: i }, v, hi: i === top.i })) : pt.map((v, i) => ({ l: { en: `${PARTS[i].key}|part` }, v, hi: i === top.i })) },
  };
}

/** streak: the most active days in a row that end in this week, or the longest gap while you are usually active. */
function streakObs(days, monday, asOf) {
  const week = span(monday, asOf);
  if (!week.length) return null;
  const usual = mean(Array.from({ length: USUAL_WEEKS }, (_, i) => shiftDay(monday, -7 * (i + 1))).map((m) => span(m, shiftDay(m, 6)).filter((d) => days.active.has(d)).length));
  const before = [...days.active].some((d) => d < monday && d >= shiftDay(monday, -7 * USUAL_WEEKS));
  if (!before) return { kind: 'streak', few: true };
  let run = 0;
  for (const d of week) {
    if (!days.active.has(d)) continue;
    let n = 0;
    for (let x = d; days.active.has(x); x = shiftDay(x, -1)) n++;
    run = Math.max(run, n);
  }
  let gap = 0;
  let cur = 0;
  for (const d of week) {
    cur = days.active.has(d) ? 0 : cur + 1;
    gap = Math.max(gap, cur);
  }
  const chart = { type: 'bars', unit: 'minutes', bars: span(monday, shiftDay(monday, 6)).map((d) => ({ l: { day: dow0(d) }, v: d > asOf ? null : days.minutes.get(d) ?? (days.active.has(d) ? 1 : 0), hi: days.active.has(d) })) };
  const runScore = run >= 4 ? clamp01((run - 2) / 5) : 0;
  const gapScore = gap >= 4 && usual >= 3 ? clamp01((gap - 2) / 5) : 0;
  if (!runScore && !gapScore) return null;
  return runScore >= gapScore
    ? { kind: 'streak', key: 'streak-run', vars: { n: run }, score: runScore, chart }
    : { kind: 'streak', key: 'streak-gap', vars: { n: gap, u: r1(usual) }, score: gapScore * 0.9, chart };
}

/** mind: mood on days with meditation against days without. */
function mindObs(days, from, to) {
  if (!days.mind.size) return { kind: 'mind', few: true };
  const yes = [];
  const no = [];
  for (const d of span(from, to)) {
    const v = days.mood.get(d);
    if (!Number.isFinite(v)) continue;
    (days.mind.has(d) ? yes : no).push(v);
  }
  const c = compare(yes, no);
  if (!c.ok) return { kind: 'mind', few: true };
  if (Math.abs(c.diff) < 0.5 || Math.abs(c.d) < 0.3) return null;
  return {
    kind: 'mind',
    key: `mind-${c.diff > 0 ? 'more' : 'less'}`,
    vars: { a: c.a, b: c.b, na: c.na, nb: c.nb },
    score: clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 10),
    chart: { type: 'two', unit: 'pt', a: { l: { en: 'With meditation|obs' }, v: c.a, n: c.na }, b: { l: { en: 'Without|obs' }, v: c.b, n: c.nb } },
  };
}

/** body: resting heart rate, HRV or steps of this week against the same days of the four weeks before; the value that moved most. */
const BODY_RULES = [
  { m: 'rhr', unit: 'bpm', get: (h) => h.restingHr, min: (usual, now) => Math.abs(now - usual) >= 2 },
  { m: 'hrv', unit: 'ms', get: (h) => h.hrvMs, min: (usual, now) => Math.abs(now - usual) >= usual * 0.15 },
  { m: 'steps', unit: 'steps', get: (h) => h.steps, min: (usual, now) => Math.abs(now - usual) >= usual * 0.2 },
];
function bodyObs(days, monday, asOf) {
  const off = Math.max(0, Math.min(6, Math.round((Date.parse(`${asOf}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5)));
  const by = new Map(days.health.filter((h) => h?.date).map((h) => [h.date, h]));
  const weeks = [...Array.from({ length: USUAL_WEEKS }, (_, i) => shiftDay(monday, -7 * (USUAL_WEEKS - i))), monday];
  let best = null;
  let any = false;
  for (const r of BODY_RULES) {
    const means = weeks.map((m) => {
      const xs = span(m, shiftDay(m, off)).map((d) => r.get(by.get(d) ?? {})).filter((v) => Number.isFinite(v) && v > 0);
      return xs.length >= 2 ? mean(xs) : null;
    });
    const before = means.slice(0, -1).filter((x) => x != null);
    const now = means.at(-1);
    if (before.length < 3 || now == null) continue;
    any = true;
    const usual = mean(before);
    if (!r.min(usual, now)) continue;
    const rel = Math.abs(now - usual) / usual;
    if (!best || rel > best.rel) best = { r, rel, now, usual, means };
  }
  if (!any) return { kind: 'body', few: true };
  if (!best) return null;
  const round = (x) => (best.r.unit === 'steps' ? Math.round(x) : r1(x));
  return {
    kind: 'body',
    key: `body-${best.r.m}-${best.now > best.usual ? 'more' : 'less'}`,
    vars: { a: round(best.now), b: round(best.usual) },
    score: clamp01(best.rel * 2) * enough(weeks.length - 1, USUAL_WEEKS),
    chart: { type: 'bars', unit: best.r.unit, upto: off < 6 ? off + 1 : null, bars: weeks.map((m, i) => ({ l: { kw: isoWeek(m) }, v: best.means[i] == null ? null : round(best.means[i]), hi: m === monday })) },
  };
}

/** weather: the share of days you were active on dry days against rainy days (rain from 1 mm), twelve weeks. */
function weatherObs(days, from, to) {
  const dry = [];
  const wet = [];
  for (const d of span(from, to)) {
    const w = days.weather[d];
    if (!w || !Number.isFinite(w.rainMm)) continue;
    (w.rainMm >= 1 ? wet : dry).push(days.active.has(d) ? 100 : 0);
  }
  const c = compare(dry, wet);
  if (!c.ok) return { kind: 'weather', few: true };
  if (Math.abs(c.diff) < 20 || Math.abs(c.d) < 0.3) return null;
  return {
    kind: 'weather',
    key: `weather-${c.diff > 0 ? 'dry' : 'wet'}`,
    vars: { a: Math.round(c.a), b: Math.round(c.b), na: c.na, nb: c.nb },
    score: clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 10),
    chart: { type: 'two', unit: 'pct', a: { l: { en: 'Dry days|obs' }, v: Math.round(c.a), n: c.na }, b: { l: { en: 'Rainy days|obs' }, v: Math.round(c.b), n: c.nb } },
  };
}

/** The name of a sport for a sentence → { sport, std } (your own name as you wrote it; `std`: an English word to translate). */
function sportOf(days, key) {
  const n = days.sportName.get(key);
  return n ? { sport: n, std: 0 } : { sport: STD_SPORT[key] ?? key, std: 1 };
}
const weekStart = (monday, i) => shiftDay(monday, -7 * i);
const countIn = (set, from, to) => span(from, to).filter((d) => set.has(d)).length;

/** often: a sport on more days this week than for many weeks (the same days of the week when the week is not over). */
function oftenObs(days, monday, asOf) {
  if (!days.sports.size) return { kind: 'often', few: true };
  const first = [...days.active].sort()[0];
  if (!first || first > shiftDay(monday, -7 * 8)) return { kind: 'often', few: true }; // under eight weeks of data: no «as often as not since …»
  const off = Math.max(0, Math.min(6, Math.round((Date.parse(`${asOf}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5)));
  let best = null;
  for (const [key, set] of days.sports) {
    if (days.sportRing.get(key) !== 'move') continue; // sauna, cold water, friends … are no sport of «how often»
    const n = countIn(set, monday, shiftDay(monday, off));
    if (n < 2) continue;
    let since = null; // weeks back to the last week with at least as many days (null: none in all your data)
    for (let w = 1; weekStart(monday, w) >= first; w++) {
      if (countIn(set, weekStart(monday, w), shiftDay(weekStart(monday, w), off)) >= n) {
        since = w;
        break;
      }
    }
    if (since != null && since < 5) continue;
    const score = clamp01((since ?? 26) / 12) * clamp01(n / 3);
    if (!best || score > best.score) best = { key, set, n, since, score };
  }
  if (!best) return null;
  const weeks = Array.from({ length: 8 }, (_, i) => weekStart(monday, 7 - i));
  const sp = sportOf(days, best.key);
  return {
    kind: 'often',
    key: best.since == null ? 'often-never' : 'often-since',
    vars: { n: best.n, ...sp, since: best.since, upto: off < 6 ? asOf : null },
    score: best.score,
    chart: { type: 'bars', unit: 'n', upto: off < 6 ? off + 1 : null, bars: weeks.map((m) => ({ l: { kw: isoWeek(m) }, v: countIn(best.set, m, shiftDay(m, off)), hi: m === monday })) },
  };
}

/** record: the longest ride or the most climbing of one ride for many weeks (this week's best against every ride before it). */
function recordObs(days, monday, asOf) {
  const rides = days.bikeActs;
  if (!rides.length) return { kind: 'record', few: true };
  const first = rides.map((r) => r.day).sort()[0];
  if (first > shiftDay(monday, -7 * 12)) return { kind: 'record', few: true };
  const end = asOf < shiftDay(monday, 6) ? asOf : shiftDay(monday, 6);
  const now = rides.filter((r) => r.day >= monday && r.day <= end);
  if (!now.length) return null;
  let best = null;
  for (const [m, unit, min] of [['km', 'km', 30], ['hm', 'm', 400]]) {
    const top = Math.max(...now.map((r) => r[m]));
    if (top < min) continue;
    const before = rides.filter((r) => r.day < monday && r[m] >= top).map((r) => r.day).sort().at(-1);
    const since = before ? Math.floor((Date.parse(`${monday}T12:00:00Z`) - Date.parse(`${before}T12:00:00Z`)) / (7 * 864e5)) : null;
    if (since != null && since < 8) continue;
    const score = clamp01((since ?? 52) / 26) * 0.95;
    if (!best || score > best.score) best = { m, unit, top, since, score };
  }
  if (!best) return null;
  const weeks = Array.from({ length: 8 }, (_, i) => weekStart(monday, 7 - i));
  const per = (w) => Math.max(0, ...rides.filter((r) => r.day >= w && r.day <= shiftDay(w, 6)).map((r) => r[best.m]));
  return {
    kind: 'record',
    key: `${best.m === 'km' ? 'record-long' : 'record-climb'}${best.since == null ? '-never' : ''}`,
    vars: { a: Math.round(best.top), since: best.since },
    score: best.score,
    chart: { type: 'bars', unit: best.unit, bars: weeks.map((m) => ({ l: { kw: isoWeek(m) }, v: Math.round(per(m)), hi: m === monday })) },
  };
}

/** effect: sleep (minutes) or HRV on the morning after a sport, against the other mornings (twelve weeks); the clearest one. Riding has its own kind. */
function effectObs(days, from, to) {
  let any = false;
  let best = null;
  for (const [key, set] of days.sports) {
    if (key === 'bike' || key === 'spin') continue;
    for (const [m, map, unit, minDiff] of [['sleep', days.sleepMin, 'min', 20], ['hrv', days.hrv, 'ms', 5]]) {
      const yes = [];
      const no = [];
      for (const d of span(from, shiftDay(to, -1))) {
        const v = map.get(shiftDay(d, 1)); // the night counts to the day you wake up
        if (!Number.isFinite(v)) continue;
        (set.has(d) ? yes : no).push(v);
      }
      if (yes.length >= 3) any = true;
      const c = compare(yes, no, 5);
      if (!c.ok || Math.abs(c.diff) < minDiff || Math.abs(c.d) < 0.4) continue;
      const score = clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 12);
      if (!best || score > best.score) best = { key, m, unit, c, score };
    }
  }
  if (!any) return { kind: 'effect', few: true };
  if (!best) return null;
  const sp = sportOf(days, best.key);
  const c = best.c;
  return {
    kind: 'effect',
    key: `effect-${best.m}-${c.diff > 0 ? 'more' : 'less'}`,
    vars: { ...sp, a: c.a, b: c.b, diff: Math.abs(c.diff), na: c.na, nb: c.nb },
    score: best.score,
    chart: { type: 'two', unit: best.unit, a: { l: { en: 'After «{sport}»|obs', vars: { sport: sp.sport, std: sp.std } }, v: c.a, n: c.na }, b: { l: { en: 'Other mornings|obs' }, v: c.b, n: c.nb } },
  };
}

/** rest: sleep in the nights before training days against the nights before rest days (the night counts to the day you wake up). */
function restObs(days, from, to) {
  const yes = [];
  const no = [];
  for (const d of span(from, to)) {
    const v = days.sleepMin.get(d);
    if (!Number.isFinite(v)) continue;
    (days.active.has(d) ? yes : no).push(v);
  }
  const c = compare(yes, no, 6);
  if (!c.ok) return { kind: 'rest', few: true };
  if (Math.abs(c.diff) < 20 || Math.abs(c.d) < 0.4) return null;
  return {
    kind: 'rest',
    key: `rest-${c.diff > 0 ? 'more' : 'less'}`,
    vars: { a: c.a, b: c.b, diff: Math.abs(c.diff), na: c.na, nb: c.nb },
    score: clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 12),
    chart: { type: 'two', unit: 'min', a: { l: { en: 'Before training days|obs' }, v: c.a, n: c.na }, b: { l: { en: 'Before rest days|obs' }, v: c.b, n: c.nb } },
  };
}

/** bed: the time you go to bed after a training day against after a rest day. */
function bedObs(days, from, to) {
  const yes = [];
  const no = [];
  for (const d of span(from, shiftDay(to, -1))) {
    const v = days.bedMin.get(shiftDay(d, 1)); // the night that starts on day d
    if (!Number.isFinite(v)) continue;
    (days.active.has(d) ? yes : no).push(v);
  }
  const c = compare(yes, no, 6);
  if (!c.ok) return { kind: 'bed', few: true };
  if (Math.abs(c.diff) < 20 || Math.abs(c.d) < 0.4) return null;
  const clock = (m) => (Math.round(m) + 18 * 60) % (24 * 60);
  return {
    kind: 'bed',
    key: `bed-${c.diff < 0 ? 'earlier' : 'later'}`,
    vars: { a: clock(c.a), b: clock(c.b), diff: Math.abs(c.diff), na: c.na, nb: c.nb },
    score: clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 12),
    chart: { type: 'two', unit: 'clock', a: { l: { en: 'After training days|obs' }, v: clock(c.a), n: c.na }, b: { l: { en: 'After rest days|obs' }, v: clock(c.b), n: c.nb } },
  };
}

/** The days of the running week that count (Monday to the day the observations are worked out for): 0–6 after Monday. */
const offOf = (monday, asOf) => Math.max(0, Math.min(6, Math.round((Date.parse(`${asOf}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5)));

/** lastyear: this week's hours or km against the same week a year ago (364 days back, so the same weekdays). */
function yearObs(data, days, monday, asOf) {
  const off = offOf(monday, asOf);
  const sums = (m) => {
    const upto = shiftDay(m, off);
    const w = weekSums(data, m, upto);
    return { hours: w.secs / 3600, km: w.km, days: span(m, upto).filter((d) => days.active.has(d)).length };
  };
  const then = sums(shiftDay(monday, -364));
  if (!then.days) return { kind: 'lastyear', few: true };
  const now = sums(monday);
  if (now.days < 2 || then.days < 2) return null; // one day on each side is no week to compare
  let best = null;
  for (const k of ['hours', 'km']) {
    if (!now[k] || !then[k]) continue;
    const rel = (now[k] - then[k]) / then[k];
    if (Math.abs(rel) < 0.3) continue;
    if (!best || Math.abs(rel) > Math.abs(best.rel)) best = { k, rel };
  }
  if (!best) return null;
  const k = best.k;
  const round = (x) => r1(x);
  return {
    kind: 'lastyear',
    key: `lastyear-${k}-${best.rel > 0 ? 'more' : 'less'}`,
    vars: { a: round(now[k]), b: round(then[k]), p: Math.round(Math.abs(best.rel) * 100), upto: off < 6 ? asOf : null },
    score: clamp01(Math.abs(best.rel) / 2) * enough(Math.min(now.days, then.days), 3) * 0.6, // a year-ago comparison differs every week: it must not crowd out the others
    chart: { type: 'two', unit: k, a: { l: { en: 'This week|obs' }, v: round(now[k]), n: now.days }, b: { l: { en: 'Same week a year ago|obs' }, v: round(then[k]), n: then.days } },
  };
}

/** The sports (ring «move») with their days. */
const moveSportsOf = (days) => [...days.sports].filter(([key]) => days.sportRing.get(key) === 'move');

/** balance: how many different sports this week against the weeks before (a week with only one sport, or a rich one). */
function balanceObs(days, monday, asOf) {
  const off = offOf(monday, asOf);
  const list = moveSportsOf(days);
  const countWeek = (m) => list.filter(([, set]) => countIn(set, m, shiftDay(m, off)) > 0).length;
  const before = Array.from({ length: USUAL_WEEKS }, (_, i) => shiftDay(monday, -7 * (i + 1)));
  const withData = before.filter((m) => span(m, shiftDay(m, off)).some((d) => days.active.has(d))).length;
  if (withData < 3) return { kind: 'balance', few: true };
  const n = countWeek(monday);
  if (!n) return null;
  const usual = mean(before.map(countWeek));
  const diff = n - usual;
  if (Math.abs(diff) < 1.5) return null;
  const bars = [...before].reverse().concat(monday).map((m) => ({ l: { kw: isoWeek(m) }, v: countWeek(m), hi: m === monday }));
  return {
    kind: 'balance',
    key: diff < 0 ? 'balance-fewer' : 'balance-more',
    vars: { a: n, b: r1(usual), upto: off < 6 ? asOf : null },
    score: clamp01(Math.abs(diff) / 3) * enough(withData, USUAL_WEEKS) * 0.8,
    chart: { type: 'bars', unit: 'n', upto: off < 6 ? off + 1 : null, bars },
  };
}

/** double: two different sports on one day this week, the first time for many weeks (or ever). */
function doubleObs(days, monday, asOf) {
  const list = moveSportsOf(days);
  const first = [...days.active].sort()[0];
  if (!list.length || !first || first > shiftDay(monday, -7 * 8)) return { kind: 'double', few: true };
  const per = new Map();
  for (const [, set] of list) for (const d of set) per.set(d, (per.get(d) ?? 0) + 1);
  const end = asOf < shiftDay(monday, 6) ? asOf : shiftDay(monday, 6);
  const now = [...per].filter(([d, n]) => n >= 2 && d >= monday && d <= end).map(([d]) => d);
  if (!now.length) return null;
  const last = [...per].filter(([d, n]) => n >= 2 && d < monday).map(([d]) => d).sort().at(-1);
  const since = last ? Math.round((Date.parse(`${monday}T12:00:00Z`) - Date.parse(`${mondayOf(last)}T12:00:00Z`)) / (7 * 864e5)) : null; // calendar weeks back
  if (since != null && since < 6) return null;
  return {
    kind: 'double',
    key: since == null ? 'double-never' : 'double-since',
    vars: { since, n: now.length },
    score: clamp01((since ?? 26) / 12) * 0.85,
    chart: { type: 'bars', unit: 'n', bars: Array.from({ length: 8 }, (_, i) => weekStart(monday, 7 - i)).map((m) => ({ l: { kw: isoWeek(m) }, v: [...per].filter(([d, c]) => c >= 2 && d >= m && d <= shiftDay(m, 6)).length, hi: m === monday })) },
  };
}

/** A hard day: a long effort or two hours of moving time. */
const HARD_MIN = 120;

/** rhythm: after a hard day you usually take a day off; two hard days in a row this week stand out. */
function rhythmObs(days, from, monday, asOf) {
  const hard = (d) => days.long.has(d) || (days.minutes.get(d) ?? 0) >= HARD_MIN;
  const end = asOf < shiftDay(monday, 6) ? asOf : shiftDay(monday, 6);
  const hist = span(from, shiftDay(monday, -2)).filter(hard); // a hard day with its next day inside the earlier weeks
  if (hist.length < 5) return { kind: 'rhythm', few: true };
  const free = hist.filter((d) => !days.active.has(shiftDay(d, 1))).length;
  const hardNext = hist.filter((d) => hard(shiftDay(d, 1))).length;
  const pFree = Math.round((free / hist.length) * 100);
  const pair = span(monday, shiftDay(end, -1)).find((d) => hard(d) && hard(shiftDay(d, 1)));
  if (pair && hardNext / hist.length <= 0.25) {
    return { kind: 'rhythm', key: 'rhythm-pair', vars: { p: pFree, n: hist.length }, score: clamp01(1 - hardNext / hist.length) * enough(hist.length, 8) * 0.85, chart: { type: 'two', unit: 'pct', a: { l: { en: 'A day off followed|obs' }, v: pFree, n: hist.length }, b: { l: { en: 'A hard day followed|obs' }, v: Math.round((hardNext / hist.length) * 100), n: hist.length } } };
  }
  if (pFree >= 70) {
    return { kind: 'rhythm', key: 'rhythm-rest', vars: { p: pFree, n: hist.length }, score: clamp01((pFree - 50) / 50) * enough(hist.length, 10) * 0.5, chart: { type: 'two', unit: 'pct', a: { l: { en: 'A day off followed|obs' }, v: pFree, n: hist.length }, b: { l: { en: 'Another active day followed|obs' }, v: 100 - pFree, n: hist.length } } };
  }
  return null;
}

/** friends: mood on days with friends against the other days (the sport you named «Friends»). */
function friendsObs(days, from, to) {
  const key = [...days.sports.keys()].find((k) => /freund|friend/i.test(String(days.sportName.get(k) ?? '')));
  if (!key) return { kind: 'friends', few: true };
  const set = days.sports.get(key);
  const yes = [];
  const no = [];
  for (const d of span(from, to)) {
    const v = days.mood.get(d);
    if (!Number.isFinite(v)) continue;
    (set.has(d) ? yes : no).push(v);
  }
  const c = compare(yes, no, 5);
  if (!c.ok) return { kind: 'friends', few: true };
  if (Math.abs(c.diff) < 0.5 || Math.abs(c.d) < 0.3) return null;
  return {
    kind: 'friends',
    key: `friends-${c.diff > 0 ? 'more' : 'less'}`,
    vars: { a: c.a, b: c.b, na: c.na, nb: c.nb },
    score: clamp01(Math.abs(c.d)) * enough(Math.min(c.na, c.nb), 10),
    chart: { type: 'two', unit: 'pt', a: { l: { en: 'With friends|obs' }, v: c.a, n: c.na }, b: { l: { en: 'Other days|obs' }, v: c.b, n: c.nb } },
  };
}

/**
 * Every candidate of a week (Monday), with the data up to asOf (its Sunday, or today when earlier):
 * → { list: [obs, sorted by score], few: [kind …] (not enough data yet) }. offKinds are left out.
 */
export function candidates(data, monday, asOf, { offKinds = [] } = {}) {
  const end = asOf < shiftDay(monday, 6) ? asOf : shiftDay(monday, 6);
  const from = shiftDay(end, -(WINDOW_DAYS - 1));
  const days = daysOf(data);
  const all = [weekObs(data, days, monday, end), sleepObs(days, from, end), afterObs(days, from, end), timeObs(days, from, end), streakObs(days, monday, end), mindObs(days, from, end), bodyObs(days, monday, end), weatherObs(days, from, end), oftenObs(days, monday, end), recordObs(days, monday, end), effectObs(days, from, end), restObs(days, from, end), bedObs(days, from, end), yearObs(data, days, monday, end), balanceObs(days, monday, end), doubleObs(days, monday, end), rhythmObs(days, from, monday, end), friendsObs(days, from, end)].filter(Boolean).filter((o) => !offKinds.includes(o.kind));
  return { list: all.filter((o) => !o.few && o.score > 0).sort((a, b) => b.score - a.score), few: all.filter((o) => o.few).map((o) => o.kind) };
}

/**
 * Is this observation the same as one shown lately? The same key and every number within REPEAT_REL
 * (a different weekday, part of the day or run length is a new sentence).
 */
export function repeats(o, recent = []) {
  return recent.some((r) => {
    if (!r || r.key !== o.key) return false;
    const a = o.vars ?? {};
    const b = r.vars ?? {};
    return Object.keys(a).every((k) => {
      if (typeof a[k] !== 'number' || typeof b[k] !== 'number') return a[k] === b[k] || typeof a[k] === 'string' || a[k] == null;
      const m = Math.max(Math.abs(a[k]), Math.abs(b[k]));
      return m === 0 || Math.abs(a[k] - b[k]) <= REPEAT_REL * m;
    });
  });
}

/** What the REPEAT_WEEKS weeks before a Monday showed (the stored lists, hidden kinds included). */
export function recentOf(value, monday) {
  const c = obsOf(value);
  return Array.from({ length: REPEAT_WEEKS }, (_, i) => c.weeks[weekKey(shiftDay(monday, -7 * (i + 1)))] ?? []).flat();
}

/** The numbers of a week as a short signature: ten-minute steps, whole km, active days. A late sync or a later tick changes it. */
export function weekSig(data, monday) {
  const s = weekSums(data, monday);
  const days = daysOf(data);
  const n = span(monday, shiftDay(monday, 6)).filter((d) => days.active.has(d)).length;
  return `${Math.round((s.secs || 0) / 600)}-${Math.round(s.km || 0)}-${n}`;
}

/** The three of a week: the top scores, each kind once, nothing shown again that the weeks before showed (`recent`). */
export function pickThree(data, monday, asOf, opts = {}) {
  const { list, few } = candidates(data, monday, asOf, opts);
  const out = [];
  for (const o of list) if (out.length < PER_WEEK && !out.some((x) => x.kind === o.kind) && !repeats(o, opts.recent)) out.push({ ...o, score: Math.round(o.score * 100) / 100 });
  return { list: out, few };
}

/** A list of observations grouped by theme (the order of THEMES, the order inside as given); themes without one are left out. */
export function themed(list = []) {
  return THEMES.map((th) => ({ ...th, list: list.filter((o) => th.kinds.includes(o.kind)) })).filter((th) => th.list.length);
}

/**
 * Everything the data says about a week, for the page «Alle Beobachtungen» and for the detail page of a kind that is not among
 * the three → { list (every candidate, best first), few, hidden (candidates of kinds you hid), themes }.
 * Nothing is stored; the card on the week review keeps showing its three.
 */
export function allOf(value, data, monday, today) {
  const c = obsOf(value);
  const end = shiftDay(monday, 6) < today ? shiftDay(monday, 6) : today;
  const all = candidates(data, monday, end);
  const list = all.list.filter((o) => !c.offKinds.includes(o.kind));
  return { list, few: all.few.filter((k) => !c.offKinds.includes(k)), hidden: c.offKinds, themes: themed(list) };
}

/**
 * What the week review shows for a week → { state, list, few, store? }:
 *   'off'      the observations are switched off
 *   'frozen'   the week's three, as stored (hidden kinds left out)
 *   'new'      worked out now; `store` is the record to save (frozen from now on)
 *   'thin'     ready, but not one observation has enough data yet (nothing is stored, so it can come later)
 *   'live'     Sunday itself: worked out from today's data, stored only after the day is over
 *   'waiting'  the running week before its Sunday
 */
export function weekView(value, data, monday, today) {
  const c = obsOf(value);
  if (!c.on) return { state: 'off', list: [], few: [] };
  if (!isReady(monday, today)) return { state: 'waiting', list: [], few: [] };
  const sunday = shiftDay(monday, 6);
  const over = today > sunday; // frozen only when the last day is over, so a ride synced later still counts
  const stored = c.weeks[weekKey(monday)];
  const redo = stored && !c.done.includes(weekKey(monday)) && sunday >= shiftDay(today, -REDO_DAYS); // a week frozen too early by an older version
  const sig = weekSig(data, monday);
  // a week frozen with incomplete data (a late sync, a later tick) is worked out again when its numbers have changed;
  // an old record without a signature only when it says «0 h» for a week that has data now
  const changed = stored?.length && over && (stored[0].sig ? stored[0].sig !== sig : stored.some((o) => o.key?.startsWith('week-') && o.vars?.a === 0) && !sig.startsWith('0-0-0'));
  if (stored && over && !redo && !changed) return { state: 'frozen', list: stored.filter((o) => !c.offKinds.includes(o.kind)), few: [] };
  const { list, few } = pickThree(data, monday, over ? sunday : today, { offKinds: c.offKinds, recent: recentOf(c, monday) });
  if (!list.length) return { state: 'thin', list, few };
  // on Sunday itself the three are shown from today's data and not stored yet
  return over ? { state: 'new', list, few, store: freeze(c, monday, list.map((o) => ({ ...o, sig }))) } : { state: 'live', list, few };
}
