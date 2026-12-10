/**
 * «Selber nachrechnen» (Noah 07.12.2026, Lernprojekt «Fitness, Müdigkeit und Form»): one day of «Form und Erholung»
 * shown step by step, so the numbers can be followed with a pencil. Nothing is calculated here a second time:
 * the loads come from form.js `loadOf`, fitness, fatigue and form from `formSeries`; this file only picks out the
 * steps in between. tests/form-nachrechnen.test.js checks that the steps add up to the same numbers.
 */
import { addDays } from '../../health.js';
import { loadOf, dayLoads, formSeries, shownForm, K_FIT, K_FAT, FIT_DAYS, FAT_DAYS } from '../../form.js';
import { powerLoad } from '../../training.js';

export const CHOOSE_BACK = 14; // the last 14 days can be picked
const r1 = (v) => Math.round(v * 10) / 10;

/** The days up to `today` (newest first) that can be picked: the last CHOOSE_BACK days. */
export function pickDays(today, back = CHOOSE_BACK) {
  return Array.from({ length: back }, (_, i) => addDays(today, -i));
}

/** The newest day among `days` with a load, else the first day. */
export function defaultDay(acts, opts, days) {
  const loads = dayLoads(acts, opts);
  return days.find((d) => (loads.get(d) ?? 0) > 0) ?? days[0];
}

/**
 * The steps of one day: { day, items, load, before: { fit, fat }, kFit, kFat, after: { fit, fat, form } }.
 * items: the activities of that day that count, each { name, how: 'power' | 'effort' | 'pulse', load, ...the numbers behind it }.
 * before: fitness and fatigue at the end of the day before; after: at the end of this day (rounded to 0.1);
 * shown: the same in whole numbers, as the page shows them («Form −7 = Fitness 30 − Müdigkeit 37»).
 */
export function explainDay(acts = [], opts = {}, day) {
  const items = [];
  for (const a of acts) {
    if (!a || a.day !== day) continue;
    const l = loadOf(a, opts);
    if (!l) continue;
    const item = { name: String(a.name ?? '').trim(), how: l.how, load: l.load };
    if (l.how === 'power') {
      const p = powerLoad(a, opts.ftp);
      Object.assign(item, { np: Math.round(a.wNorm), ftp: Math.round(opts.ftp), intensity: p?.intensity, hours: Math.round((a.movingS / 3600) * 100) / 100 });
      item.minutes = Math.round(a.movingS / 60);
    } else if (l.how === 'pulse') {
      Object.assign(item, { hrAvg: Math.round(a.hrAvg), minutes: Math.round(a.movingS / 60), rest: opts.rest ?? 55, max: opts.max ?? 190 });
    } else {
      item.effort = Math.round(a.effort);
    }
    items.push(item);
  }
  const loads = dayLoads(acts, opts);
  const [prev, cur] = formSeries(loads, addDays(day, -1), day);
  return {
    day,
    items,
    load: cur.load,
    before: { fit: prev.fit, fat: prev.fat },
    kFit: K_FIT,
    kFat: K_FAT,
    after: { fit: cur.fit, fat: cur.fat, form: cur.form },
    shown: shownForm(cur), // the whole numbers the page shows above the curve
  };
}

/** The same step as the page shows it: mean + (load − mean) × k, rounded to 0.1. */
export const step = (mean, load, k) => r1(mean + (load - mean) * k);

// «Time spans to try» (Lernprojekt, option b): the same calculation with other numbers of days, only to look at.
export const SPAN_MIN = 3;
export const SPAN_MAX = 120;
export const DEFAULT_SPANS = { fit: FIT_DAYS, fat: FAT_DAYS };
/** A time span in whole days between SPAN_MIN and SPAN_MAX; anything else (empty, text) falls back to `dflt`. */
export const cleanSpan = (v, dflt) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && v !== '' && v != null ? Math.min(SPAN_MAX, Math.max(SPAN_MIN, n)) : dflt;
};

/**
 * The last `n` days up to `day`: [{ day, load, standard, own }] with the form of the app (42 and 7 days) next to the form with
 * `spans` ({ fit, fat }). Both come from formSeries, so with the default spans the two columns are equal.
 */
export function trySpans(acts = [], opts = {}, day, spans = DEFAULT_SPANS, n = 7) {
  const loads = dayLoads(acts, opts);
  const from = addDays(day, -(n - 1));
  const std = formSeries(loads, from, day);
  const own = formSeries(loads, from, day, 120, spans);
  return std.map((r, i) => ({ day: r.day, load: r.load, standard: r.form, own: own[i].form }));
}
