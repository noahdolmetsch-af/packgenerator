/**
 * «Alle Sportarten» auch in Analyse (Noah 22.11.2026 «1a 2a 3a 4a 5a», Thread «Alle Sportarten und Erholung»; Hinweis des
 * Wochenrückblicks 23.11.2026): Analyse counts the same sessions as Heute › Diese Woche. The ticks of Aktiv stay as they are;
 * the Strava sports without a tick (running, hiking, swimming …; rides are counted by their ticks and the rides list) come
 * on top as one entry each, under the activity the Strava table maps them to, or under a sport of their own («strava:run»).
 * Only reading: nothing is saved. Pure.
 *
 * The workouts of the watch that nothing else counts (uhreinheiten.js watchUnits: not ticked, not on Strava, not «Nicht zählen») come on top the same way
 * (Noah 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»): the week calculation counted them, Analyse and Zusammenhänge did not.
 *
 * data: { log (flowLog), activities (db.activities), acts (flowActs, normalised), usual, map, watch (watchUnits, optional) } → { acts, log }
 */
import { stravaOthers } from '../flow/tickfokus.js';
import { normAct } from '../flow.js';
import { sportName } from '../flow/garmin/words.js';

/** The id of a Strava sport that has no activity in Aktiv. */
export const looseId = (kind) => `strava:${kind}`;

export function withStrava(data = {}) {
  const { log = [], acts = [] } = data;
  const watch = (data.watch ?? []).filter((u) => !u.zuHaken); // a workout of a sport ticked that day is that tick, never one more (uhreinheiten.js zuHaken, Noah «1a» 10.12.2026)
  const others = stravaOthers(data);
  if (!others.length && !watch.length) return { acts, log };
  const known = new Set(acts.map((a) => a.id));
  const extraLog = [];
  const extraActs = new Map();
  others.forEach((o, i) => {
    const id = o.actId && known.has(o.actId) ? o.actId : looseId(o.kind);
    if (!known.has(id) && !extraActs.has(id)) extraActs.set(id, normAct({ id, name: sportName(o.kind), ring: 'move', order: 1000 + extraActs.size }));
    extraLog.push({ id: `strava-only-${o.day}-${i}`, actId: id, day: o.day, via: 'strava-only' });
  });
  // the watch's own workouts: under the activity of their type, or under a sport of their own (`watch:<name>`)
  watch.forEach((u, i) => {
    const id = u.actId && known.has(u.actId) ? u.actId : u.sport;
    if (!id) return;
    if (!known.has(id) && !extraActs.has(id)) extraActs.set(id, normAct({ id, name: u.name || u.stravaType || sportName('other'), ring: 'move', order: 1000 + extraActs.size }));
    extraLog.push({ id: `watch-only-${u.day}-${i}`, actId: id, day: u.day, via: 'watch-only' });
  });
  return { acts: [...acts, ...extraActs.values()], log: [...log, ...extraLog] };
}
