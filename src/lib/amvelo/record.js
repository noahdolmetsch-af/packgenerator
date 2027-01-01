/**
 * «Am Velo gemacht»: the database side. Writes one job on one bike (jobs.js writeJob), keeps what Undo needs and the words for the toast.
 * The km of a day in the past come from the ride ledger (kmbook.js kmOn); without a ledger entry the bike's km stand in.
 */
import { db as appDb } from '../db.js';
import { t } from '../i18n.svelte.js';
import { kmOn } from '../kmbook.js';
import { localDay } from '../localday.js';
import { changeSetting } from '../griffdb.js';
import { offerCare } from '../remind/ask.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { undoCare } from '../home/care-tap.js';
import { writeJob, sinceLast, chainEvery, noteProduct, JOB } from './jobs.js';

export const PRODUCTS_KEY = 'amvelo.products';

const NAME = {
  chain: (b) => t('{bike}: chain lubed.', { bike: b }),
  wash: (b) => t('{bike}: bike washed.', { bike: b }),
  sealant: (b) => t('{bike}: sealant topped up.', { bike: b }),
  pressure: (b) => t('{bike}: tyres pumped.', { bike: b }),
  other: (b, text) => t('{bike}: {text}.', { bike: b, text }),
};

/** «3 days ago», «yesterday», «today»: the one sentence part for how long it was. */
export function agoText(days) {
  if (days <= 0) return t('earlier today');
  if (days === 1) return t('yesterday');
  return t('{n} days back|amvelo', { n: days });
}

/**
 * The sentence under the toast (Noah 5a): when it was last, how far, and for the chain when the next one is due.
 * since: sinceLast(); job: key; every: chainEvery() of the bike.
 */
export function afterText(job, since, every) {
  const parts = [];
  if (since) parts.push(since.km != null ? t('Last time {ago}, {km} km ago.', { ago: agoText(since.days), km: since.km }) : t('Last time {ago}.', { ago: agoText(since.days) }));
  else parts.push(t('The first one on record.'));
  if (job === 'chain' && every) parts.push(t('Next time in about {km} km.', { km: every }));
  return parts.join(' ');
}

/**
 * Record one job. { bikeId, job, day, text, product, reading } → { text, more, undo } or null (no such bike or nothing to write).
 * undo: { bikeId, prev } for undoCare (care-tap.js); `more` is the sentence of afterText.
 */
export async function recordJob({ bikeId, job, day = localDay(), text = '', product = '', reading = '' }, db = appDb) {
  if (!JOB[job]) return null;
  const today = localDay();
  const kmDay = day === today ? null : kmOn(await db.kmBook.toArray().catch(() => []), bikeId, day);
  let out = null;
  await db.transaction('rw', db.bikes, async () => {
    const stored = await db.bikes.get(bikeId);
    if (!stored) return;
    const res = writeJob(stored, job, { day, km: kmDay, text, product, reading });
    if (!res) return;
    const prev = Object.fromEntries(Object.keys(res.changes).map((k) => [k, stored[k]]));
    const since = sinceLast(stored, job, { day, km: res.entry.km, text });
    await db.bikes.update(bikeId, res.changes);
    const what = NAME[job](stored.name, res.entry.text);
    out = { text: what, more: afterText(job, since, chainEvery(stored)), undo: { bikeId, prev } };
  });
  if (out && job === 'chain') {
    if (product) await changeSetting(PRODUCTS_KEY, [], (old) => noteProduct(old, product, day), db).catch(() => {});
    offerCare(await db.bikes.get(bikeId), 'chain'); // «Remind me again when it is due?» as after every «Chain lubed»
  }
  return out;
}

/** The calm toast after a job: what was written, when it was last, and Undo (this is no delete: Undo takes the entry back). */
export const toastJob = (r) => offerDone(`${r.text} ${r.more}`, () => undoCare(r.undo));
