/**
 * «Erster Start» (Noah 14.10.2026 «Persönlich und Standard», decision 5 «passt»; 20.10.2026 «2a sofort und
 * wir machen b auch»): a new, empty app asks once «Start with examples» or «Start empty», so a friend who
 * opens the link sees full pages right away.
 *
 * - With examples: a made-up bike, bags, some gear and a 2-day trip in ten days (all fictional, ids «ex-»),
 *   a finished day ride three weeks ago with its debrief (so «Rückblick» shows something), plus the
 *   twelve starter activities of Active that every new app gets (flowdb.js ensureSeed).
 * - Empty: the twelve starter activities go too (they belong to the examples); nothing else changes.
 * The answer and the ids of the examples are one setting (FIRST_KEY, in the backup), so the question never
 * comes back and Me › Data and backup can take the examples away again (removeExamples, with Undo).
 *
 * Only a truly new app is asked (isFresh): every table empty except the app's own seeds, no demo, no
 * pairing with another device. Noah's data is never touched. Window: lib/firststart/FirstStart.svelte.
 */
import { restoreBackup, APP_ID } from './backup.js';
import { SCHEMA_VERSION } from './db.js';
import { blocksAfterImport } from './updates.js';
import { seedActs, newEntry } from './flow.js';
import { seedTemplates, seedTemplates2 } from './flowmed.js';
import { WALK } from './flowtiles.js';
import { addDays } from './play.js';
import { readCfg } from './sync/engine.js';
import { t } from './i18n.svelte.js';

export const FIRST_KEY = 'firstStart';
/** Tables the app fills by itself on a new start (settings, its own notes, the starter activities). */
const SEEDED = new Set(['settings', 'meta', 'flowActs', 'flowTemplates']);
/** The tables that hold the examples, in the order they are put back. */
export const EXAMPLE_TABLES = ['bikes', 'containers', 'items', 'trips', 'debriefs', 'flowActs', 'flowLog'];
/** The ticks of the example week (Noah 23.11.2026 «1-5a», «Muster-Woche»): ids start with this, so they are never taken for your own. */
export const TICK_PREFIX = 'ex-tick-';
/** The key of a row (debriefs are keyed by their trip). */
const keyOf = (name, row) => (name === 'debriefs' ? row.tripId : row.id);

// [id, name (English key for t()), category, carry, weight g, slot on the trip or null]
const DAY_GEAR = new Set(['ex-frame', 'ex-jacket', 'ex-tool', 'ex-tube', 'ex-bottle', 'ex-jersey']);
const GEAR = [
  ['ex-seat', 'Seat pack 12 L', 'bags', 'luggage', 390, null],
  ['ex-frame', 'Frame bag', 'bags', 'luggage', 220, null],
  ['ex-sleep', 'Down sleeping bag', 'sleep', 'luggage', 820, 'seat'],
  ['ex-mat', 'Sleeping mat', 'sleep', 'luggage', 410, 'seat'],
  ['ex-tent', 'Tarp|example', 'sleep', 'luggage', 480, 'seat'],
  ['ex-jacket', 'Rain jacket|play', 'rain', 'luggage', 250, 'frame'],
  ['ex-tool', 'Tool kit', 'tools', 'luggage', 240, 'frame'],
  ['ex-tube', 'Spare tube|example', 'tools', 'luggage', 110, 'frame'],
  ['ex-power', 'Power bank|play', 'elec', 'luggage', 180, 'frame'],
  ['ex-lamp', 'Head torch', 'light', 'luggage', 90, 'frame'],
  ['ex-bottle', 'Water bottle|example', 'food', 'luggage', 80, null],
  ['ex-jersey', 'Jersey|play', 'onbike', 'body', 140, 'body'],
  ['ex-fleece', 'Fleece jumper|example', 'offbike', 'luggage', 300, null],
];

/**
 * Einzelidee Heute 7 (UC-309-I1 «Beispiel mit eigenem Bezug», Noah 25.10.2026): before the examples go in,
 * a short interest check picks the few that fit, so the app is not filled with things you never use.
 * nights: the 2-day trip with sleeping gear; days: the ridden day ride with its debrief; active: the twelve
 * starter activities. All three are on as a suggestion; at least one stays on.
 */
export const INTERESTS = [
  { key: 'nights', name: 'Trips with a night out', sub: 'a 2-day trip, sleeping bag, mat, tarp' },
  { key: 'days', name: 'Day rides', sub: 'a ridden day ride with its debrief' },
  { key: 'active', name: 'Active and everyday', sub: 'twelve activities like walk, yoga, sauna' },
];
export const ALL_INTERESTS = INTERESTS.map((x) => x.key);

