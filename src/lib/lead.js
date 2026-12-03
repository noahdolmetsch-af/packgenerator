/**
 * «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2, F5): under the title stands one short sentence; what is more goes to
 * the «?» window («Gut zu wissen», lib/ui/Lead.svelte → pageinfo/here.svelte.js). Pure; tested in tests/lead.test.js.
 */
export const LEAD_MAX = 160;

/** `{ first, more }`: the first sentence(s) up to `max` characters, and the rest. A text that fits stays whole (`more` = ''). */
export function splitLead(text, max = LEAD_MAX) {
  const s = String(text ?? '').trim();
  if (s.length <= max) return { first: s, more: '' };
  // the last sentence end that still fits
  const ends = [...s.matchAll(/[.!?»)] (?=[A-ZÄÖÜ«])/g)].map((m) => m.index + 1).filter((i) => i <= max);
  if (ends.length) {
    const cut = ends[ends.length - 1];
    return { first: s.slice(0, cut).trim(), more: s.slice(cut).trim() };
  }
  // one long sentence: cut at the last space and give the whole text to the window
  const cut = s.lastIndexOf(' ', max - 1);
  return { first: `${s.slice(0, cut > 40 ? cut : max - 1).trim()}…`, more: s };
}
