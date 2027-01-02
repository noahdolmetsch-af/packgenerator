/**
 * The questions of a round of «Wi gaht's?» and how many of them still wait: ONE place for the line on top of Heute (runde-zeile.js), the tile of the
 * day card (RoundTile.svelte) and the evening card (AbendRunde.svelte), so the same round never says two numbers (Noah «1a-4a» 02.01.2027,
 * Heute-Test: the line said «11 Fragen warten», the morning card «31 Fragen»). Pure.
 */
import { roundQuestions, fromChecks, dayOf, configOf } from '../abfragen.js';
import { coreFirst } from '../abfragen/kern.js';

/**
 * «Die Abend-Runde in der Tageskarte» (Noah «1-5a» 11.12.2026, Thread «Wi gaht's + Datenanalyse»): the evening questions of «Wi gaht's?»
 * one after the other, straight in the card. Mood, satisfaction and battery first (coreFirst), then the rest of the evening list.
 * Pure: today's state of every question. answers / checks as abQuery gives them; snooze the «put away» record.
 * → [{ q, done, value, skipped }] in the order they are asked.
 */
export function eveningItems({ cfg = null, today, answers = [], checks = [], snooze = {}, part = 'evening' } = {}) {
  if (!today) return [];
  const rows = [...answers, ...fromChecks(checks)];
  // your own order of the evening page (Noah 13.12.2026 «2a») wins; without one the core questions come first
  const list = roundQuestions(cfg, part, today, answers);
  return (configOf(cfg).roundOrder[part]?.length ? list : coreFirst(list, part))
    .map((d) => d.q)
    .filter((q) => q && !q.hello)
    .map((q) => {
      const mine = rows
        .filter((r) => r.day === today && r.qid === q.id && r.value != null)
        .sort((a, b) => String(a.at ?? '').localeCompare(String(b.at ?? '')))
        .at(-1);
      const put = snooze?.[q.id];
      return { q, done: !!mine, value: mine?.value ?? null, skipped: !mine && !!put && dayOf(put) >= today };
    });
}

/** The questions of the round that are still open (not answered, not put away for today). → [{ q, done, value, skipped }] */
export const openRoundItems = (args = {}) => eveningItems(args).filter((x) => !x.done && !x.skipped);
