/**
 * «Meine ideale Woche» (Noah «1-5a» 19.12.2026, Frage 5a, Thread «Lücken in meinen Daten erfassen»): the week that your own data says does you
 * good, and the rules behind it with their numbers. Pure, no clock, no database: the day table of messwerte.js (Map day → row with sleep,
 * night { start, end }, hrv, steps, azm, acts) and the week plan of training/wochenplan.js go in.
 *
 * The window is the 12 months up to the end of the last month (`windowOf`), so the week changes once a month and not with every night.
 * Observation only: going together is not a cause; a rule without enough nights, or whose two groups hardly differ (under SAYS_SLEEP minutes of
 * sleep and under SAYS_HRV ms of HRV), is left out, never guessed.
 *
 *   bedRule     the sleep and the HRV by the hour you went to bed (auswerten/muster.js bedtimeGroups), the best group gives the bedtime
 *   rideRule    the night after a day on the bike against a day without (rideGroups)
 *   hardRule    the HRV after the third hard day in a row against after the first or second (a hard day: ≥ HARD_AZM active zone minutes or ≥ 2 h on the bike)
 *   bikeWeeks   weeks with ≥ 3 bike days against weeks with ≤ 1: sleep and HRV of the week
 *   weekdays    per weekday (0 = Monday): wake up, fall asleep, sleep, HRV, steps, hours of sport (medians and means)
 *   idealWeek   the seven days: the fixed units of the plan, the long ride and the rest day, and the bedtime of every evening
 */
import { bedMinutes, bedtimeGroups, rideGroups, rideHours, BED_BOUNDS, MIN_NIGHTS } from '../auswerten/muster.js';

