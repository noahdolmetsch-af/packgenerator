/**
 * «Beleg als Text»: read the photo pages of a visit on the device and give back the receipt as a suggestion.
 * Free: tesseract.js (docs/ocr.js, the same reader as Dokumente) runs in the browser; nothing leaves the device.
 * Without a connection the reader cannot load the first time (about 15 MB, then kept): the answer is then
 * { text: '', receipt: null } and the person is told to try again later.
 * Tests may set globalThis.__belegText (a function returning the text) so no reader is needed.
 */
import { readText } from '../docs/ocr.js';
import { cleanForReading } from './belegbild.js';
import { parseReceipt, sumCheck } from './belegtext.js';

/**
 * srcs: the pages (JPEG data URLs). onstep(i, n): progress. → { text, receipt, check } or { text: '', receipt: null, check: null }.
 * receipt.rows may be empty when the photo could not be read (the person then types the lines or tries a clearer photo).
 */
export async function readReceiptPhotos(srcs, { onstep = () => {} } = {}) {
  const pages = (srcs ?? []).filter(Boolean);
  if (!pages.length) return { text: '', receipt: null, check: null };
  let text = '';
  if (typeof globalThis.__belegText === 'function') text = await globalThis.__belegText(pages);
  else {
    const cleaned = [];
    for (let i = 0; i < pages.length; i++) cleaned.push(await cleanForReading(pages[i]));
    text = await readText(cleaned, { onstep });
  }
  if (!String(text).trim()) return { text: '', receipt: null, check: null };
  const receipt = parseReceipt(text);
  return { text, receipt, check: sumCheck(receipt) };
}
