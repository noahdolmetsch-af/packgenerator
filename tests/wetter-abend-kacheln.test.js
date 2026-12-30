// Bereich: Wetter
// «Schnee-, Nebel- und Höhe-Kacheln am Abend» (Noah «2a» 29.12.2026): bis 18 Uhr die Kacheln von heute (6 bis 21 Uhr), ab 18 Uhr die von morgen früh bis Nachmittag (6, 9, 12, 15 Uhr).
import { describe, it, expect } from 'vitest';
import { parseCore, atLocal } from '../src/lib/wetter/kern.js';
import { slotDay, lineSlots, SLOTS, TOMORROW_SLOTS, EVENING_FROM } from '../src/lib/wetter/schneegrenze.js';

const OFF = 3600; // Europe/Zurich in winter
const DAY = '2026-12-29';
const t0 = Date.parse(`${DAY}T00:00:00Z`) - OFF * 1000;
const hours = 48;
const core = parseCore({
  latitude: 47.37, longitude: 8.54, elevation: 410, utc_offset_seconds: OFF,
  hourly: {
    time: Array.from({ length: hours }, (_, i) => (t0 + i * 36e5) / 1000),
    temperature_2m: Array.from({ length: hours }, () => 2),
    precipitation_probability: Array.from({ length: hours }, () => 5),
    precipitation: Array.from({ length: hours }, () => 0),
    freezing_level_height: Array.from({ length: hours }, (_, i) => 1000 + i * 10),
    snowfall_height: Array.from({ length: hours }, (_, i) => 700 + (i >= 24 ? 500 : 0)),
  },
  daily: { time: [t0 / 1000], sunrise: [], sunset: [], uv_index_max: [] },
});
const at = (h) => atLocal(DAY, h, OFF);

describe('which day the tiles show', () => {
  it('daytime: today with six tiles', () => {
    const d = slotDay(at(10), OFF);
    expect(d).toMatchObject({ date: DAY, tomorrow: false });
    expect(d.slots).toEqual(SLOTS);
  });
  it(`from ${EVENING_FROM} h: tomorrow with four tiles (6, 9, 12, 15 h)`, () => {
    const d = slotDay(at(18), OFF);
    expect(d).toMatchObject({ date: '2026-12-30', tomorrow: true });
    expect(d.slots).toEqual(TOMORROW_SLOTS);
    expect(slotDay(at(23), OFF).date).toBe('2026-12-30');
    expect(slotDay(at(17) + 59 * 60_000, OFF).tomorrow).toBe(false);
  });
  it('across the new year', () => {
    expect(slotDay(atLocal('2026-12-31', 20, OFF), OFF).date).toBe('2027-01-01');
  });
});

describe('the snow line tiles in the evening', () => {
  it('daytime: today, 6 to 21 h, today\'s values', () => {
    const s = lineSlots(core, at(10));
    expect(s.map((x) => x.hour)).toEqual([6, 9, 12, 15, 18, 21]);
    expect(s[0].m).toBe(700);
  });
  it('evening: tomorrow\'s values at 6, 9, 12 and 15 h', () => {
    const s = lineSlots(core, at(19));
    expect(s.map((x) => x.hour)).toEqual([6, 9, 12, 15]);
    expect(s.every((x) => x.m === 1200)).toBe(true);
  });
  it('evening without tomorrow\'s hours: no tiles instead of old ones', () => {
    const today = { ...core, hours: core.hours.filter((h) => h.ms < at(24)) };
    expect(lineSlots(today, at(19))).toEqual([]);
  });
});