/**
 * «Wofür kommst du?» (Noah «1a-5a» 07.12.2026, Idee 4): the three lines of the welcome window are the three picks.
 * Trips → both trip examples; Tick off → the starter activities; Bike and gear alone → a bike with a day ride.
 * At least one pick stays on; none at all means all.
 */
export const PICKS = ['tours', 'tick', 'care'];
export function interestsOfPicks(picks = {}) {
  const on = PICKS.filter((k) => picks[k]);
  if (!on.length) return [...ALL_INTERESTS];
  const out = [];
  if (picks.tours) out.push('nights', 'days');
  else if (picks.care) out.push('days');
  if (picks.tick) out.push('active');
  return out;
}
/** Does what was picked include planning trips or looking after bike and gear? (else «Starte hier» leads to ticking off) */
export const wantsTours = (interests) => interestsOf(interests).some((k) => k === 'nights' || k === 'days');

/**
 * «Welche Sportart zuerst?» (Noah «1a» 01.01.2027, Paket 3): the welcome window may name the sports the person comes for. Only the app's own
 * trip areas (domains.js) are offered, none picked at first; the picks stay in the record `firstStart` (field `sports`, in the backup).
 * They decide one thing: the area the first new trip of «Starte hier» opens with (the first pick). Nothing is filtered by them.
 */
export const FIRST_SPORTS = ['bikepacking', 'ski', 'hiking'];
export const sportsOf = (list) => [...new Set((Array.isArray(list) ? list : []).filter((k) => FIRST_SPORTS.includes(k)))];

/**
 * «Später» (Noah «3a» 07.12.2026, Idee 3): the welcome window rests for three days on this device instead of coming
 * back at every start. Days are calendar days (localDay), never milliseconds.
 */
export const LATER_KEY = 'firstStart.later';
export const LATER_DAYS = 3;
/** The day «Later» was tapped on this device (localStorage, one device only: it is a question about this screen), or null. */
export function laterGet() {
  try {
    return localStorage.getItem(LATER_KEY);
  } catch {
    return null;
  }
}
export function laterSet(day) {
  try {
    localStorage.setItem(LATER_KEY, day);
  } catch {
    /* private window: the window comes back at the next start, as before */
  }
}
/** days: how long «Later» rests (3; the window «Your data is missing» rests one day only, hadData.js). */
export const isSnoozed = (today, stored, days = LATER_DAYS) => !!stored && /^\d{4}-\d{2}-\d{2}$/.test(stored) && today < addDays(stored, days);

/** The interests made safe: known keys only; none at all → all. */
export const interestsOf = (list) => {
  const k = (Array.isArray(list) ? list : []).filter((x) => ALL_INTERESTS.includes(x));
  return k.length ? [...new Set(k)] : [...ALL_INTERESTS];
};

/** The example data as a backup file (merged like an import). today: YYYY-MM-DD; interests: see INTERESTS. */
export function examplesFile(today, interests = ALL_INTERESTS) {
  const want = interestsOf(interests);
  const file = allExamples(today);
  const nights = want.includes('nights');
  const days = want.includes('days');
  // the example week (ticks of the starter activities) belongs to «Active and everyday»
  const flowLog = want.includes('active') ? file.tables.flowLog : [];
  if (nights && days) return { ...file, tables: { ...file.tables, flowLog } };
  const tb = file.tables;
  if (!nights && !days) return { ...file, tables: { bikes: [], containers: [], items: [], trips: [], debriefs: [], flowLog } };
  // a night out needs the whole gear of its trip; day rides only the day gear
  const keepItem = (id) => nights || DAY_GEAR.has(id);
  const items = tb.items.filter((i) => keepItem(i.id));
  const ids = new Set(items.map((i) => i.id));
  const containers = tb.containers.filter((c) => ids.has(c.itemId));
  const bags = new Set(containers.map((c) => c.id));
  const setupOf = (setup) => Object.fromEntries(Object.entries(setup ?? {}).filter(([, id]) => bags.has(id)));
  return {
    ...file,
    tables: {
      bikes: tb.bikes.map((b) => ({ ...b, setup: setupOf(b.setup), slots: b.slots.filter((sl) => setupOf(b.setup)[sl]) })),
      containers,
      items,
      trips: tb.trips.filter((x) => (x.id === 'ex-trip' ? nights : days)).map((x) => ({ ...x, setup: setupOf(x.setup) })),
      debriefs: days ? tb.debriefs : [],
      flowLog,
    },
  };
}

