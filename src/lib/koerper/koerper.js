// «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden): ONE quiet line with the state of the body, where the body decides something:
// Woche, a planned tour (Tour-Pfad), a race, and the weather of a tour. Always with «Stand», «Warum?» and «Heute nicht».
// It only looks at the answer of the day that «Für heute» gives (tag/tageslage.js, form-data.js): no cause, no advice, never good or bad.
// Pure; the reading of the database is koerper-data.js, the line is KoerperZeile.svelte. Tested in tests/koerper-zeile.test.js.
import { shiftLevel, learnedShift, mutOf, LEVELS } from '../tag/tageslage.js';
import { fetchedOf } from '../home/body.js';
import { addDays } from '../health.js';

/** Where the line may stand. «Heute nicht» is kept for each place and day (a line sent away on Woche stays on a tour). */
export const WHERES = ['week', 'tour', 'race', 'weather'];
/** localStorage key of the places sent away for today: { week: 'YYYY-MM-DD', … }. */
export const NO_KEY = 'koerperzeileHeuteNicht';

/** The sentence of each level (English source, through t() in the component). */
export const SAYS = {
  rest: 'Your values say: rest today.',
  easy: 'Your values say: an easy day.',
  normal: 'Your values say: as planned.',
  hard: 'Your values say: well recovered, something demanding works.',
};

/** The places sent away → a clean { where: day } object. */
export function noOf(raw) {
  const out = {};
  let v = raw;
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v);
    } catch {
      v = null;
    }
  }
  if (v && typeof v === 'object') for (const k of WHERES) if (typeof v[k] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v[k])) out[k] = v[k];
  return out;
}

export const isAway = (no, where, day) => noOf(no)[where] === day;

/** The day put away: the other places stay. */
export const sendAway = (no, where, day) => ({ ...noOf(no), [where]: day });

/**
 * «Stand …»: when Fitbit delivered the day (row.at) as { day: 'today' | 'yesterday' | ISO day, hm }, else null.
 * `at` is the delivery time of today's row, or of the last day that has one.
 */
export function standOf(table, today) {
  for (let i = 0; i < 4; i++) {
    const row = table?.get?.(addDays(today, -i));
    const f = row?.at ? fetchedOf(row.at, today) : null;
    if (f) return f;
  }
  return null;
}

/**
 * The line of the day. level: the answer of the day before the slider (form ready.level); mut, passt: the slider and the learning of
 * «Für heute» (so the line says the same as the card). → { level, text, stand } | null (no answer yet: no line, nothing invented)
 */
export function zeileOf({ level = null, mut = 'normal', passt = [], day, table = null } = {}) {
  if (!LEVELS.includes(level)) return null;
  const step = (mutOf(mut) === 'careful' ? -1 : mutOf(mut) === 'bold' ? 1 : 0) + learnedShift(passt, day);
  const shown = shiftLevel(level, Math.max(-1, Math.min(1, step)));
  return { level: shown, text: SAYS[shown], stand: standOf(table, day) };
}
