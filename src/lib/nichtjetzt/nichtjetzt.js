/**
 * «Nicht jetzt» (Noah 01.12.2026 «Hiermit beginnen», Vereinfachung 1): one way to put a card on Heute away, instead of
 * seven different words. Three levels: today, this week (until Sunday), never again. Everything put away is listed under
 * Ich › Eigene Werte › Weggelegt and can be brought back. Pure rules here; the store is in nichtjetzt.svelte.js.
 * A record is `{ [cardId]: 'YYYY-MM-DD' | 'never' }`: the last day the card stays away, or 'never'.
 */
import { shiftDay, mondayOf } from '../training.js';

export const NJ_KEY = 'nichtJetzt';
export const LEVELS = ['today', 'week', 'never'];

/** The cards that can be put away (id → English name, shown in the list and in the note). */
export const NJ_CARDS = {
  fuerHeute: 'For today',
  gestern: 'Yesterday',
  entdecken: 'Never tried|ideas',
  letzte: 'Last activity', // «Letzte Aktivität» (Noah 06.12.2026): the card with the newest activity at the top of Heute
  // «Körper-Zeile» (Noah 30.11.2026): one card for each place of the line, so it can be put away on Woche and stay on a tour
  koerperWeek: 'Body line on Week',
  koerperTour: 'Body line on a tour',
  koerperRace: 'Body line on Races',
  koerperWeather: 'Body line in the weather of a tour',
};

/** Normalise what was stored (an old or broken value gives an empty record). */
export function normNj(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [id, v] of Object.entries(raw)) if (v === 'never' || /^\d{4}-\d{2}-\d{2}$/.test(v)) out[id] = v;
  return out;
}

/** The last day a card stays away for a level. */
export function untilOf(level, today) {
  if (level === 'never') return 'never';
  if (level === 'week') return shiftDay(mondayOf(today), 6); // Sunday
  return today;
}

/** Is the card away on this day? */
export function isAway(rec, id, today) {
  const v = rec?.[id];
  if (!v) return false;
  return v === 'never' || v >= today;
}

export const putAwayNj = (rec, id, level, today) => ({ ...normNj(rec), [id]: untilOf(level, today) });
export function bringBack(rec, id) {
  const { [id]: _gone, ...rest } = normNj(rec);
  return rest;
}

/** What is away today, for the list: `[{ id, until }]` (finished days are not listed). */
export const awayList = (rec, today) =>
  Object.entries(normNj(rec))
    .filter(([id, v]) => NJ_CARDS[id] && (v === 'never' || v >= today))
    .map(([id, until]) => ({ id, until }));
