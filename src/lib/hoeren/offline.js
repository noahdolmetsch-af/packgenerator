/**
 * «Offline hören» (Noah 20.12.2026 «1a … 2a»): episodes and audiobook chapters kept on this phone, so they play without the internet (on the
 * train, in the mountains). The sound files lie in the browser's own storage (Cache Storage OFFLINE_CACHE, by their address); the list with
 * names and sizes in db.meta OFFLINE_KEY (on this device only, not in the backup). The player keeps its address: the small service worker part
 * public/hoeren-offline-sw.js answers a kept address from the storage, also in pieces (the player asks for ranges when you jump).
 *
 * A file can only be kept when its server allows the app to read it (CORS): the Internet Archive does (audiobooks), many podcast servers do,
 * some do not; then the row says so and nothing is kept. Heard items go after KEEP_DAYS days by themselves (2a); the person can change it to
 * one day or never (`keepDays`).
 *
 * Index: { items: { [url]: { url, id, title, show, min, kind: 'ep' | 'chap', bytes, at, heard, book?, bookTitle?, author?, chapter?, chapters? } }, keepDays }
 */
import { db } from '../db.js';
import { localDay } from '../localday.js';

export const OFFLINE_CACHE = 'pg-hoeren-offline';
export const OFFLINE_KEY = 'hoeren.offline';
export const KEEP_DAYS = 7;
export const KEEP_CHOICES = [1, 7, 30, 0]; // 0 = never by itself
export const SW_MESSAGE = 'pg-hoeren-offline-changed';

/** Calendar days between two Zurich days (YYYY-MM-DD). */
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** The index, cleaned. */
export function indexOf(raw) {
  const items = {};
  for (const [k, v] of Object.entries(raw?.items && typeof raw.items === 'object' ? raw.items : {})) {
    if (!v || typeof v.url !== 'string' || v.url !== k || !/^https:\/\//.test(k)) continue;
    items[k] = {
      url: k,
      id: String(v.id ?? ''),
      title: String(v.title ?? '').slice(0, 200),
      show: String(v.show ?? '').slice(0, 120),
      min: Number(v.min) || 0,
      kind: v.kind === 'chap' ? 'chap' : 'ep',
      bytes: Number(v.bytes) || 0,
      at: Number(v.at) || 0,
      heard: /^\d{4}-\d{2}-\d{2}$/.test(v.heard ?? '') ? v.heard : '',
      ...bookOf(v),
    };
  }
  const keepDays = KEEP_CHOICES.includes(raw?.keepDays) ? raw.keepDays : KEEP_DAYS;
  return { items, keepDays };
}

/** The book part of a chapter (so it plays on as a chapter: its place is kept per book, it is never marked as heard). */
function bookOf(v) {
  if (v?.kind !== 'chap' || !/^[\w.-]{2,100}$/.test(v.book ?? '')) return {};
  return { book: v.book, bookTitle: String(v.bookTitle ?? '').slice(0, 140), author: String(v.author ?? '').slice(0, 80), chapter: Number(v.chapter) || 1, chapters: Number(v.chapters) || 1 };
}

/** A kept item as the player knows it (player.svelte.js play): the same address, so the service worker part answers it from the phone. */
export function playable(x) {
  return { id: x.id || x.url, title: x.title, show: x.show, audio: x.url, min: x.min, ...(x.book ? { book: x.book, bookTitle: x.bookTitle, author: x.author, chapter: x.chapter, chapters: x.chapters } : {}), after: null };
}

/** The items to remove now: heard at least keepDays ago (never when keepDays is 0). */
export function dueOf(index, today) {
  if (!index.keepDays) return [];
  return Object.values(index.items).filter((x) => x.heard && daysBetween(x.heard, today) >= index.keepDays);
}

/** The kept items, newest first. */
export const listOf = (index) => Object.values(index.items).sort((a, b) => b.at - a.at);

/** «212 MB», «4,5 MB», «800 kB». */
export function sizeOf(bytes) {
  const mb = (bytes || 0) / 1e6;
  if (mb >= 100) return `${Math.round(mb)} MB`;
  if (mb >= 1) return `${mb.toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round((bytes || 0) / 1e3))} kB`;
}

/** A Range header against a size → { start, end } (inclusive) or null (no range, or one that cannot be served). Mirror in the service worker part. */
export function rangeOf(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header ?? '').trim());
  if (!m || (!m[1] && !m[2]) || !size) return null;
  let start;
  let end;
  if (!m[1]) {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  }
  return start <= end && start < size ? { start, end } : null;
}

// ---------- on the device ----------

const hasCache = () => typeof caches !== 'undefined';

