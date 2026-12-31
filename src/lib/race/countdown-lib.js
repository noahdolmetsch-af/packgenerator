/**
 * «Velo-Countdown» (Ziel 6, Noah 27.10.2026 «1a»: idea 3 of the ultra analysis): what to do with the bike
 * 8, 6, 4, 3 … weeks before a race, as your own list per race (stored.countdown = [{ id, text, weeks, done }]).
 * Until you change something the suggestions show (English keys for t()); your own words never go
 * through t(). Pure functions; tested in tests/race-countdown.test.js.
 */
// own small date helpers (calendar days, like race.js), so this file has no imports and e2e specs can read it
const addDay = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** The step «Bike service in the shop»: its tick offers the workshop visit (BikeCountdown.svelte). */
export const SHOP_STEP = 'cd-shop';

/** The suggestions: a few steps from the paper check (sheet 1 B and F) and the learnings of long races. */
export const STEPS = [
  { id: 'cd-parts', weeks: 8, text: 'New parts on now (tyres, chain, bags, mounts), so you ride them in' },
  { id: 'cd-freeze', weeks: 6, text: 'Nothing changes from now: bike, bags, luggage, lights and mounts stay as they are' },
  { id: 'cd-night', weeks: 4, text: 'Lights, power bank and bike computer: test them for a whole night' },
  { id: SHOP_STEP, weeks: 3, text: 'Bike service in the shop (no new parts, no new position)' },
  { id: 'cd-test', weeks: 2, text: 'Ride it in with everything mounted: all bags, lights, bike computer' },
  { id: 'cd-pads', weeks: 2, text: 'Top up the sealant, look at the brake pads' },
  { id: 'cd-track', weeks: 1, text: 'Track on the bike computer, clean and oil the chain' },
];

const weeksOf = (w) => Math.max(0, Math.min(52, Math.round(Number(w) || 0)));

/** Your list, or the suggestions (translated with t) while nothing is saved. */
export function stepsOf(stored = {}, t = (x) => x) {
  const base = Array.isArray(stored?.countdown) ? stored.countdown : STEPS.map((s) => ({ ...s, text: t(s.text), done: false }));
  return base.map((r) => ({ id: r.id, text: String(r.text ?? ''), weeks: weeksOf(r.weeks), done: r.done === true }));
}

/** Days from `today` to `day` (calendar days; negative when `day` has passed). */
export const daysTo = (today, day) => daysBetween(today, day);

/** The day a step is due: the race day minus its weeks (calendar days). null without a race day. */
export const dueOf = (raceDay, weeks) => (raceDay ? addDay(raceDay, -7 * weeksOf(weeks)) : null);

/**
 * A race entered late (La-Gloria-Klicktest 29.12.2026, Noah «5a»): a day that lay before the race was put into the app
 * was never missed. `since` is the day it was put in (local day of trip.createdAt, '' when unknown); such a day
 * counts «from today» (the day moves to `today`), a later day that has passed stays late.
 */
export const sinceOf = (createdAt, localDay) => (createdAt && Number.isFinite(Date.parse(createdAt)) ? localDay(new Date(createdAt)) : '');
export const shiftedDue = (due, since, today) => (due && since && due < since && due < today ? today : due);
export const isShifted = (due, since, today) => !!due && !!since && due < since && due < today;

/**
 * Where a step stands today: 'done', 'late' (its day has passed), 'now' (due within 7 days),
 * 'later', or 'open' without a race day.
 */
export function stateOf(step, raceDay, today, since = '') {
  if (step.done) return 'done';
  const due = shiftedDue(dueOf(raceDay, step.weeks), since, today);
  if (!due) return 'open';
  const d = daysBetween(today, due);
  return d < 0 ? 'late' : d <= 7 ? 'now' : 'later';
}

/** The count for the head: { done, of, late, now }. */
export function summary(steps, raceDay, today, since = '') {
  const st = steps.map((s) => stateOf(s, raceDay, today, since));
  return { done: st.filter((x) => x === 'done').length, of: steps.length, late: st.filter((x) => x === 'late').length, now: st.filter((x) => x === 'now').length };
}
