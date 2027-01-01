/**
 * Which own daily goal is the meditation challenge: the idea «30 days of meditation» (SUGGESTIONS of tagesziel.js) under its
 * English name or its name in the app language (the user may have renamed it; then it is simply no meditation challenge
 * here, and nothing breaks). `tr` is `t`, so the German name is found too.
 */
import { SUGGESTIONS, running } from '../tagesziel.js';

const norm = (s) => String(s ?? '').trim().toLowerCase();
export const isMedGoal = (c, tr = (s) => s) => {
  const en = SUGGESTIONS[0].name;
  return !!c && [norm(en), norm(tr(en))].includes(norm(c.name));
};

/** A goal that belongs to the meditation: the linked one («Belongs to: Meditation») or the idea under its name. */
export const isMedLinked = (c, tr = (s) => s) => c?.link === 'meditation' || isMedGoal(c, tr);
/**
 * The meditation challenge that runs today, or null (Noah «2a» 01.01.2027): the tile «Meditation» of «Heute abhaken» carries «Day n of m»,
 * the own card stands only on the pages Meditation and Challenges.
 */
export const medGoalOf = (list, today, tr = (s) => s) => running(list ?? [], today).find((c) => isMedLinked(c, tr)) ?? null;