function allExamples(today) {
  const now = new Date().toISOString();
  const start = addDays(today, 10);
  const bike = t('Gravel bike (example)');
  const setup = { seat: 'bag-ex-seat', frame: 'bag-ex-frame' };
  const items = GEAR.map(([id, name, category, carry, weightG]) => ({ id, name: t(name), category, carry, weightG, qty: 1, weightStatus: 'measured', ownership: 'owned', defaultBag: null, role: null, sets: [], domains: ['bikepacking'] }));
  const containers = GEAR.filter((g) => g[2] === 'bags').map(([id, name]) => ({ id: `bag-${id}`, name: t(name), slot: id === 'ex-seat' ? 'seat' : 'frame', volumeL: id === 'ex-seat' ? 12 : 4, itemId: id, pieces: 1 }));
  const bikes = [{ id: 'ex-bike', name: bike, weightG: 9600, slots: ['seat', 'frame'], setup, fixtures: [] }];
  const trips = [
    {
      id: 'ex-trip',
      title: t('Jura loop (example)'),
      domain: 'bikepacking',
      startDate: start,
      days: 2,
      status: 'planned',
      bikeId: 'ex-bike',
      bike,
      setup,
      overnight: 'outdoor',
      cook: false,
      sets: {},
      purpose: {},
      ready: [],
      entries: GEAR.filter((g) => g[5]).map(([itemId, , , , , slot]) => ({ itemId, slot, qty: 1, packed: false })),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'ex-past',
      title: t('Lake ride (example)'),
      domain: 'bikepacking',
      startDate: addDays(today, -21),
      days: 1,
      status: 'done',
      finished: true,
      bikeId: 'ex-bike',
      bike,
      setup,
      overnight: null,
      cook: false,
      sets: {},
      purpose: {},
      ready: [],
      entries: GEAR.filter((g) => DAY_GEAR.has(g[0])).map(([itemId, , , , , slot]) => ({ itemId, slot: slot ?? 'frame', qty: 1, packed: true })),
      createdAt: now,
      updatedAt: now,
    },
  ];
  const debriefs = [
    {
      tripId: 'ex-past',
      status: 'done',
      weather: 'warmer',
      amount: 'much',
      bags: 'fine',
      note: t('Warm and dry: the rain jacket stayed in the bag. Next time one bottle more.'),
      items: { 'ex-jacket': 'unused' },
      missing: [],
      applied: [],
      km: 64,
      kmApplied: 0,
      doneAt: now,
      createdAt: now,
      updatedAt: now,
    },
  ];
  return { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: now, tables: { bikes, containers, items, trips, debriefs, flowLog: weekTicks(today) } };
}

/** [days ago, activity, minutes or null, count or null]: a made-up week of ticks (a few ticks a day, rest days included). */
const WEEK = [
  [1, 'meditation', 10], [1, 'yoga', 45], [1, 'bike', 90],
  [2, 'meditation', 10], [2, 'pushups', null, 20], [2, 'sauna', 12],
  [3, 'meditation', 10], [3, 'bike', 120],
  [4, 'yoga', 45], [4, 'stretch', 15],
  [5, 'meditation', 10], [5, 'run', 40],
  [6, 'pushups', null, 20], [6, 'bike', 75],
];
/** The example week as flowLog rows (ids «ex-tick-n»): ticks of starter activities, marked by their id. */
export function weekTicks(today) {
  const acts = Object.fromEntries(seedActs().map((a) => [a.id, a]));
  return WEEK.filter(([, id]) => acts[id]).map(([ago, id, min, n], i) => {
    const day = addDays(today, -ago);
    return { ...newEntry(acts[id], { day, at: `${day}T18:00:00.000Z`, n, min }), id: `${TICK_PREFIX}${i + 1}` };
  });
}

const seedIds = () => new Set(seedActs().map((a) => a.id));

