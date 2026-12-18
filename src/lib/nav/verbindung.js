/**
 * «Wo bin ich, wie hängt es zusammen?» (Noah «1-5a» 07.12.2026, Punkt 4, zuerst auf den Touren-Seiten): the path line gets the second half,
 * «hängt zusammen mit …»: the pages that usually come next. They are the same entries as the old line «Weiter zu …» at the end of the page
 * (nav/weiter.js), so nothing is added: on a Touren page the one line above the title carries them and the line at the end is gone.
 * Pure: [{ href, label (English key for t) }], at most three; [] outside Touren (their «Weiter zu …» stays where it is).
 */
import { weiterOf } from './weiter.js';
import { placeKeyOf } from './wege.js';

/**
 * The page itself is never named («Hängt zusammen mit: Tourenvorschläge» on the tour suggestions, Noah 17.12.2026): the sport addresses
 * #/trips/vorschlaege/ski and /mtb are the suggestions page too.
 */
const ownOf = (hash = '') => String(hash).split('?')[0].replace(/\/$/, '').replace(/^(#\/trips\/vorschlaege)\/(?:ski|mtb)$/, '$1');
export const verbindungOf = (hash = '') => (placeKeyOf(hash) === 'trips' ? weiterOf(hash).filter((r) => r.href !== ownOf(hash)) : []);

/**
 * «Nichts doppelt» (Test «Gesamt-Navigation» 09.12.2026): a link that already stands in the path of the same line is not named again in
 * «Hängt zusammen mit: …» (on «Verpflegung» the path says «‹ Touren ›» and the right half ended with «Touren» once more). Pure.
 * list: [{ href, label }], steps: the steps of the path line [{ href }]; the order of the list stays.
 */
export const ohneWeg = (list = [], steps = []) => {
  const have = new Set((steps ?? []).map((s) => s?.href).filter(Boolean));
  return list.filter((r) => !have.has(r.href));
};
