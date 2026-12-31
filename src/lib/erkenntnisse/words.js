import { dauer } from '../dauer.js';

/** Values that are hours (sleep, sunshine, daylight) are written like every time of the app: «5 h 30», never «5.5 h» (dauer.js). */
const HOURS = new Set(['sleepH', 'sunH', 'lightH', 'work']);
export const isHours = (key) => HOURS.has(key);
/** A value of `key` as the page writes it: hours through dauer(), the rest through the caller's number format. */
export const valOf = (v, key, x) => (HOURS.has(key) ? dauer(Number(x) * 60) : v(x));

/**
 * The words of an insight (shared by the page «Erkenntnisse» and the guess to test in the check, Noah 04.11.2026):
 * the sentence «On days with … your mood was … on average, otherwise …». The caller passes its t() and number
 * format; own questions keep the text the user typed (never through t()).
 */
export function xText(t, v, ownName, key, cut) {
  if (key === 'sleepH') return t('more than {v} of sleep', { v: valOf(v, key, cut) });
  if (key === 'sleepFelt') return t('sleep felt above {v}', { v: v(cut) });
  if (key === 'km') return cut ? t('more than {v} km by bike', { v: v(cut) }) : t('a bike ride');
  if (key === 'med') return cut ? t('more than {v} min of meditation', { v: v(cut) }) : t('meditation');
  if (key === 'outdoor') return cut ? t('more than {v} min outdoors', { v: v(cut) }) : t('time outdoors');
  if (key === 'steps') return t('more than {v} steps', { v: v(Math.round(cut)) });
  if (key === 'rhr') return t('a resting pulse above {v}', { v: v(cut) });
  if (key === 'azm') return cut ? t('more than {v} active zone minutes', { v: v(cut) }) : t('active zone minutes');
  if (key === 'tmax') return t('a high above {v} degrees', { v: v(cut) });
  if (key === 'sunH') return cut ? t('more than {v} of sunshine', { v: valOf(v, key, cut) }) : t('sunshine');
  if (key === 'lightH') return t('more than {v} of daylight', { v: valOf(v, key, cut) });
  if (key === 'rainMm') return cut ? t('more than {v} mm of rain', { v: v(cut) }) : t('rain');
  if (key === 'evts') return cut ? t('more than {v} appointments', { v: v(cut) }) : t('appointments');
  if (key === 'hrv') return t('an HRV above {v}', { v: v(cut) });
  if (key === 'recov') return t('a recovery note above {v}', { v: v(cut) });
  if (key === 'work') return cut ? t('more than {v} of work', { v: valOf(v, key, cut) }) : t('work');
  if (key === 'strain') return t('a demanding day (above {v})', { v: v(cut) });
  if (key === 'eat') return t('eating well (above {v})', { v: v(cut) });
  if (key === 'late') return t('a late meal the evening before');
  if (key === 'pulsdrop') return t('a pulse drop of more than {v} beats in meditation', { v: v(cut) });
  // two things together (erkenntnisse.js COMBOS, Noah «5c» 29.12.2026): the numbers are those of COMBOS
  if (key === 'combo:rest') return t('a night of 7 hours or more and an hour outdoors');
  if (key === 'combo:hard') return t('a demanding day and a night under 6 hours');
  // own questions and activities keep the text the user typed (never through t())
  if (key.startsWith('own:')) return t('«{name}» above {v}', { name: ownName(key), v: v(cut) });
  if (key.startsWith('act:')) return ownName(key);
  return key;
}

export const Y = {
  battery: 'your battery|insight',
  mood: 'your mood|insight',
  sat: 'your satisfaction with the day|insight',
  rhr: 'your resting pulse|insight',
  sleepH: 'your sleep in hours|insight',
  sleepFelt: 'your sleep felt|insight',
  hrv: 'your HRV|insight',
  recov: 'your recovery note|insight',
  azm: 'your active zone minutes|insight',
  steps: 'your steps|insight',
  km: 'your bike km|insight',
  pulsdrop: 'the pulse drop in meditation|insight',
};

/** The short name of a value in a lever line («Akku +1.6»). */
export const SHORT = { battery: 'Battery|lever', mood: 'Mood|lever', sat: 'Satisfaction|lever', rhr: 'Resting pulse|lever', sleepH: 'Sleep|lever', sleepFelt: 'Sleep felt|lever', hrv: 'HRV|lever', recov: 'Recovery note|lever', pulsdrop: 'Pulse drop|lever' };
/** The unit that follows a difference in a lever line (hours have theirs from dauer()). */
export const UNIT = { hrv: ' ms' };

