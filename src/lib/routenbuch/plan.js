// «Time plan» of the route book (Noah 13.12.2026 «jetzt»): when you reach which kilometre, how long the days are and where you sleep.
// A simple model like the first book: uphill at most `hmh` metres of climb per hour, `vf` km/h on the flat, faster downhill, breaks in percent,
// a little tiredness per race day, and a sleep window. The result is an estimate, not a promise. Pure functions, Swiss time.
import { eleAt, stopsOf } from './book.js';

export const DEFAULTS = { start: '2027-06-12T06:00', hmh: 550, vf: 25, pause: 20, fat: 4, s0: '22:30', s1: '04:30' };
const LIMITS = { hmh: [100, 2000], vf: [8, 45], pause: [0, 100], fat: [0, 30] };
const ZONE = 'Europe/Zurich';

const clean = (x, [lo, hi], d) => (Number.isFinite(Number(x)) && x !== '' && x !== null ? Math.min(hi, Math.max(lo, Number(x))) : d);
const hhmm = (x, d) => (typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x) ? x : d);

/** The settings from what is stored or typed: every field is checked, a wrong one falls back to the default. */
export function paramsOf(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    start: typeof r.start === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(r.start) ? r.start : DEFAULTS.start,
    hmh: clean(r.hmh, LIMITS.hmh, DEFAULTS.hmh),
    vf: clean(r.vf, LIMITS.vf, DEFAULTS.vf),
    pause: clean(r.pause, LIMITS.pause, DEFAULTS.pause),
    fat: clean(r.fat, LIMITS.fat, DEFAULTS.fat),
    s0: hhmm(r.s0, DEFAULTS.s0),
    s1: hhmm(r.s1, DEFAULTS.s1),
  };
}

/** Offset of Swiss time to UTC in hours at a moment (1 in winter, 2 in summer). */
export function zoneOffset(ms) {
  try {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(ms)
      .reduce((o, x) => ((o[x.type] = +x.value), o), {});
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - ms) / 3600000;
  } catch {
    return 2;
  }
}

/** The start as a moment (ms): the typed date and time are Swiss time. */
export function startMs(start, off = null) {
  const m = String(start).match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);
  const guess = m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : Date.UTC(2027, 5, 12, 4, 0);
  const o = off ?? zoneOffset(guess - 2 * 3600000);
  return { ms: guess - o * 3600000, off: o };
}

/** Local weekday (0 = Sunday), hour, minute and minute of the day of a moment. */
export function localOf(ms, off) {
  const z = ms + off * 3600000;
  const day = Math.floor(z / 86400000);
  const min = Math.floor(z / 60000) % 1440;
  return { wd: (((day + 4) % 7) + 7) % 7, h: Math.floor(min / 60), mi: min % 60, min, day };
}

/**
 * The plan: `eta[i]` is the moment you reach the point i of the height line, `days` the race days (the sleep window cuts the day), `off` the Swiss offset.
 * A day: { n, k0, k1, t0, t1, hm, last }.
 */
export function planOf(book, params) {
  const p = paramsOf(params);
  const { ms: t0, off } = startMs(p.start);
  const n = book.ele.length;
  const eta = new Float64Array(n);
  const days = [];
  let t = t0;
  eta[0] = t;
  const [a, b] = p.s0.split(':').map(Number);
  const [c, d] = p.s1.split(':').map(Number);
  const sM = a * 60 + b;
  const eM = c * 60 + d;
  let dayKm = book.g0;
  let dayT = t;
  let dayHm = 0;
  for (let i = 1; i < n; i++) {
    const dh = book.ele[i] - book.ele[i - 1];
    const g = dh / (book.step * 1000);
    let v;
    if (g > 0.003) v = Math.min(p.vf, p.hmh / 1000 / g);
    else v = Math.min(35, p.vf + -g * 150);
    v = Math.max(v, 3);
    t += (book.step / v) * 3600000 * (1 + p.pause / 100) * (1 + (p.fat / 100) * days.length);
    if (dh > 0) dayHm += dh;
    const m = localOf(t, off).min;
    const asleep = sM > eM ? m >= sM || m < eM : m >= sM && m < eM;
    if (asleep) {
      const km = book.g0 + i * book.step;
      days.push({ n: days.length + 1, k0: dayKm, k1: km, t0: dayT, t1: t, hm: Math.round(dayHm) });
      t += (((eM - m + 1440) % 1440)) * 60000;
      dayKm = km;
      dayT = t;
      dayHm = 0;
    }
    eta[i] = t;
  }
  days.push({ n: days.length + 1, k0: dayKm, k1: book.k1, t0: dayT, t1: eta[n - 1], hm: Math.round(dayHm), last: true });
  return { eta, days, off, params: p, t0 };
}

/**
 * The plan of the race (the Strategie: `ctx.plan` of the race page) laid over the height line of the book (Noah 14.12.2026 «1-5a», one source per race):
 * the book rechnet nothing of its own any more. The kilometres of the book are scaled to the length of the route of the race when they differ
 * (a book from another version of the route), the days are the stages of the Strategie (they end at the beds), else the calendar days of the plain plan.
 * Same shape as `planOf`: { eta, days, off, params, t0, scale, fromRace: true }; null without a plan.
 */
