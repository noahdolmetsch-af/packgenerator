/**
 * «Tageslage» (Noah 29.11.2026, «Für heute»): the ONE calculation of what a day asks for. Pure: no clock, no database, every
 * function gets its day. It is used by the card «Für heute» on Heute (today, or tomorrow in the evening), by the card «Gestern»
 * (its tip) and, later, by Abenteuer «Diese Woche passt» (one call per day of the week).
 *
 *   tageslage({ day, hour, level, mut, passt, azm, hfv, dry, dryNext, ruf, plan, planNext, tourNext })
 *     → { day, phase, base, level, shift: { mut, learned }, card, plan, clash }
 *
 * level: 'rest' | 'easy' | 'normal' | 'hard' (readiness().level) or null without values.
 * mut:   the slider in «Warum?»: 'careful' (one step calmer), 'normal', 'bold' (one step more).
 * passt: what «Passt nicht» noted on this device [{ day, reason }]; two «too much» in 7 days make the card one step calmer,
 *        two «too little» one step more. Nothing leaves the device.
 * Observation, never a verdict: the card says what fits, you decide.
 */
import { tagesSatz, WET } from '../home/tagessatz.js';
import { shiftDays } from '../daymath.js';

export const LEVELS = ['rest', 'easy', 'normal', 'hard'];
export const MUTS = ['careful', 'normal', 'bold'];
/** The reasons of «Passt nicht»; only 'hard' and 'easy' teach the card, the others only put it away for the day. */
export const REASONS = ['hard', 'easy', 'time', 'weather', 'other', 'ok'];
export const LEARN_DAYS = 7;
export const LEARN_MIN = 2;
/** From this hour the card looks to tomorrow, from the second one it is gone (Noah 29.11.2026 «2a»). */
export const EVENING_FROM = 18;
export const GONE_FROM = 22;
/** A planned session at this zone or above is a hard one. */
export const HARD_ZONE = 3;

export const mutOf = (v) => (MUTS.includes(v) ? v : 'normal');

/** One step calmer (-1) or more (+1); rest stays rest only when it cannot go lower, and «bold» never skips from rest to normal. */
export function shiftLevel(level, step) {
  const i = LEVELS.indexOf(level);
  if (i < 0 || !step) return level ?? null;
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i + step))];
}

/**
 * What the notes of the last week teach: -1 (calmer), 0 or +1. A note «Passt nicht» (too much / too little) pushes, a note «Hat gepasst»
 * (reason 'ok', Lern-Paket Stufe 2, Noah «2a» 05.12.2026) pushes back: each one takes one note of each kind away. Without «Hat gepasst» the result is
 * the same as before.
 */
export function learnedShift(passt = [], day) {
  const from = shiftDays(day, -LEARN_DAYS);
  const recent = passt.filter((p) => p?.day > from && p.day <= day);
  const ok = recent.filter((p) => p.reason === 'ok').length;
  const hard = Math.max(0, recent.filter((p) => p.reason === 'hard').length - ok);
  const easy = Math.max(0, recent.filter((p) => p.reason === 'easy').length - ok);
  if (hard >= LEARN_MIN && hard > easy) return -1;
  if (easy >= LEARN_MIN && easy > hard) return 1;
  return 0;
}

/** How often the card fitted: { ok, total } over the last `days` days (the notes of «Hat gepasst» against all notes, one per day). */
export function fitRate(passt = [], day, days = 14) {
  const from = shiftDays(day, -days);
  const recent = passt.filter((p) => p?.day > from && p.day <= day);
  return { ok: recent.filter((p) => p.reason === 'ok').length, total: recent.length };
}

/** 'today' until 18:00, 'tomorrow' until 22:00, then 'gone' (also at night, until 05:00). */
export const phaseOf = (hour) => (hour >= GONE_FROM || hour < 5 ? 'gone' : hour >= EVENING_FROM ? 'tomorrow' : 'today');

/** The first planned session of the day that is not ticked yet and no free day; null without one. */
export const openPlan = (sessions = [], day) => {
  const s = sessions.filter((x) => x?.day === day && !x.rest && !x.done && x.mins > 0).sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'))[0];
  return s ? { id: s.id, name: s.name || '', kind: s.kind, mins: s.mins, zone: s.zone ?? null, hard: (s.zone ?? 0) >= HARD_ZONE } : null;
};

