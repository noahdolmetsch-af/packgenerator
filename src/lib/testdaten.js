/**
 * «Testkopie» (testmodus.js): the made-up data of the first start of ?test. Everything here is invented
 * (ids start with «tk-», the first-start examples with «ex-»): three bikes with their bags, about thirty
 * pieces of gear, five trips (one running soon, two ridden with their debrief, one far ahead), eighteen
 * rides with heart rate and power, a few notes. All dates are calendar days counted from the day of
 * the first start; «Zurücksetzen» (TestBar.svelte) makes them new.
 * Only a file in the shape of a backup (restored like an import); the real data is never read.
 */
import { restoreBackup, APP_ID } from './backup.js';
import { SCHEMA_VERSION } from './db.js';
import { blocksAfterImport } from './updates.js';
import { examplesFile } from './firststart.js';
import { actRecord } from './training.js';
import { addDays } from './play.js';
import { localDay } from './localday.js';
import { newNote } from './notes.js';

/** The row in the «meta» table (never exported) that says: the made-up data is in. */
export const TEST_MARK = 'testkopie';

// [id, name, category, weight g, slot on the trip or null, carried on a day ride]
const GEAR = [
  ['tk-bag-bar', 'Lenkertasche 8 L', 'bags', 340, null, true],
  ['tk-bag-top', 'Oberrohrtasche', 'bags', 110, null, true],
  ['tk-stove', 'Gaskocher', 'cook', 85, 'seat', false],
  ['tk-pot', 'Titantopf 0,75 L', 'cook', 110, 'seat', false],
  ['tk-gas', 'Gaskartusche 100 g', 'cook', 190, 'seat', false],
  ['tk-bivy', 'Biwaksack', 'sleep', 380, 'seat', false],
  ['tk-pillow', 'Aufblasbares Kissen', 'sleep', 70, 'seat', false],
  ['tk-gloves', 'Langfinger-Handschuhe', 'rain', 95, 'frame', true],
  ['tk-vest', 'Windweste', 'rain', 110, 'frame', true],
  ['tk-shoes', 'Gravel-Schuhe', 'shoes', 780, null, false],
  ['tk-bar', 'Müsliriegel (6 Stück)', 'food', 300, 'frame', true],
  ['tk-water', 'Wasserfilter', 'food', 65, 'frame', false],
  ['tk-pump', 'Minipumpe', 'tools', 120, 'frame', true],
  ['tk-patch', 'Flickzeug', 'tools', 45, 'frame', true],
  ['tk-chain', 'Kettenschloss und Öl', 'tools', 60, 'frame', false],
  ['tk-brush', 'Zahnbürste und Zahnpasta', 'hyg', 40, 'seat', false],
  ['tk-sun', 'Sonnencreme', 'hyg', 80, 'frame', true],
  ['tk-id', 'Ausweis und Bargeld', 'docs', 30, 'frame', true],
  ['tk-cam', 'Kleine Kamera', 'elec', 210, 'frame', false],
  ['tk-cable', 'Ladekabel', 'elec', 40, 'frame', false],
];

const BAGS = [
  { id: 'tk-bag-bar', slot: 'bar', volumeL: 8 },
  { id: 'tk-bag-top', slot: 'top', volumeL: 1 },
];

