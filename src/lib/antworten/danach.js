/**
 * «Und danach?» (Noah «1a», 08.12.2026, Paket «Antworten überall nutzen», Teil 2): the day after a trip, your battery and your mood next to what is
 * usual for you. Pure: the page hands in the answers (abAnswers rows). Observation only, never a cause («nach der Tour», not «wegen der Tour»).
 * A line needs an answer on the first or second day after the trip and BASE_MIN days with an answer in the 60 days before the trip.
 */
import { dailyValues } from '../abauswertung.js';
import { addDays } from '../flow.js';

/** The questions that are read: battery and mood. */
export const DANACH_QIDS = ['erholung.akku', 'spass.stimmung'];
/** Days with an answer before the trip that make «usual». */
export const BASE_MIN = 8;
/** The look back before the trip, in days. */
export const BASE_DAYS = 60;
/** From this distance (scale 1–10) a value counts as lower or higher than usual. */
export const GAP = 1;

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * rows: the answers of the days start-60 … end+2; start / end: first and last day of the trip; today: today (a day that has not come yet is not read).
 * → [{ qid, after (1 or 2: which day after the trip), day, value, usual, base (days with an answer), state: 'lower' | 'same' | 'higher' }]
 */
export function danach(rows = [], start, end, today) {
  if (!start || !end) return [];
  const out = [];
  for (const qid of DANACH_QIDS) {
    const per = dailyValues(rows, qid);
    let hit = null;
    for (const after of [1, 2]) {
      const day = addDays(end, after);
      if (day > today) break;
      if (per[day] != null) {
        hit = { after, day, value: Math.round(per[day]) };
        break;
      }
    }
    if (!hit) continue;
    const from = addDays(start, -BASE_DAYS);
    const base = Object.entries(per).filter(([d]) => d >= from && d < start).map(([, v]) => v);
    if (base.length < BASE_MIN) continue;
    const usual = Math.round(median(base) * 10) / 10;
    const diff = hit.value - usual;
    out.push({ qid, ...hit, usual, base: base.length, state: diff <= -GAP ? 'lower' : diff >= GAP ? 'higher' : 'same' });
  }
  return out;
}
