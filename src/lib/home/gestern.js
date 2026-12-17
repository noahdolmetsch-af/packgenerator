/**
 * «Gestern» on Heute (Noah 29.11.2026 «neu: tagesrückblick (gestern)», all 8 ideas and the sorted points): the pure rules of the card that shows
 * what yesterday was, above the weekly card. No database, no clock: every function gets its days. Observation only: nothing is graded,
 * a line appears only with enough behind it. «üblich» is YOUR usual range of the 12 months (health.js spanOf, the same as Auswerten › Stand; Noah «4a» 16.12.2026);
 * the zone-2 minutes and the day's minutes compare with the middle of the 4 weeks before and say so («Mitte 4 Wochen»), never «üblich».
 *
 * level: the level of the day as «Für heute» shows it (tag/lage-lokal.js shownLevel), or null; the tip follows it.
 *   gestern(input) → { day, numbers, groups, today, insight, outdoor, plan, peak, feel, open, tip, any } (every part null or [] without data)
 *
 * input: today, units (flow/einheiten.js), activities (Strava, with `hist` for the zones), health (healthDays rows), bounds (pulse zone bounds,
 * top of Z1–Z4, or null), mood (Map day → 1..5), todos (merken list), outdoor (outdoorOf record), plan (the planned sport entries of
 * yesterday from woche.js: { mins, zone, done }), book (gipfelbuch record), nameOf(unit) → the name to show.
 */
import { normalOf, spanOf } from '../health.js';
import { addDays, daysBetween } from '../flow.js';
import { zonesWeek } from '../weekmore.js';
import { dayOf as outdoorDay, outdoorOf, withWatch, isOutdoorSport, goalFor } from '../outdoor.js';
import { groupTodos } from '../merken.js';
import { training } from '../flow/sportjahr.js';

/** The days the usual is taken from, and the days with a value it needs. */
export const WINDOW = 28;
export const MIN_DAYS = 5;
/** The days the sentence «after days like yesterday» looks back, the nights it needs on each side, and the least difference (minutes of sleep) that is worth a sentence. */
export const LOOK_BACK = 90;
export const MIN_NIGHTS = 5;
export const MIN_DIFF = 15;
/** A value this far from your usual counts as «higher» / «lower» (share of the usual). */
export const NEAR = 0.1;

