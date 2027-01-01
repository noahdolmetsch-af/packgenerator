/**
 * «Der Wochenplan lernt mit» (Noah «1c 2c 3b 4a 5b» 30.12.2026, Frage 5b): the app remembers only what you tell it: «Nie mehr vorschlagen» for a weekday and a kind
 * of proposal (hard or easy, `erholung/tage.js`). The list is yours: it shows on the page of the week as a closed line and every entry can be taken out again.
 * Stored in the table `settings` under NEVER_KEY as { never: ['1|light', …] } (weekday 0 = Monday, kind). Pure; the page reads and writes the record.
 */
import { KINDS } from './tage.js';

export const NEVER_KEY = 'training.tagesart';
/** The list stays short: a weekday and two kinds make 14 at most. */
const KEEP = 14;

const valid = (k) => typeof k === 'string' && /^[0-6]\|(hard|light)$/.test(k) && KINDS.includes(k.split('|')[1]);

/** The remembered keys of a stored record (anything else is ignored). */
export const neverOf = (v) => [...new Set((Array.isArray(v?.never) ? v.never : []).filter(valid))].slice(0, KEEP);

/** The record with `key` added / taken out (a copy). */
export const withNever = (v, key) => ({ never: valid(key) ? [...new Set([...neverOf(v), key])].slice(0, KEEP) : neverOf(v) });
export const withoutNever = (v, key) => ({ never: neverOf(v).filter((k) => k !== key) });

/** { weekday, kind } of a key. */
export const partsOf = (key) => {
  const [d, kind] = String(key).split('|');
  return { weekday: Number(d), kind };
};
