/**
 * The OLD list of «Pässe sammeln» (Paket E, Idee 24): 29 well-known passes that you collected by a tap, kept in one setting
 * (PAESSE_KEY): { list: [{ id, key, name, m, date, ref }], skipped: [key], migrated? }.
 * Since Noah «a» 29.12.2026 (Runde 7) the page «Pässe» shows the passes of Neuland and this list is only read once, to move
 * into Neuland (uebernahme.js); `migrated` marks that it did. The catalogue (katalog.js) stays for the Gipfelbuch and the maps.
 */
import { PASSES } from './katalog.js';

export const PAESSE_KEY = 'paesse';

/** The stored value made whole. */
export function stateOf(v) {
  const o = v && typeof v === 'object' ? v : {};
  const list = (Array.isArray(o.list) ? o.list : [])
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim())
    .map((p) => ({ id: p.id, key: typeof p.key === 'string' ? p.key : '', name: p.name.trim(), m: Number.isFinite(Number(p.m)) && Number(p.m) > 0 ? Math.round(Number(p.m)) : null, date: typeof p.date === 'string' ? p.date : '', ref: typeof p.ref === 'string' ? p.ref : '' }));
  const skipped = (Array.isArray(o.skipped) ? o.skipped : []).filter((k) => typeof k === 'string');
  return { list, skipped };
}

const byKey = new Map(PASSES.map((p) => [p.key, p]));
export const passOf = (key) => byKey.get(key) ?? null;
