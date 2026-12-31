// Bereich: Packen
// «Nacht auf der Tour» (Noah «5d» 29.12.2026): der Chip «24 h offen» und die Orte, die zu sind, wenn du ankommst. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { is24h, isNightMs, ridesAtNight, shutIds, NIGHT_FROM, NIGHT_TO } from '../src/lib/orte/versorgung-nacht.js';

const at = (h, m = 0) => new Date(2027, 5, 5, h, m).getTime(); // a Saturday, local clock

describe('is24h', () => {
  it('knows the plain forms of «open day and night»', () => {
    expect(is24h('24/7')).toBe(true);
    expect(is24h(' 24/7 ')).toBe(true);
    expect(is24h('Mo-Su 00:00-24:00')).toBe(true);
    expect(is24h('00:00-24:00')).toBe(true);
  });
  it('is not fooled by long days or lists', () => {
    expect(is24h('Mo-Su 05:00-23:00')).toBe(false);
    expect(is24h('Mo-Fr 00:00-24:00')).toBe(false);
    expect(is24h('Mo-Sa 06:00-12:00')).toBe(false);
    expect(is24h('')).toBe(false);
    expect(is24h(null)).toBe(false);
  });
});

describe('night', () => {
  it('is from 22:00 to 06:00 of the local clock', () => {
    expect([NIGHT_FROM, NIGHT_TO]).toEqual([22, 6]);
    expect(isNightMs(at(21, 59))).toBe(false);
    expect(isNightMs(at(22, 0))).toBe(true);
    expect(isNightMs(at(3))).toBe(true);
    expect(isNightMs(at(5, 59))).toBe(true);
    expect(isNightMs(at(6, 0))).toBe(false);
    expect(isNightMs(NaN)).toBe(false);
  });
  it('the plan rides at night when any 5 km of the tour is reached in it', () => {
    const start20 = (km) => at(20) + km * 0.05 * 36e5; // 20 km/h from 20:00
    const start8 = (km) => at(8) + km * 0.05 * 36e5;
    expect(ridesAtNight(start20, 100)).toBe(true); // 20:00 + 5 h = 01:00
    expect(ridesAtNight(start8, 100)).toBe(false); // 08:00 to 13:00
    expect(ridesAtNight(null, 100)).toBe(false);
    expect(ridesAtNight(start20, 0)).toBe(false);
  });
});

describe('shutIds', () => {
  it('names the places that are closed when you get there, not those with unknown hours', () => {
    const arrive = () => at(23); // everything at 23:00
    const items = [
      { id: 'a', kind: 'store', km: 5, open: 'Mo-Sa 06:00-12:00' },
      { id: 'b', kind: 'fuel', km: 9, open: '24/7' },
      { id: 'c', kind: 'store', km: 12, open: '' },
      { id: 'd', kind: 'store', km: 14, open: 'Mo-Su 05:00-23:30' },
    ];
    expect([...shutIds(items, arrive)]).toEqual(['a']);
    expect(shutIds(items, null).size).toBe(0);
  });
});
