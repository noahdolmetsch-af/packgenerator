// Sonntag und Feiertag (Noah «6d» 29.12.2026): an einem Tag, an dem die Läden meist zu sind, sagt die Versorgungs-Karte es mit der
// Länder-Info des Rennen-Bereichs (race/race.js COUNTRIES, `sunday`), und der Verpflegungsplan nennt mehr Reserve.
// Reine Rechnung ohne Datenbank. Feiertage: nur die landesweiten der Länder, die die App am häufigsten sieht (CH, LI, DE, AT, FR, IT).
import { COUNTRY, countriesOf } from '../race/race.js';

/** Extra to carry on such a day, as a share of the plan's food and water (shops may be shut). */
export const RESERVE = 0.25;

const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const plus = (y, m, d, days) => {
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
};

/** Easter Sunday of a year as [month, day] (Gauss / Meeus). */
export function easterOf(y) {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return [month, day];
}

// fixed days [month, day] and Easter offsets (days from Easter Sunday) per country
const RULES = {
  CH: { fixed: [[1, 1], [8, 1], [12, 25], [12, 26]], easter: [-2, 1, 39, 50] },
  LI: { fixed: [[1, 1], [1, 6], [5, 1], [8, 15], [11, 1], [12, 8], [12, 25], [12, 26]], easter: [-2, 1, 39, 50, 60] },
  DE: { fixed: [[1, 1], [5, 1], [10, 3], [12, 25], [12, 26]], easter: [-2, 1, 39, 50] },
  AT: { fixed: [[1, 1], [1, 6], [5, 1], [8, 15], [10, 26], [11, 1], [12, 8], [12, 25], [12, 26]], easter: [1, 39, 50, 60] },
  FR: { fixed: [[1, 1], [5, 1], [5, 8], [7, 14], [8, 15], [11, 1], [11, 11], [12, 25]], easter: [1, 39, 50] },
  IT: { fixed: [[1, 1], [1, 6], [4, 25], [5, 1], [6, 2], [8, 15], [11, 1], [12, 8], [12, 25], [12, 26]], easter: [1] },
};

/** The public holidays of a country in a year, as a Set of YYYY-MM-DD (empty for a country without a rule). */
export function holidaysOf(code, year) {
  const r = RULES[code];
  const out = new Set();
  if (!r || !Number.isFinite(year)) return out;
  for (const [m, d] of r.fixed) out.add(iso(year, m, d));
  const [em, ed] = easterOf(year);
  for (const o of r.easter) out.add(plus(year, em, ed, o));
  return out;
}

/** 'holiday' | 'sunday' | null for a YYYY-MM-DD day in a country (a holiday wins over a Sunday). */
export function restDayOf(day, code) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (holidaysOf(code, y).has(day)) return 'holiday';
  return new Date(Date.UTC(y, mo - 1, d)).getUTCDay() === 0 ? 'sunday' : null;
}

/**
 * The rest days of a tour: the first day to the last (at most 14 days), in the country of the route's start.
 * → { code, shops, days: [{ day, kind }] } or null (no date, no start, or no rest day).
 * shops: the country's Sunday line from the race page («Mostly closed; open at stations and petrol stations»), an English key for t().
 */
export function restDaysOf(trip) {
  const start = trip?.route?.start;
  const first = String(trip?.startDate ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(first) || !Number.isFinite(Number(start?.lat)) || !Number.isFinite(Number(start?.lon))) return null;
  const code = countriesOf([{ lat: Number(start.lat), lon: Number(start.lon) }])[0];
  if (!code) return null;
  const n = Math.min(14, Math.max(1, Number(trip?.days) || 1));
  const [y, m, d] = first.split('-').map(Number);
  const days = [];
  for (let i = 0; i < n; i++) {
    const day = plus(y, m, d, i);
    const kind = restDayOf(day, code);
    if (kind) days.push({ day, kind });
  }
  return days.length ? { code, shops: COUNTRY[code]?.sunday ?? null, days } : null;
}

/** The extra to carry on a rest day: { carbs (g, in steps of 5), waterL } from the plan's totals. */
export function reserveOf(totals, share = RESERVE) {
  const carbs = Math.round(((Number(totals?.carbs) || 0) * share) / 5) * 5;
  const waterL = Math.round((Number(totals?.waterL) || 0) * share * 10) / 10;
  return { carbs, waterL };
}
