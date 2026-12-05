/**
 * The files of «Eigene Audios» (Noah 05.12.2026 «4a», answer «1a»): an own small IndexedDB, not the app's Dexie
 * database. So the files change nothing in the app's data (no schema), they are not in the backup file and not in
 * the sync; on a new phone the user puts them in again. One store «files»: id → { id, blob, type, size }.
 * The testkopie (?test) has its own store, like its own database.
 */
import { TEST_MODE } from './testmodus.js';

const NAME = 'pack-generator-audio';
const STORE = 'files';

const base = () => (TEST_MODE ? `${NAME}-test` : NAME);

let opening = null;
function open(name = base()) {
  if (!opening || opening.name !== name) {
    const p = new Promise((resolve, reject) => {
      const idb = globalThis.indexedDB;
      if (!idb) return reject(new Error('no indexedDB'));
      const r = idb.open(name, 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error ?? new Error('open failed'));
    });
    opening = { name, p };
    p.catch(() => {
      opening = null;
    });
  }
  return opening.p;
}

const run = async (mode, fn) => {
  const d = await open();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, mode);
    const out = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(out?.result);
    tx.onerror = () => reject(tx.error ?? new Error('transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('transaction aborted'));
  });
};

/** Keep a file. Rejects when the device has no room (QuotaExceededError). */
export const putFile = (id, blob) => run('readwrite', (s) => s.put({ id, blob, type: blob.type ?? '', size: blob.size ?? 0 }));
/** The file as a Blob, or null. */
export const getFile = async (id) => (await run('readonly', (s) => s.get(id)))?.blob ?? null;
export const hasFile = async (id) => (await run('readonly', (s) => s.count(id))) > 0;
export const delFile = (id) => run('readwrite', (s) => s.delete(id));
/** The ids of every file on this device. */
export const fileIds = async () => (await run('readonly', (s) => s.getAllKeys())) ?? [];
/** Only for the tests: forget the open connection. */
export const _reset = () => {
  opening = null;
};
