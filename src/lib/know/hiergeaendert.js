/**
 * «Das hat sich hier geändert» (Noah «1a 2a 3a 4a 5a» 30.11.2026, question 5a): in the «?» window of a page, the newest updates that
 * touch this page. An update touches a page when one of its lines leads there (the page of a line's link, know/newsgo.js). Pure, no screen.
 */
import { goOf, hrefOf } from './newsgo.js';
import { pageKey } from '../seiteninhalt.js';

/** How many updates the line shows. */
export const SHOWN = 3;

const pathOf = (key) => key.split('?')[0];

/** Does a link lead to the page of `hash`? The same page key, or the same path when the page itself has no tab or view of its own. */
export function leadsHere(href, hash) {
  if (!href || !/^#\//.test(href)) return false;
  const here = pageKey(hash);
  const there = pageKey(href);
  if (here === there) return true;
  return !here.includes('?') && pathOf(here) === pathOf(there);
}

/** The addresses the lines of an update lead to. */
export const linksOf = (e) => [...(e?.points ?? []), ...(e?.small ?? [])].map((p) => hrefOf(goOf(p))).filter(Boolean);

/** The newest updates (list newest first) that lead to the page of `hash`, at most `n`. «New» pages with nothing: []. */
export function changedHere(entries, hash, n = SHOWN) {
  const out = [];
  for (const e of entries ?? []) {
    if (e?.hidden || !e?.title) continue;
    if (linksOf(e).some((h) => leadsHere(h, hash))) out.push(e);
    if (out.length >= n) break;
  }
  return out;
}