const STEADY = { kind: 'steady', text: 'Nothing stands out today: go as planned.', href: '#/week', title: 'Go as planned', body: 'Nothing stands out today.', mainLabel: 'Show the week', mainHref: '#/week' };

/** Tomorrow (from 18:00): the plan of tomorrow, else the weather of tomorrow. Only what is known: the body of tomorrow is not. */
function morgen({ plan, dryNext, tour }) {
  // a tour day beats the weather and the open day (Noah «2a» 08.12.2026): the tour is what tomorrow is about
  if (tour) return { kind: 'next-tour', title: 'Tomorrow: {name}', body: tour.n === 1 ? 'The tour starts tomorrow.' : 'Day {n} of {m} of your tour.', vars: { name: tour.title || 'Tour', n: tour.n, m: tour.m }, mainLabel: 'Open the tour', mainHref: `#/trips/pfad?t=${encodeURIComponent(tour.id)}`, text: 'Tomorrow is a tour day.', href: `#/trips/pfad?t=${encodeURIComponent(tour.id)}` };
  if (plan) return { kind: 'next-plan', title: 'Tomorrow: {name}', body: plan.hard ? 'A hard session is planned. Sleep well tonight.' : 'A calm session is planned.', vars: { name: plan.name || `${plan.mins} min` }, mainLabel: 'Show the week', mainHref: '#/week', text: 'Tomorrow is planned.', href: '#/week' };
  if (dryNext === true) return { kind: 'next-dry', title: 'Tomorrow looks dry', body: 'A good day to ride or walk. Nothing is planned yet.', mainLabel: 'Tour suggestions', mainHref: '#/trips/vorschlaege', text: 'Tomorrow looks dry.', href: '#/trips/vorschlaege' };
  if (dryNext === false) return { kind: 'next-wet', title: 'Tomorrow it rains', body: 'Plan something inside, or tomorrow is your day.', mainLabel: 'Show the week', mainHref: '#/week', text: 'Tomorrow it rains.', href: '#/week' };
  return { kind: 'next-open', title: 'Tomorrow is open', body: 'Nothing is planned yet.', mainLabel: 'Show the week', mainHref: '#/week', text: 'Tomorrow is open.', href: '#/week' };
}

/**
 * «Ruhe» (Noah 19.12.2026 «1a 2a 3a 4b 5b», ruhe/anlass.js): on a day with a clear reason for calm the card names a few minutes of calm
 * instead; the exercise and its sentence are filled in by the card (ruhe/uebung.js). In the evening only the evening before a tour.
 */
export const ruheCard = (ruhe, phase) => ({ kind: 'ruhe', ruhe, text: 'A few minutes of calm fit today.', href: '#/flow/act/meditation', title: phase === 'tomorrow' ? 'Tonight: {n} minutes of calm' : 'Today: {n} minutes of calm' });

export function tageslage({ day, hour = 12, level = null, mut = 'normal', passt = [], azm = null, hfv = false, dry = null, dryNext = null, ruf = null, plan = [], planNext = [], tourNext = null, ruhe = null } = {}) {
  const phase = phaseOf(hour);
  const stepMut = mutOf(mut) === 'careful' ? -1 : mutOf(mut) === 'bold' ? 1 : 0;
  const stepLearned = learnedShift(passt, day);
  const shifted = level ? shiftLevel(level, Math.max(-1, Math.min(1, stepMut + stepLearned))) : null;
  const mine = openPlan(plan, day);
  const base = { day, phase, base: level, level: shifted, shift: { mut: stepMut, learned: stepLearned }, plan: mine, clash: false };
  if (phase === 'gone') return { ...base, card: null };
  if (ruhe && (phase === 'today' || ruhe.kind === 'tour')) return { ...base, card: ruheCard(ruhe, phase) };
  if (phase === 'tomorrow') return { ...base, card: morgen({ plan: openPlan(planNext, shiftDays(day, 1)), dryNext, tour: tourNext }) };
  // 4a: on a wet or tired day there is always something concrete; a day with no value or nothing special is «go as planned»
  const card = tagesSatz({ level: shifted, azm, hfv, dry, ruf }) ?? (dry === false ? WET : STEADY);
  return { ...base, card, clash: !!mine?.hard && (shifted === 'rest' || shifted === 'easy') };
}

/** The tip of «Gestern» from the same level: 'easy' when the card asks for calm, else null (the card decides «move» or «steady» itself). */
export const tipOfLevel = (level) => (level === 'rest' || level === 'easy' ? 'easy' : null);
