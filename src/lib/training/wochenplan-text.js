/**
 * «Wochenplan» part 2 (Noah 09.11.2026): the words of the planner. The planner (wochenplan.js) gives codes and numbers,
 * never texts; this file says what each code is called. The tables hold the English texts, the page passes them
 * through t(); the German is in src/lib/i18n/de/wochenplan.js. Pure; tested in tests/wochenplan-seite.test.js.
 */
import { dauer } from '../dauer.js';

/** The name of a unit (goal types and the units the planner adds on its own). */
export const UNIT_NAME = {
  hockey: 'Ice hockey',
  tennis: 'Tennis',
  yoga: 'Yoga in the studio',
  gym: 'Gym',
  sauna: 'Sauna at the gym',
  rest: 'Rest block',
  bikeOut: 'Bike outdoors',
  bikeIn: 'Bike indoors',
  runOut: 'Run outdoors',
  runIn: 'Treadmill at the gym',
  mini: 'Mini workout',
  ski: 'Ski tour',
  tp: 'TrainingPeaks',
  med: 'Meditation',
  stretch: 'Stretching',
};

/** One line under the name of a goal: what a unit is, in words. */
export const UNIT_HINT = {
  sauna: 'after a gym session',
  rest: 'a whole morning or afternoon, does not count for the hours',
  mini: 'fills the gaps',
};

/** The load of a day, as the pill on the day says it. */
export const LOAD_WORD = { H: 'hard|day', M: 'medium|day', L: 'easy|day', F: 'free|day' };

/** Notes of the planner: what it changed on its own. `n` is one note of planWeek().notes. */
export const NOTE_TEXT = {
  'sauna-needs-gym': 'The sauna goes after a gym session. With no gym unit it has no place.',
  'sauna-no-room': 'No room for the sauna after the gym on {day}.',
  'med-skipped': 'No room for meditation on {day}.',
  'bike-hours': 'Cycling outdoors adds up to {h} h this week.',
  'ski-drops': 'In a ski tour week the tour replaces «{type}».',
  'ski-day-taken': 'The ski tour takes {day}: «{type}» on that day does not take place.',
  'tp-in': 'TrainingPeaks brings {h} h this week. They count towards your hours; the plan only adds the rest.',
  'tp-replaces': 'Replaced by TrainingPeaks: {n} × «{type}».',
  'tpl-in': 'Your training plan brings {h} h this week. They count towards your hours; the plan only adds the rest.',
  'tpl-replaces': 'Replaced by your training plan: {n} × «{type}».',
  'tpl-over': 'Your training plan alone is above your {h} h. Nothing else in the plan is taken away.',
  'tp-rest': 'TrainingPeaks has a free day on {day}: the plan puts nothing else there.',
  'team-in': 'This week the ice hockey comes from your team calendar. The plan adds none of its own.',
  'team-none': 'Your team calendar has no date this week: no ice hockey.',
  'soll-cut': 'To stay near your {h} h this week, {n} × «{type}» is left out.',
  'soll-over': 'With TrainingPeaks and team dates this week is still about {m} h above your {h} h. Below you can set your own goal for such weeks.',
  'soll-over-own': 'With TrainingPeaks and team dates this week is still about {m} h above your goal of {h} h for such weeks.',
  'tp-over': 'TrainingPeaks alone is above your {h} h. Nothing else in the plan is taken away.',
  'focus-hit': 'Focus intervals: the hard bike units are intervals, the rest stays easy.',
  'focus-hit-tp': 'Focus intervals: TrainingPeaks brings the bike sessions this week, the plan only adds what is missing.',
  'focus-hit-none': 'Focus intervals: no bike unit fits this week.',
  'focus-kraft': 'Focus strength: {n} gym sessions, the bike stays easy.',
  'focus-kraft-none': 'Focus strength: there is no room for more gym sessions this week.',
  'focus-swap': 'To make room, {n} × «{type}» is left out.',
  'wish-missed': 'A wish for «{type}» did not fit this week (busy, a free day or the ski tour): the plan took the best other place.',
};

/** Warnings of the planner: what does not fit. `w` is one warning of planWeek().warnings. */
export const WARN_TEXT = {
  'hard-run': 'Three hard days in a row, up to {day}.',
  'too-many': '{n} units on {day}, three are the most.',
  'no-free-half': 'No half day stays free this week.',
  'no-room': 'There is no room for «{type}» this week.',
  overlap: '«{a}» and «{b}» overlap on {day}.',
};