export async function readIndex() {
  try {
    return indexOf((await db.meta.get(OFFLINE_KEY))?.value);
  } catch {
    return indexOf(null);
  }
}
async function writeIndex(index) {
  await db.meta.put({ key: OFFLINE_KEY, value: JSON.parse(JSON.stringify(index)) });
  tellWorker();
}
function tellWorker() {
  try {
    globalThis.navigator?.serviceWorker?.controller?.postMessage({ type: SW_MESSAGE });
  } catch {
    /* no worker: the next start reads the cache anew */
  }
}

/** Can this browser keep files at all? */
export const canKeep = () => hasCache() && !!globalThis.navigator?.serviceWorker;

/**
 * Keep one item: { url, id, title, show, min, kind, and for a chapter book, bookTitle, author, chapter, chapters }. onProgress(share 0…1). → 'kept' | 'had' | 'blocked' (the server does not allow it) | 'failed'.
 */
export async function keepOffline(item, { onProgress = () => {}, fetcher = (...a) => fetch(...a) } = {}) {
  if (!hasCache() || !/^https:\/\//.test(item?.url ?? '')) return 'failed';
  const index = await readIndex();
  const cache = await caches.open(OFFLINE_CACHE);
  if (index.items[item.url] && (await cache.match(item.url))) return 'had';
  globalThis.navigator?.storage?.persist?.().catch?.(() => {});
  let res;
  try {
    res = await fetcher(item.url, { mode: 'cors', credentials: 'omit' });
  } catch {
    return 'blocked'; // a server without CORS (or no internet): the browser does not let the app read the file
  }
  if (!res.ok) return 'failed';
  const total = Number(res.headers.get('content-length')) || 0;
  const type = res.headers.get('content-type') || 'audio/mpeg';
  let blob;
  try {
    if (res.body?.getReader && total) {
      const reader = res.body.getReader();
      const parts = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        onProgress(Math.min(1, got / total));
      }
      blob = new Blob(parts, { type });
    } else {
      blob = await res.blob();
    }
  } catch {
    return 'failed';
  }
  try {
    await cache.put(item.url, new Response(blob, { headers: { 'content-type': type, 'content-length': String(blob.size), 'accept-ranges': 'bytes' } }));
  } catch {
    return 'failed'; // the phone is full
  }
  const now = await readIndex();
  const row = { url: item.url, id: String(item.id ?? ''), title: item.title ?? '', show: item.show ?? '', min: Number(item.min) || 0, kind: item.kind === 'chap' ? 'chap' : 'ep', bytes: blob.size, at: Date.now(), heard: '' };
  now.items[item.url] = { ...row, ...bookOf({ ...item, kind: row.kind }) };
  await writeIndex(now);
  onProgress(1);
  return 'kept';
}

/** Remove items by address. Returns what an Undo needs ({ entries: [[url, item, response]] }). */
export async function dropOffline(urls) {
  const index = await readIndex();
  const entries = [];
  const cache = hasCache() ? await caches.open(OFFLINE_CACHE) : null;
  for (const url of urls) {
    const res = cache ? await cache.match(url) : null;
    entries.push([url, index.items[url], res]);
    if (cache) await cache.delete(url);
    delete index.items[url];
  }
  await writeIndex(index);
  return { entries };
}
/** Put removed items back (the Undo of dropOffline). */
export async function restoreOffline({ entries }) {
  const index = await readIndex();
  const cache = hasCache() ? await caches.open(OFFLINE_CACHE) : null;
  for (const [url, item, res] of entries) {
    if (!item) continue;
    if (cache && res) await cache.put(url, res);
    index.items[url] = item;
  }
  await writeIndex(index);
}

/** The player finished an item: note the day, so it goes after keepDays. */
export async function noteHeard(url, today = localDay()) {
  const index = await readIndex();
  if (!index.items[url] || index.items[url].heard) return;
  index.items[url] = { ...index.items[url], heard: today };
  await writeIndex(index);
}

/** Remove what is due (heard long enough ago); also drops index rows whose file is gone. Returns how many went. */
export async function tidyOffline(today = localDay()) {
  const index = await readIndex();
  const due = dueOf(index, today).map((x) => x.url);
  if (hasCache()) {
    const cache = await caches.open(OFFLINE_CACHE);
    for (const url of Object.keys(index.items)) if (!due.includes(url) && !(await cache.match(url))) due.push(url);
  }
  if (due.length) await dropOffline(due);
  return due.length;
}

export async function setKeepDays(days) {
  if (!KEEP_CHOICES.includes(days)) return;
  const index = await readIndex();
  await writeIndex({ ...index, keepDays: days });
}
