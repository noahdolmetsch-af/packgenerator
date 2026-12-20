/**
 * «Runden-Zeile» (Noah «3a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): one fixed line on top of Heute that says which round of «Wi gaht's?»
 * is open and how many of its questions wait («Mittags-Runde: 5 Fragen warten»), until the round is answered or put away. Pure.
 * The part is the one of the clock (before 11:00 morning, to 17:59 midday, from 18:00 evening). Without the fixed rounds there is no line.
 * → null or { part: 'morning' | 'midday' | 'evening', n, first } (first: the question that comes next, shown under the line)
 */
import { configOf, partOf, roundsOf, isQuiet } from '../abfragen.js';
import { eveningItems } from './AbendRunde.svelte';

// Noah's own words «Runde Mittag» (not «Mittags-Runde»): the entry «Morgen-Runde» of the day card must stay the only one of that name on Heute
export const ROUND_NAME = { morning: 'Round morning|line', midday: 'Round midday|line', evening: 'Round evening|line' };

export function roundLine({ now, today, cfg = null, answers = [], checks = [], snooze = {} } = {}) {
  if (!now || !today) return null;
  const rounds = roundsOf(configOf(cfg).rounds);
  if (!rounds.on || isQuiet(snooze, now, rounds)) return null; // «Heute nicht» of the strip puts the rounds away too
  const p = partOf({ slot: now }, rounds);
  const part = p === 'day' ? 'midday' : p;
  if (!part) return null;
  const open = eveningItems({ cfg, today, answers, checks, snooze, part }).filter((x) => !x.done && !x.skipped);
  return open.length ? { part, n: open.length, first: open[0].q } : null;
}
