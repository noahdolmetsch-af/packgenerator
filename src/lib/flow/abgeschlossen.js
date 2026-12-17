/**
 * «Alle abgeschlossenen Aktivitäten» (Noah 06.12.2026, Thread «Letzte Aktivität zuoberst auf Heute zeigen»): ONE list of everything the person did,
 * every sport, newest first. It is the list of Training › Aktivitäten and the source of the card «Letzte Aktivität» on Heute, so both always agree.
 *
 * Three kinds of row, each with the fields the list of Training already drew (day, time, name, kind, movingS, km, hm, hrAvg, hist, id …):
 *   • a Strava activity (db.activities, the slim «lite» rows): its own page `#/flow/training/a/<id>` with every evaluation;
 *   • a workout that only the Fitbit watch knows (`fromWatch: true`, uhreinheiten.js watchActs): its page `#/flow/training/w/<id>`;
 *   • a sport that was only ticked by hand, with the timer or from the plan (`fromTick: true`): its page «Geschafft» `#/flow/geschafft?e=<id>`.
 * Nothing counts twice: a tick that belongs to a Strava activity or to a workout of the watch (same id, or the same sport on the same day) is that row,
 * not one more (einheiten.js and the rule of uhreinheiten.js watchUnits). A tick the watch made itself (`via: 'fitbit'`) is also no row of its own
 * when its session is on Strava or in the list of the watch at the same time (`watchTickCovered`, Noah 16.12.2026 «Bitte prüfe auf Duplikate»: «Velo draussen»
 * and «Gym» stood twice, once from the watch and once as «Abgehakt», and a ride the watch had cut into pieces stood next to its Strava activity). Only sports count: meditation, sauna and everyday habits are no activity here,
 * nor are counted amounts (push-ups), the ride to work and TrainingPeaks entries. Only reading: nothing is saved.
 * Pure; the reading of the tables is in abgeschlossen-lesen.js. tests/abgeschlossen.test.js.
 */
import { einheiten } from './einheiten.js';
import { watchActs } from './uhreinheiten.js';
import { idOf, typeOf, actFor } from './fitbittraining.js';
import { sameSession } from './dieselbe.js';
import { normAct } from '../flow.js';
import { USUAL_KEY, usualMap } from './usualmin.js';
import { TICKS_KEY, prefsOf } from '../stravaticks.js';
import { HEALTH_FEEL_KEY } from './healthfeel.js';
import { byNewest } from '../training.js';

const pad = (n) => String(n).padStart(2, '0');
/** The clock time (HH:MM, this device) of an ISO moment. */
const clock = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '12:00' : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
/** The kind (the filter chips of the list) of a sport that has no Strava type: bike, run or other. */
export const tickKind = (actId) => (/^(bike|spin)/.test(String(actId ?? '')) ? 'bike' : /^run/.test(String(actId ?? '')) ? 'run' : 'other');

const FAMILY = { bike: 'BIKING', run: 'RUNNING', other: 'OTHER' };
const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/**
 * Is this tick, made by the watch itself, the same session as a row of Strava or of the watch's own list (so it would stand twice)?
 * tick: { day, time (HH:MM), min, kind }; strava: Strava rows; watch: rows of the watch. Strava: the rule of dieselbe.js (the times touch, or the
 * same sport at most 30 minutes apart; «other» fits every sport). Watch: the times touch and the sport fits (no neighbour at some distance).
 */
export function watchTickCovered(tick, strava = [], watch = []) {
  const ex = { start: tick.time, min: tick.min, type: FAMILY[tick.kind] ?? 'OTHER' };
  if (strava.some((a) => sameSession(tick.day, ex, a))) return true;
  const fs = toMin(tick.time);
  if (fs == null) return false;
  const fe = fs + Math.max(1, Number(tick.min) || 1);
  return watch.some((w) => {
    const ws = toMin(w.time);
    if (w.day !== tick.day || ws == null) return false;
    const we = ws + Math.max(1, Math.round((w.movingS || 0) / 60));
    const fits = w.kind === tick.kind || w.kind === 'other' || tick.kind === 'other';
    return fits && fs < we && ws < fe;
  });
}

/**
 * activities: the Strava rows (lite is enough); acts: flowActs; log: flowLog; set: { [settings key]: value } (sport.usualMin, strava.ticks, training.healthfeel);
 * health: healthDays rows; declined: ids left out with «Nicht zählen». → rows, newest first.
 */
export function abgeschlossen({ activities = [], acts = [], log = [], set = {}, health = [], declined = [] } = {}) {
  const live = acts.map(normAct);
  const strava = activities.filter((a) => a?.day);
  const watch = watchActs(health, strava, set[HEALTH_FEEL_KEY] ?? null, declined).map((w) => ({ ...w, time: w.time ?? '00:00', hrAvg: w.hrAvg ?? null }));
  // the ticks of the watch's own workouts are those workouts (same id), and a sport ticked by hand on the day of the same sport's workout too (the workout has the pulse)
  const watchIds = new Set(watch.map((w) => idOf(w.day, { start: w.time })));
  const watchSport = new Set();
  for (const w of watch) {
    const k = typeOf({ name: w.name, type: w.exType, km: w.exKm });
    const actId = k ? actFor(k.key, live, log) : null;
    if (actId) watchSport.add(`${actId}|${w.day}`);
  }
  const ticks = [];
  const byId = new Map(live.map((a) => [a.id, a]));
  const viaOf = new Map(log.map((e) => [e.id, e.via]));
  for (const u of einheiten({ log, activities: strava, acts, usual: usualMap(set[USUAL_KEY]), map: prefsOf(set[TICKS_KEY]).map })) {
    if (u.stravaId || !['hand', 'timer', 'plan'].includes(u.quelle) || !u.actId) continue;
    const a = byId.get(u.actId);
    if (!a || a.ring !== 'move' || a.perTap > 1) continue;
    if (watchIds.has(u.id) || watchSport.has(`${u.actId}|${u.day}`)) continue;
    const kind = tickKind(u.actId);
    const time = clock(u.at);
    if (viaOf.get(u.id) === 'fitbit' && watchTickCovered({ day: u.day, time, min: u.min, kind }, strava, watch)) continue;
    ticks.push({
      id: u.id,
      day: u.day,
      time,
      actId: u.actId,
      name: '',
      kind,
      movingS: u.min && u.minQuelle === 'gemessen' ? u.min * 60 : 0,
      km: 0,
      hm: null,
      hrAvg: null,
      ...(u.feel ? { feel: u.feel } : {}),
      fromTick: true,
    });
  }
  return [...strava, ...watch, ...ticks].sort(byNewest);
}

/** The page of one row: Strava activity, workout of the watch or the page «Geschafft» of a tick. */
export const hrefOfRow = (row) => (row.fromTick ? `#/flow/geschafft?e=${encodeURIComponent(row.id)}` : row.fromWatch ? `#/flow/training/w/${encodeURIComponent(String(row.id).slice(6))}` : `#/flow/training/a/${encodeURIComponent(row.id)}`);
