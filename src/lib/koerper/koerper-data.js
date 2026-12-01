// The reading for the «Körper-Zeile» (koerper.js): the answer of the day from «Form und Erholung» once per day and page, the slider and the
// notes of «Für heute» (tag/lage-lokal.js) and the places sent away. Never throws: on trouble there is no line.
import { readMut, readPasst, writeMut } from '../tag/lage-lokal.js';
import { addDays } from '../health.js';
import { zeileOf, noOf, sendAway, NO_KEY } from './koerper.js';

let memo = { day: null, p: null };
/** The whole «Form und Erholung» of the day, read once (the same value for every line of the page). */
export function formOnce(day) {
  if (memo.day !== day || !memo.p) {
    memo = { day, p: import('../form-data.js').then((m) => m.loadForm(day)).catch(() => null) };
  }
  return memo.p;
}

/** The last days of Fitbit as they came in (the delivery time `at` lives on the raw row): Map day → row. */
async function rawDays(day) {
  try {
    const { db } = await import('../db.js');
    const rows = await db.healthDays.where('date').between(addDays(day, -4), day, true, true).toArray();
    return new Map(rows.map((r) => [r.date, r]));
  } catch {
    return null;
  }
}

/** → { zeile, parts, mut } | null */
export async function loadKoerper(day) {
  const f = await formOnce(day);
  const mut = readMut();
  const zeile = zeileOf({ level: f?.ready?.level ?? null, mut, passt: readPasst(), day, table: await rawDays(day) });
  return zeile ? { zeile, parts: f?.ready?.parts ?? [], mut } : null;
}

export function readNo() {
  try {
    return noOf(localStorage.getItem(NO_KEY));
  } catch {
    return {};
  }
}
export function writeNo(where, day) {
  const next = sendAway(readNo(), where, day);
  try {
    localStorage.setItem(NO_KEY, JSON.stringify(next));
  } catch {
    /* the line just comes back after a reload */
  }
  return next;
}
export { writeMut };
