/**
 * «Abgehakt zählt mit» (Noah 05.12.2026 «1a 2b 3a», Thread «Wochenplan-Vorschläge verlässlich machen»): a unit of the weekly plan that was
 * ticked off with the real duration (the sheet «Wie lange?» writes it in the history, flowLog: `via: 'plan'`, `unit`, `min`) counts at «Done» of
 * Training › Week with that duration, but only while the same day holds no recording of the same sport (Strava, Fitbit …). A recording that
 * arrives later takes the place of the tick by itself; nothing is stored for it, the sum is computed on every view (nothing to migrate,
 * nothing to take back). The tick without a duration («only in the plan», no minutes chosen) does not count, and the small daily habits,
 * the rest day and units from TrainingPeaks (handSecs counts those) stay out.
 * Pure functions; tests in tests/abgehakt-zaehlt.test.js.
 */
import { FITS, QUIET, weekLog } from './wochenlog.js';
import { mondayOf } from '../training.js';

/** Which recordings are the same sport as a kind of unit: those of the suggestions, plus hockey (not suggested, but never counted twice). */
export const SAME_SPORT = { ...FITS, hockey: (a) => /hockey/i.test(a.type ?? '') };
/** Unit kinds that never count by tick: the small daily habits, the rest day and the sauna (no sport, no recording). */
const SKIP = [...QUIET, 'rest', 'sauna', 'tp'];

/** The units of a week and when the tick of each was set: the plan of this week or the snapshot kept for it. */
export const weekUnitsOf = (log, monday, live = null) => live ?? weekLog(log, monday).snap?.units ?? [];

/**
 * The ticked units of one week that count by hand.
 * units: the week's units ({ id, type, d, mins }); done: { unitId: day }; released: ids let go; entries: history entries (flowLog);
 * acts: the recordings (db.activities). → { secs, items: [{ id, type, day, mins }] } (items: only the counted ones).
 */
export function handTicks({ units = [], done = {}, released = [], entries = [], acts = [], monday }) {
  const items = [];
  for (const u of units) {
    if (!u || SKIP.includes(u.type) || !done[u.id] || released.includes(u.id)) continue;
    // the newest entry of the unit in this week; one without a duration says «I did not give a time», so it counts nothing
    const mine = entries.filter((e) => e.via === 'plan' && e.unit === u.id && mondayOf(e.day) === monday).sort((a, b) => String(a.at ?? '').localeCompare(String(b.at ?? '')));
    const e = mine.at(-1);
    const mins = Math.round(Number(e?.min));
    if (!e || !(mins >= 1 && mins <= 1440)) continue;
    const day = /^\d{4}-\d{2}-\d{2}$/.test(done[u.id]) ? done[u.id] : e.day;
    const same = SAME_SPORT[u.type];
    // a recording of the same sport on that day takes the place of the tick (never counted twice)
    if (same && acts.some((a) => a.day === day && !a.commute && same(a))) continue;
    items.push({ id: u.id, type: u.type, day, mins });
  }
  return { secs: items.reduce((s, x) => s + x.mins * 60, 0), items };
}
