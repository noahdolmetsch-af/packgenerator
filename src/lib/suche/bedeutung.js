/**
 * «Suche nach Bedeutung» (Noah «3a» 19.12.2026, thread «Suche verbessern und mit KI verknüpfen»): a small
 * model on this device turns a sentence into a row of numbers (its meaning); functions with a similar row
 * fit, even without a common word («ich bin kaputt» → «Form und Erholung»). Only the pure parts live here
 * (which model, the texts, the comparison); localai/bedeutung.js loads and runs the model.
 *
 * Off by default (Ich › Suche); the model comes once from Hugging Face on a tap, then stays on this device
 * (Cache Storage «transformers-cache»), never in a backup or in sync. The search words never leave the device.
 */

/** The model: multilingual (German, Swiss German words, English), small, free and public. */
export const MEANING = { id: 'Xenova/multilingual-e5-small', dtype: 'q8', size: 'about 120 MB' };

/** Where the numbers of the functions are kept after the first time (so the next visit needs seconds, not a minute). */
export const MEANING_CACHE = 'pg-meaning';

/**
 * When a function fits: at least MEANING_MIN alike, and not more than MEANING_GAP behind the best.
 * The model scores almost everything above 0.7, so the line sits high; set from the model's own scale, to
 * be checked on Noah's device (Selbst entschieden in docs/releases/suche-versteht.md).
 */
export const MEANING_MIN = 0.83;
export const MEANING_GAP = 0.03;
export const MEANING_MAX = 3;

const clean = (s) =>
  String(s ?? '')
    .replace(/[«»"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** The model was trained with «query:» before a question and «passage:» before a text. */
export const queryText = (q) => `query: ${clean(q).toLowerCase()}`;

/** A function as one short text: its title and help in the person's language, and its search words. */
export const passageText = (f, tr = (s) => s) => `passage: ${clean(`${tr(f.title)}. ${tr(f.text)} ${f.words ?? ''}`).slice(0, 480)}`;

/** A short fingerprint of all texts: when a function or its text changes, the numbers are made again. */
export function hashOf(texts = []) {
  let h = 0x811c9dc5;
  for (const s of texts) {
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    h ^= 10;
  }
  return h.toString(16).padStart(8, '0');
}

/** How alike two rows are (both already normalised, so this is the cosine). */
export function alike(a, b, offB = 0, dim = a.length) {
  let s = 0;
  for (let i = 0; i < dim; i++) s += a[i] * b[offB + i];
  return s;
}

/**
 * The functions that fit a question by meaning. `index`: { ids, dim, vecs } (vecs = all rows one after
 * the other). `skip`: ids already shown in the search. Gives [{ id, score }], best first.
 */
export function nearest(qv, index, { k = MEANING_MAX, min = MEANING_MIN, gap = MEANING_GAP, skip = new Set() } = {}) {
  if (!qv || !index?.ids?.length) return [];
  const { ids, dim, vecs } = index;
  const all = ids.map((id, i) => ({ id, score: alike(qv, vecs, i * dim, dim) })).sort((a, b) => b.score - a.score);
  const best = all[0]?.score ?? 0;
  return all.filter((x) => x.score >= min && x.score >= best - gap && !skip.has(x.id)).slice(0, k);
}
