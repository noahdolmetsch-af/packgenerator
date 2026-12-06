/**
 * «Heute abhaken» on top of Heute (Noah 23.11.2026 «2a»): which activities the block shows. Since 27.11.2026 (Noah «1a», thread
 * «Abhaken auf einen Blick verbessern») it shows ALL of them, always: no limit of 4 on a phone or 8 on a computer, nothing behind
 * «Alle ›», and the activities that stand on top as habit cards are in the grid too. Only those that are resting today stay out;
 * the rest keeps the order of the states, also after a tick (a tile never jumps away under the finger).
 * Pure; tested in tests/haken.test.js.
 *
 *   hakenPick(states) → { shown, done, total, open }
 *
 * states: flowStates(...) of the day. shown: the states to tick (without the meditation, it stands in «Für heute»). done / total: how many
 * of the ticks of the day (without the resting ones, the meditation counted) are done. open: the ones still open (a daily goal not reached, not resting): the same number the menu shows
 * at «Plan» (src/lib/nav/punkte.js, openTicks), so both always agree.
 */
/**
 * Meditation stands in «Für heute» and nowhere else on Heute (Noah 30.11.2026 «2a», Gesamttest: «Meditation viermal»): the block does not
 * show it as a tile. The same rule as `isMedAct` (flow/hobby/medstart.js), kept here so this file stays pure.
 */
export const inFuerHeute = (s) => !!s?.act && (s.act.page === 'meditation' || s.act.id === 'meditation');

export function hakenPick(states = []) {
  const shown = states.filter((s) => !s.resting && !inFuerHeute(s));
  // «x of y» counts the meditation too (Noah 04.12.2026 «2a», impeccable-Gesamttest point 11): the page «Heute abhaken» shows it as a tile
  // and counts it, so Heute must say the same number; only its tile stays in «Für heute» (not in `shown`, not in `open`)
  const counted = states.filter((s) => !s.resting);
  return { shown, done: counted.filter((s) => s.todayDone).length, total: counted.length, open: shown.filter((s) => s.open).length };
}

/** The activities «Aktiv heute» must not show again: all that the block on top shows, and the meditation that «Für heute» shows. */
export function hakenIds(states = []) {
  return new Set([...hakenPick(states).shown, ...states.filter((s) => !s.resting && inFuerHeute(s))].map((s) => s.act.id));
}

/**
 * «Every tick stands once on Heute» (Noah 05.12.2026 «1a», impeccable-Test of Heute): what the block «Heute abhaken» shows is not shown a
 * second time as an own row with the week circles (HabitCards), as a choice in «Heute baden oder Sauna?» (TodaySuggest) or as a row of
 * «Was mir gut tut» (RoutineTile). The first is matched by id, the other two by the name (lower case, trimmed), because they are own lists
 * with their own names. `nameOf(act)` is the name as the app shows it (actName), passed in so this file stays pure.
 */
export const normName = (s) => String(s ?? '').trim().toLocaleLowerCase('de');
export const hakenNames = (states = [], nameOf = (a) => a?.name) => new Set(hakenPick(states).shown.map((s) => normName(nameOf(s.act))).filter(Boolean));
export const inGrid = (names, label) => names instanceof Set && names.has(normName(label));
