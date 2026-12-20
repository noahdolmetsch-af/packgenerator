/**
 * «In Worten erklären» (Noah «4b» 19.12.2026): the pure part. The question and what the search found
 * become one short chat for the AI on this device (localai/models.js chatFor, with its rules: short,
 * nothing made up). At most EXPLAIN_LINES lines, so a small model keeps the thread.
 */
import { chatFor } from '../localai/models.js';

export const EXPLAIN_LINES = 8;

/** The lines the search found, cleaned: no empty lines, no doubles, at most EXPLAIN_LINES. */
export function explainLines(rows = []) {
  const seen = new Set();
  const out = [];
  for (const r of rows) {
    const s = String(r ?? '').replace(/\s+/g, ' ').trim();
    if (!s || seen.has(s.toLowerCase())) continue;
    seen.add(s.toLowerCase());
    out.push(s);
    if (out.length >= EXPLAIN_LINES) break;
  }
  return out;
}

/** The chat: «explain in two or three sentences what the app found and where to tap». */
export function explainChat(q, lines = [], { de = true } = {}) {
  const ask = de
    ? `Meine Suche: «${String(q ?? '').trim()}». Erkläre in zwei oder drei kurzen Sätzen, was die App dazu gefunden hat und wohin ich tippen soll.`
    : `My search: «${String(q ?? '').trim()}». Explain in two or three short sentences what the app found for it and where I should tap.`;
  return chatFor(ask, explainLines(lines), { de });
}