const fin = (v) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null);
const median = (xs) => {
  const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const round = (x) => (x == null ? null : Math.round(x));

/** Sport only: the same rule as every evaluation (flow/sportjahr.js `training`: ring move, not the ride to work). */
const isSport = (u) => training([u]).length > 0;

/**
 * day → { min, ca, n } of the units (min counts the measured minutes and the «ca.» ones; ca only the estimated part).
 * Only sport counts (ring move); rest and mind (sauna, cold water, meditation) have their own row (Noah 30.11.2026 «1a»), so the number agrees with «done».
 */
export function perDay(units = []) {
  const by = new Map();
  for (const u of units) {
    if (!u?.day || !isSport(u)) continue;
    const r = by.get(u.day) ?? { min: 0, ca: 0, n: 0 };
    r.n += 1;
    if (u.min > 0) {
      r.min += u.min;
      if (u.minQuelle === 'ca.') r.ca += u.min;
    }
    by.set(u.day, r);
  }
  return by;
}

const usualOf = (by, yday) => {
  const from = addDays(yday, -WINDOW);
  const xs = [];
  for (let d = from; d < yday; d = addDays(d, 1)) {
    const v = by(d);
    if (Number.isFinite(v) && v > 0) xs.push(v);
  }
  return xs.length >= MIN_DAYS ? round(median(xs)) : null;
};

/**
 * The three numbers: the sleep of last night (instead of the active minutes, Noah 08.12.2026 «A»: the active zone minutes say the movement, the sleep is the other side of it;
 * the active minutes stay in Auswerten), time in zone 2 (pulse, from the activities) and active zone minutes (Fitbit). `body` is bodyToday(): its sleep carries the usual of the
 * 12 months, the one calculation of auswerten/normal.js, the same as the line «HFV heute … üblich» uses.
 */
export function numbers({ yday, units, activities, health, bounds, body = null, today = addDays(yday, 1) }) {
  const unitsBy = perDay(units);
  const healthBy = new Map(health.filter((h) => h?.date).map((h) => [h.date, h]));
  const zone2 = (d) => {
    if (!bounds) return null;
    const z = zonesWeek(activities, d, d, bounds);
    return z ? Math.round(z.secs[1] / 60) : null;
  };
  const azm = fin(healthBy.get(yday)?.azm);
  const z2 = zone2(yday);
  return [
    // sleep and active zone minutes: «üblich lo–hi», the usual range of the 12 months (the same numbers as Auswerten › Stand)
    { key: 'sleep', value: body?.sleep?.asleepMin > 0 ? body.sleep.asleepMin : null, span: body?.sleep?.span ?? null },
    // why there is no value: no pulse zones set up, or no recording with a pulse that day (Noah 30.11.2026 «4a»)
    // zone 2: the middle of the 4 weeks before (mid4), the activities of 12 months are not loaded on Heute
    { key: 'zone2', value: z2, mid4: usualOf(zone2, yday), why: z2 == null ? (bounds ? 'pulse' : 'zones') : null },
    { key: 'azm', value: azm, span: spanOf(health, 'azm', today) },
  ];
}

/** The ticked things of yesterday in three groups: sport (ring move), rest (ring rest and mind: meditation, stretching, sauna) and everyday (brushing teeth: no minutes, no sport; Noah 01.12.2026). Done to-dos are no group (Noah 29.11.2026 «5b»). */
export function groups({ yday, units, nameOf }) {
  const out = { sport: { n: 0, min: 0, ca: 0, names: [] }, rest: { n: 0, min: 0, ca: 0, names: [] }, everyday: { n: 0, min: 0, ca: 0, names: [] } };
  const seen = { sport: new Map(), rest: new Map(), everyday: new Map() };
  const add = (key, name, min, ca) => {
    const g = out[key];
    g.n += 1;
    g.min += min || 0;
    g.ca += ca || 0;
    const row = seen[key].get(name) ?? { name, min: 0, n: 0, ca: true };
    row.min += min || 0;
    if (!ca) row.ca = false; // «ca.»: every minute of it is estimated
    row.n += 1;
    seen[key].set(name, row);
  };
  for (const u of units) {
    if (u.day !== yday) continue;
    add(u.ring === 'move' ? 'sport' : u.ring === 'everyday' ? 'everyday' : 'rest', nameOf ? nameOf(u) : u.name || u.sport, u.min > 0 ? u.min : 0, u.minQuelle === 'ca.' ? u.min : 0);
  }
  for (const k of Object.keys(out)) out[k].names = [...seen[k].values()];
  return out;
}

/** Today's body values against your usual: HFV (hrvMs), resting pulse and the night after yesterday (sleep: length, deep sleep, falling asleep). */
export function bodyToday({ today, health }) {
  const by = new Map(health.filter((h) => h?.date).map((h) => [h.date, h]));
  const row = by.get(today);
  if (!row) return null;
  // the usual of the body values is the 12-month middle, the one calculation of health.js › normalOf (auswerten/normal.js); Fund B3: it was 28 days here and 12 months on the banner
  const usual = (key) => { const m = normalOf(health, key, today); return m != null && m > 0 ? round(m) : null; };
  // «üblich lo–hi» (Noah «4a» 16.12.2026): the usual range of the 12 months, the same numbers as Auswerten › Stand and the Körper-Karte
  const span = (key) => { const s = spanOf(health, key, today); return s ? { lo: round(s.lo), hi: round(s.hi) } : null; };
  const sl = row.sleep && fin(row.sleep.asleepMin) > 0 ? row.sleep : null;
  const out = {
    hrv: fin(row.hrvMs) > 0 ? { value: round(row.hrvMs), usual: usual('hrvMs'), span: span('hrvMs') } : null,
    rhr: fin(row.restingHr) > 0 ? { value: round(row.restingHr), usual: usual('restingHr'), span: span('restingHr') } : null,
    sleep: sl ? { asleepMin: round(sl.asleepMin), deepMin: fin(sl.deepMin) > 0 ? round(sl.deepMin) : null, start: typeof sl.start === 'string' ? sl.start : null, usual: usual('sleep'), span: span('sleep') } : null,
  };
  return out.hrv || out.rhr || out.sleep ? out : null;
}

/**
 * Idea 1, «Ein Satz als Erkenntnis»: the nights after days with more movement than usual against the nights after days with less (the days split at the median of
 * the active minutes). The sentence only comes with MIN_NIGHTS nights on each side and a difference of MIN_DIFF minutes. A pattern, never a cause.
 * → { kind: 'sleep', high (yesterday was a day with more), diff (minutes, the sign says longer or shorter), nowMin } | { kind: 'day', level, value, usual } | null
 */
export function insight({ yday, today, units, health }) {
  const unitsBy = perDay(units);
  const here = unitsBy.get(yday)?.min ?? 0;
  const healthBy = new Map(health.filter((h) => h?.date).map((h) => [h.date, h]));
  const nowMin = fin(healthBy.get(today)?.sleep?.asleepMin);
  const pairs = [];
  for (let d = addDays(yday, -LOOK_BACK); d < yday; d = addDays(d, 1)) {
    const act = unitsBy.get(d)?.min ?? 0;
    const sleep = fin(healthBy.get(addDays(d, 1))?.sleep?.asleepMin);
    if (act > 0 && sleep > 0) pairs.push({ act, sleep });
  }
  if (here > 0 && pairs.length >= MIN_NIGHTS * 2) {
    const mid = median(pairs.map((p) => p.act));
    const hi = pairs.filter((p) => p.act > mid).map((p) => p.sleep);
    const lo = pairs.filter((p) => p.act <= mid).map((p) => p.sleep);
    if (hi.length >= MIN_NIGHTS && lo.length >= MIN_NIGHTS) {
      const high = here > mid;
      const diff = round((high ? mean(hi) - mean(lo) : mean(lo) - mean(hi)));
      if (Math.abs(diff) >= MIN_DIFF && nowMin > 0) return { kind: 'sleep', high, diff, nowMin: round(nowMin) };
    }
  }
  const typical = usualOf((d) => unitsBy.get(d)?.min, yday);
  if (here > 0 && typical) return { kind: 'day', level: here < typical * 0.75 ? 'light' : here > typical * 1.25 ? 'strong' : 'usual', value: here, usual: typical };
  return null;
}

/**
 * Idea 3, «Draussen-Challenge»: yesterday's minutes (Strava and the watch together, as everywhere: outdoor.js `withWatch`), the day of the challenge and the series.
 * `unmeasured`: the outdoor sports ticked yesterday without a duration; they do not count here (Noah 30.11.2026 «3a»), the card says so.
 */
export function outdoorYesterday({ yday, outdoor, activities, health, units = [], nameOf }) {
  const rec = outdoorOf(outdoor);
  if (!rec?.from || rec.stopped || yday < rec.from || yday > rec.until) return null;
  const acts = withWatch(activities, health);
  const x = outdoorDay(rec, acts, yday);
  const total = daysBetween(rec.from, rec.until) + 1;
  let streak = 0;
  for (let d = yday; d >= rec.from; d = addDays(d, -1)) {
    if (outdoorDay(rec, acts, d).done) streak++;
    else break;
  }
  const names = [];
  for (const u of units) {
    if (u.day !== yday || u.ring !== 'move' || u.minQuelle === 'gemessen' || u.quelle === 'strava') continue;
    const name = nameOf ? nameOf(u) : u.name || u.sport;
    if (!isOutdoorSport(`${u.sport ?? ''} ${name ?? ''}`)) continue;
    if (!names.includes(name)) names.push(name);
  }
  return { min: x.total, goal: goalFor(rec, yday), done: x.done, dayNo: daysBetween(rec.from, yday) + 1, total, streak, unmeasured: x.done ? [] : names };
}

/** Idea 4, «Belastung gegen Plan»: planned minutes and kind, done minutes, and how many of them hard (zones 4 and 5, from the pulse of the activities). */
export function planYesterday({ yday, plan = [], units, activities, bounds }) {
  const planned = plan.reduce((n, e) => n + (fin(e.mins) > 0 ? e.mins : 0), 0);
  if (!planned) return null;
  const doneMin = units.filter((u) => u.day === yday && u.ring === 'move' && u.min > 0).reduce((n, u) => n + u.min, 0);
  const z = bounds ? zonesWeek(activities, yday, yday, bounds) : null;
  const hard = z ? Math.round((z.secs[3] + z.secs[4]) / 60) : null;
  const top = Math.max(...plan.map((e) => fin(e.zone) ?? 0));
  return { plannedMin: planned, kind: top >= 4 ? 'hard' : top === 3 ? 'medium' : 'easy', doneMin, hardMin: hard, ticked: plan.filter((e) => e.done).length, of: plan.length };
}

/** Idea 5, «Höhepunkt»: a new place in the Gipfelbuch, else the longest ride of yesterday (with its line for the mini map). */
export function peak({ yday, units, activities, book }) {
  const visits = (book?.visits ?? []).filter((v) => v.day === yday);
  for (const v of visits) {
    const place = (book?.places ?? []).find((p) => p.id === v.placeId);
    if (!place) continue;
    const before = (book.visits ?? []).some((o) => o.placeId === v.placeId && o.day < yday);
    if (!before) return { kind: 'place', name: place.name, ele: fin(place.ele) };
  }
  const rides = units.filter((u) => u.day === yday && u.km > 0).sort((a, b) => b.km - a.km);
  const best = rides[0];
  if (!best) return null;
  const a = activities.find((x) => String(x.id) === String(best.stravaId));
  return { kind: 'ride', name: best.name || null, km: best.km, hm: best.hm ?? null, line: a?.line ?? null };
}

/** Idea 6: the feeling from «Wi gaht's» next to the body values of today: «fits» when both lean the same way, «differs» when they lean apart, else null. */
export function feel({ yday, mood, body }) {
  const m = fin(mood?.get?.(yday));
  if (!(m >= 1 && m <= 5)) return null;
  let fits = null;
  const h = body?.hrv;
  if (h?.value && h.usual) {
    const up = h.value >= h.usual * (1 + NEAR);
    const down = h.value <= h.usual * (1 - NEAR);
    if ((m >= 4 && up) || (m <= 2 && down)) fits = 'fits';
    else if ((m >= 4 && down) || (m <= 2 && up)) fits = 'differs';
  }
  return { value: m, fits };
}

/** Idea 7, «Was liegen blieb»: the open to-dos that were due before today, the first three and how many more. */
export function openTodos({ today, todos }) {
  const late = groupTodos(todos, today).late;
  return late.length ? { n: late.length, items: late.slice(0, 3).map((t) => ({ id: t.id, text: t.text, due: t.due })) } : null;
}

/**
 * Idea 8, «Ein Tipp für heute»: one sentence key that leads to the card «Für heute»; it reads the same body values and does not repeat the card.
 * → 'easy' (body says calm down), 'move' (yesterday had no movement), 'outside' (there was movement, but not outdoors although the challenge asks for it),
 * 'steady' (nothing special). «Quiet» is only said when nothing moved (Noah 30.11.2026, a strong day was called quiet).
 */
export function tip({ yday, units, body, outdoorDone, level }) {
  // «Für heute» decides the day (tag/tageslage.js): when its card asks for calm, the tip says the same and never repeats its own rule
  if (level === 'rest' || level === 'easy') return 'easy';
  if (level === 'normal' || level === 'hard') {
    const here = perDay(units).get(yday)?.min ?? 0;
    return !here ? 'move' : outdoorDone === false ? 'outside' : 'steady';
  }
  const low = (v) => v?.value && v.usual && v.value <= v.usual * (1 - NEAR);
  const high = (v) => v?.value && v.usual && v.value >= v.usual * (1 + NEAR);
  const shortNight = body?.sleep?.usual && body.sleep.asleepMin <= body.sleep.usual * 0.85;
  if (low(body?.hrv) || high(body?.rhr) || shortNight) return 'easy';
  const here = perDay(units).get(yday)?.min ?? 0;
  if (!here) return 'move';
  return outdoorDone === false ? 'outside' : 'steady';
}

export function gestern({ today, units = [], activities = [], health = [], bounds = null, mood = new Map(), todos = [], outdoor = null, plan = [], book = null, nameOf, level = null } = {}) {
  if (!today) return null;
  const yday = addDays(today, -1);
  const body = bodyToday({ today, health });
  const out = outdoorYesterday({ yday, today, outdoor, activities, health, units, nameOf });
  const g = groups({ yday, units, nameOf });
  const nums = numbers({ yday, units, activities, health, bounds, body });
  const any = nums.some((n) => n.value != null) || g.sport.n + g.rest.n > 0 || !!out;
  return {
    day: yday,
    numbers: nums,
    groups: g,
    today: body,
    insight: insight({ yday, today, units, health }),
    outdoor: out,
    plan: planYesterday({ yday, plan, units, activities, bounds }),
    peak: peak({ yday, units, activities, book }),
    feel: feel({ yday, mood, body }),
    open: openTodos({ today, todos }),
    tip: tip({ yday, units, body, outdoorDone: out ? out.done : null, level }),
    any,
  };
}
