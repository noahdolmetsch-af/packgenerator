/**
 * «Wochenstand» on the week card of Heute (Noah 24.11.2026 «1-3», idea 3): one quiet line for the finished week,
 * «Outdoors on 5 of 7 days, meditation on 3 days, rest on 2 days», only to look at, never a grade. Pure; tested in tests/wochenstand.test.js.
 * «Rest on N days» (Noah «1-5a» 07.12.2026, idea 3 of «Was ein Haken auslöst»): the days with a tick of an activity of the ring «Erholung»
 * (sauna and the like); it counts as no training and no hours, it only says that the rest happened.
 *
 *   weekStand({ rec, acts, log, medIds, restIds, monday, sunday }) → { outdoor: { days, of } | null, med: { days } | null, rest: { days } | null }
 *
 * rec: the challenge record `outdoor` (outdoorOf); acts: the Strava activities of the week; log: flowLog entries;
 * medIds: the ids of the meditation activities; restIds: the ids of the activities of the ring «Erholung»; monday, sunday: the week.
 * outdoor is null when no challenge ran in that week; `of` counts only the days of the week the challenge covered.
 * med and rest are null with no session in the week.
 */
import { dayOf } from '../outdoor.js';

const dayList = (from, to) => {
  const out = [];
  for (let d = new Date(`${from}T12:00:00Z`); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out;
};

export function weekStand({ rec = null, acts = [], log = [], medIds = [], restIds = [], monday, sunday } = {}) {
  if (!monday || !sunday) return { outdoor: null, med: null, rest: null };
  const days = dayList(monday, sunday);
  let outdoor = null;
  if (rec?.from && !rec.stopped) {
    const covered = days.filter((d) => d >= rec.from && d <= rec.until);
    if (covered.length) outdoor = { days: covered.filter((d) => dayOf(rec, acts, d).done).length, of: covered.length };
  }
  const daysOf = (list) => {
    const ids = new Set(list);
    return new Set(log.filter((e) => ids.has(e.actId) && e.day && e.day >= monday && e.day <= sunday).map((e) => e.day));
  };
  const medDays = daysOf(medIds);
  const restDays = daysOf(restIds);
  return { outdoor, med: medDays.size ? { days: medDays.size } : null, rest: restDays.size ? { days: restDays.size } : null };
}
