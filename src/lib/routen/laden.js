/**
 * The data a list of routes needs, loaded when a window opens (the data is big, so nothing here runs at the start of the app):
 * the tours of the suggestions and what the short reasons «Why this fits» need (pace, home place, free time, form, rides you know).
 * Used by «Find a route» (RouteFinden.svelte) and by the route block of «New trip» (VeloRouten.svelte).
 */
import { db } from '../db.js';
import { PACE_KEY, paceOf } from '../pace.js';
import { HOME_PLACE } from '../know.js';
import { heatLines } from '../heat/heat.js';
import { AGENDA_KEY, prefsOf } from '../agenda.js';
import { ITEMS_KEY } from '../woche.js';
import { loadForm } from '../form-data.js';
import { dayAnswer } from '../flow/form/tagesantwort.js';
import { loadCore } from '../wetter/kern.js';
import { gridOf } from '../vorschlaege/regeln.js';
import { freeToday } from '../vorschlaege/passt.js';

/** All tours of the suggestions: the official network (two files), the OpenStreetMap ones and the multi-day tours made of them. */
export async function loadAllTours() {
  const [a, b, d, o] = await Promise.all([import('../vorschlaege/data/netz.js'), import('../vorschlaege/data/netz-mehr.js'), import('../vorschlaege/tage.js'), import('../vorschlaege/data/osm.js')]);
  const stages = [...a.default, ...b.default];
  return [...stages, ...(o?.default ?? []), ...d.daysOf(stages)];
}

/**
 * What the reasons need: { ctx, hidden } — ctx = { month, pace, grid, home, mode, win, form, bikes } (read by whyOf()),
 * hidden = the ids of the tours you hid on the page «Tour suggestions».
 */
export async function loadRouteBasis(today, month) {
  const [paceS, homeS, bikesR, form, rides, set2, evs, hiddenS] = await Promise.all([
    db.settings.get(PACE_KEY),
    db.settings.get(HOME_PLACE),
    db.bikes.toArray().catch(() => []),
    loadForm(today).catch(() => null),
    Promise.all([db.activities ? db.activities.toArray() : [], db.rides.toArray(), db.tracks ? db.tracks.where('kind').equals('rec').toArray() : []]).catch(() => [[], [], []]),
    db.settings.bulkGet([AGENDA_KEY, ITEMS_KEY]),
    db.gEvents.where('day').aboveOrEqual(today).limit(300).toArray().catch(() => []),
    db.settings.get('tourvorschlaege'),
  ]);
  const pace = paceOf(paceS?.value ?? null);
  const home = homeS?.value?.lat != null ? homeS.value : null;
  const [activities, ridesT, tracks] = rides;
  const grid = gridOf(heatLines({ activities, rides: ridesT, tracks, today }).filter((l) => l.kind === 'bike').map((l) => l.pts));
  const core = home ? await loadCore(db, home).catch(() => null) : null;
  const calOn = prefsOf(set2?.[0]?.value).calendar;
  const win = core ? freeToday(core, calOn ? evs : [], Array.isArray(set2?.[1]?.value) ? set2[1].value : []) : null;
  const ctx = { month, pace, grid, home, mode: 'pt', win, form: dayAnswer(form?.ready)?.level ?? null, bikes: bikesR };
  const hidden = Array.isArray(hiddenS?.value?.hidden) ? hiddenS.value.hidden : [];
  return { ctx, hidden };
}