/** The made-up data as a backup file. today: YYYY-MM-DD. */
export function testFile(today = localDay()) {
  const now = new Date().toISOString();
  const base = examplesFile(today);
  const gearItems = GEAR.map(([id, name, category, weightG]) => ({ id, name, category, carry: 'luggage', weightG, qty: 1, weightStatus: 'measured', ownership: 'owned', defaultBag: null, role: null, sets: [], domains: ['bikepacking'] }));
  const containers = BAGS.map((b) => ({ id: `bag-${b.id}`, name: GEAR.find((g) => g[0] === b.id)[1], slot: b.slot, volumeL: b.volumeL, itemId: b.id, pieces: 1 }));
  const gravel = base.tables.bikes[0]; // the gravel bike of the first-start examples, with its seat pack and frame bag
  const bikes = [
    { id: 'tk-mtb', name: 'Hardtail', weightG: 11800, slots: ['bar'], setup: { bar: 'bag-tk-bag-bar' }, fixtures: [], km: 6400, kmDate: addDays(today, -6) },
    { id: 'tk-road', name: 'Rennvelo', weightG: 8200, slots: ['top'], setup: { top: 'bag-tk-bag-top' }, fixtures: [], km: 3100, kmDate: addDays(today, -12) },
  ];
  const trip = (id, title, start, days, bikeId, bike, status, extra = {}) => ({
    id, title, domain: 'bikepacking', startDate: start, days, status, bikeId, bike, setup: [gravel, ...bikes].find((b) => b.id === bikeId)?.setup ?? {}, overnight: days > 1 ? 'outdoor' : null,
    cook: days > 1, sets: {}, purpose: {}, ready: [], entries: [], createdAt: now, updatedAt: now, ...extra,
  });
  const entries = (day, packed) => GEAR.filter((g) => g[4] && (day ? g[5] : true)).map(([itemId, , , , slot]) => ({ itemId, slot, qty: 1, packed }));
  const trips = [
    trip('tk-trip-soon', 'Gotthard-Wochenende', addDays(today, 5), 3, gravel.id, gravel.name, 'planned', { entries: entries(false, false) }),
    trip('tk-trip-far', 'Sommertour Graubünden', addDays(today, 60), 5, gravel.id, gravel.name, 'planned', { entries: [] }),
    trip('tk-trip-done1', 'Tessin Gravel', addDays(today, -45), 2, gravel.id, gravel.name, 'done', { finished: true, entries: entries(false, true) }),
    trip('tk-trip-done2', 'Feierabend am Zürichsee', addDays(today, -70), 1, 'tk-road', 'Rennvelo', 'done', { finished: true, entries: [{ itemId: 'tk-pump', slot: 'top', qty: 1, packed: true }, { itemId: 'tk-patch', slot: 'top', qty: 1, packed: true }] }),
    trip('tk-trip-mtb', 'Hardtail-Tag Uetliberg', addDays(today, 12), 1, 'tk-mtb', 'Hardtail', 'planned', { entries: [{ itemId: 'tk-bar', slot: 'bar', qty: 1, packed: false }, { itemId: 'tk-pump', slot: 'bar', qty: 1, packed: false }] }),
  ];
  const debrief = (tripId, km, note, used) => ({ tripId, status: 'done', weather: 'warmer', amount: 'much', bags: 'fine', note, items: used, missing: [], applied: [], km, kmApplied: 0, doneAt: now, createdAt: now, updatedAt: now });
  const debriefs = [
    debrief('tk-trip-done1', 182, 'Zwei schöne Tage, der Biwaksack war genau richtig. Nächstes Mal ein Liter Wasser mehr.', { 'tk-pillow': 'unused', 'tk-gloves': 'unused' }),
    debrief('tk-trip-done2', 48, 'Kurze Runde nach der Arbeit, nichts gebraucht ausser Pumpe und Flickzeug im Kopf.', { 'tk-vest': 'unused' }),
  ];
  // eighteen rides, newest first: [days ago, name, type, km, hm, minutes, avg heart rate, max, avg watt]
  const RIDES = [
    [1, 'Abendrunde Pfannenstiel', 'Ride', 42, 520, 105, 138, 168, 176],
    [2, 'Arbeitsweg', 'Ride', 9.6, 60, 28, 118, 141, null],
    [4, 'Gravel Albis', 'GravelRide', 66, 910, 220, 132, 164, 158],
    [5, 'Lauf am Fluss', 'Run', 9.1, 70, 52, 152, 174, null],
    [7, 'Sonntagsrunde Greifensee', 'Ride', 71, 640, 175, 134, 161, 169],
    [9, 'Arbeitsweg', 'Ride', 9.8, 60, 29, 117, 139, null],
    [11, 'Wanderung Hohe Rone', 'Hike', 13.4, 980, 280, 108, 146, null],
    [13, 'Gravel Lägern', 'GravelRide', 58, 760, 190, 130, 159, 151],
    [16, 'Intervalle Rennvelo', 'Ride', 51, 430, 112, 149, 177, 214],
    [18, 'Arbeitsweg', 'Ride', 9.7, 55, 27, 119, 142, null],
    [21, 'Zürichsee Runde', 'Ride', 74, 500, 180, 133, 160, 167],
    [24, 'Hardtail Waldweg', 'MountainBikeRide', 31, 640, 135, 141, 170, 148],
    [27, 'Yoga am Morgen', 'Yoga', 0, null, 40, 90, 118, null],
    [30, 'Gravel Töss', 'GravelRide', 63, 820, 205, 131, 162, 154],
    [34, 'Feierabendrunde', 'Ride', 38, 410, 92, 140, 166, 170],
    [38, 'Arbeitsweg', 'Ride', 9.6, 58, 28, 118, 140, null],
    [43, 'Tessin Tag 1', 'GravelRide', 96, 1380, 350, 128, 158, 146],
    [44, 'Tessin Tag 2', 'GravelRide', 86, 1210, 320, 127, 156, 141],
  ];
  const activities = RIDES.map(([ago, name, type, km, hm, min, hrAvg, hrMax, wAvg], i) => {
    const day = addDays(today, -ago);
    const speed = km && min ? Math.round(((km / min) * 60) * 10) / 10 : null;
    return actRecord({ id: `tk-act-${i + 1}`, startLocal: `${day}T${name === 'Arbeitsweg' ? '07:10' : '17:30'}:00`, name, type, km, hm, movingS: min * 60, elapsedS: Math.round(min * 60 * 1.08), hrAvg, hrMax, wAvg, wDevice: wAvg != null, spdAvg: speed, spdMax: speed ? Math.round(speed * 2.3 * 10) / 10 : null, commute: name === 'Arbeitsweg' });
  });
  const notes = [
    newNote({ text: 'Neue Bremsbeläge fürs Hardtail kaufen', page: 'home' }, { id: 'tk-note-1', now: new Date().toISOString() }),
    newNote({ text: 'Idee: Wochenende Engadin mit dem Rennvelo', page: 'home' }, { id: 'tk-note-2', now: new Date().toISOString() }),
    newNote({ text: 'Kette am Rennvelo bald wechseln', page: 'home', bikeId: 'tk-road' }, { id: 'tk-note-3', now: new Date().toISOString() }),
  ];
  const T = base.tables;
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now,
    tables: {
      ...T,
      bikes: [...T.bikes, ...bikes],
      containers: [...T.containers, ...containers],
      items: [...T.items, ...gearItems],
      trips: [...T.trips, ...trips],
      debriefs: [...T.debriefs, ...debriefs],
      activities,
      notes,
    },
  };
}

/** The first start of ?test: put the made-up data in once. → true when it was put in now. */
export async function ensureTestData(db, today = localDay()) {
  if (await db.table('meta').get(TEST_MARK)) return false;
  const file = testFile(today);
  await restoreBackup(db, file, 'merge');
  await blocksAfterImport(db, file, 'merge');
  await db.table('meta').put({ key: TEST_MARK, at: new Date().toISOString() });
  return true;
}

/** «Zurücksetzen»: the whole test database and the snapshot database go; the next start puts the made-up data in again. */
export async function wipeTestData(db, snapName) {
  await db.delete();
  try {
    const { default: Dexie } = await import('dexie');
    await Dexie.delete(snapName);
  } catch {
    /* no snapshot database yet */
  }
}
