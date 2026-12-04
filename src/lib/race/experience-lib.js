/**
 * «Erfahrungen zurück in den Rennatlas» (Noah 02.12.2026 «1b dann c»): what you lived at a race stands again at the race
 * of your race list, so you see it when you think about the next year. Nothing is stored here: it reads the races you
 * rode (a trip of the app with the same name, years and numbers left out, whose last day is over), their note for the
 * year and their learnings from «After the race». Tested in tests/race-experience.test.js.
 *
 * → [{ id, year, days, km, note, learns: [{ id, rule, action }], more }] newest year first; [] when you never rode it.
 */
import { seriesKey, isRaceTrip, addDay } from './race.js';
import { learningsOf } from '../review/rueckblick.js';

export const SHOW_LEARNS = 3;

export function experienceOf(row, { trips = [], races = {}, learnings = [], today = '' } = {}) {
  const key = seriesKey(row?.name);
  if (!key) return [];
  return trips
    .filter((t) => !t.skipped && t.startDate && isRaceTrip(t, races) && seriesKey(t.title) === key && addDay(t.startDate, Math.max(1, Number(t.days) || 1) - 1) < today)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map((t) => {
      const st = races[t.id] ?? {};
      const all = learningsOf(t, learnings)
        .filter((l) => String(l.rule ?? '').trim())
        .map((l) => ({ id: l.id, rule: String(l.rule).trim(), action: String(l.action ?? '').trim() }));
      const km = (st.route ?? t.route)?.km;
      return {
        id: t.id,
        year: t.startDate.slice(0, 4),
        days: Math.max(1, Number(t.days) || 1),
        km: km ? Math.round(km) : null,
        note: String(st.yearNote ?? '').trim(),
        learns: all.slice(0, SHOW_LEARNS),
        more: Math.max(0, all.length - SHOW_LEARNS),
      };
    });
}

/** The years you rode a race of your list, oldest first: «2024, 2026» (for the line in the list). */
export const rodeYears = (exp) => exp.map((e) => e.year).sort().join(', ');
