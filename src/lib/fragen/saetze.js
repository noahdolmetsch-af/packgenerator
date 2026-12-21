/**
 * The words of the page «Fragen» (see src/pages/Fragen.svelte): the question, its group, the answer in one sentence with the
 * number and its unit, the limit under it, how it was counted («Why?»), the way on («More about this») and what a question
 * without enough data still needs. Nothing is calculated here: the numbers come from `answerOf` (fragen.js). The page and the
 * assistant (#/assistent) show the same words.
 */
import { numHref } from '../analyse/zahlweg.js';
import { MIN_VALUES } from '../analyse/signals.js';
import { tripPageHref } from '../analyse/tourliste.js';
import { shown } from '../messwerte.js';
import { MIN_SIDE, MIN_NIGHTS, MIN_AFTER } from './fragen.js';
import { t, tn, num } from '../i18n.svelte.js';

const n1 = (v) => num(Math.round(v * 10) / 10);
const hours = (v) => shown('sleep', v, num);
const signed = (v, f) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${f(Math.abs(v))}`;

/** The names of the six groups (the question of the group) and the question itself. */
export const GROUP = {
  body: () => t('How am I doing?'),
  ride: () => t('How do I ride?'),
  tour: () => t('How did the tour go?'),
  together: () => t('What goes together?'),
  bike: () => t('Bike and gear'),
  develop: () => t('How am I developing?'),
};
export const ASK = {
  koerper: () => t('Is my resting pulse in my usual range?'),
  tempo: () => t('Am I getting faster?'),
  tour: () => t('How was I before and after my last tour?'),
  zusammen: () => t('Do I sleep shorter after a day with a ride?'),
  velo: () => t('What is due on my bikes?'),
  jahr: () => t('How is this year against last year?'),
};

/** The answer in one sentence (a number with its unit inside). */
export function sentence(key, a) {
  switch (key) {
    case 'koerper': {
      if (a.state === 'few') return t('Too few days with a resting pulse for a statement: {n} of {need}.', { n: a.n, need: a.need });
      const range = { low: num(Math.round(a.low)), high: num(Math.round(a.high)) };
      const main = a.run
        ? a.run.side === 'above'
          ? tn(a.run.n, 'Your resting pulse has been above your usual for {n} day ({low} to {high} bpm).', 'Your resting pulse has been above your usual for {n} days ({low} to {high} bpm).', range)
          : tn(a.run.n, 'Your resting pulse has been below your usual for {n} day ({low} to {high} bpm).', 'Your resting pulse has been below your usual for {n} days ({low} to {high} bpm).', range)
        : a.mean7 != null
          ? t('Your resting pulse is in your usual range ({low} to {high} bpm); the last 7 days average {mean} bpm.', { ...range, mean: n1(a.mean7) })
          : t('Your resting pulse is in your usual range ({low} to {high} bpm).', range);
      return a.sleep7 != null ? `${main} ${t('Sleep over the last 7 days: {h} on average.', { h: hours(a.sleep7) })}` : main;
    }
    case 'tempo': {
      if (a.state === 'few') return t('Too few rides for a statement: {a} days with a speed in the last 90 days, {b} in the 90 days before; {need} are needed on each side.', { a: a.nNow, b: a.nPrev, need: a.need });
      if (Math.abs(a.diff) < 0.1) return t('In the last 90 days you ride about as fast as in the 90 days before ({v} km/h).', { v: n1(a.now) });
      return a.diff > 0
        ? t('In the last 90 days you ride {d} km/h faster on average than in the 90 days before.', { d: n1(a.diff) })
        : t('In the last 90 days you ride {d} km/h slower on average than in the 90 days before.', { d: n1(-a.diff) });
    }
    case 'tour': {
      if (a.state === 'few') {
        if (a.why === 'none') return t('No finished tour yet. After your first tour this shows how you slept and how your resting pulse was before and after.');
        if (a.why === 'recent') return t('The tour «{name}» ended only a short while ago: fewer than {n} days after it, too few for a statement.', { name: a.name, n: MIN_AFTER });
        return t('For the tour «{name}» there are no sleep or resting pulse values before and after it.', { name: a.name });
      }
      const parts = [];
      if (a.sleep) parts.push(t('sleep {a} → {b}', { a: hours(a.sleep.before), b: hours(a.sleep.after) }));
      if (a.rhr) parts.push(t('resting pulse {a} → {b} bpm', { a: n1(a.rhr.before), b: n1(a.rhr.after) }));
      return t('Before and after «{name}» (7 days before the start, the days after the end): {parts}.', { name: a.name, parts: parts.join(', ') });
    }
    case 'zusammen': {
      if (a.state === 'few') return t('Too few nights for a statement: {a} after a ride day and {b} after other days, {need} are needed on each side.', { a: a.nAfter, b: a.nOther, need: a.need });
      const both = { a: hours(a.after), b: hours(a.other) };
      if (Math.abs(a.diff) < 5) return t('After days with a ride you sleep about as long as after other days ({a} against {b}).', both);
      const d = hours(Math.abs(a.diff));
      return a.diff < 0 ? t('After days with a ride you sleep {d} shorter on average ({a} against {b}).', { d, ...both }) : t('After days with a ride you sleep {d} longer on average ({a} against {b}).', { d, ...both });
    }
    case 'velo': {
      if (a.state === 'few') return t('No bike yet. Add a bike and the app tells you what is due.');
      if (!a.total) return tn(a.n, 'Nothing is due on your bike.', 'Nothing is due on your {n} bikes.');
      return t('Due: {list}.', { list: a.due.map((b) => `«${b.name}»: ${b.due.join(', ')}`).join('; ') });
    }
    case 'jahr': {
      if (a.state === 'few') return t('Too few rides for a comparison: {a} days with a ride this year, {b} last year up to the same date; {need} are needed on each side.', { a: a.nNow, b: a.nPrev, need: a.need });
      return t('By bike this year {now} km so far, last year on the same date {prev} km ({diff} km).', { now: num(Math.round(a.now)), prev: num(Math.round(a.prev)), diff: signed(a.diff, (v) => num(Math.round(v))) });
    }
    default:
      return '';
  }
}

/** The limit under the answer: always «observation», plus the amount of data behind it. */
export function limit(key, a) {
  if (a.state === 'few') return t('Nothing is guessed. The question answers itself as soon as there is enough data.');
  switch (key) {
    case 'koerper':
      return t('Observation, not a cause. {n} days with a value; your usual is the middle half of the last 12 months, like on Stand.', { n: a.n });
    case 'tempo':
      return t('Observation, not a cause. Routes and kinds of ride (road, gravel, mountain bike) can differ. {a} against {b} days with a ride.', { a: a.nNow, b: a.nPrev });
    case 'tour':
      return a.tours < 5 ? tn(a.tours, 'Observation. With {n} tour this is not yet a pattern.', 'Observation. With {n} tours this is not yet a pattern.') : t('Observation, not a cause. The days after the end that are lived so far: {n}.', { n: a.afterDays });
    case 'zusammen':
      return t('Observation, not a cause. {a} against {b} nights of the last 4 months.', { a: a.nAfter, b: a.nOther });
    case 'velo':
      return t('Only parts whose last service you noted count. A part without a note is not guessed.');
    case 'jahr':
      return t('Observation. The same bike distance as «Reached» and the bike pages, rides once, up to the same date.');
    default:
      return '';
  }
}

/** How it was counted («Warum?»). */
export const HOW = {
  koerper: () => t('Your usual range is the middle half of your last 12 months (the 25th to the 75th percentile), the same as on Stand. «Above» or «below» means at least 3 days in a row outside it. It needs {n} days with a value.', { n: MIN_VALUES }),
  tempo: () => t('The mean of the speed of your ride days in the last 90 days against the 90 days before. It needs {n} ride days on each side.', { n: MIN_SIDE }),
  tour: () => t('The mean of sleep and resting pulse in the 7 days before the start of your last finished tour against the days after its end. It needs {n} days after the tour.', { n: MIN_AFTER }),
  zusammen: () => t('The sleep of the night after a day with distance against the night after the other days, over the last 4 months. It needs {n} nights on each side.', { n: MIN_NIGHTS }),
  velo: () => t('The care points of each bike whose interval in km is used up, from the care list of the bike.'),
  jahr: () => t('The running total of your bike distance since 1 January against the running total of last year up to the same date. It needs {n} ride days on each side.', { n: MIN_SIDE }),
};

/** Where the numbers behind an answer are («Mehr dazu»). */
export function more(key, a) {
  switch (key) {
    case 'koerper':
      return { href: numHref({ key: 'rhr' }), label: t('Resting pulse') };
    case 'tempo':
      return { href: numHref({ key: 'spd' }), label: t('Speed') };
    case 'tour':
      return a.id != null && a.state === 'ok' ? { href: tripPageHref(a.id), label: t('The tour') } : { href: '#/auswerten/analyse?tab=vergleiche', label: t('Comparisons') };
    case 'zusammen':
      return { href: '#/auswerten/analyse?tab=diagramm', label: t('Own diagram') };
    case 'velo':
      return { href: '#/bikes?tab=care', label: t('Bike care') };
    case 'jahr':
      return { href: numHref({ key: 'kmAll', range: 'y' }), label: t('Distance') };
    default:
      return null;
  }
}

/** What a question still needs before it answers («Braucht noch 5 Fahrtage»): the shorter side counts. */
export function need(key, a) {
  const left = (have, want) => Math.max(1, want - have);
  switch (key) {
    case 'koerper':
      return tn(left(a.n, a.need), 'Needs {n} more day with a resting pulse', 'Needs {n} more days with a resting pulse');
    case 'tempo':
    case 'jahr':
      return tn(left(Math.min(a.nNow, a.nPrev), a.need), 'Needs {n} more day with a ride', 'Needs {n} more days with a ride');
    case 'zusammen':
      return tn(left(Math.min(a.nAfter, a.nOther), a.need), 'Needs {n} more night with a value', 'Needs {n} more nights with a value');
    case 'tour':
      return a.why === 'none' ? t('Needs a finished tour') : a.why === 'recent' ? t('Needs a few more days after the tour') : t('Needs sleep or resting pulse values around the tour');
    case 'velo':
      return t('Needs a bike');
    default:
      return '';
  }
}
