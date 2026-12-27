/**
 * «Wie war's?» nutzen (Noah «1c 2a 3b 4a 5a» 23.12.2026, `docs/decisions/wiewars-nutzen.md`): what the three words light / good / hard give back.
 * ONE place for every number and sentence about them; pages only draw what comes from here (Regel «Neue Zahl nur an der gemeinsamen Stelle»).
 * Pure: no page, no database, no clock. The rows are the ones list of all finished activities (flow/abgeschlossen.js: Strava, the watch's own
 * workouts, ticked sports), so a workout of the watch (treadmill, tennis) counts exactly like a Strava ride (4a).
 *
 *   countWords(rows, from, to)     how many answers light / good / hard in a period (3b, and the card on Auswerten › Woche)
 *   weekHard(rows, today)          the hard ones of this week, Monday to today (3b: the quiet line on Heute)
 *   afterTap(rows, id, today)      what to say right after a tap: the n-th hard session of the week, the last time of the same sport (1c)
 *   feltVsMeasure(row, rows)       your word next to the pulse or power (2a), against your OWN other answers, never against a norm
 *   offSessions(rows, from, to)    the sessions of a period where the word and the measure do not go together (2a, Auswerten)
 *
 * Observation only: no cause, no advice, no grade (Noah «3b» 23.12.2026: «nur eine Info-Zeile ohne Vorschlag»).
 */
import { feelWordOf } from '../flow/feelword.js';
import { mondayOf, shiftDay } from '../training.js';

/** The hard answers of a week from which Heute says it. */
export const HARD_MIN = 3;
/** The look back for the comparison with your own other answers, in days. */
export const PEER_DAYS = 180;
/** At least so many other answered sessions of the same sport (similar length, with the measure) before a line is told. */
export const MIN_PEERS = 8;
/** At least so many of them for each word that is compared (the middle of its measure needs them). */
export const MIN_PER_WORD = 3;
/** A session is a peer when its length is between half and twice as long. */
export const LEN_FROM = 0.5;
export const LEN_TO = 2;

export const RANK = { light: 0, good: 1, hard: 2 };
const WORDS = ['light', 'good', 'hard'];

/** The word of a row (own word, an old number read as a word, Strava's «How hard?» read as a word) or null. */
export const wordOf = (r) => feelWordOf(r) ?? null;

