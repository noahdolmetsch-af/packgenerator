/**
 * BF4 «Sicherung vor jedem Update» (Noah 13.10.2026): when the app starts on another version than last
 * time, a copy of all data is kept BEFORE the data updates of the new version run (main.js, before
 * tidyData). The copies live in their own small database (SNAP_DB), so they never go into an export,
 * a backup file or the folder backup, and never make the backup bigger. Only the newest KEEP (2) copies
 * stay, whatever their kind (update, restore, import, sync, reset).
 * A first install (no data) keeps nothing. Switchable under Ich › App maintenance (settings.js).
 */
import Dexie from 'dexie';
import { TEST_MODE, TEST_SNAP_DB } from '../testmodus.js';
import { buildBackup, backupHeader, restoreBackup, countRows } from '../backup.js';
import { readMaint } from './settings.js';
import { DATA_TABLES, DEVICE_SETTINGS } from '../db.js';
import { hadDataForget } from '../hadData.js';

export const SNAP_DB = TEST_MODE ? TEST_SNAP_DB : 'pack-generator-snapshots'; // «Testkopie» (?test): its own copies
// P3b «Daten sicher» (Noah 15.10.2026, rule 5a): also a copy before every import of a backup file
// («Replace all data» and «Merge»), the last 3 of them.
// P8 «Automatischer Abgleich»: one copy before the first sync with another device.
// Noah 24.11.2026 (Karte «Vor Updates»: 3 Kopien = 166 MB): only the last copy before an update stays (was 3).
// Noah «a» 06.12.2026 (Einstellungen: «Vor Updates: 4 Kopien, 216 MB» bei 55 MB Daten): at most the 2 newest copies in
// all, whatever their kind (was one per kind, up to 7 together). Every copy holds all data, so this is real space.
export const KEEP = 2;
/** The version this device started with last time (in the snapshot database, never exported). */
export const VERSION_KEY = 'version';

export function createSnapDb(name = SNAP_DB) {
  const d = new Dexie(name);
  d.version(1).stores({ snaps: '++id, at, kind', meta: 'key' });
  return d;
}
let shared = null;
/** The one snapshot database of the app (made on first use). */
export const snapDb = () => (shared ??= createSnapDb());

/** A copy is due: switched on, data on the device, a version seen before and now another one. */
export function shouldSnapshot({ last, current, hasData, on = true }) {
  return !!(on && hasData && last && current && last !== current);
}

/**
 * The ids to delete so that only the newest `keep` copies stay (all kinds together). «Newest» is the copy
 * written last (the highest id, ids only grow), so a copy that was just written is never the one to go, even if
 * the clock of the device jumped. `protect`: ids that stay in any case (the copy a «go back» is reading from).
 */
export function pruneIds(list, keep = KEEP, protect = []) {
  const safe = new Set(protect);
  const newest = [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0) || String(b.at).localeCompare(String(a.at)));
  return newest.slice(Math.max(1, keep)).map((s) => s.id).filter((id) => !safe.has(id));
}

/** How many records a backup object holds. */
export const rowsOf = (data) => Object.values(countRows(data)).reduce((n, x) => n + x, 0);

/**
 * Every copy holds ALL data (with a big phone: some 100 MB). Reading a copy to show one line of the list
 * made the page «Data» wait seconds, so each copy has a small note next to it («head:<id>» in the meta table
 * of the same database): when, which version, how many records. The list reads only these notes.
 */
export const HEAD = 'head:';
const headOf = ({ id, at, version, to, kind, rows }) => ({ id, at, version: version ?? null, to: to ?? null, kind, rows: rows ?? 0 });

/** The id, time and kind of every copy, read from the indexes only: never a copy's data. */
async function lightList(sdb) {
  const [atIds, ats, kindIds, kinds] = await Promise.all([
    sdb.snaps.orderBy('at').primaryKeys(),
    sdb.snaps.orderBy('at').keys(),
    sdb.snaps.orderBy('kind').primaryKeys(),
    sdb.snaps.orderBy('kind').keys(),
  ]);
  const kindOf = new Map(kindIds.map((id, i) => [id, kinds[i]]));
  return atIds.map((id, i) => ({ id, at: ats[i], kind: kindOf.get(id) }));
}

