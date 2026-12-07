/**
 * «Mehrere Rennen» (Noah 07.12.2026, Thread «Training rückwärts vom Rennen planen», Wahl 3): the plan is built backwards from ONE race
 * (the A race). Other races that lie inside the plan can be marked B or C; the plan then eases the weeks around them and builds on:
 *   B race (important, but not the goal): the week before 80 %, the race week 60 %, the week after 70 % of that week's minutes.
 *   C race (training race, ridden through):  only the race week at 85 %.
 * A week that is easy anyway (every fourth week), and the taper and race weeks of the A race, are never made harder or easier again: they only
 * carry a note. A race in the last two weeks before the A race day is not eased at all (the taper of the A race wins; the page says so).
 * Without a mark a race changes nothing. The session on the race day itself is taken out (the race replaces it).
 * Pure: no clock, no database, no texts. Days are calendar days (YYYY-MM-DD). Names of races are the user's text.
 */
import { shiftDay } from '../training.js';

export const PRIO_KEY = 'training.tplPrio'; // { [tripId]: 'B' | 'C' }; a race without an entry is not marked
export const PRIOS = ['B', 'C'];
export const CLOSE_DAYS = 14; // a race closer than this to the A race day is not eased

/** How much of a week's minutes stays, by race kind: [weeks from the race week, share, name of the role]. */
export const EASE = {
  B: [[-1, 0.8, 'before'], [0, 0.6, 'race'], [1, 0.7, 'after']],
  C: [[0, 0.85, 'race']],
};

/** The stored marks, cleaned (a broken value gives an empty map). */
export function cleanPrio(v) {
  const out = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const [id, p] of Object.entries(v)) if (id && PRIOS.includes(p)) out[id] = p;
  return out;
}

/**
 * The races a plan can look at: the other races (not the A race) from the first Monday of the plan up to the A race day. state 'ok' (eased
 * when marked) or 'close' (inside the last 14 days: never eased). → [{ id, title, day, prio: 'B'|'C'|'', state }] soonest first
 */
export function sideCandidates({ first, raceDay, tripId = '', races = [], prio = {} }) {
  if (!first || !raceDay) return [];
  const marks = cleanPrio(prio);
  const closeFrom = shiftDay(raceDay, -CLOSE_DAYS);
  return races
    .filter((r) => r && r.id !== tripId && r.day >= first && r.day < raceDay)
    .map((r) => ({ id: r.id, title: r.title ?? '', day: r.day, prio: marks[r.id] ?? '', state: r.day >= closeFrom ? 'close' : 'ok' }))
    .sort((a, b) => a.day.localeCompare(b.day));
}

/** Only the marked races that are eased: what buildPlan takes as `side`. */
export const sideOf = (candidates) => candidates.filter((c) => c.prio && c.state === 'ok');

const round15 = (m, min) => Math.min(600, Math.max(min, Math.round(m / 15) * 15));

/**
 * The weeks with the races eased in. weeks as buildPlan makes them: [{ i, monday, kind, mins, sessions }]; side as sideOf gives it.
 * Returns new weeks; an affected week also carries `side`: [{ role: 'before'|'race'|'after', prio, id, title, day, eased }] (eased: its
 * minutes really went down). The input is not changed.
 */
export function easeWeeks(weeks, side = [], { minMins = 30 } = {}) {
  if (!side.length) return weeks;
  const idx = (day) => weeks.findIndex((w) => w.monday <= day && day < shiftDay(w.monday, 7));
  const mult = new Map(); // week index → the smallest share asked for
  const notes = new Map(); // week index → [note]
  for (const r of side) {
    const at = idx(r.day);
    if (at < 0 || !EASE[r.prio]) continue;
    for (const [off, share, role] of EASE[r.prio]) {
      const w = weeks[at + off];
      if (!w || w.kind === 'taper' || w.kind === 'race') continue; // the A race's own easy weeks stay as they are
      const eases = w.kind === 'build'; // an easier week of the plan is already easy: it only gets the note
      if (eases) mult.set(at + off, Math.min(mult.get(at + off) ?? 1, share));
      notes.set(at + off, [...(notes.get(at + off) ?? []), { role, prio: r.prio, id: r.id, title: r.title, day: r.day, eased: eases }]);
    }
  }
  const raceDays = new Set(side.map((r) => r.day));
  return weeks.map((w, i) => {
    const share = mult.get(i);
    const kept = w.sessions.filter((s) => !raceDays.has(s.day));
    if (share == null && kept.length === w.sessions.length && !notes.has(i)) return w;
    const sessions = kept.map((s) => (share == null ? s : { ...s, mins: round15(s.mins * share, minMins) }));
    return { ...w, sessions, mins: sessions.reduce((n, s) => n + s.mins, 0), ...(notes.has(i) ? { side: notes.get(i) } : {}) };
  });
}
