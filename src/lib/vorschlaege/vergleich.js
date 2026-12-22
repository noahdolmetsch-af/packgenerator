/**
 * «Touren vergleichen» (Klicktest Tour-Reise 2.4, Noah «c) Beides» 22.12.2026): two or three tours side by side in one small table.
 * Pure rules; the page fills the cells (length, climb, time at your pace, journey, new share, weather of the wish day).
 */
export const MAX_COMPARE = 3;
/** The rows of the table, in this order; a row without any value is left out. */
export const ROWS = ['km', 'up', 'time', 'travel', 'fresh', 'wish'];

/** One tap on «Compare»: a tour already in goes out, a new one comes in; a fourth pushes the oldest out. */
export function toggleCompare(ids = [], id) {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return [...ids, id].slice(-MAX_COMPARE);
}
/** The rows that have a value for at least one tour. cols: [{ km, up, time, travel, fresh, wish }] */
export const rowsShown = (cols = []) => ROWS.filter((k) => cols.some((c) => c?.[k] !== null && c?.[k] !== undefined && c?.[k] !== ''));