const stamp = (r) => `${r?.day ?? ''} ${r?.time ?? ''}`;
const dayDiff = (a, b) => Math.abs(Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 864e5;

/** How many answers light / good / hard the sessions from..to (days) have. → { light, good, hard, n } */
export function countWords(rows = [], from, to) {
  const out = { light: 0, good: 0, hard: 0, n: 0 };
  for (const r of rows ?? []) {
    if (!r?.day || r.day < from || r.day > to) continue;
    const w = wordOf(r);
    if (!w) continue;
    out[w]++;
    out.n++;
  }
  return out;
}

/** The week of today, Monday to today (one calculation for Heute and for the tap). → { hard, from, to, counts } */
export function weekHard(rows = [], today) {
  const from = mondayOf(today);
  const counts = countWords(rows, from, today);
  return { hard: counts.hard, from, to: today, counts };
}

/** The quiet line on Heute (3b): { kind: 'hard', n, from } from HARD_MIN hard answers in the week on, else null. Never a suggestion. */
export function hardHint(rows = [], today) {
  const w = weekHard(rows, today);
  return w.hard >= HARD_MIN ? { kind: 'hard', n: w.hard, from: w.from } : null;
}

/**
 * What to say right after a tap. rows: the list including the answer just kept; id: the id of that row.
 * → { word, week: { n, current } | null, before: { day, word } | null } | null
 *   week: only for «hard», from the 2nd hard one of that week on (`current`: the week of today, else the week before)
 *   before: the last answered session of the same sport before this one (within PEER_DAYS)
 */
export function afterTap(rows = [], id, today) {
  const row = (rows ?? []).find((r) => String(r?.id) === String(id));
  const word = row ? wordOf(row) : null;
  if (!word) return null;
  const monday = mondayOf(row.day);
  let week = null;
  if (word === 'hard') {
    const n = countWords(rows, monday, shiftDay(monday, 6)).hard;
    if (n >= 2) week = { n, current: monday === mondayOf(today) };
  }
  const from = shiftDay(row.day, -PEER_DAYS);
  const prev = (rows ?? [])
    .filter((r) => r && String(r.id) !== String(id) && r.kind === row.kind && r.day >= from && stamp(r) < stamp(row) && wordOf(r))
    .sort((a, b) => stamp(b).localeCompare(stamp(a)))[0];
  return { word, week, before: prev ? { day: prev.day, word: wordOf(prev) } : null };
}

/** The text lines of afterTap: [{ key, text }]. t: translator; word: the German word of a feel word; when: a day as text. */
export function afterTapLines(res, t, word, when) {
  if (!res) return [];
  const out = [];
  if (res.week) out.push({ key: 'week', text: t(res.week.current ? 'The {n}. hard session this week.' : 'The {n}. hard session of the week before.', { n: res.week.n }) });
  if (res.before) out.push({ key: 'before', text: t('Last time, same sport ({day}): «{word}».', { day: when(res.before.day), word: word(res.before.word) }) });
  return out;
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/** The measure of a row: average power when there is one, else the average pulse. → { key: 'w' | 'hr', v } | null */
export function measureOf(r, key = null) {
  const w = Number(r?.wAvg);
  const hr = Number(r?.hrAvg);
  if ((key == null || key === 'w') && w > 0) return { key: 'w', v: Math.round(w) };
  if ((key == null || key === 'hr') && hr > 0) return { key: 'hr', v: Math.round(hr) };
  return null;
}

/**
 * Your word next to the measure. The row is compared only with your OWN other answers of the same sport and a similar length: which word do you
 * usually say at this pulse (or power)? → null while there is not enough (MIN_PEERS sessions, two words with MIN_PER_WORD each, and the middles
 * of the words in the same order as the words), else
 * { state: 'harder' | 'easier' | 'same', measure: { key, v }, typical: word, word, n }
 *   harder: you said a harder word than you usually do at this measure; easier: an easier one.
 */
export function feltVsMeasure(row, rows = []) {
  const word = wordOf(row);
  if (!row?.day || !word || row.kind == null) return null;
  const pref = measureOf(row);
  if (!pref) return null;
  const peersFor = (key) =>
    (rows ?? [])
      .filter((r) => {
        if (!r || String(r.id) === String(row.id) || r.kind !== row.kind || !wordOf(r) || !r.day || dayDiff(r.day, row.day) > PEER_DAYS) return false;
        if (!measureOf(r, key)) return false;
        const a = Number(row.movingS);
        const b = Number(r.movingS);
        return !(a > 0 && b > 0) || (b >= a * LEN_FROM && b <= a * LEN_TO);
      })
      .map((r) => ({ w: wordOf(r), v: measureOf(r, key).v }));
  // power first; with too few peers that have it, the pulse (a ride without a meter still has a pulse)
  let key = pref.key;
  let peers = peersFor(key);
  if (peers.length < MIN_PEERS && key === 'w' && Number(row.hrAvg) > 0) {
    key = 'hr';
    peers = peersFor('hr');
  }
  if (peers.length < MIN_PEERS) return null;
  const v = measureOf(row, key)?.v;
  if (!v) return null;
  const mids = [];
  for (const w of WORDS) {
    const vs = peers.filter((p) => p.w === w).map((p) => p.v);
    if (vs.length >= MIN_PER_WORD) mids.push({ w, m: median(vs) });
  }
  if (mids.length < 2) return null;
  for (let i = 1; i < mids.length; i++) if (mids[i].m < mids[i - 1].m) return null; // your words do not follow the measure: say nothing
  const typical = mids.reduce((best, x) => (Math.abs(v - x.m) / x.m < Math.abs(v - best.m) / best.m ? x : best)).w;
  const state = RANK[word] > RANK[typical] ? 'harder' : RANK[word] < RANK[typical] ? 'easier' : 'same';
  return { state, measure: { key, v }, typical, word, n: peers.length };
}

/** The line of feltVsMeasure: { state, text } | null. t: translator; wordT: the word of a feel word; measureT: «Ø 102 W» / «Ø Puls 128». */
export function feltLine(res, t, wordT, measureT) {
  if (!res) return null;
  const a = { m: measureT(res.measure), word: wordT(res.typical) };
  const text = res.state === 'harder' ? t('Harder than usual: at {m} you usually say «{word}».', a) : res.state === 'easier' ? t('Easier than usual: at {m} you usually say «{word}».', a) : t('As usual: at {m} you usually say «{word}».', a);
  return { state: res.state, text };
}

/**
 * The sessions of a period where word and measure do not go together, newest first, at most `max`. rows: the list of at least PEER_DAYS before `from`.
 * → [{ row, res }]
 */
export function offSessions(rows = [], from, to, max = 3) {
  const out = [];
  for (const r of [...(rows ?? [])].sort((a, b) => stamp(b).localeCompare(stamp(a)))) {
    if (!r?.day || r.day < from || r.day > to) continue;
    const res = feltVsMeasure(r, rows);
    if (res && res.state !== 'same') out.push({ row: r, res });
    if (out.length >= max) break;
  }
  return out;
}
