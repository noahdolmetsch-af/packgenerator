/**
 * «Für heute»: what stays on this device and the one shared read of the level (Noah 29.11.2026). The slider «Vorsichtig / Normal / Mutig»
 * and the notes of «Passt nicht» are in localStorage and nowhere else; nothing is synced or sent. The level of the day (readiness of
 * «Form und Erholung») is read once per day and shared by the card «Für heute» and the card «Gestern», so they never differ.
 */
import { MUTS, mutOf, learnedShift, shiftLevel, REASONS, LEARN_DAYS } from './tageslage.js';

export const MUT_KEY = 'fuerHeuteMut';
export const PASST_KEY = 'fuerHeutePasst';
export const KEEP = 40;

const read = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* kept for this visit only */
  }
};

export const readMut = () => mutOf(read(MUT_KEY));
export const writeMut = (m) => write(MUT_KEY, MUTS.includes(m) ? m : 'normal');
export function readPasst() {
  try {
    const v = JSON.parse(read(PASST_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(String(p?.day)) && REASONS.includes(p.reason)).slice(-KEEP) : [];
  } catch {
    return [];
  }
}
/** Notes one «Passt nicht» (day, reason) and returns the list. */
export function addPasst(day, reason) {
  const next = [...readPasst(), { day, reason }].slice(-KEEP);
  write(PASST_KEY, JSON.stringify(next));
  return next;
}
/** Notes «Hat gepasst» for a day (once a day, and not on a day with «Passt nicht»); returns the list. */
export function addOk(day) {
  const cur = readPasst();
  if (cur.some((p) => p.day === day)) return cur;
  return addPasst(day, 'ok');
}
export const clearPasst = () => write(PASST_KEY, '[]');
/** Puts a list back as it was (the Undo of a note). */
export const setPasst = (list) => write(PASST_KEY, JSON.stringify((Array.isArray(list) ? list : []).slice(-KEEP)));

let memo = { day: null, p: null };
/** The level of the day before the slider (readiness), once per day. */
export function levelOfDay(day, loader) {
  if (memo.day !== day || !memo.p) {
    memo = { day, p: (loader ? loader(day) : import('../form-data.js').then((m) => m.loadForm(day))).then((f) => f?.ready?.level ?? null).catch(() => null) };
  }
  return memo.p;
}
/** The level of the day as the card shows it (slider and learning applied): what «Gestern» reads for its tip. */
export async function shownLevel(day) {
  const base = await levelOfDay(day);
  if (!base) return null;
  const step = (readMut() === 'careful' ? -1 : readMut() === 'bold' ? 1 : 0) + learnedShift(readPasst(), day);
  return shiftLevel(base, Math.max(-1, Math.min(1, step)));
}
export const LEARN_WINDOW = LEARN_DAYS;
