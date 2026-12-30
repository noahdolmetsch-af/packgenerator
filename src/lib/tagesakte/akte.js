/**
 * «Tagesakte» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 2, `docs/decisions/tagesakte.md`): everything the app knows about ONE day, put together
 * from the places that already count it, never a new number: the Fitbit day (messwerte.js dayTable, with your usual range of auswerten/normal.js),
 * the finished activities and quiet things (flow/alle-aktivitaeten.js), the ticks, the answers (abfragen history), the kept weather (daydata.js)
 * and the quiet-minutes suggestion of that day (ruhe/anlass.js). Pure: no page, no database, no clock. The reading of the tables is lesen.js.
 * Observation only: nothing is rated, no cause is named, nothing is saved (the sheet only reads).
 */
import { dayTable } from '../messwerte.js';
import { normalOf, placeIn } from '../auswerten/normal.js';
import { dayIn } from '../ruhe/anlass.js';

/** The values of the body, in this order: the night that ended that morning, the pulse values of the Fitbit day, the steps, the active zone minutes. */
export const BODY_KEYS = ['sleep', 'hrv', 'rhr', 'steps', 'azm'];
/** Only these have a usual range (normal.js NORMAL_KEYS); steps and zone minutes are shown as they are. */
const WITH_USUAL = new Set(['sleep', 'hrv', 'rhr']);

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The body of a day: [{ key, value, usual: { lo, hi } | null, place: 'below' | 'usual' | 'above' | null }]. The usual range is the one of today's 12 months. */
export function bodyOf(table, day, today) {
  const row = table.get(day);
  const out = [];
  for (const key of BODY_KEYS) {
    const value = fin(row?.[key]);
    if (value == null || !(value > 0)) continue;
    const n = WITH_USUAL.has(key) ? normalOf(table, key, today) : null;
    out.push({ key, value, usual: n ? { lo: n.q1, hi: n.q3 } : null, place: n ? placeIn(n, value) : null });
  }
  return out;
}

/**
 * The record of one day.
 * rows: alleZeilen() (every finished activity and quiet thing, newest first); health: healthDays; log: the ticks (flowLog); answers: the history rows (abfragen
 * historyRows, rides included: those are left out here, the rides are in `rows`); weather / outdoor / events: loadDayData; ruhe: the setting `ruhe`.
 * → { day, future, body, moved, ticked, felt, weather, outdoorMin, events, said, empty }
 */
export function akteOf({ day, today, rows = [], health = [], log = [], answers = [], weather = {}, outdoor = {}, events = {}, ruhe = null } = {}) {
  const future = day > today;
  if (future) return { day, future: true, body: [], moved: [], ticked: [], felt: [], weather: null, outdoorMin: null, events: null, said: null, empty: true };
  const table = dayTable({ health });
  const body = bodyOf(table, day, today);
  const moved = rows.filter((r) => r.day === day).sort((a, b) => String(a.time ?? '').localeCompare(String(b.time ?? '')));
  const seen = new Set(moved.map((r) => r.actId).filter(Boolean));
  const ticked = [...new Set(log.filter((e) => e?.day === day && e.actId && !seen.has(e.actId)).map((e) => e.actId))];
  const felt = answers.filter((r) => r?.day === day && r.kind !== 'ride').sort((a, b) => String(a.at ?? '').localeCompare(String(b.at ?? '')));
  const w = weather?.[day] ?? null;
  const wx = w && [w.tmax, w.rainMm, w.sunH].some((v) => fin(v) != null) ? w : null;
  const outdoorMin = fin(outdoor?.[day]);
  const evts = fin(events?.[day]);
  const said = dayIn(ruhe, day);
  const empty = !body.length && !moved.length && !ticked.length && !felt.length && !wx && !said && !(outdoorMin > 0);
  return { day, future: false, body, moved, ticked, felt, weather: wx, outdoorMin: outdoorMin > 0 ? outdoorMin : null, events: evts > 0 ? evts : null, said, empty };
}
