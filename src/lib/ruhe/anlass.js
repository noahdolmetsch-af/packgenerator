/**
 * «Meditation merkt, wann Ruhe guttut» (Noah 19.12.2026 «1a 2a 3a 4b 5b», docs/decisions/ruhe-vorschlag.md): the ONE rule for a day on which
 * a few minutes of calm fit. Only clear signs count (1a), because a plain «under your usual range» would come on every second day:
 *   night  the night sleep is under your usual range and at least SLEEP_UNDER minutes under its middle
 *   hrv    the HRV is under your usual range and at least HRV_UNDER of its middle lower
 *   pulse  the resting pulse is over your usual range and at least RHR_OVER beats over its middle
 *   (two of night, HRV and pulse outside your usual range together count too, even when neither is that far)
 *   akku   today's battery, mood or satisfaction is low (lowToday of wohl.js, the same rule as the meditation page)
 *   week   the zone minutes of the last 7 days are at least WEEK_OVER % over the 4 weeks before (loadHint of bodyhints.js)
 *   tour   from 18:00, the evening before a tour (2a)
 * Your usual range is the one of «Für heute» (recoveryParts in form.js, the span of auswerten/normal.js): the middle half of your 12 months.
 * At most PER_WEEK days in 7 (1a), never on a day with a meditation, never a verdict. Pure; tests/ruhe.test.js.
 *
 * The record (settings key `ruhe`, in every backup and in the sync): { days: [{ day, kind, ex }] }: the days the card named calm, with the
 * reason and the exercise it named last (ex: a template id). The exercise learns from them (uebung.js).
 */
import { shiftDays } from '../daymath.js';

export const RUHE_KEY = 'ruhe';
/** At most this many days with a suggestion in 7 days (Noah «1a» 19.12.2026). */
export const PER_WEEK = 2;
export const SLEEP_UNDER = 90;
export const HRV_UNDER = 0.2;
export const RHR_OVER = 5;
export const WEEK_OVER = 50;
/** The days kept in the record (enough to learn over a year). */
export const KEEP = 400;
/** The reasons in their order: the body first, then the answers, the week, the evening before a tour. */
export const KINDS = ['night', 'hrv', 'pulse', 'akku', 'week', 'tour'];

/** The answers to «Hat es geholfen?» (Noah «4b»). */
export const HELPED = ['yes', 'no'];
const isDay = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const fin = (n) => (Number.isFinite(Number(n)) && n !== null && n !== '' ? Number(n) : null);

/** The stored record made safe: { days: [{ day, kind, ex, helped? }] }, newest last, one row per day (helped: 'yes' | 'no', the answer of the next morning). */
export function ruheOf(v) {
  const list = Array.isArray(v?.days) ? v.days : [];
  const by = new Map();
  for (const d of list) if (d && isDay(d.day) && KINDS.includes(d.kind)) by.set(d.day, { day: d.day, kind: d.kind, ex: typeof d.ex === 'string' && d.ex ? d.ex.slice(0, 80) : null, ...(HELPED.includes(d.helped) ? { helped: d.helped } : {}) });
  return { days: [...by.values()].sort((a, b) => a.day.localeCompare(b.day)).slice(-KEEP) };
}

/** The row of a day, or null. */
export const dayIn = (rec, day) => ruheOf(rec).days.find((d) => d.day === day) ?? null;

/** Days with a suggestion in the 6 days before `today` (today itself does not count against today). */
export function shownBefore(rec, today) {
  const from = shiftDays(today, -(7 - 1));
  return ruheOf(rec).days.filter((d) => d.day >= from && d.day < today).length;
}

/** Note the day (or change its exercise): a new record. */
export function markDay(rec, day, kind, ex = null) {
  const r = ruheOf(rec);
  const old = r.days.find((d) => d.day === day);
  return ruheOf({ days: [...r.days.filter((d) => d.day !== day), { ...(old?.helped ? { helped: old.helped } : {}), day, kind, ex }] });
}

/**
 * «Hat es geholfen?» (Noah «4b» 19.12.2026): the morning after a calm day the card asks once. → yesterday's row when it has no answer yet, else null.
 * Whether a session happened that day decides the caller (only then the question comes).
 */
export function helpAsk(rec, today) {
  const d = dayIn(rec, shiftDays(today, -1));
  return d && !d.helped ? d : null;
}

/** Note the answer of the morning after: a new record (a day not in the record stays as it is). */
export function noteHelped(rec, day, helped) {
  const r = ruheOf(rec);
  if (!HELPED.includes(helped) || !r.days.some((d) => d.day === day)) return r;
  return ruheOf({ days: r.days.map((d) => (d.day === day ? { ...d, helped } : d)) });
}

/** Which body values stand out: { strong: [kinds], soft: [kinds] } from the parts of «Für heute» ({ key, v, span: { lo, hi, median } }). */
export function bodySigns(parts = []) {
  const strong = [];
  const soft = [];
  const of = (k) => parts.find((p) => p?.key === k && p.span && fin(p.v) != null) ?? null;
  const s = of('sleep');
  if (s && s.v < s.span.lo) {
    soft.push('night');
    if (s.span.median - s.v >= SLEEP_UNDER) strong.push('night');
  }
  const h = of('hrv');
  if (h && h.v < h.span.lo) {
    soft.push('hrv');
    if (h.span.median > 0 && h.span.median - h.v >= h.span.median * HRV_UNDER) strong.push('hrv');
  }
  const r = of('rhr');
  if (r && r.v > r.span.hi) {
    soft.push('pulse');
    if (r.v - r.span.median >= RHR_OVER) strong.push('pulse');
  }
  return { strong, soft };
}

/**
 * The reason for calm today, or null.
 *   today: YYYY-MM-DD; phase: 'today' | 'tomorrow' | 'gone' (tageslage.js phaseOf); parts: ready.parts of «Für heute»;
 *   low: lowToday() of today's answers (true / false / null); azm: loadHint() or null; tour: a tour tomorrow (tour-morgen.js tourOfDay) or null;
 *   medToday: a meditation is already done today; rec: the stored record.
 * → { kind, reasons: [kinds of the body that stand out, at most two], kept } (kept: the day was named before, it stays the same all day).
 */
export function ruheAnlass({ today, phase = 'today', parts = [], low = null, azm = null, tour = null, medToday = false, rec = null } = {}) {
  if (!isDay(today) || medToday || phase === 'gone') return null;
  const before = dayIn(rec, today);
  if (before) {
    // the same reason all day; the second body value that stands out is still named next to it
    const body = ['night', 'hrv', 'pulse'].includes(before.kind) ? [before.kind, ...bodySigns(parts).soft.filter((k) => k !== before.kind)].slice(0, 2) : [];
    return { kind: before.kind, reasons: body, kept: true };
  }
  if (shownBefore(rec, today) >= PER_WEEK) return null;
  if (phase === 'tomorrow') return tour ? { kind: 'tour', reasons: [], kept: false } : null;
  const { strong, soft } = bodySigns(parts);
  if (strong.length || soft.length >= 2) {
    const first = strong[0] ?? soft[0];
    const reasons = [first, ...soft.filter((k) => k !== first)].slice(0, 2);
    return { kind: first, reasons, kept: false };
  }
  if (low === true) return { kind: 'akku', reasons: [], kept: false };
  if (azm?.dir > 0 && azm.pct >= WEEK_OVER) return { kind: 'week', reasons: [], kept: false };
  return null;
}