/** Is this a truly new app that has not been asked yet? Never throws (false then). */
export async function isFresh(db) {
  try {
    if (await db.settings.get(FIRST_KEY)) return false;
    if (await db.meta.get('demo')) return false;
    if (await readCfg(db)) return false; // paired with another device: its data comes from there
    for (const table of db.tables) {
      if (SEEDED.has(table.name)) continue;
      if (await table.count()) return false;
    }
    // the starter activities and the walk of seed 2 (flowtiles.js): Heute puts them in by itself since 0.180
    const seeds = new Set([...seedIds(), WALK.id]);
    if (!(await db.flowActs.toArray()).every((a) => seeds.has(a.id))) return false;
    // The meditation templates the app puts in by itself (Heute shows meditation since 0.180), never used
    const tpls = new Set([...seedTemplates(), ...seedTemplates2()].map((x) => x.id));
    return (await db.flowTemplates.toArray()).every((x) => tpls.has(x.id) && !x.usedAt);
  } catch {
    return false;
  }
}

/** The starter activities nobody has used yet (no tick, no session). */
async function unusedSeedActs(db, ids = null) {
  const seeds = ids ? new Set(ids) : seedIds();
  const acts = (await db.flowActs.toArray()).filter((a) => seeds.has(a.id));
  const out = [];
  for (const a of acts) {
    // the ticks of the example week do not count as use: «Remove the examples» takes them away together with the activity
    const used = (await db.flowLog.where('actId').equals(a.id).toArray()).filter((e) => !String(e.id).startsWith(TICK_PREFIX)).length + (await db.flowSessions.where('actId').equals(a.id).count());
    if (!used) out.push(a);
  }
  return out;
}

/**
 * The answer: 'examples' or 'empty'. Writes the setting first, so a second tab or a reload never asks
 * again. Returns the setting's value.
 */
export async function chooseStart(db, choice, today, interests = ALL_INTERESTS, sports = []) {
  const at = new Date().toISOString();
  if (choice === 'examples') return addExamples(db, today, { at, first: true, interests, sports });
  // the picks of «Wofür kommst du?» stay with an empty start too (only when not all: «Starte hier» leads by them)
  const want = interestsOf(interests);
  const value = { choice: 'empty', at, ids: {}, ...(want.length < ALL_INTERESTS.length ? { interests: want } : {}), ...(sportsOf(sports).length ? { sports: sportsOf(sports) } : {}) };
  await db.settings.put({ key: FIRST_KEY, value });
  const acts = await unusedSeedActs(db);
  if (acts.length) await db.flowActs.bulkDelete(acts.map((a) => a.id));
  return value;
}

/**
 * Put the examples in (first start, or Me › Data and backup › «Get the examples» later). Only rows with
 * the «ex-» ids are written; a starter activity that is missing comes back. Never touches own data
 * (first: the first start, where every starter activity is still the app's own).
 */
export async function addExamples(db, today, { at = new Date().toISOString(), first = false, interests = ALL_INTERESTS, sports = null } = {}) {
  const want = interestsOf(interests);
  let file = examplesFile(today, want);
  const active = want.includes('active');
  const present = new Set((await db.flowActs.toArray()).map((a) => a.id));
  const missing = active ? seedActs().filter((a) => !present.has(a.id)) : [];
  // Noah 23.11.2026 «1-5a» (V1): «Adjust the examples» adds more later. A row that is already there (maybe edited by
  // the user) is never written over, and the ids of the examples from before stay in the record, so «Remove the
  // examples» still finds all of them.
  const before = first ? null : (await db.settings.get(FIRST_KEY))?.value;
  if (!first) {
    const tables = {};
    for (const [k, rows] of Object.entries(file.tables)) {
      const have = new Set(rows.length ? (await db.table(k).bulkGet(rows.map((r) => keyOf(k, r)))).map((r, i) => (r ? keyOf(k, rows[i]) : null)).filter(Boolean) : []);
      tables[k] = rows.filter((r) => !have.has(keyOf(k, r)));
    }
    file = { ...file, tables };
  }
  const ids = Object.fromEntries(Object.entries(file.tables).map(([k, rows]) => [k, rows.map((r) => keyOf(k, r))]));
  // on the first start every starter activity counts as an example; later only the ones it brings back
  ids.flowActs = first ? (active ? [...seedIds()] : []) : missing.map((a) => a.id);
  const old = before?.choice === 'examples' ? before.ids ?? {} : {};
  for (const k of Object.keys(old)) ids[k] = [...new Set([...(ids[k] ?? []), ...old[k]])];
  const had = before?.choice === 'examples' ? interestsOf(before.interests) : [];
  const all = [...new Set([...had, ...want])];
  // the sports of the welcome window stay when the examples are adjusted later
  const sportsNow = sportsOf(sports ?? before?.sports);
  const value = { choice: 'examples', at, ids, ...(all.length < ALL_INTERESTS.length ? { interests: all } : {}), ...(sportsNow.length ? { sports: sportsNow } : {}) };
  await db.settings.put({ key: FIRST_KEY, value });
  await restoreBackup(db, file, 'merge');
  await blocksAfterImport(db, file, 'merge');
  if (missing.length) await db.flowActs.bulkPut(missing);
  // without «Active and everyday» the first start takes the unused starter activities away, as an empty start does
  if (first && !active) {
    const acts = await unusedSeedActs(db);
    if (acts.length) await db.flowActs.bulkDelete(acts.map((a) => a.id));
  }
  return value;
}

