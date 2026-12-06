/**
 * «Jedes Ding hat ein ⋯» (Noah 06.12.2026): the ideas «Replace with …» offers for a word of a suggestion tile: the person's own
 * activities first, then the ideas for rest and fun (flowsugg.js), without the words already on the tile. Pure; tests/wordideas.test.js.
 * acts: the rows of flowActs; german: the app speaks German; taken: [words] already there (as shown); max: how many to offer.
 */
import { FUN_IDEAS } from '../flowsugg.js';

export function wordIdeas({ acts = [], german = false, taken = [], max = 14 } = {}) {
  const pick = (a) => String((german && a?.nameDe) || a?.name || '').trim();
  const have = new Set(taken.map((x) => String(x).trim().toLowerCase()));
  const all = [...acts.filter((a) => a && !a.deleted).map(pick), ...FUN_IDEAS.map(pick)].filter(Boolean);
  return [...new Set(all)].filter((x) => !have.has(x.toLowerCase())).slice(0, max);
}
