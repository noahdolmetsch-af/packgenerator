/**
 * «Meditation merkt, wann Ruhe guttut», Schritt 3 (Noah 19.12.2026 «3a»: «später geführte aus Hören»): the guided exercises of Hören
 * (hoeren/uebungen.js GUIDED, breathing and meditation, not stretching) join the exercises a calm day can name. In the choice
 * (ruhe/uebung.js) they stand like a template with the id «guided:<id>»; «Jetzt starten» opens the exercise on Hören (the sound only after a
 * tap there). A finished one entered as a meditation keeps its id in the session (`guided`, hoeren/uebung-med.js), so the app learns per
 * exercise. Pure; tests/ruhe.test.js.
 */
import { GUIDED } from '../hoeren/uebungen.js';

export const GUIDED_PREFIX = 'guided:';
/** The kinds of Hören that are calm: breathing and meditation (stretching is not a calm exercise). */
export const RUHE_GUIDED_KINDS = ['breath', 'meditation'];
export const guidedKey = (id) => `${GUIDED_PREFIX}${id}`;
/** The guided exercise of a key «guided:<id>», or null. */
export const guidedOf = (key) => (typeof key === 'string' && key.startsWith(GUIDED_PREFIX) ? (GUIDED.find((g) => g.id === key.slice(GUIDED_PREFIX.length)) ?? null) : null);
/**
 * The guided exercises as entries of the choice: { id: 'guided:<id>', name (translated with tr), minutes, guided, href }.
 */
export const guidedTpls = (tr = (s) => s) =>
  GUIDED.filter((g) => RUHE_GUIDED_KINDS.includes(g.kind)).map((g) => ({ id: guidedKey(g.id), name: tr(g.name), minutes: g.min, guided: g.id, href: g.href }));
