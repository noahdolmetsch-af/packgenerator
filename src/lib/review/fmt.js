/**
 * v0.49.0 R1: how the Rückblick pages write their numbers. Unknown is a calm «–», never 0 or NaN.
 */
import { t, tn, num, locale } from '../i18n.svelte.js';
import { hm } from '../gpx.js';
import { formatWeight } from '../gear.js';
import { dhms } from '../touren/strava/fmt.js';
import { dauer } from '../dauer.js';

export const DASH = '–';
const known = (v) => typeof v === 'number' && Number.isFinite(v);

/** 42 / 1’800 / –. */
export const n0 = (v) => (known(v) ? num(Math.round(v)) : DASH);
/** 14,2 / –. */
export const n1 = (v) => (known(v) ? Number(v).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : DASH);
/** 2:58 / –. */
export const hours = (v) => (known(v) && v > 0 ? hm(v) : DASH);
/**
 * The riding time of a ride or trip, one format everywhere (Noah 21.10.2026 «fahrtzeit wird aktuell in m geliefert.
 * dringend korrigieren auf geeignetes format (auch bei mehrtägigen touren)»): under a day «2 h 58» (with the unit,
 * so it never reads as minutes; Noah «2a» 07.12.2026: «7 h 05» / «34 min», src/lib/dauer.js), from 24 hours on dd:hh:mm:ss as the elapsed time and the pauses («01:02:15:00»).
 * h: hours. rideTimeS takes seconds.
 */
export const rideTime = (h) => (!known(h) || h <= 0 ? DASH : h >= 24 ? dhms(h * 3600) : dauer(h * 60));
export const rideTimeS = (s) => (known(s) && s > 0 ? rideTime(s / 3600) : DASH);
/** The elapsed or total time: dd:hh:mm:ss (Noah 21.10.2026). h: hours; elapsedS takes seconds. */
export const elapsed = (h) => (known(h) && h > 0 ? dhms(h * 3600) : DASH);
export const elapsedS = (s) => (known(s) && s > 0 ? dhms(s) : DASH);
/**
 * A long time in words, for the tour page (Noah 27.10.2026 «1a»: «Gesamtzeit gut lesbar» instead of «00:02:02:18»):
 * «2 h 02 min 18 s», «26 min 45 s», «45 s»; from one day on without seconds: «1 day 2 h 15 min».
 */
export function longTimeS(s) {
  if (!known(s) || s <= 0) return DASH;
  const v = Math.round(s);
  const d = Math.floor(v / 86400);
  const h = Math.floor((v % 86400) / 3600);
  const m = Math.floor((v % 3600) / 60);
  const x = v % 60;
  const p2 = (n) => String(n).padStart(2, '0');
  if (d) return `${tn(d, '{n} day', '{n} days')} ${h} h ${p2(m)} min`;
  if (h) return `${h} h ${p2(m)} min ${p2(x)} s`;
  if (m) return `${m} min ${p2(x)} s`;
  return `${x} s`;
}
/** 4–15° / –. */
export const temps = (a, b) => (known(a) && known(b) ? `${a}–${b}°` : known(a) ? `${a}°` : known(b) ? `${b}°` : DASH);
/** 6,8 kg / –. */
export const kg = (g) => (known(g) && g > 0 ? `${(g / 1000).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg` : DASH);
export const grams = (g) => (known(g) ? formatWeight(g) : DASH);

const d = (iso, opts) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), opts);
const thisYear = () => String(new Date().getFullYear());

/** «Di 6. Okt.» for one day, «26.–27. Sept.» for several (the year only when it is another one). */
export function dates(start, end = start) {
  if (!start) return DASH;
  const y = start.slice(0, 4) !== thisYear() ? { year: 'numeric' } : {};
  if (end && end !== start) {
    const sameMonth = start.slice(5, 7) === end.slice(5, 7);
    return `${d(start, { day: 'numeric', ...(sameMonth ? {} : { month: 'short' }) })}–${d(end, { day: 'numeric', month: 'short', ...y })}`;
  }
  return d(start, { weekday: 'short', day: 'numeric', month: 'short', ...y });
}
/** «Okt.» of a month key 2026-10. */
export const monthShort = (ym) => d(`${ym}-15`, { month: 'short' });
export const monthLong = (ym) => d(`${ym}-15`, { month: 'long', year: 'numeric' });
/** «10. Okt. 2025». */
export const dayLong = (iso) => (iso ? d(iso, { day: 'numeric', month: 'short', year: 'numeric' }) : DASH);

/** The words of a row's weather: «trocken», «Regen», «Regen Tag 2», «–». */
export function rainText(rain, days = 1) {
  if (!rain || rain.wet == null) return DASH;
  if (!rain.wet) return t('dry|weather');
  if (days > 1 && rain.days?.length === 1) return t('Rain day {n}', { n: rain.days[0] });
  if (days > 1 && rain.days?.length > 1) return t('Rain on {n} days', { n: rain.days.length });
  return t('Rain|weather');
}

/** A signed difference «+3», «−0,4», with a unit. */
export const signedNum = (v, f = n0) => (known(v) ? `${v > 0 ? '+' : v < 0 ? '−' : '±'}${f(Math.abs(v))}` : DASH);
/** Hours as a duration in the app's one writing «1 h 50», «34 min» (dauer.js); DASH when unknown or 0. */
export const dauerH = (v) => (known(v) && v > 0 ? dauer(v * 60) : DASH);
/** A signed difference of hours in the same writing: «+10 min», «−1 h 05», «±0 min». */
export const signedDauer = (v) => (known(v) ? `${v > 0 ? '+' : v < 0 ? '−' : '±'}${dauer(Math.abs(v) * 60)}` : DASH);
export const signedHours = (v) => (known(v) ? `${v > 0 ? '+' : v < 0 ? '−' : '±'}${hm(Math.abs(v))}` : DASH);
