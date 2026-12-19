/**
 * «Suche nach Bedeutung»: is the model on this device, and loading it on the tap in Ich › Suche.
 * Only in this browser (the model cache), never in a backup or in sync.
 */
import { meaningOnDevice, meaningBytes, loadMeaning, removeMeaning } from './bedeutung.js';

/** ready: the model's files are here; busy: it loads; pct: 0…100 while it loads; bytes: what it takes. */
export const meaning = $state({ ready: false, checked: false, busy: false, pct: null, bytes: 0, fail: false });

export async function refreshMeaning() {
  meaning.ready = await meaningOnDevice();
  meaning.bytes = meaning.ready ? await meaningBytes() : 0;
  meaning.checked = true;
  return meaning.ready;
}

/** The tap «Load»: downloads the model once (with progress), then it works without internet. */
export async function downloadMeaning() {
  if (meaning.busy) return false;
  meaning.busy = true;
  meaning.fail = false;
  meaning.pct = 0;
  try {
    await loadMeaning({ onprogress: (p) => (meaning.pct = p) });
    await refreshMeaning();
    return true;
  } catch {
    meaning.fail = true;
    return false;
  } finally {
    meaning.busy = false;
    meaning.pct = null;
  }
}

export async function dropMeaning() {
  await removeMeaning();
  meaning.ready = false;
  meaning.bytes = 0;
}