/** Drop the copies beyond KEEP (indexes only, no copy is read; the newest copy always stays). Returns how many went. */
export async function pruneNow(sdb, protect = []) {
  const drop = pruneIds(await lightList(sdb), KEEP, protect);
  if (drop.length) {
    await sdb.snaps.bulkDelete(drop);
    await sdb.meta.bulkDelete(drop.map((x) => HEAD + x));
  }
  return drop.length;
}

/**
 * The copy made by a worker («Tempo», snapcopy.js): the main thread only gives the order and answers once for the header. Resolves
 * with { id, rows }, or rejects when there is no worker, or it fails (the caller then copies on its own).
 */
const WORKER_MAX_MS = 180_000; // a worker that neither answers nor fails must not hold up the start for ever: then the copy is made here
async function copyInWorker(db, sdb, entry) {
  if (typeof Worker === 'undefined') throw new Error('no worker');
  await sdb.open(); // the store must be there before the worker writes into it
  const worker = new Worker(new URL('./snapwork.js', import.meta.url), { type: 'module' });
  let timer = null;
  try {
    return await new Promise((ok, no) => {
      timer = setTimeout(() => no(new Error('worker took too long')), WORKER_MAX_MS);
      worker.onerror = (e) => no(new Error(e?.message || 'worker failed'));
      worker.onmessage = async (ev) => {
        const m = ev.data;
        if (m?.need === 'header') {
          try {
            worker.postMessage({ header: await backupHeader(db) });
          } catch (err) {
            no(err);
          }
        } else if (m?.ok) ok(m);
        else no(new Error(m?.error || 'worker failed'));
      };
      worker.postMessage({ dbName: db.name, snapName: sdb.name, tables: DATA_TABLES, deviceSettings: DEVICE_SETTINGS, entry });
    });
  } finally {
    clearTimeout(timer);
    worker.terminate();
  }
}

/**
 * Keep a copy of the data now. kind: 'update' (before an update), 'restore' (before going back) or 'import' (before an import).
 * background: the copy before an update is made by a worker, so the first start after an update is not blocked (measured on the phone:
 * 5 s of blocked page less); where there is no worker, or it fails, the copy is made here as before.
 */
export async function takeSnapshot(db, sdb, { version, to = null, kind = 'update', now = new Date(), background = false, protect = null }) {
  let id = null;
  let rows = 0;
  const entry = { at: now.toISOString(), version: version ?? null, to, kind };
  if (background) {
    try {
      ({ id, rows } = await copyInWorker(db, sdb, entry));
    } catch (err) {
      console.warn('snapshot worker', err?.message ?? err);
      id = null;
    }
  }
  if (id == null) {
    const data = await buildBackup(db);
    rows = rowsOf(data);
    id = await sdb.snaps.add({ ...entry, rows, data });
  }
  await sdb.meta.put({ key: HEAD + id, value: headOf({ ...entry, rows, id }) });
  // only now, with the new copy completely written, the oldest ones go (if writing failed, nothing was deleted)
  await pruneNow(sdb, protect ?? []);
  return id;
}

const newestFirst = (a, b) => String(b.at).localeCompare(String(a.at)) || b.id - a.id;

/** The copies, newest first, from their notes only (no data is read). A copy without a note is not in the list until {@link ensureHeads} ran. */
export async function readSnapshotList(sdb) {
  const [ids, notes] = await Promise.all([sdb.snaps.toCollection().primaryKeys(), sdb.meta.where('key').startsWith(HEAD).toArray()]);
  const alive = new Set(ids);
  return notes.map((n) => n.value).filter((h) => alive.has(h.id)).sort(newestFirst);
}

/**
 * Copies made before the notes existed get theirs: each is read ONCE, one at a time (this is the slow part
 * the page used to do on every visit). Notes of copies that are gone are dropped. Returns how many were made.
 */
