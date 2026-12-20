/**
 * «Zwei Knöpfe in der Morgen-Mitteilung» (Noah «1-5a» 19.12.2026, Frage 2a, Thread «Lücken in meinen Daten erfassen»): a tap on «Gut» or «Müde»
 * in the morning message keeps the battery without opening the app; the service worker (public/push-sw.js) puts it into the small database
 * `pg-inbox`. Here the app takes it over when it starts, comes back to the front, or hears the worker: it saves it like an answer in the
 * strip «Frage des Moments» (one row per question and day, id `ab-kern-<qid>-<day>`, so a later answer in the app replaces it) and then
 * empties the inbox. An answer already given in the app for that day wins: the tap is dropped.
 */
import { QUESTION, answerRow } from '../abfragen.js';

export const INBOX_DB = 'pg-inbox';
const STORE = 'answers';
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** The answer rows to save for the waiting taps: only known questions, a whole value 1–10 and a proper stamp; `has(id)` says an answer is there. */
export function rowsOfInbox(items = [], has = () => false) {
  const out = [];
  for (const it of items) {
    const q = QUESTION[it?.qid];
    const v = Number(it?.value);
    if (!q || !Number.isInteger(v) || v < 1 || v > 10 || !STAMP.test(String(it?.at ?? ''))) continue;
    const day = String(it.at).slice(0, 10);
    if (!DAY.test(day)) continue;
    const id = `ab-kern-${q.id}-${day}`;
    if (has(id)) continue;
    const row = answerRow(q, v, { at: it.at });
    if (row) out.push({ ...row, id });
  }
  return out;
}

function openInbox() {
  return new Promise((ok, bad) => {
    if (typeof indexedDB === 'undefined') return ok(null);
    const r = indexedDB.open(INBOX_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onerror = () => bad(r.error);
    r.onsuccess = () => ok(r.result);
  });
}
const all = (idb) =>
  new Promise((ok, bad) => {
    const q = idb.transaction(STORE).objectStore(STORE).getAll();
    q.onsuccess = () => ok(q.result ?? []);
    q.onerror = () => bad(q.error);
  });
const drop = (idb, ids) =>
  new Promise((ok, bad) => {
    const tx = idb.transaction(STORE, 'readwrite');
    for (const id of ids) tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => ok();
    tx.onerror = () => bad(tx.error);
  });

let busy = null;
/** Take the waiting taps over into the answers (once at a time). → the number saved. Never throws. */
export function takeInbox() {
  busy ??= (async () => {
    let idb = null;
    try {
      idb = await openInbox();
      if (!idb) return 0;
      const items = await all(idb);
      if (!items.length) return 0;
      const { db } = await import('../db.js');
      const { saveAnswers } = await import('../abdb.js');
      const ids = new Set((await db.abAnswers.bulkGet(items.map((it) => `ab-kern-${it.qid}-${String(it.at ?? '').slice(0, 10)}`))).filter(Boolean).map((r) => r.id));
      const rows = rowsOfInbox(items, (id) => ids.has(id));
      if (rows.length) await saveAnswers(rows);
      await drop(
        idb,
        items.map((it) => it.id),
      );
      return rows.length;
    } catch {
      return 0;
    } finally {
      idb?.close();
      busy = null;
    }
  })();
  return busy;
}

/** Listen once per app start: at the start, when the app comes back to the front, and when the worker says a tap is waiting. */
export function watchInbox() {
  if (typeof window === 'undefined') return;
  takeInbox();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && takeInbox());
  navigator.serviceWorker?.addEventListener?.('message', (e) => e.data?.type === 'pg-inbox' && takeInbox());
}
