/**
 * «Tempo» (Noah «1a-5a» 05.12.2026): the copy of the data before an update, made WITHOUT the main thread.
 * On the first start after every update the app copied all tables (35 MB, most of it the raw curves of the activities) through the
 * main thread: read, hand over, write. Measured on the phone (4× slower): the page was blocked 7.5 s in the first ten seconds
 * instead of 2.5 s. This file does the same in a worker (snapwork.js): it reads the tables with plain IndexedDB calls and writes
 * the copy into the snapshot database. The result is the same record as `takeSnapshot` writes on the main thread: {at, version, to,
 * kind, rows, data: the backup object}. The main thread only gives the order and notes the copy afterwards (snapshots.js).
 *
 * Plain functions with the IndexedDB factory as a parameter, so the unit test runs them against fake-indexeddb.
 */

const open = (idb, name) =>
  new Promise((ok, no) => {
    const r = idb.open(name);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error('blocked'));
  });
const readAll = (db, store) =>
  new Promise((ok, no) => {
    const r = db.transaction(store, 'readonly').objectStore(store).getAll();
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
const addRow = (db, store, row) =>
  new Promise((ok, no) => {
    const tx = db.transaction(store, 'readwrite');
    const r = tx.objectStore(store).add(row);
    tx.oncomplete = () => ok(r.result);
    tx.onerror = () => no(tx.error);
    tx.onabort = () => no(tx.error ?? new Error('aborted'));
  });

/**
 * Reads `tables` of the database `dbName` and adds ONE copy to the store `snaps` of the database `snapName`.
 * getHeader(): the backup object without its tables (backup.js backupHeader), asked for AFTER the tables were read (like buildBackup:
 * the «last change» of the copy is never older than its data); entry: {at, version, to, kind}; deviceSettings: the settings rows that
 * never go into a copy. A table that is missing stops the copy (the caller then copies on its own). Returns { id, rows }.
 */
export async function copyAll({ dbName, snapName, tables, deviceSettings = [], entry }, getHeader, idb = globalThis.indexedDB) {
  const src = await open(idb, dbName);
  let out;
  try {
    out = {};
    for (const name of tables) {
      if (!src.objectStoreNames.contains(name)) throw new Error(`table ${name} is missing`);
      const rows = await readAll(src, name);
      out[name] = name === 'settings' ? rows.filter((r) => !deviceSettings.includes(r?.key)) : rows;
    }
  } finally {
    src.close();
  }
  const header = await getHeader();
  const rows = Object.values(out).reduce((n, list) => n + list.length, 0);
  const dst = await open(idb, snapName);
  try {
    const id = await addRow(dst, 'snaps', { ...entry, rows, data: { ...header, tables: out } });
    return { id, rows };
  } finally {
    dst.close();
  }
}