export async function ensureHeads(sdb) {
  const [ids, notes] = await Promise.all([sdb.snaps.toCollection().primaryKeys(), sdb.meta.where('key').startsWith(HEAD).primaryKeys()]);
  const have = new Set(notes);
  let made = 0;
  for (const id of ids) {
    if (have.has(HEAD + id)) continue;
    const snap = await sdb.snaps.get(id);
    if (!snap) continue;
    await sdb.meta.put({ key: HEAD + id, value: headOf(snap) });
    made++;
  }
  const alive = new Set(ids.map((x) => HEAD + x));
  const gone = notes.filter((k) => !alive.has(k));
  if (gone.length) await sdb.meta.bulkDelete(gone);
  return made;
}

/** The copies, newest first, without their data (for the list). */
export async function listSnapshots(sdb) {
  await ensureHeads(sdb);
  return readSnapshotList(sdb);
}

export const hasDataIn = async (db) => (await db.items.count()) + (await db.trips.count()) + (await db.bikes.count()) > 0;

/**
 * On start, before the data updates: a copy when the version changed. seen: the version «What is new»
 * saw last (localStorage), for a device that never ran this before. Returns true when a copy was made.
 */
export async function snapshotOnStart(db, { sdb = snapDb(), current, seen = null, now = new Date() } = {}) {
  const mark = (await sdb.meta.get(VERSION_KEY))?.value ?? null;
  const last = mark ?? seen;
  let made = false;
  await pruneNow(sdb).catch(() => {}); // the limit may have got smaller since the last start
  if (last && last !== current) {
    const { snap } = await readMaint(db);
    if (shouldSnapshot({ last, current, hasData: await hasDataIn(db), on: snap })) {
      await takeSnapshot(db, sdb, { version: last, to: current, kind: 'update', now, background: true });
      made = true;
    }
  }
  if (mark !== current) await sdb.meta.put({ key: VERSION_KEY, value: current });
  return made;
}

/**
 * «Back to the state before …»: first a copy of now (so this step can be undone), then the copy
 * replaces all data. The caller tidies up afterwards (as after an import).
 */
export async function restoreSnapshot(db, sdb, id, { current, now = new Date() } = {}) {
  const snap = await sdb.snaps.get(id);
  if (!snap?.data) throw new Error('snapshot not found');
  // the copy we read from stays until the data is back; afterwards the limit applies again
  await takeSnapshot(db, sdb, { version: current, kind: 'restore', now, protect: [id] });
  await restoreBackup(db, snap.data, 'replace');
  await pruneNow(sdb).catch(() => {});
  return snap;
}

/** Is there a copy from before the update to this version? (the line in the news banner) */
export async function snapshotFor(sdb, version) {
  const list = await readSnapshotList(sdb); // notes only: this runs on every start, never read a copy for it
  return list.find((s) => s.kind === 'update' && s.to === version) ?? null;
}

/**
 * Paket H (Noah 19.10.2026 «1a aber nutzer kann alle daten jederzeit reseten also auf null setzen und so
 * frisch beginnen mit allem»): «Start fresh». First a copy of now (kind 'reset', it stands under «Before
 * updates» with «Back to the state before starting fresh»), then every data table is emptied. What only
 * belongs to this device (language, tips, helper) stays. Returns the id of the copy, for «Undo».
 */
export async function resetAll(db, sdb, { current = null, now = new Date() } = {}) {
  const id = await takeSnapshot(db, sdb, { version: current, kind: 'reset', now });
  const tables = DATA_TABLES.map((n) => db.table(n));
  await db.transaction('rw', tables, async () => {
    for (const name of DATA_TABLES) {
      const table = db.table(name);
      const keep = name === 'settings' ? (await table.toArray()).filter((r) => DEVICE_SETTINGS.includes(r?.key)) : [];
      await table.clear();
      if (keep.length) await table.bulkPut(keep);
    }
  });
  hadDataForget(); // on purpose: the next empty start is a new start, not «your data is missing» (hadData.js)
  return id;
}

/** «Undo» right after starting fresh: the copy comes back as it was (no second copy of the empty state). */
export async function undoReset(db, sdb, id) {
  const snap = await sdb.snaps.get(id);
  if (!snap?.data) throw new Error('snapshot not found');
  await restoreBackup(db, snap.data, 'replace');
  return snap;
}
