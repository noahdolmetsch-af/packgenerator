/**
 * «Test- und Beispiel-Reste» (Noah 06.12.2026 «Ja», Gesamtklicktest, Test-Reste aufräumen): what is left of testing and of the first
 * start in a person's data, shown as a list in Ich › Test- und Beispiel-Reste, deleted one entry at a time with «⋯ › Löschen».
 *
 * Only the NAME decides, never a guess (the same rule as everywhere: testname.js isTestName; the two made-up trips of the first start by
 * their id or by «(Beispiel)» in the name). Strava activities are not looked at at all («FTP Ramp Test» is a real ride).
 * Nothing is archived and nothing is deleted from here: every row has its own question (askDelete) and its own Undo; «Zuletzt gelöscht»
 * keeps it for 30 days. Tours and rides use the shared delete of touren/loeschen.js; a template is deleted here (deleteTemplate).
 */
import { isTestName, isTestTrip } from '../testname.js';
import { TEMPLATES_KEY } from '../templates.js';
import { EXAMPLE_IDS } from '../touren/aufraeumen.js';

const named = (s) => /\((Beispiel|example)\)/i.test(String(s ?? ''));

/** Why a tour is listed: 'example' (made up by the first start), 'test' (the name, or the «Test trip» switch), or '' (not listed). */
export function tripReason(trip) {
  if (!trip) return '';
  if (EXAMPLE_IDS.includes(trip.id) || named(trip.title)) return 'example';
  if (isTestTrip(trip) || isTestName(trip.title)) return 'test';
  return '';
}

/**
 * What is left: { trips: [{ id, name, start, why, archived }], rides: [{ id, name, date, km }], templates: [{ id, name }], n }.
 * Newest first inside each group; examples after the tests.
 */
export function findReste({ trips = [], rides = [], templates = [] } = {}) {
  const t = trips
    .map((x) => ({ id: x.id, name: String(x.title ?? '').trim(), start: x.startDate ?? '', why: tripReason(x), archived: !!x.archivedAt }))
    .filter((x) => x.why)
    .sort((a, b) => (a.why === b.why ? String(b.start).localeCompare(String(a.start)) || a.name.localeCompare(b.name) : a.why === 'test' ? -1 : 1));
  const r = rides
    .filter((x) => isTestName(x.name))
    .map((x) => ({ id: x.id, name: String(x.name ?? '').trim(), date: x.date ?? '', km: Number(x.km) || 0 }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || a.name.localeCompare(b.name));
  const p = (Array.isArray(templates) ? templates : [])
    .filter((x) => isTestName(x?.name))
    .map((x) => ({ id: x.id, name: String(x.name ?? '').trim() }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { trips: t, rides: r, templates: p, n: t.length + r.length + p.length };
}

/** From the database. */
export async function resteState(db) {
  const [trips, rides, rec] = await Promise.all([db.trips.toArray(), db.rides.toArray(), db.settings.get(TEMPLATES_KEY)]);
  return findReste({ trips, rides, templates: rec?.value ?? [] });
}

/** Deletes one template. → { rec, row } for undoTemplate (null when it is not there). The list stays as it is otherwise. */
export function deleteTemplate(db, id) {
  return db.transaction('rw', db.settings, async () => {
    const rec = await db.settings.get(TEMPLATES_KEY);
    const list = Array.isArray(rec?.value) ? rec.value : [];
    const row = list.find((x) => x.id === id);
    if (!row) return null;
    await db.settings.put({ ...rec, value: list.filter((x) => x.id !== id) });
    return { rec, row };
  });
}

/** Undo of deleteTemplate: the template back at its place in the list. */
export function undoTemplate(db, saved) {
  if (!saved) return Promise.resolve();
  return db.transaction('rw', db.settings, async () => {
    const rec = await db.settings.get(TEMPLATES_KEY);
    const list = Array.isArray(rec?.value) ? rec.value : [];
    if (list.some((x) => x.id === saved.row.id)) return;
    const was = Array.isArray(saved.rec?.value) ? saved.rec.value : [];
    const at = was.findIndex((x) => x.id === saved.row.id);
    const next = [...list];
    next.splice(at < 0 ? next.length : Math.min(at, next.length), 0, saved.row);
    await db.settings.put({ ...(rec ?? saved.rec), key: TEMPLATES_KEY, value: next });
  });
}
