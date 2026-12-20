/**
 * «Als Nächstes» (Noah 20.12.2026 «4a»): the list as one state for the whole app (the card on Hören, the buttons on the rows, the player).
 * Rules in queue.js; kept in db.settings QUEUE_KEY (in the backup), its own key so that the page's save of `hoeren` never writes over it.
 * add / take out offer Undo (offerDone); the player takes an entry out without a note when it starts it.
 */
import { db } from '../db.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { QUEUE_KEY, queueOf, withEntry, withoutEntry, moved } from './queue.js';

export const qs = $state({ list: [], ready: false });

let loading = null;
/** Read the list once (later calls wait for the same read). */
export function loadQueue() {
  if (qs.ready) return Promise.resolve(qs.list);
  loading ??= db.settings
    .get(QUEUE_KEY)
    .then((r) => {
      qs.list = queueOf(r?.value);
    })
    .catch(() => {})
    .then(() => {
      qs.ready = true;
      return qs.list;
    });
  return loading;
}

async function put(list) {
  qs.list = list;
  try {
    await db.settings.put({ key: QUEUE_KEY, value: JSON.parse(JSON.stringify(list)) });
  } catch {
    /* the list stays for this visit */
  }
}

export const isQueued = (qid) => qs.list.some((q) => q.qid === qid);

/** Put an entry at the end of the list; a note with Undo. */
export async function addNext(q) {
  if (!q) return;
  await loadQueue();
  if (isQueued(q.qid)) return;
  const before = qs.list;
  await put(withEntry(qs.list, q));
  offerDone(t('«{what}» comes next.', { what: q.title }), () => put(before));
}

/** Take an entry out; with a note and Undo unless quiet (the player starts it). */
export async function dropNext(qid, { quiet = false } = {}) {
  await loadQueue();
  if (!isQueued(qid)) return;
  const before = qs.list;
  const q = before.find((x) => x.qid === qid);
  await put(withoutEntry(qs.list, qid));
  if (!quiet) offerDone(t('«{what}» is no longer next.', { what: q.title }), () => put(before));
}

/** Put the list back as it was (Undo). */
export const restoreNext = (list) => put(list);

/** Add it, or take it out when it is already there (the button on a row). */
export const toggleNext = (q) => (q && isQueued(q.qid) ? dropNext(q.qid) : addNext(q));

/** Move entry `from` to place `to` (dragging, Move up / down, To the very top). */
export async function moveNext(from, to) {
  await loadQueue();
  await put(moved(qs.list, from, to));
}

/** Empty the list, with Undo. */
export async function clearNext() {
  await loadQueue();
  if (!qs.list.length) return;
  const before = qs.list;
  await put([]);
  offerDone(t('The list «Next up» is empty.'), () => put(before));
}