export function planFromRace(book, racePlan, routeKm) {
  if (!racePlan?.etaOf || !(book?.ele?.length > 1) || !Number.isFinite(racePlan.start)) return null;
  const n = book.ele.length;
  // a book of another version of the route (a few percent off) is scaled; a very different length is read as it is (the page says so)
  const ratio = routeKm > 0 && book.k1 > 0 ? routeKm / book.k1 : 1;
  const scale = ratio >= 0.9 && ratio <= 1.1 ? ratio : 1;
  const eta = new Float64Array(n);
  for (let i = 0; i < n; i++) eta[i] = racePlan.etaOf((book.g0 + i * book.step) * scale);
  const t0 = racePlan.start;
  const off = zoneOffset(t0);
  const hmBetween = (a, b) => {
    let up = 0;
    const i0 = Math.max(0, Math.round((a - book.g0) / book.step));
    const i1 = Math.min(n - 1, Math.round((b - book.g0) / book.step));
    for (let i = i0 + 1; i <= i1; i++) up += Math.max(0, book.ele[i] - book.ele[i - 1]);
    return Math.round(up);
  };
  const stages = Array.isArray(racePlan.stages) && racePlan.stages.length ? racePlan.stages : null;
  const rows = stages
    ? stages.map((d) => ({ k0: d.fromKm / scale, k1: d.toKm / scale, t0: d.leave, t1: d.arrive }))
    : (racePlan.days ?? []).filter((d) => d.to - d.from > 0.5).map((d) => ({ k0: d.from / scale, k1: d.to / scale, t0: racePlan.etaOf(d.from), t1: racePlan.etaOf(d.to) }));
  if (!rows.length) return null;
  const inBook = rows.filter((d) => Math.min(book.k1, d.k1) - Math.max(book.g0, d.k0) > 0.05);
  if (!inBook.length) return null;
  const days = inBook.map((d, i) => ({ n: i + 1, k0: Math.max(book.g0, d.k0), k1: Math.min(book.k1, d.k1), t0: d.t0, t1: d.t1, hm: hmBetween(d.k0, d.k1), last: i === inBook.length - 1 }));
  return { eta, days, off, params: null, t0, scale, ratio, fromRace: true };
}

/** The settings of the plain own calculation from what the race already knows (only for a race with a book but no route to play through). */
export function paramsFromRace(race, as = {}) {
  const v = (k) => as?.[k]?.value;
  return paramsOf({
    start: typeof race?.start === 'string' && race.start.length >= 16 ? race.start.slice(0, 16) : undefined,
    hmh: v('climbMh'),
    vf: v('flatKmh'),
    pause: v('pausePct'),
    fat: v('fatiguePct'),
    s0: v('stopBy'),
    s1: v('startAt'),
  });
}

/** The moment you reach a kilometre (ms). */
export function etaAt(plan, book, km) {
  const i = (km - book.g0) / book.step;
  const a = Math.max(0, Math.min(plan.eta.length - 1, Math.floor(i)));
  const b = Math.min(plan.eta.length - 1, a + 1);
  return plan.eta[a] + (plan.eta[b] - plan.eta[a]) * (i - a);
}

/** The opening-hours slot you arrive in (as the slots of «Where am I?»): wf/wm/wa weekday morning/noon/afternoon, sa, so, sf, sp evening, nt night. */
export function slotAt(plan, book, km) {
  const z = localOf(etaAt(plan, book, km), plan.off);
  const h = z.h + z.mi / 60;
  if (h < 5) return 'nt';
  if (z.wd === 0) return h < 9 ? 'sf' : h < 20 ? 'so' : h < 24 ? 'sp' : 'nt';
  if (z.wd === 6) return h < 9 ? 'wf' : h < 20 ? 'sa' : h < 24 ? 'sp' : 'nt';
  return h < 9 ? 'wf' : h < 15 ? 'wm' : h < 21 ? 'wa' : 'sp';
}

/** Height of the sun in degrees at a moment and a place (simple formula, good to about a degree). */
export function sunAlt(ms, lat, lon) {
  const d = ms / 86400000 + 2440587.5 - 2451545.0;
  const r = Math.PI / 180;
  const g = (357.529 + 0.98560028 * d) * r;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r;
  const e = (23.439 - 0.00000036 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24;
  const H = (gmst * 15 + lon) * r - ra;
  const la = lat * r;
  return (Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H))) / r;
}

/** 'day', 'dusk' or 'night' where you are at the kilometre; null when the book has no line of the route. */
export function lightAt(plan, book, km) {
  if (!book.rt) return null;
  const i = Math.max(0, Math.min(book.rt.length - 1, Math.round(km / book.rtStep)));
  const [la, lo] = book.rt[i];
  const a = sunAlt(etaAt(plan, book, km), la, lo);
  return a > 0 ? 'day' : a > -6 ? 'dusk' : 'night';
}

/** One row every `step` km: the kilometre, the moment, the light and the height. */
export function planRows(plan, book, step = 25) {
  const out = [];
  for (let km = Math.ceil(book.k0 / step) * step; km <= book.k1; km += step) out.push({ km, t: etaAt(plan, book, km), light: lightAt(plan, book, km), ele: Math.round(eleAt(book, km)) });
  return out;
}

/** Where to sleep near the end of a day: beds (not shelters) from 18 km before to 6 km after, and the best comfort places from 15 km before to 5 km after. */
export function sleepNear(book, km) {
  const beds = stopsOf(book, 'sleep', 'egal', true, (p) => p.sub !== 'Unterstand', 'ns')
    .filter((c) => c.km >= km - 18 && c.km <= km + 6)
    .slice(0, 3)
    .map((c) => c.lead);
  const comfort = book.pois
    .filter((p) => p.lx >= 2 && p.km >= km - 15 && p.km <= km + 5)
    .sort((a, b) => b.lx - a.lx || Math.abs(a.km - km) - Math.abs(b.km - km))
    .slice(0, 2);
  return { beds, comfort };
}

/** The whole time of the race in hours (start to finish, sleep included). */
export const totalHours = (plan) => (plan.eta[plan.eta.length - 1] - plan.t0) / 3600000;
