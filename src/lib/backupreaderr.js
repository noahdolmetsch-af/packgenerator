/**
 * Why a chosen backup file could not be read (Noah 19.12.2026: on the phone even a file that had worked the day before said
 * only «This file could not be read.»). Pure: from the error the browser threw and the file, one word for the reason.
 *  empty       nothing in the file
 *  broken      the text stops in the middle of the JSON (a file cut off)
 *  unreadable  the device could not open or read the file (rights, a cloud file not on the phone, no space for the copy)
 *  memory      too big for the free memory of this device (string or heap)
 *  other       anything else
 */
export function readFailure(err, file) {
  if (file && file.size === 0) return 'empty';
  const name = String(err?.name ?? '');
  const msg = String(err?.message ?? '');
  // «Unexpected end of JSON input»: the file stops in the middle. Any other syntax error is a file that is no JSON at all (a photo, a text)
  if (name === 'SyntaxError') return /end of (json|data)|unexpected eof|unterminated/i.test(msg) ? 'broken' : 'other';
  if (name === 'NotReadableError' || name === 'NotFoundError' || name === 'SecurityError' || name === 'AbortError' || name === 'NoModificationAllowedError') return 'unreadable';
  if (name === 'RangeError' || /memory|string length|allocation|quota/i.test(msg)) return 'memory';
  return 'other';
}
/** The error name for the end of the line, so a screenshot says what happened («NotReadableError»); empty when it has none. */
export const readFailureName = (err) => {
  const n = String(err?.name ?? '').replace(/[^A-Za-z]/g, '').slice(0, 40);
  return n && n !== 'Error' ? n : '';
};
