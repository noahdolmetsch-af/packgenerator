/**
 * «Velo-Karte: Bild je Art und Zustand» (Noah «1-5a» 13.12.2026, Idee 3). Two small pure helpers for the bike cards:
 * - artOf(bike): which drawing the bike gets: 'road', 'gravel', 'hardtail' (mountain bike with a fork) or 'full' (full suspension).
 *   The kind comes from the bike (`kindOf` in bikekind.js: its own choice, else its type text); the suspension from the type text,
 *   as `fits` in care.js reads it.
 * - zustandOf(care): the state of the three things a rider looks at first, chain, tyres and brakes: 'ok', 'soon' (comes due before
 *   the next trip) or 'due' (due now). Read only from `bikeCare` (readiness.js), nothing is counted again. A bike with nothing recorded
 *   (`status: 'nodata'`) gives null: the card then says «no data» as before, never a green chip.
 * Tested in tests/veloart.test.js.
 */
import { kindOf } from '../bikekind.js';

export const ARTS = ['road', 'gravel', 'hardtail', 'full'];

/** The parts of each group of the state row (keys of care.js PARTS). */
export const GROUPS = {
  chain: ['chain', 'chainring', 'cassette', 'shifting'],
  tyres: ['tyres'],
  brakes: ['brakeF', 'brakeR', 'rotorF', 'rotorR', 'padsF', 'padsR', 'brakes'],
};

export function artOf(bike) {
  const kind = kindOf(bike);
  if (kind === 'road') return 'road';
  if (kind === 'gravel') return 'gravel';
  const type = `${bike?.type ?? ''} ${bike?.id ?? ''}`.toLowerCase();
  return /full|fully/.test(type) ? 'full' : 'hardtail';
}

export function zustandOf(care) {
  if (!care || care.status === 'nodata') return null;
  const state = (parts) => {
    if ((care.rows ?? []).some((r) => parts.includes(r.part))) return 'due';
    if ((care.soon ?? []).some((r) => parts.includes(r.part))) return 'soon';
    return 'ok';
  };
  return { chain: state(GROUPS.chain), tyres: state(GROUPS.tyres), brakes: state(GROUPS.brakes) };
}
