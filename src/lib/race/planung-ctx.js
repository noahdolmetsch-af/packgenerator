/**
 * «Die Planungszahl stimmt überall» (Noah «alle befunde» 29.12.2026, Impeccable-Test Rennen, F1): the context the planning
 * points are counted with. The tab «Bereit?» (Planung.svelte) and the headless counter (PlanungSum.svelte) build it here,
 * so both count the same 21 points from the same inputs.
 */
import { sunTimes } from '../blockplan.js';
import { wearRows, wearForTrip } from '../wear.js';
import { withVisits } from '../workshop.js';

/** ctx of RaceDetail + the three small queries (km book, visits, home place) → the context planungOf reads. */
export function pctxOf(ctx, { visits = [], km = [], home = null } = {}) {
  const startPt = ctx.pts?.[0] ?? null;
  const wear =
    ctx.bike && ctx.trip?.startDate
      ? wearForTrip(wearRows(withVisits(ctx.bike, visits), { entries: km, today: ctx.today }), { ...ctx.trip, route: ctx.stored?.route ?? ctx.trip.route }, ctx.today)
      : [];
  return {
    ...ctx,
    wear,
    sun: (day) => (startPt ? sunTimes(day, Number(startPt.lat), Number(startPt.lon)) : null),
    sunAt: (lat, lon, day) => sunTimes(day, lat, lon),
    home,
  };
}
