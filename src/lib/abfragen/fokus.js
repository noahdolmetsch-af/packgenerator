/**
 * «Tagesauswahl» (Noah «1a» 02.01.2027, Thread «Wi gaht's + Datenanalyse», Impeccable-Test «klügere Fragen»): instead of asking every
 * question that is on every day (24 in the evening round), each round asks the core questions (Sleep, Battery, Mood, Satisfaction)
 * and a few changing ones from the questions that are on. The others wait under «More questions». Every question comes round
 * again after a few days, so that the connections («What the app knows») get their 14 days.
 * Pure (tests/abfragen-fokus.test.js): no clock, no database, days 'YYYY-MM-DD'.
 */

/** The questions every day (the same four as CORE in kern.js, a test keeps them equal; no import, so abfragen.js can use this file). */
export const FOCUS_CORE = ['erholung.schlaf', 'erholung.akku', 'spass.stimmung', 'erreicht.zufrieden'];
/** How many changing questions a round adds to its core questions. */
export const FOCUS_K = { morning: 3, midday: 2, evening: 3 };

/** The day as a whole number (so the next day is the next number, whatever the clock). */
export const dayNumber = (day) => Math.floor(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) / 864e5);

/**
 * The changing questions of one day: candidates are [{ id, part }] in the order of the list; every round takes the next K of its
 * own questions, round after round through the list, so each one is asked exactly every `pool / K` days. → Set of ids.
 */
export function pickToday(candidates, day, k = FOCUS_K) {
  const out = new Set();
  for (const part of Object.keys(k)) {
    const pool = candidates.filter((c) => c.part === part);
    const n = pool.length;
    if (!n) continue;
    const take = Math.min(k[part], n);
    const start = (dayNumber(day) * take) % n;
    for (let i = 0; i < take; i++) out.add(pool[(start + i) % n].id);
  }
  return out;
}

/** After this many equal answers in a row a question rests: it asks once a week instead of every day (Noah «3a» 02.01.2027). */
export const REST_AFTER = 5;
/** A rested question asks on one weekday, the same weekday every week, a different one for every question. */
export const restAsks = (id, day) => (dayNumber(day) + [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0)) % 7 === 0;
const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * How many equal answers a question has in a row (its newest ones, one per day, the last answer of a day counts).
 * rows: answers { qid, day, at, value }; text answers are never «equal» (a sentence is new each time).
 */
export function equalRun(rows, qid) {
  const byDay = new Map();
  for (const r of rows) {
    if (r?.qid !== qid || r.value == null || r.value === '' || typeof r.value === 'string') continue;
    const was = byDay.get(r.day);
    if (!was || String(r.at ?? '') >= String(was.at ?? '')) byDay.set(r.day, r);
  }
  const list = [...byDay.values()].sort((a, b) => b.day.localeCompare(a.day));
  let n = 0;
  while (n < list.length && sameValue(list[n].value, list[0].value)) n++;
  return { n, value: list[0]?.value ?? null, since: list[n - 1]?.day ?? null };
}

/** The questions that rest: { id → { n, value } } from the answers; `skip` are ids that never rest (core, own, asked by a rule, put back to daily). */
export function resting(rows, skip = []) {
  const out = {};
  const ids = new Set((rows ?? []).map((r) => r?.qid).filter(Boolean));
  for (const id of ids) {
    if (skip.includes(id)) continue;
    const run = equalRun(rows, id);
    if (run.n >= REST_AFTER) out[id] = { n: run.n, value: run.value };
  }
  return out;
}
