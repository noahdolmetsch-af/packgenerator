/**
 * «Doppelte zusammenfassen» (Noah 05.12.2026 «2a», Paket 2 der impeccable-Prüfung des Wochenrückblicks): the same sport ticked twice
 * within a short time (a double tap, a tick by hand and one from the watch a minute later) is ONE session in every evaluation, not two.
 *
 * Rule (the same short gap as the pieces of the watch, dieselbe.js PIECE_GAP): two ticks of the same sport on the same day, the second
 * starting at most PIECE_GAP minutes after the first one ended (without a time: after its start), are one unit. The minutes: a tick without
 * time takes the time of the other; two measured times add up, except when both are the same and lie under two minutes apart (a double
 * tap), then one counts. Not merged: Strava ticks (they carry their own activity), timer sessions, the ride to work, trip days, counted
 * amounts (push-ups), «Alltag» and every tick the person has separated again (`apart: true`, set by «Trennen»).
 * Nothing is stored: the evaluations calculate it, «Trennen» only marks the ticks. Pure; tests/doppelt-ticks.test.js.
 */
import { PIECE_GAP } from './dieselbe.js';

const DOUBLE_TAP_MS = 2 * 60000;
const ms = (e) => Date.parse(e.at ?? `${e.day}T12:00:00.000Z`);
const mm = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);

/** May this tick be merged with a neighbour? */
const mergeable = (e, act) =>
  !!e?.actId && !!e.day && !e.stravaId && !e.apart && !['strava', 'timer', 'commute', 'trip', 'plan'].includes(e.via) && e.src !== 'tp'
  && !!act && act.ring !== 'everyday' && !(act.perTap > 1);

/**
 * log: flowLog, actOf: Map id → normAct. → the log with every group of near ticks replaced by its first tick, which carries
 * `min` (summed) and `zus: [ids of the ticks that went into it]`. The order of the other ticks stays.
 */
export function fasseZusammen(log = [], actOf = new Map()) {
  const groups = new Map(); // `${actId}|${day}` → the mergeable ticks, by time
  for (const e of log) {
    if (!mergeable(e, actOf.get(e.actId))) continue;
    const k = `${e.actId}|${e.day}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(e);
  }
  const head = new Map(); // id of a first tick → the merged copy
  const gone = new Set(); // ids that went into another tick
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    list.sort((a, b) => ms(a) - ms(b) || String(a.id).localeCompare(String(b.id)));
    let cur = null;
    let end = 0;
    for (const e of list) {
      const t0 = ms(e);
      if (cur && t0 - end <= PIECE_GAP * 60000) {
        const a = mm(cur.min);
        const b = mm(e.min);
        const twin = a && b && a === b && t0 - ms(cur) < DOUBLE_TAP_MS;
        cur.min = twin ? a : a && b ? a + b : a ?? b ?? undefined;
        if (cur.min == null) delete cur.min;
        cur.zus.push(e.id);
        gone.add(e.id);
        end = Math.max(end, t0 + (mm(e.min) ?? 0) * 60000);
      } else {
        cur = { ...e, zus: [] };
        head.set(e.id, cur);
        end = t0 + (mm(e.min) ?? 0) * 60000;
      }
    }
  }
  return log.filter((e) => !gone.has(e.id)).map((e) => {
    const h = head.get(e.id);
    return h?.zus.length ? h : e;
  });
}

/** The ids of all ticks that make up a merged unit (its own and the ones merged into it). */
export const zusIds = (u) => (u?.zus?.length ? [u.id, ...u.zus] : []);
