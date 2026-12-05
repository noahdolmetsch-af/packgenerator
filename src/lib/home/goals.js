/**
 * UI-Ziele I2 / #17 (Noah 20.10.2026 «freigabe für alles»): the way in over the goal. Chips under the greeting
 * («Heute fahren», «Tour planen», «Velo schrauben», «Woche planen»); one tap starts the fitting flow with a
 * preselection. Every chip can be switched off and moved (arrows and drag, «Startseite anpassen»).
 * Stored in db.settings «homeGoals» = { order: [key …], off: [key …] } (in every backup).
 * Pure functions, tested in tests/goals.test.js.
 */
export const GOALS_KEY = 'homeGoals';

/** Every chip, in the ready order; `on`: shown without a stored choice. */
export const GOALS = [
  // Noah 21.10.2026 06:49 «Körperwerte und countdown ok»: the countdown to the next trip, only when there is one with a date
  { key: 'count', label: 'Countdown to the next trip|goal', on: true, trip: true },
  // Noah 03.12.2026 «1-5a»: while the challenge «Outdoors» runs, its minutes of today stand as a chip («Outdoors 52/90»), one tap opens Challenges
  { key: 'outdoor', label: 'Outdoors challenge|goal', on: true, outdoor: true, href: '#/flow/challenges' },
  { key: 'ride', label: 'Ride today|goal', on: true },
  // Noah 22.11.2026 «ja»: since «Aktiv» sits under Woche › Training, one tap from Heute to «Tick off today»
  { key: 'tick', label: 'Tick off|goal', on: true, href: '#/flow' },
  { key: 'trip', label: 'Plan a trip|goal', on: false },
  { key: 'care', label: 'Work on the bike|goal', on: false, href: '#/bikes?tab=care' },
  { key: 'week', label: 'Plan the week|goal', on: false, href: '#/week' },
  { key: 'diary', label: 'Write in the diary|goal', on: false, href: '#/tagebuch?neu' },
];
const BY = Object.fromEntries(GOALS.map((g) => [g.key, g]));

/** The chips in their order with on/off: the stored order (unknown keys dropped), a chip it does not know yet in its ready place. → [{ …goal, on }] */
export function goalsOf(value) {
  const order = Array.isArray(value?.order) ? value.order.filter((k, i, a) => BY[k] && a.indexOf(k) === i) : [];
  const keys = [...order];
  GOALS.forEach((g, i) => !order.includes(g.key) && keys.splice(Math.min(i, keys.length), 0, g.key));
  const off = Array.isArray(value?.off) ? value.off : [];
  // a chip the stored order knows is on unless switched off; a chip that came later starts as it comes
  return keys.map((k) => ({ ...BY[k], on: order.includes(k) ? !off.includes(k) : BY[k].on }));
}

/** The record to store for a list of chips. */
export const goalsRecord = (list) => ({ order: list.map((g) => g.key), off: list.filter((g) => !g.on).map((g) => g.key) });

/** Move chip `from` to place `to`. */
export function moveGoal(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const out = [...list];
  const [g] = out.splice(from, 1);
  out.splice(to, 0, g);
  return out;
}
/** Switch a chip on or off. */
export const toggleGoal = (list, key) => list.map((g) => (g.key === key ? { ...g, on: !g.on } : g));
