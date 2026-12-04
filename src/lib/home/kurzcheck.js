// «Kurzcheck am Velo» (Noah 24.11.2026, Sitemap «Inspektion»): the rules of the quiet row in «Up now» (heute/jetzt/kurzcheck.svelte.js). Pure.
import { addDays } from '../health.js';

export const NEAR = 2; // days before the start from which the row shows
export const BEFORE = 3; // a finished inspection this many days before the start (or later) counts as the check

/** Is the check done: a finished inspection of the bike (any level) on a day in [start - 3, today]. */
export const checkedFor = (inspections, bikeId, startDate, today) =>
  (inspections ?? []).some((x) => x?.bikeId === bikeId && x.done && x.date >= addDays(startDate, -BEFORE) && x.date <= today);

/** Is a trip so near that the row shows: it starts today, or in at most two days. */
export const isNear = (startDate, today) => !!startDate && startDate >= today && startDate <= addDays(today, NEAR);
