/**
 * «Puls der Zeilen»: for the list Training › Aktivitäten the pulse of ONE row from ONE source (Noah 08.12.2026 «Zeit in Pulszonen in der Übersicht leer»,
 * «bei der E-MTB-Fahrt und bei Zwift fehlt der Ø Puls»): the pulse of Strava when it makes sense (flow/pulsquelle.js), else the pulse of the watch that
 * recorded the same session; a workout only the watch knows has the pulse of the watch. The curve of the watch is the kept one (flow/uhrkurve.js); only when
 * `ask` is true a missing one is fetched from the server (the newest rows only, so opening the list never starts a long chain of calls).
 * → { secs, avg, max, source: 'strava' | 'watch' } or null.
 */
import { zoneSecs } from '../training.js';
import { HEALTH_FEEL_KEY } from './healthfeel.js';
import { parseId, workoutOf, loadCurve, curveZones, cleanCurve, trimCurve, CURVE_PREFIX, watchId } from './uhrkurve.js';
import { checkCurve, checkHist, ceilingOf, pairedWatch } from './pulsquelle.js';

/** Does this row still need the watch (no pulse of its own that makes sense)? Synchronous, so the list decides without a read. */
export function ownPulse(row, bounds) {
  if (!row || row.fromTick || row.fromWatch) return null;
  if (!row.hist || !Object.keys(row.hist).length) return null;
  if (!checkHist(row.hist, { ceiling: ceilingOf(bounds) }).ok) return null;
  const secs = zoneSecs(row.hist, bounds);
  return secs ? { secs, avg: row.hrAvg ?? null, max: row.hrMax ?? null, source: 'strava' } : null;
}

export async function watchPulse(db, row, bounds, { call = null, ask = false } = {}) {
  if (!row || row.fromTick) return null;
  const date = row.day;
  const healthRow = await db.healthDays.get(date).catch(() => null);
  if (!healthRow) return null;
  let w = null;
  if (row.fromWatch) {
    const feel = await db.settings.get(HEALTH_FEEL_KEY).catch(() => null);
    w = workoutOf(String(row.id).replace(/^watch\|/, ''), healthRow, feel?.value ?? null);
  } else w = pairedWatch(row, healthRow);
  if (!w) return null;
  let cur;
  if (ask && call) cur = await loadCurve(db, date, w, { call });
  else {
    const kept = cleanCurve(await db.meta.get(CURVE_PREFIX + watchId(date, w)).catch(() => null));
    const part = kept && w.cut ? trimCurve(kept, w.cut) : kept; // a shortened workout: only the part that counts
    cur = part ? { state: 'ok', ...part } : { state: 'none' };
  }
  if (cur.state !== 'ok') return null;
  // a Strava activity only takes the watch when its pulse of the watch makes sense; a workout of the watch has no other source
  if (!row.fromWatch && !checkCurve(cur.curve, { ceiling: ceilingOf(bounds), endMin: cur.endMin }).ok) return null;
  const secs = curveZones(cur, bounds);
  return secs ? { secs, avg: cur.avg ?? null, max: cur.max ?? null, source: 'watch' } : null;
}