export const IDEAL_MONTHS = 12;
/** A hard day: this many active zone minutes, or this many hours on the bike. */
export const HARD_AZM = 60;
export const HARD_RIDE_H = 2;
/** The third hard day needs this many nights after it to say something. */
export const HARD_MIN = 8;
/** Weeks of each kind for bikeWeeks. */
export const WEEKS_MIN = 4;
/** A rule is shown only when it says something: at least this much more or less sleep (minutes) or HRV (ms) between its two groups. */
export const SAYS_SLEEP = 15;
export const SAYS_HRV = 3;
const says = (a, b) => Math.abs((a?.sleep ?? 0) - (b?.sleep ?? 0)) >= SAYS_SLEEP || Math.abs((a?.hrv ?? 0) - (b?.hrv ?? 0)) >= SAYS_HRV;

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const median = (vals) => {
  const s = vals.filter((v) => fin(v) != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const mean = (vals) => {
  const s = vals.filter((v) => fin(v) != null);
  return s.length ? s.reduce((a, b) => a + b, 0) / s.length : null;
};
export const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** 0 = Monday … 6 = Sunday. */
export const weekdayOf = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
/** «23:10» from minutes after noon (bedMinutes) or minutes of the day. */
export const clockOf = (m) => {
  if (m == null) return '';
  const v = Math.round(m) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};
const wakeMinutes = (text) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(text ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** The window: the 12 months up to the last day of the month before `today`. → { from, to, month: 'YYYY-MM' of `today` } */
export function windowOf(today) {
  const to = addDays(`${today.slice(0, 7)}-01`, -1);
  let y = Number(to.slice(0, 4));
  let m = Number(to.slice(5, 7)) - (IDEAL_MONTHS - 1);
  while (m < 1) {
    m += 12;
    y -= 1;
  }
  return { from: `${y}-${String(m).padStart(2, '0')}-01`, to, month: today.slice(0, 7) };
}

/** The rows of the window only (a new Map). */
export function inWindow(table, from, to) {
  const out = new Map();
  for (const [d, row] of table ?? []) if (d >= from && d <= to) out.set(d, row);
  return out;
}

/** The bedtime rule: { groups (bedtimeGroups), best: index of the longest sleep, worst, bed: «22:30» (the upper bound of the best group), wake: the usual waking after such nights } or null. */
export function bedRule(table) {
  const groups = bedtimeGroups(table);
  const ok = groups.filter((g) => g.n >= MIN_NIGHTS && g.sleep != null);
  if (ok.length < 2) return null;
  const best = ok.reduce((a, b) => (b.sleep > a.sleep ? b : a)).group;
  const worst = ok.reduce((a, b) => (b.sleep < a.sleep ? b : a)).group;
  if (best === worst || best >= BED_BOUNDS.length) return null; // the longest nights after 01:30: no bedtime to recommend
  if (!says(groups[best], groups[worst])) return null;
  const wakes = [];
  for (const row of table.values()) {
    const b = bedMinutes(row?.night?.start);
    if (b == null) continue;
    const g = BED_BOUNDS.findIndex((x) => b < x);
    if ((g === -1 ? BED_BOUNDS.length : g) === best) wakes.push(wakeMinutes(row.night?.end));
  }
  return { groups, best, worst, bed: clockOf(BED_BOUNDS[best]), wake: clockOf(median(wakes)) || null };
}

/** The ride rule: { none, ride } (the night after a day without and with ≥ 1 h on the bike, medians of sleep and HRV) or null. */
export function rideRule(table) {
  const g = rideGroups(table, addDays);
  if (!g.length) return null;
  const none = g.find((x) => x.key === 'none');
  const rides = g.filter((x) => x.key === 'mid' || x.key === 'long');
  const n = rides.reduce((s, x) => s + x.n, 0);
  if (n < MIN_NIGHTS) return null;
  const w = (k) => rides.reduce((s, x) => s + (x[k] ?? 0) * x.n, 0) / n;
  const out = { none: { n: none.n, sleep: none.sleep, hrv: none.hrv }, ride: { n, sleep: w('sleep'), hrv: w('hrv') } };
  return says(out.none, out.ride) ? out : null;
}

const isHard = (row) => !!row && ((fin(row.azm) ?? 0) >= HARD_AZM || rideHours(row) >= HARD_RIDE_H);

/** The hard rule: { early: { n, hrv }, third: { n, hrv } } (the HRV of the morning after the 1st/2nd hard day in a row against after the 3rd or later) or null. */
export function hardRule(table) {
  const days = [...table.keys()].sort();
  const early = [];
  const third = [];
  for (const d of days) {
    if (!isHard(table.get(d))) continue;
    let k = 1;
    while (isHard(table.get(addDays(d, -k)))) k++;
    const next = fin(table.get(addDays(d, 1))?.hrv);
    if (next == null) continue;
    (k >= 3 ? third : early).push(next);
  }
  if (third.length < HARD_MIN || early.length < HARD_MIN) return null;
  const out = { early: { n: early.length, hrv: median(early) }, third: { n: third.length, hrv: median(third) } };
  return Math.abs(out.early.hrv - out.third.hrv) >= SAYS_HRV ? out : null;
}

/** Weeks (Monday–Sunday, whole weeks of the table only) with ≥ 3 bike days against ≤ 1: { many: { n, sleep, hrv }, few: { n, sleep, hrv } } or null. */
export function bikeWeeks(table) {
  const weeks = new Map();
  for (const [d, row] of table) {
    const mon = addDays(d, -weekdayOf(d));
    const w = weeks.get(mon) ?? weeks.set(mon, { days: 0, bike: 0, sleep: [], hrv: [] }).get(mon);
    w.days++;
    if (rideHours(row) > 0) w.bike++;
    if (fin(row.sleep) != null) w.sleep.push(row.sleep);
    if (fin(row.hrv) != null) w.hrv.push(row.hrv);
  }
  const whole = [...weeks.values()].filter((w) => w.days === 7 && w.sleep.length >= 4);
  const group = (list) => ({ n: list.length, sleep: mean(list.map((w) => mean(w.sleep))), hrv: mean(list.map((w) => mean(w.hrv))) });
  const many = whole.filter((w) => w.bike >= 3);
  const few = whole.filter((w) => w.bike <= 1);
  if (many.length < WEEKS_MIN || few.length < WEEKS_MIN) return null;
  const out = { many: group(many), few: group(few) };
  return says(out.many, out.few) ? out : null;
}

/**
 * Per weekday i (0 = Monday): { i, n, wake, bed, sleep, hrv, steps, sportH }. wake: the morning of that day; bed and sleep: the evening of that day
 * and the night after it (the row of the next day); hrv: the morning after; steps and sportH: that day. Medians, sportH a mean.
 */
export function weekdays(table) {
  const by = Array.from({ length: 7 }, (_, i) => ({ i, n: 0, wake: [], bed: [], sleep: [], hrv: [], steps: [], sport: [] }));
  for (const [d, row] of table) {
    const w = by[weekdayOf(d)];
    w.n++;
    w.wake.push(wakeMinutes(row?.night?.end));
    w.steps.push(fin(row?.steps));
    w.sport.push((fin(row?.time) ?? 0) / 3600);
    const next = table.get(addDays(d, 1));
    w.bed.push(bedMinutes(next?.night?.start));
    w.sleep.push(fin(next?.sleep));
    w.hrv.push(fin(next?.hrv));
  }
  return by.map((w) => ({ i: w.i, n: w.n, wake: median(w.wake), bed: median(w.bed), sleep: median(w.sleep), hrv: median(w.hrv), steps: median(w.steps), sportH: mean(w.sport) }));
}

/**
 * The seven days. plan: the season config of training/wochenplan.js (fixes, wishes) or null; wd: weekdays(); bed: bedRule() or null.
 * → { days: [{ i, items: [{ kind: 'fix'|'long'|'rest', type?, t? }] }], long, rest, bed, wake } (long, rest: weekday or null; bed, wake: «22:30» or null,
 * the same every evening, so the page says it once). The long ride goes on the weekday with the most hours of sport (where you have time), the rest
 * day on the weekday with the fewest; neither is placed when the weekdays hardly differ (under 15 minutes).
 */
export function idealWeek({ wd = [], bed = null, plan = null } = {}) {
  const real = wd.filter((w) => w.n >= 8 && w.sportH != null);
  let long = null;
  let rest = null;
  if (real.length >= 5) {
    const most = real.reduce((a, b) => (b.sportH > a.sportH ? b : a));
    const least = real.filter((w) => w.i !== most.i).reduce((a, b) => (b.sportH < a.sportH ? b : a));
    if (most.sportH - Math.min(...real.map((w) => w.sportH)) >= 0.25) {
      long = most.i;
      rest = least.i;
    }
  }
  const days = Array.from({ length: 7 }, (_, i) => ({ i, items: [] }));
  for (const [type, list] of Object.entries(plan?.fixes ?? {})) for (const f of list ?? []) if (days[f.d] && !(type === 'rest' && f.d === rest)) days[f.d].items.push({ kind: 'fix', type, t: f.t }); // a fixed rest on the rest day is the rest day itself
  if (long != null) days[long].items.push({ kind: 'long', t: wd[long]?.wake != null ? clockOf(Math.max(7 * 60, Math.min(10 * 60, wd[long].wake + 90))) : '09:00' });
  if (rest != null) days[rest].items.push({ kind: 'rest' });
  for (const d of days) d.items.sort((a, b) => String(a.t ?? '99').localeCompare(String(b.t ?? '99')));
  return { days, long, rest, bed: bed?.bed ?? null, wake: bed?.wake ?? null };
}

/**
 * «In meinen Wochenplan übernehmen»: the season config with the rest day as the first fixed rest day (other fixed rest days stay) and the long ride as the first wish of «Velo draussen»
 * (the other wishes stay behind it). Unchanged when the week has neither. → the new config (a copy).
 */
export function applyIdeal(cfg, { long = null, rest = null, longT = '09:00' } = {}) {
  const c = JSON.parse(JSON.stringify(cfg ?? {}));
  c.fixes ??= {};
  c.wishes ??= {};
  c.counts ??= {};
  if (rest != null) {
    c.fixes.rest = [{ d: rest, t: '10:00' }, ...(c.fixes.rest ?? []).filter((f) => f.d !== rest)];
    c.counts.rest = Math.max(1, Number(c.counts.rest) || 0);
  }
  if (long != null) {
    c.wishes.bikeOut = [{ d: long, t: longT }, ...(c.wishes.bikeOut ?? []).filter((w) => w.d !== long)];
    c.counts.bikeOut = Math.max(1, Number(c.counts.bikeOut) || 0);
  }
  return c;
}
