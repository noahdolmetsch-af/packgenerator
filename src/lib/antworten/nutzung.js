/**
 * «Antworten überall nutzen» (Noah «1a 2a 3a 4a 5b» 08.12.2026 und «jetzt», `docs/decisions/antworten-ueberall.md`): where the answers of «Wi gaht's?»
 * are used, one list for the whole app. Pure: no page, no database, no clock (tests/antworten.test.js).
 *
 *   placesOf(question)    which places read a question (keys of PLACES), in the order of the list
 *   useRows(...)          for «Where your answers go»: one row per question with the days answered in the last 90 days and what that means
 *
 * The list tells the truth about the code: a place stands here only when it reads that question today (the tests check Wohl against its file).
 * Observation only, nothing is judged.
 */
import { allQuestions, settingOf } from '../abfragen.js';
import { addDays } from '../flow.js';
import { WOHL_QIDS } from '../wohl.js';

/** The places that read answers. `name` is an English key for t() (context |antw); `href` the page. */
export const PLACES = {
  form: { name: 'Form and recovery|antw', href: '#/flow/form' },
  woche: { name: 'Week in review|antw', href: '#/auswerten/woche' },
  links: { name: 'Insights|antw', href: '#/me/insights' },
  wohl: { name: 'Good for me|antw', href: '#/me/wohl' },
  balance: { name: 'Balance|antw', href: '#/me/history' },
};
export const PLACE_KEYS = Object.keys(PLACES);

/** From this many days with an answer a pattern may be told (the app says «from 15 days» before). */
export const MIN_USE = 15;
/** The look back for the list. */
export const USE_DAYS = 90;

/** Form reads the felt sleep and the battery (the morning check, abdb.js MIRROR). */
const FORM_Q = new Set(['erholung.schlaf', 'erholung.akku']);
/** Insights (erkenntnisse.js seriesOf) reads these four, and every own question that is a scale or a number. */
const LINKS_Q = new Set(['erholung.schlaf', 'erholung.akku', 'spass.stimmung', 'erreicht.zufrieden']);
const WOHL_Q = new Set(WOHL_QIDS);

/** The keys of the places that read this question: { id, own, form: { kind } }. */
export function placesOf(q) {
  if (!q?.id) return [];
  const kind = q.form?.kind;
  const out = [];
  if (FORM_Q.has(q.id)) out.push('form');
  if (kind === 'scale') out.push('woche'); // the answers of the week in the Wochenrückblick: scale questions
  if (LINKS_Q.has(q.id) || (q.own && (kind === 'scale' || kind === 'number'))) out.push('links');
  if (WOHL_Q.has(q.id)) out.push('wohl');
  if (kind && kind !== 'number' && kind !== 'text') out.push('balance'); // abauswertung.js share(): numbers with a unit and sentences stay out
  return out;
}

/**
 * The rows of the list «Where your answers go». rows: the history (abdb.js historyQuery); cfg: the settings of «Wi gaht's?».
 * → [{ id, q, days, total, last, places, state }] — days: days with an answer in the last USE_DAYS; state:
 *   'used'  at least one place and MIN_USE days
 *   'few'   at least one place, but fewer days (the pattern places need more)
 *   'none'  no place reads this question yet
 *   a question that is switched off and has no answer in the period stays out.
 */
export function useRows(rows = [], cfg = null, today) {
  const from = addDays(today, -(USE_DAYS - 1));
  const days = new Map();
  const total = new Map();
  const last = new Map();
  for (const r of rows) {
    if (!r?.qid || !r.day || r.kind === 'ride' || r.day < from || r.day > today) continue;
    (days.get(r.qid) ?? days.set(r.qid, new Set()).get(r.qid)).add(r.day);
    total.set(r.qid, (total.get(r.qid) ?? 0) + 1);
    if ((last.get(r.qid) ?? '') < r.day) last.set(r.qid, r.day);
  }
  const out = [];
  for (const q of allQuestions(cfg)) {
    const d = days.get(q.id)?.size ?? 0;
    if (!d && !settingOf(cfg, q).on) continue;
    const places = placesOf(q);
    out.push({ id: q.id, q, days: d, total: total.get(q.id) ?? 0, last: last.get(q.id) ?? null, places, state: !places.length ? 'none' : d >= MIN_USE ? 'used' : 'few' });
  }
  return out;
}

/** How many answers (all time) a question has, and on how many different days. → { total, days } */
export function countOf(rows = [], qid) {
  const set = new Set();
  let total = 0;
  for (const r of rows) {
    if (r?.qid !== qid || !r.day || r.kind === 'ride') continue;
    total++;
    set.add(r.day);
  }
  return { total, days: set.size };
}

/**
 * The last answers of some questions for the window behind «Aus deinen Antworten», newest first, at most n.
 * rows: the history; qids: the questions. → [{ id, qid, day, value }] — numbers only (a sentence or a chip has no value to show here).
 */
export function lastAnswers(rows = [], qids = [], n = 8) {
  const want = new Set(qids);
  return rows
    .filter((r) => want.has(r?.qid) && r.day && r.kind !== 'ride' && typeof r.value === 'number')
    .sort((a, b) => (b.at ?? b.day).localeCompare(a.at ?? a.day) || String(a.id).localeCompare(String(b.id)))
    .slice(0, n)
    .map((r) => ({ id: r.id ?? `${r.qid}-${r.day}`, qid: r.qid, day: r.day, value: r.value }));
}
