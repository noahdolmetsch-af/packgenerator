/**
 * «Wo bin ich, wie hängt es zusammen?» (Noah «1-5a» 07.12.2026, Punkt 4, zuerst auf den Touren-Seiten): the path line gets the second half,
 * «hängt zusammen mit …»: the pages that usually come next. They are the same entries as the old line «Weiter zu …» at the end of the page
 * (nav/weiter.js), so nothing is added: on a Touren page the one line above the title carries them and the line at the end is gone.
 * Pure: [{ href, label (English key for t) }], at most three; [] outside Touren (their «Weiter zu …» stays where it is).
 */
import { weiterOf } from './weiter.js';
import { placeKeyOf } from './wege.js';

export const verbindungOf = (hash = '') => (placeKeyOf(hash) === 'trips' ? weiterOf(hash) : []);