/**
 * «Erst ansehen? Mit Beispielen füllen» (Noah «3a» 07.12.2026): the examples later, from «Starte hier». Before any
 * answer it is the same as the first start; after an empty start the examples are added like in «Adjust the examples».
 */
export async function fillExamples(db, today, interests = ALL_INTERESTS) {
  const had = (await db.settings.get(FIRST_KEY))?.value;
  if (!had) return chooseStart(db, 'examples', today, interests);
  return addExamples(db, today, { interests });
}

/** Which of the interests are in the data right now (from examplesLeft): nights, days, active. */
export function interestsPresent(left = {}) {
  const trips = new Set((left.trips ?? []).map((x) => x.id));
  const out = [];
  if (trips.has('ex-trip')) out.push('nights');
  if (trips.has('ex-past')) out.push('days');
  if ((left.flowActs ?? []).length || (left.flowLog ?? []).length) out.push('active');
  return out;
}

/** The examples still in the data: { table: [rows] } (empty object when none). */
export async function examplesLeft(db) {
  const rec = (await db.settings.get(FIRST_KEY))?.value;
  const ids = rec?.choice === 'examples' ? rec.ids ?? {} : {};
  const out = {};
  for (const name of EXAMPLE_TABLES) {
    if (!ids[name]?.length) continue;
    const rows = name === 'flowActs' ? await unusedSeedActs(db, ids.flowActs) : (await db.table(name).bulkGet(ids[name])).filter(Boolean);
    if (rows.length) out[name] = rows;
  }
  return out;
}

/**
 * UI-Test T10 (G5-04): does this device hold nothing of its own? existing: { table: [ids] } (as in «Check
 * import»), left: examplesLeft(), parts: the item ids the app put in by itself (blocksMore created). Only
 * trips, gear and bikes count; examples of the first start and the app's own example parts do not.
 */
export function onlyExamples(existing = {}, left = {}, parts = []) {
  for (const name of ['trips', 'items', 'bikes']) {
    const ex = new Set([...(left[name] ?? []).map((r) => r.id), ...(name === 'items' ? parts : [])]);
    if ((existing[name] ?? []).some((id) => !ex.has(id))) return false;
  }
  return true;
}

/** How many example things are left (the activities count as one). */
export const exampleCount = (left) => Object.entries(left).reduce((n, [k, rows]) => n + (k === 'flowActs' ? 1 : k === 'flowLog' ? 0 : rows.length), 0);

/** Take the examples away. Returns what undoExamples needs. */
export async function removeExamples(db) {
  const left = await examplesLeft(db);
  const names = Object.keys(left);
  if (!names.length) return left;
  await db.transaction('rw', names.map((n) => db.table(n)), async () => {
    for (const n of names) await db.table(n).bulkDelete(left[n].map((r) => keyOf(n, r)));
  });
  return left;
}

/** «Undo»: the examples back as they were. */
export async function undoExamples(db, left) {
  const names = EXAMPLE_TABLES.filter((n) => left?.[n]?.length);
  if (!names.length) return;
  await db.transaction('rw', names.map((n) => db.table(n)), async () => {
    for (const n of names) await db.table(n).bulkPut(left[n]);
  });
}

/**
 * Should the window ask? Browser tests (webdriver) start empty on purpose and never see it, unless a test
 * asks for it with localStorage «firstStart.ask» = '1'. A shared page (#/share/…, #/spur-link/…, #/gruppe/…, #/karte/…) never asks.
 */
export function mayAsk(nav = globalThis.navigator, hash = globalThis.location?.hash ?? '') {
  if (/^#\/(share|spur-link|gruppe|karte)\//.test(hash)) return false;
  if (!nav?.webdriver) return true;
  try {
    return localStorage.getItem('firstStart.ask') === '1';
  } catch {
    return false;
  }
}
