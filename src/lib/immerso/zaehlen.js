/**
 * «Immer so?» (Probe 5, docs/decisions/immerso.md): the setting and the counter, light on purpose (Heute imports it at the start:
 * «later» on a row counts here). The questions themselves: immerso.js. Pure, tested in tests/immerso.test.js.
 */
import { ROW_KINDS } from '../home/rows.js';

export const IMMER_KEY = 'immerSo';
/** The same thing this many times before the app asks. */
export const REPEAT = 3;
/** «Später» on a row only counts within these days. */
export const WINDOW_DAYS = 60;
export const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const KINDS = new Set(ROW_KINDS.map((k) => k.kind));
export const ORDER = { bag: 0, care: 1, later: 2 }; // «Packen zuerst» (Noah «1a»)

/** The stored setting, cleaned. */
export function immerOf(raw) {
  const seen = {};
  for (const [k, days] of Object.entries(raw?.seen && typeof raw.seen === 'object' ? raw.seen : {})) {
    const ok = [...new Set((Array.isArray(days) ? days : []).filter((d) => DAY.test(String(d))))].sort();
    if (ok.length) seen[k] = ok.slice(-REPEAT * 2);
  }
  const rules = (Array.isArray(raw?.rules) ? raw.rules : []).filter((r) => r && typeof r.id === 'string' && ORDER[r.kind] != null);
  const no = [...new Set((Array.isArray(raw?.no) ? raw.no : []).filter((k) => typeof k === 'string'))];
  return { day: DAY.test(String(raw?.day ?? '')) ? raw.day : null, seen, rules, no };
}

/** The setting after you put off a row of kind `kind` today (only the kinds «Zeilen wählen» can switch off count). */
export function noteLater(raw, kind, today) {
  const c = immerOf(raw);
  if (!KINDS.has(kind) || !DAY.test(String(today))) return c;
  const key = `later:${kind}`;
  return { ...c, seen: { ...c.seen, [key]: [...new Set([...(c.seen[key] ?? []), today])].sort().slice(-REPEAT * 2) } };
}

/** How many rows «Jetzt dran» shows before «Show all» (the same number as `UP_N` in JetztKarte.svelte). */
export const UP_ROOM = 4;

/**
 * The rows of «Jetzt dran» with the question «Immer so?» only where there is room: when the real to-dos already
 * fill the first rows, the question waits for a quieter day and never pushes a to-do behind «Show all».
 */
export function withRoom(rows, room = UP_ROOM) {
  const todo = rows.filter((r) => !r?.ask);
  return todo.length >= room ? todo : rows;
}
