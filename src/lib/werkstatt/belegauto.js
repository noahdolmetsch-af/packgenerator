/**
 * «Beleg als Text», on upload (Noah 01.12.2026 «4a»): when a visit gets a receipt photo (New › Workshop visit, or a
 * receipt filed from the Inbox), the app reads it in the background, on the device, and keeps the result as a
 * DRAFT on the visit (visit.receiptDraft). A calm note says «Receipt read» with the button «Check»; nothing is
 * stored as the receipt before the person takes it over (ReceiptText.svelte). Offline, or when nothing is found:
 * silence, the visit window still offers «Read the receipt».
 */
import { db } from '../db.js';
import { t, tn } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { readReceiptPhotos } from './belegread.js';

const READ_MS = 15_000;
const running = new Set();

/** Read the photo pages of a visit and keep a draft. → the draft, or null (not readable / nothing to do). */
export async function draftFor(visitId) {
  if (running.has(visitId)) return null;
  running.add(visitId);
  try {
    const v = await db.visits.get(visitId);
    if (!v?.photos?.length || v.receipt || v.receiptDraft) return null;
    const out = await readReceiptPhotos(v.photos);
    if (!out.receipt?.rows?.length) return null;
    // the visit may have been removed or given a receipt meanwhile
    const now = await db.visits.get(visitId);
    if (!now || now.receipt) return null;
    await db.visits.update(visitId, { receiptDraft: out.receipt });
    return out.receipt;
  } catch {
    return null;
  } finally {
    running.delete(visitId);
  }
}

/** Fire and forget: read in the background, then say so. Never throws. */
export function readInBackground(visitId, bikeId = '') {
  void draftFor(visitId).then((draft) => {
    if (!draft) return;
    const link = `#/bikes?tab=shop&bike=${encodeURIComponent(bikeId)}&visit=${encodeURIComponent(visitId)}`;
    offerDone(`${t('Receipt read')}: ${tn(draft.rows.length, '{n} line', '{n} lines')}.`, null, READ_MS, { label: t('Check'), run: () => (location.hash = link) });
  });
}
