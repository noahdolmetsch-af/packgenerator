/**
 * The line after an activity, from the ONE place (rang.js): the same line whether the tick was made by hand, counted from Strava or counted from the
 * watch (Noah «1a 2a» 07.12.2026). It offers what `flow/satz.js` knows about the tick (series, first time, pause, how often this week); more parts
 * (weekly goal, challenge, «Fast geschafft») hand in their candidates here later. Pure; the tables are read by the caller.
 */
import { actFacts, satzLines } from '../flow/satz.js';
import { idOf } from '../flow/fitbittraining.js';
import { waehle } from './rang.js';
import { kandidatenAusZielen } from './ziele.js';
import { kandidatenSaetze } from './saetze.js';
import { kandidatenNeu } from './neu.js';

/** The kind of the first line of `satzLines` → the kind of the order. */
const KIND = { run: 'serie', first: 'erstes', gap: 'pause', freq: 'haeufig', goal: 'wochenziel', short: 'vergleich', long: 'vergleich', together: 'vergleich' };

/** The candidates for one tick: its sentence, from the first line of satz.js. */
export function kandidaten(f, name, nameOf) {
  const first = satzLines(f, name, nameOf)[0];
  return first ? [{ kind: KIND[first.kind] ?? 'haeufig', text: first.text }] : [];
}

/** The one line for the facts of a tick (flow/satz.js `actFacts`), or null. */
export const zeileFuer = (f, name, nameOf) => waehle(kandidaten(f, name, nameOf));

/**
 * The tick (flowLog entry) a row of «Letzte Aktivität» stands for, or null when nothing was counted for it (a Strava ride that only waits as a suggestion,
 * a workout of the watch that «Zählen?» still asks about). A tick made by hand is its own row; a Strava ride has the entry `fl-strava-<id>`; a workout of the
 * watch the entry of its day and start (fitbittraining.js idOf).
 */
export function entryOfRow(row, log = []) {
  if (!row) return null;
  const id = row.fromTick ? row.id : row.fromWatch ? idOf(row.day, { start: row.time }) : `fl-strava-${row.id}`;
  return log.find((e) => e.id === id) ?? null;
}

/**
 * The one line for a row of the list of everything done, or null (nothing to say). nameOf(act) is the name in the shown language.
 * rows + saetze (optional): the list of activities (the last 120 days) and the switch of Bedienung; then a record or a calm sentence from the own numbers competes too (saetze.js).
 * items + today (optional): the goals of «Ziele im Blick» (ziele/quellen.js `itemsOf`); then «Ziel erreicht» and «Fast geschafft» compete with the sentence
 * of the tick, and the strongest wins (rang.js). seen (optional): what «Neu für dich» announced already (neudb.js `loadSeen`).
 * → { kind, text, href?, label?, neuId?, rowId? }
 */
export function zeileFuerRow({ row, log = [], acts = [], nameOf = (a) => a?.name ?? '', items = [], today = '', rows = [], saetze = false, seen = null } = {}) {
  const list = [];
  const entry = entryOfRow(row, log);
  const act = entry ? acts.find((a) => a.id === entry.actId) : null;
  if (entry && act) list.push(...kandidaten(actFacts({ act, acts, log, entry }), nameOf(act), nameOf));
  if (items.length) list.push(...kandidatenAusZielen({ row, items, today, acts }));
  // «Motivierende Sätze aus deinen eigenen Zahlen» (Noah «4a» 07.12.2026, Schritt 3): records and calm counts from the list of activities; the switch is in Ich › Darstellung › Bedienung
  if (saetze && rows.length) list.push(...kandidatenSaetze({ row, rows }));
  // «Neu für dich» (Schritt 4): an evaluation that has enough data for the first time; `seen` (the announcements of this device) is null until it is read
  if (saetze && seen && rows.length && row) list.push(...kandidatenNeu({ row, rows, today, seen }));
  return waehle(list);
}
