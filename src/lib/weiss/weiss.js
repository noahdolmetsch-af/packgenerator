/**
 * «Was die App über dich weiss» (Datenfluss, Noah 03.12.2026 «1-5a», Schritt 3): what the app has worked out about you, as lines you can
 * read and answer with «Stimmt» or «Stimmt nicht» (rueckmeldung.js). Pure: the page hands in what it has read; this file makes the lines.
 * Observation only, never a cause, never a value judgement. A line is { id, group, text, source } with `text` and `source` already in the
 * shown language (t is passed in); the group is 'usual' (your usual ranges), 'levers' (what goes with better days) or 'fuerheute' (what
 * the card «For today» has learned).
 */
import { normalOf, NORMAL_KEYS } from '../auswerten/normal.js';
import { leverLine } from '../erkenntnisse/words.js';
import { leverId } from '../erkenntnisse.js';
import { learnedShift, fitRate } from '../tag/tageslage.js';
import { dauer } from '../dauer.js';

/** The groups in the order of the page; `name` is an English key for t(). */
export const GROUPS = [
  { key: 'usual', name: 'Your usual' },
  { key: 'levers', name: 'What goes with your better days' },
  { key: 'fuerheute', name: 'What «For today» has learned' },
  { key: 'fahrten', name: 'What your rides show' },
  // Noah «1-5a» 19.12.2026: the answers «And the fun?» after a workout (flow/freude-sport.js joyLines)
  { key: 'freude', name: 'What you enjoy most' },
];

const NAME = { hrv: 'HRV', rhr: 'resting pulse', sleep: 'sleep' };
const UNIT = { hrv: ' ms', rhr: ' bpm' };

/** Your usual range of HRV, resting pulse and sleep over the last 12 months (the middle half of your days; auswerten/normal.js). */
export function usualLines(table, today, t, num = (n) => String(n)) {
  if (!table) return [];
  const out = [];
  for (const key of NORMAL_KEYS) {
    const n = normalOf(table, key, today);
    if (!n) continue;
    // sleep is minutes and is written like every time of the app («6 h 05», dauer.js), never «6.1 h»
    const f = (v) => (key === 'sleep' ? dauer(v) : `${num(Math.round(v))}${UNIT[key]}`);
    out.push({
      id: `usual.${key}`,
      group: 'usual',
      text: t('Your usual {name}: {lo} to {hi}, the middle {mid}.', { name: t(NAME[key]), lo: f(n.q1), hi: f(n.q3), mid: f(n.median) }),
      source: t('From {n} days of your Fitbit watch in the last 12 months.', { n: n.n }),
    });
  }
  return out;
}

/** What goes with better days: the strongest levers of «Zusammenhänge» (erkenntnisse.js leversOf), one line each. */
export function leverLines(levers, t, v, ownName = () => '') {
  return (levers ?? []).map((x) => ({
    id: leverId(x),
    lever: x, // the row (Lern-Journal: the try for it and how long it holds)
    group: 'levers',
    text: leverLine(t, v, ownName, x),
    source: t('From {n} days of your answers, Fitbit, Strava and outdoor minutes. Only what goes together, never a cause.', { n: x.n }),
  }));
}

/** What the card «For today» has learned: its setting and the notes «Does not fit». */
export function fuerHeuteLines(mut, passt, today, t) {
  const out = [];
  if (mut === 'careful' || mut === 'bold') {
    out.push({
      id: 'fuerheute.mut',
      group: 'fuerheute',
      text: mut === 'careful' ? t('«For today» is set to careful: it asks for less.') : t('«For today» is set to bold: it asks for more.'),
      source: t('You set this on the card yourself.'),
    });
  }
  const shift = learnedShift(passt, today);
  if (shift) {
    out.push({
      id: 'fuerheute.passt',
      group: 'fuerheute',
      text: shift < 0 ? t('«For today» is calmer for now, because you said it was too much.') : t('«For today» asks for more for now, because you said it was too little.'),
      source: t('From your notes «Does not fit» of the last week. They stay on this device.'),
    });
  }
  const fit = fitRate(passt, today);
  if (fit.ok >= 1 && fit.total >= 3) {
    out.push({
      id: 'fuerheute.fit',
      group: 'fuerheute',
      text: t('In the last two weeks «For today» fitted on {ok} of {total} days you answered.', { ok: fit.ok, total: fit.total }),
      source: t('From your answers «It fit» and «Wrong for me». They stay on this device.'),
    });
  }
  return out;
}

/**
 * «Neu diese Woche»: the lever lines (ids `lever.<x>`) whose pair is new today, i.e. shown now but not a week ago. `freshIds` are the pair ids
 * from `newThisWeek` (erkenntnisse/muster.js, the same rule as the card on «Zusammenhänge»), null while the data is not there.
 */
export function newLeverIds(levers, freshIds) {
  if (!freshIds) return new Set();
  return new Set((levers ?? []).filter((x) => freshIds.has(x.id)).map((x) => leverId(x)));
}

/**
 * The door on Auswerten › Stand (Idee 3): the lines worth a glance, at most `max`. «Your usual» is left out because the card «Your normal»
 * stands right under the door; what is new comes first, then the order of the page (levers, rides, enjoyment, «For today»).
 */
export function doorLines(lines, neu = new Set(), max = 5) {
  const rest = (lines ?? []).filter((l) => l.group !== 'usual');
  return [...rest.filter((l) => neu.has(l.id)), ...rest.filter((l) => !neu.has(l.id))].slice(0, max);
}

/** All lines in the order of GROUPS; a group without lines is not in the result. */
export function allLines({ usual = [], levers = [], fuerheute = [], fahrten = [], freude = [] } = {}) {
  return [...usual, ...levers, ...fuerheute, ...fahrten, ...freude];
}