/** A signed difference: +1.6, −3 (a real minus sign); `key` writes hours as «+24 min». */
export const signed = (v, x, key) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${valOf(v, key, Math.abs(x))}`;

/** The first letter big («mehr als 5.5 h Schlaf» → «Mehr als …»). */
export const cap = (s) => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s);

/**
 * The line of a lever (Noah 23.11.2026): «Mehr als 5.5 h Schlaf: Akku im Schnitt +1.6» (or «… am Tag danach …»), and the tip under it.
 * x: a row of leversOf(); name(key) gives the user's text of an activity.
 */
export function leverLine(t, v, ownName, x) {
  const xt = cap(xText(t, v, ownName, x.x, x.cut));
  const d = `${signed(v, x.hi.mean - x.lo.mean, x.y)}${UNIT[x.y] ?? ''}`;
  return x.lag > 1 ? t('{x}: {y} {w} {d}|lever', { x: xt, y: t(SHORT[x.y]), w: lagLater(t, x.lag), d }) : t(x.lag ? '{x}: {y} the next day {d}|lever' : '{x}: {y} on average {d}|lever', { x: xt, y: t(SHORT[x.y]), d });
}
/** The question of the try «Test it for 14 days» for a lever (the text a try carries as `q`; the same everywhere, so a finished try is found again). */
export const askOfLever = (t, v, ownName, x) => t('What changes with «{x}»: {y}?', { x: xText(t, v, ownName, x.x, x.cut), y: `${t(SHORT[x.y])}${x.lag ? ` · ${lagAfter(t, x.lag)}` : ''}` });
/** «the day after» / «two days after» / «three days after» (a pair with lag 1, 2, 3) and «two days later» for the lever line. */
export const lagAfter = (t, lag) => (lag >= 3 ? t('three days after') : lag === 2 ? t('two days after') : t('the day after'));
export const lagLater = (t, lag) => (lag >= 3 ? t('three days later') : t('two days later'));
export function tipOf(t, ownName, x) {
  const k = x.x;
  if (k === 'sleepH') return t('Try it today: go to bed earlier.');
  if (k === 'km') return t('Try it today: a ride, even a short one.');
  if (k === 'med') return t('Try it today: a few minutes of meditation.');
  if (k === 'steps') return t('Try it today: a walk.');
  if (k === 'outdoor') return t('Try it today: some time outside.');
  if (k === 'azm') return t('Try it today: something that gets your pulse up.');
  if (k === 'combo:rest') return t('Try it today: a long night and an hour outside.');
  return t('Try it today: {name}.', { name: ownName(k) });
}

/** The one sentence of an insight x (a row of insights()). */
export const sentenceOf = (t, v, ownName, x) =>
  t(x.lag > 2 ? 'Three days after {x}, {y} was {hi} on average, otherwise {lo}.' : x.lag === 2 ? 'Two days after {x}, {y} was {hi} on average, otherwise {lo}.' : x.lag ? 'The day after {x}, {y} was {hi} on average, otherwise {lo}.' : 'On days with {x}, {y} was {hi} on average, otherwise {lo}.', {
    x: xText(t, v, ownName, x.x, x.cut),
    y: t(Y[x.y]),
    hi: valOf(v, x.y, x.hi.mean),
    lo: valOf(v, x.y, x.lo.mean),
  });

/** The unit after a number of x in a range («7 km»; hours have theirs from dauer()). */
const X_UNIT = { km: ' km', med: ' min', azm: ' min', outdoor: ' min', rainMm: ' mm', tmax: ' °C' };
/** A range of x: «up to 6 h», «6 h to 7 h 30», «over 7 h 30» (from / to null at the open ends). */
export function rangeText(t, v, key, from, to) {
  const u = X_UNIT[key] ?? '';
  if (from == null) return t('up to {b}', { b: `${valOf(v, key, to)}${u}` });
  if (to == null) return t('over {a}', { a: `${valOf(v, key, from)}${u}` });
  return t('{a} to {b}', { a: valOf(v, key, from), b: `${valOf(v, key, to)}${u}` });
}

/** The long name of weekday i (0 = Monday), in the shown language. */
export const dayLong = (locale, i) => new Date(Date.UTC(2026, 0, 5 + i)).toLocaleDateString(locale, { weekday: 'long', timeZone: 'UTC' });
export const dayShortName = (locale, i) => new Date(Date.UTC(2026, 0, 5 + i)).toLocaleDateString(locale, { weekday: 'short', timeZone: 'UTC' });