/**
 * «Why here?» (part 4): what the planner's reason code (`unit.why`) says. Returns { text, a?, b? }; text goes through t(),
 * a and b are further English texts for the placeholders {a} and {b}. An unknown code gives the plain «best free place».
 */
export function whyOf(why) {
  const key = why?.key;
  if (key === 'best') {
    const reasons = [why.empty && 'the day was still empty', why.calm && 'no hard day is next to it'].filter(Boolean);
    if (reasons.length === 2) return { text: 'Here, because {a} and {b}.', a: reasons[0], b: reasons[1] };
    if (reasons.length === 1) return { text: 'Here, because {a}.', a: reasons[0] };
    return { text: 'The best free place.' };
  }
  if (key === 'intervals') return { text: why.calm ? 'Intervals here, because no hard day is next to it.' : 'Intervals here, because it is the calmest place.' };
  if (key === 'ski') return { text: why.sunday ? 'The ski tour is on Sunday, because the ice hockey is on Saturday.' : 'The ski tour is on {day}.' };
  return { text: WHY_TEXT[key] ?? 'The best free place.' };
}
const WHY_TEXT = {
  fixed: 'A fixed day you chose.',
  pinned: 'Moved by you.',
  carried: 'Like last week: you moved it then, so it is proposed here again.',
  wish: 'Your wish: the place was free.',
  rest: 'Before or after a hard day, on a day with little else.',
  'after-gym': 'Right after the gym.',
  'stretch-after': 'Right after the unit.',
  'earlier-yoga': 'Earlier, because yoga is already at 7.',
  rain: 'Rain week: indoors instead of outdoors.',
};
export const WHY_KEYS = ['best', 'intervals', 'ski', ...Object.keys(WHY_TEXT)];

/** The four parts of a day the window of a slot offers as one tap, with the start time each stands for. */
export const TIME_PARTS = [
  { t: '08:00', name: 'Morning' },
  { t: '12:30', name: 'Midday' },
  { t: '16:00', name: 'Afternoon' },
  { t: '19:00', name: 'Evening' },
];

/** The start times offered for a unit: every half hour from 06:00 to 21:30, plus the current one when it falls between. */
export function timeChoices(current) {
  const out = [];
  for (let m = 360; m <= 1290; m += 30) out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  if (current && !out.includes(current)) out.push(current);
  return out.sort();
}

/** Minutes as H:MM, e.g. 1:20 or 0:10 (Noah «2a» 04.12.2026: one way to write hours on Training › Woche; «Std» stands after it in the text). */
export const hmOf = (mins) => dauer(mins); // Noah «2a» 07.12.2026: «7 h 05» / «34 min», one writing for all durations (src/lib/dauer.js)

/** A length as the page writes it: always H:MM with «Std» (the text '{h} h|plan'), never «45 min» or «1.7 h». */
export function lengthOf(mins) {
  return { text: '{h} h|plan', vars: { h: hmOf(mins) } };
}

/**
 * The minutes «about {m} h above your goal» names. The page shows «Plan: 13 h 55 of 6 h» from the real units of the week; the sentence
 * must come from the same two numbers, not from the planner's own estimate (which said 8.1 h next to 7 h 55 above, Widersprüche-Jagd Runde 5).
 * note: the note of the planner; allMins: the plan of the week as the page counts it; goalMins: the hours goal in minutes.
 */
export function overMins(note, allMins, goalMins) {
  if (note?.key === 'soll-over' && Number.isFinite(allMins) && Number.isFinite(goalMins) && allMins > goalMins) return Math.round(allMins - goalMins);
  return note?.mins ?? 0;
}

/** Hours with one decimal: 12.5 (for sums and bars, not for text). */
export const hoursOf = (mins) => Math.round(mins / 6) / 10;

/** Share of the hours goal reached by the plan, 0 to 100. */
export const reachedPct = (mins, hours) => Math.min(100, Math.round((mins / 60 / Math.max(1, hours)) * 100));

/** A Monday in the middle of a season, for showing the plan of the other season (no date is shown with it). */
export const EXAMPLE_MONDAY = { winter: '2027-01-04', summer: '2027-05-03' };
