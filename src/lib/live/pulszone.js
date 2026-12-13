/**
 * «Pulszone als Punkt» (Noah «1b» 09.12.2026, Liste nach dem 21.12., aufgehoben 12.12.): next to the heart rate
 * tile of the live map a small dot in the colour of the zone you are in (--z1 … --z5, the colours of the app's
 * heart rate zones) and its number. Pure: the zones are the rider's own (datapages.js hrZones from the max heart
 * rate they typed in «Your zones»); without a max heart rate or a fresh value nothing shows. It only says where
 * the pulse is, it never judges it (Block 8: health data is observation only).
 */
import { hrZones, zoneIndex } from './datapages.js';

/** The zone 1–5 of a pulse for a max heart rate, or null when one of them is missing. */
export function pulseZone(bpm, maxHr) {
  if (!Number.isFinite(bpm) || bpm <= 0) return null;
  const zones = hrZones(maxHr);
  return zones ? zoneIndex(bpm, zones) + 1 : null;
}
