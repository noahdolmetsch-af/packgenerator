// Bereich: Unterwegs und Karte
import { describe, it, expect } from 'vitest';
import { pulseZone } from '../src/lib/live/pulszone.js';
import { hrZones } from '../src/lib/live/datapages.js';

// «Pulszone als Punkt» (Noah «1b» 09.12.2026): invented max heart rate 180
describe('Pulszone als Punkt', () => {
  it('names the zone 1 to 5 from the max heart rate, the upper end belongs to the zone', () => {
    const z = hrZones(180);
    expect(pulseZone(80, 180)).toBe(1); // below 50 % counts to zone 1
    expect(pulseZone(z[0].to, 180)).toBe(1);
    expect(pulseZone(z[1].from, 180)).toBe(2);
    expect(pulseZone(130, 180)).toBe(3);
    expect(pulseZone(z[3].to, 180)).toBe(4);
    expect(pulseZone(z[4].from, 180)).toBe(5);
    expect(pulseZone(199, 180)).toBe(5); // above the max stays the last zone
  });
  it('shows nothing without a max heart rate or without a fresh value', () => {
    expect(pulseZone(120, null)).toBeNull();
    expect(pulseZone(120, 0)).toBeNull();
    expect(pulseZone(120, 20)).toBeNull(); // not a believable max heart rate
    expect(pulseZone(null, 180)).toBeNull();
    expect(pulseZone(NaN, 180)).toBeNull();
    expect(pulseZone(0, 180)).toBeNull();
  });
});
