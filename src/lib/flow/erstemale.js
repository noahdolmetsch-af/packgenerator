/**
 * «Erste Male» und «Vor einem Jahr» (Noah «19» und «21» 09.12.2026): two quiet looks at the milestones page, from the data that is there.
 * Pure rules, tested in tests/erste-male.test.js. An observation, never a ranking: a first time that has not happened yet is named as «noch offen», not as a failure.
 *
 * - firstTimes: this year's first ride over 100 km, the first ride with 1 000 m up and the first time 10 minutes in zone 4 (zone numbers come from
 *   flow/pulszahlen.js, the one place; an activity without a pulse curve is skipped, so the zone line stays away rather than guessing).
 *   The first winter average (also asked for) is left out: Noah gave no number for it.
 * - jahrestage: the week of today one, two … years ago (the last seven days up to the same date): km, hours, active days and the longest ride. Years with nothing stay away.
 */
import { zoneSecs, shiftDay } from '../training.js';
import { pulsZahlen } from './pulszahlen.js';

export const FIRST_KM = 100;
export const FIRST_HM = 1000;
export const FIRST_Z4_MIN = 10;
const MAX_YEARS_BACK = 5;

/** The same calendar day n years earlier (29 February → 28 February). */
export function yearsBack(day, n) {
  const [y, m, d] = String(day).split('-').map(Number);
  const leap = (x) => (x % 4 === 0 && x % 100 !== 0) || x % 400 === 0;
  const dd = m === 2 && d === 29 && !leap(y - n) ? 28 : d;
  return `${y - n}-${String(m).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

const isBike = (a) => a?.kind === 'bike';
const byDay = (a, b) => String(a.day).localeCompare(String(b.day));

/**
 * The first times of this year, in the order they should be named.
 * acts: the Strava activities (lite rows: day, kind, km, hm, hist); bounds: the zone bounds in use.
 * → { year, items: [{ id, day, value }], open: [id] }; items are the ones that happened, open the ones still to come.
 */
export function firstTimes({ acts = [], bounds = null, today }) {
  const year = String(today).slice(0, 4);
  const mine = (acts ?? []).filter((a) => a?.day && String(a.day).startsWith(year) && a.day <= today).sort(byDay);
  const items = [];
  const open = [];
  const take = (id, hit, value) => {
    if (hit) items.push({ id, day: hit.day, value: value(hit) });
    else open.push(id);
  };
  take('ride100', mine.find((a) => isBike(a) && Number(a.km) >= FIRST_KM), (a) => Math.round(Number(a.km)));
  take('climb1000', mine.find((a) => isBike(a) && Number(a.hm) >= FIRST_HM), (a) => Math.round(Number(a.hm)));
  if (bounds) {
    const z4 = (a) => (a.hist ? (pulsZahlen(zoneSecs(a.hist, bounds))?.min[3] ?? 0) : 0);
    const hit = mine.find((a) => z4(a) >= FIRST_Z4_MIN);
    // without any pulse curve this year there is nothing to say about zone 4: no «open» line either
    if (hit || mine.some((a) => a.hist)) take('zone4', hit, z4);
  }
  return { year, items, open };
}

/**
 * «Vor einem Jahr um diese Zeit»: per year back the seven days up to the same date.
 * extra: msContext extra (rideKm and unitMin: day → km / minutes); acts: the Strava rides for the longest one.
 * → [{ years, from, to, km, min, days, longest: { km, day } | null }], nearest year first, only years with something in them.
 */
export function jahrestage({ extra = {}, acts = [], today }) {
  const out = [];
  for (let n = 1; n <= MAX_YEARS_BACK; n++) {
    const to = yearsBack(today, n);
    const from = shiftDay(to, -6);
    let km = 0;
    let min = 0;
    const days = new Set();
    for (let i = 0; i < 7; i++) {
      const d = shiftDay(from, i);
      const k = extra.rideKm?.get(d) ?? 0;
      const m = extra.unitMin?.get(d) ?? 0;
      km += k;
      min += m;
      if (k > 0 || m > 0) days.add(d);
    }
    if (!days.size) continue;
    let longest = null;
    for (const a of acts ?? []) if (isBike(a) && a.day >= from && a.day <= to && Number(a.km) > (longest?.km ?? 0)) longest = { km: Math.round(Number(a.km)), day: a.day };
    out.push({ years: n, from, to, km: Math.round(km), min: Math.round(min), days: days.size, longest });
  }
  return out;
}
