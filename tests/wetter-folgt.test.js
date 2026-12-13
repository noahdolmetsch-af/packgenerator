// Bereich: Wetter
// «Daraus folgt» (Noah 13.12.2026, Navigationstest, Vorschlag 10): what the weather asks of you, from the saved forecast. Fictional place and times (UTC, offset 0).
import { describe, it, expect } from 'vitest';
import { daraufFolgt, packRow, chainRow, indoorRow, PACK_AHEAD_DAYS } from '../src/lib/wetter/folgt.js';

const H = 36e5;
const t0 = Date.UTC(2026, 11, 14, 0, 0); // Monday 14.12.2026 00:00 (fictional)
const NOW = t0 + 8 * H; // 08:00
// 6 days of hours from t0 - 30 h; rain: { 'YYYY-MM-DD@h': mm } where h is the stamp hour (the value stands for the hour before)
const core = (rain = {}) => ({
  offset: 0,
  hours: Array.from({ length: 24 * 6 + 30 }, (_, i) => {
    const ms = t0 - 30 * H + i * H;
    const d = new Date(ms);
    const key = `${d.toISOString().slice(0, 10)}@${d.getUTCHours()}`;
    return { ms, rainMm: rain[key] ?? 0, rainP: rain[key] ? 90 : 0, temp: 8, wind: 10 };
  }),
});
const dry = core();
const trip = { id: 'T1', title: 'Test tour', startDate: '2026-12-15', bikeId: 'B2' };
const bikes = [{ id: 'B1', name: 'Gravel' }, { id: 'B2', name: 'Road' }];

describe('packRow', () => {
  const rainTomorrow = core({ '2026-12-15@10': 1.5, '2026-12-15@11': 1.2 });
  it('names the rain things of the next tour when it rains on its day and nothing is packed', () => {
    const r = packRow({ core: rainTomorrow, now: NOW, trip, gear: { n: 0, packed: 0 } });
    expect(r).toMatchObject({ key: 'pack', day: '2026-12-15', ahead: 1, n: 0, packed: 0, trip: { id: 'T1', title: 'Test tour' } });
  });
  it('still names them while only some are packed, and says nothing once all are', () => {
    expect(packRow({ core: rainTomorrow, now: NOW, trip, gear: { n: 3, packed: 1 } })).toMatchObject({ n: 3, packed: 1 });
    expect(packRow({ core: rainTomorrow, now: NOW, trip, gear: { n: 3, packed: 3 } })).toBeNull();
  });
  it('says nothing on a dry day, without a tour, or for a tour further than three days away', () => {
    expect(packRow({ core: dry, now: NOW, trip, gear: { n: 0, packed: 0 } })).toBeNull();
    expect(packRow({ core: rainTomorrow, now: NOW, trip: null, gear: { n: 0, packed: 0 } })).toBeNull();
    const far = { ...trip, startDate: '2026-12-19' };
    expect(PACK_AHEAD_DAYS).toBe(3);
    expect(packRow({ core: core({ '2026-12-19@10': 2 }), now: NOW, trip: far, gear: { n: 0, packed: 0 } })).toBeNull();
  });
  it('uses today for a tour that is on the way', () => {
    const onWay = { ...trip, startDate: '2026-12-13' };
    const c = core({ '2026-12-14@13': 2, '2026-12-14@14': 2 });
    expect(packRow({ core: c, now: NOW, trip: onWay, gear: { n: 0, packed: 0 } })).toMatchObject({ day: '2026-12-14', ahead: 0 });
  });
});

describe('chainRow', () => {
  it('needs a bike', () => expect(chainRow({ core: core({ '2026-12-14@12': 3 }), now: NOW, trip, bikes: [] })).toBeNull());
  it('says it rained in the last 24 hours', () => {
    const c = core({ '2026-12-13@12': 1, '2026-12-13@13': 1.5 });
    expect(chainRow({ core: c, now: NOW, trip, bikes })).toMatchObject({ key: 'chain', why: 'rained', bikeId: 'B2', bikeName: 'Road' });
  });
  it('says rain is coming in the next 24 hours, and names the one bike when there is only one', () => {
    const c = core({ '2026-12-14@15': 1, '2026-12-14@16': 1 });
    expect(chainRow({ core: c, now: NOW, trip: null, bikes: [bikes[0]] })).toMatchObject({ why: 'ahead', bikeId: 'B1', bikeName: 'Gravel' });
    expect(chainRow({ core: c, now: NOW, trip: null, bikes })).toMatchObject({ why: 'ahead', bikeId: null, bikeName: '' });
  });
  it('says wet roads while the road is wet', () => {
    const c = core({ '2026-12-14@7': 0.6 }); // rain until 07:00, 8 degrees: dry about 12:00
    expect(chainRow({ core: c, now: NOW, trip, bikes })).toMatchObject({ why: 'wet' });
  });
  it('is quiet on a dry stretch and without a forecast', () => {
    expect(chainRow({ core: dry, now: NOW, trip, bikes })).toBeNull();
    expect(chainRow({ core: null, now: NOW, trip, bikes })).toBeNull();
  });
});

describe('indoorRow', () => {
  it('says tomorrow rather inside after enough rain in the ride hours', () => {
    const c = core({ '2026-12-15@10': 1.5, '2026-12-15@11': 1.5 });
    expect(indoorRow({ core: c, now: NOW })).toEqual({ key: 'indoor', mm: 3 });
  });
  it('says it after one heavy hour', () => expect(indoorRow({ core: core({ '2026-12-15@12': 2.5 }), now: NOW })?.key).toBe('indoor'));
  it('says nothing for a little rain, rain at night, or no forecast for tomorrow', () => {
    expect(indoorRow({ core: core({ '2026-12-15@10': 1 }), now: NOW })).toBeNull();
    expect(indoorRow({ core: core({ '2026-12-15@2': 2.5, '2026-12-15@3': 2.5 }), now: NOW })).toBeNull();
    expect(indoorRow({ core: { offset: 0, hours: core().hours.slice(0, 40) }, now: NOW })).toBeNull();
  });
});

describe('daraufFolgt', () => {
  it('gives the rows in the fixed order: pack, chain, indoor', () => {
    const c = core({ '2026-12-14@15': 1.5, '2026-12-15@10': 1.5, '2026-12-15@11': 1.5 });
    expect(daraufFolgt({ core: c, now: NOW, trip, gear: { n: 0, packed: 0 }, bikes }).map((r) => r.key)).toEqual(['pack', 'chain', 'indoor']);
  });
  it('gives no rows on a dry week', () => expect(daraufFolgt({ core: dry, now: NOW, trip, gear: { n: 0, packed: 0 }, bikes })).toEqual([]));
});
