// Bereich: Heute
// «Welches Velo, wie viele Kilometer?» (Noah 10.12.2026 «1-7 alle umsetzen»): src/lib/flow/velokm.js, velokmdb.js. Erfundene Daten.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { parseKm, canAskKm, isRide, firstBike, kmEntryFor, MAX_KM } from '../src/lib/flow/velokm.js';
import { bookTickKm, removeTickKm, restoreTickKm, LAST_BIKE_KEY } from '../src/lib/flow/velokmdb.js';
import { bikeKm } from '../src/lib/kmbook.js';

let db;
beforeEach(() => {
  db = createDb(`velokm-${Math.random().toString(36).slice(2)}`);
});
const BIKE = { id: 'b1', name: 'test_data_gtp_ Gravel', km: 1000, kmDate: '2026-12-01' };
const TICK = { id: 'e1', actId: 'bike', day: '2026-12-10', n: 1, via: 'hand', min: 60 };

describe('the answer', () => {
  it('km are typed like people write them', () => {
    expect(parseKm('32')).toBe(32);
    expect(parseKm(' 32,5 km')).toBe(32.5);
    expect(parseKm('32.55')).toBe(32.6);
    expect(parseKm('0')).toBeNull();
    expect(parseKm('')).toBeNull();
    expect(parseKm('abc')).toBeNull();
    expect(parseKm(String(MAX_KM + 1))).toBeNull();
    expect(parseKm(String(MAX_KM))).toBe(MAX_KM);
  });
  it('the question is for a ride ticked by hand that has no answer yet', () => {
    const act = { id: 'bike', icon: 'bike' };
    expect(isRide(act)).toBe(true);
    expect(isRide({ id: 'run', icon: 'run' })).toBe(false);
    expect(canAskKm(TICK, act)).toBe(true);
    expect(canAskKm({ ...TICK, via: 'timer' }, act)).toBe(true);
    expect(canAskKm({ ...TICK, via: 'strava' }, act)).toBe(false);
    expect(canAskKm({ ...TICK, via: 'commute' }, act)).toBe(false);
    expect(canAskKm({ ...TICK, kmId: 'km-1' }, act)).toBe(false);
    expect(canAskKm(TICK, { id: 'run', icon: 'run' })).toBe(false);
  });
  it('the first bike is the one of the last answer, else the only bike', () => {
    expect(firstBike([{ id: 'a' }, { id: 'b' }], 'b')).toBe('b');
    expect(firstBike([{ id: 'a' }, { id: 'b' }], 'zzz')).toBeNull();
    expect(firstBike([{ id: 'a' }], null)).toBe('a');
  });
  it('the entry is a ride by hand on the day of the tick and names the tick', () => {
    const e = kmEntryFor({ entry: TICK, bikeId: 'b1', km: '32,5' });
    expect(e).toMatchObject({ bikeId: 'b1', date: '2026-12-10', km: 32.5, kind: 'ride', source: 'hand', state: 'counted', tickId: 'e1' });
    expect(kmEntryFor({ entry: TICK, bikeId: null, km: 5 })).toBeNull();
    expect(kmEntryFor({ entry: TICK, bikeId: 'b1', km: 'x' })).toBeNull();
  });
});

describe('the ledger', () => {
  const setup = async () => {
    await db.bikes.put({ ...BIKE });
    await db.flowLog.put({ ...TICK });
    // the bike has its opening entry as every bike with a counter has
    await db.kmBook.put({ id: 'km-open-b1', bikeId: 'b1', date: '2026-12-01', km: 1000, kind: 'start', source: 'hand', state: 'counted' });
  };
  it('books the km once on the bike and marks the tick', async () => {
    await setup();
    const r = await bookTickKm(db, { entry: TICK, bikeId: 'b1', km: 32.5 });
    expect(r.kmId).toBeTruthy();
    expect((await db.flowLog.get('e1')).kmId).toBe(r.kmId);
    expect((await db.bikes.get('b1')).km).toBe(1033);
    expect(bikeKm(await db.kmBook.toArray(), 'b1').exact).toBe(1032.5);
    expect((await db.meta.get(LAST_BIKE_KEY)).value).toBe('b1');
  });
  it('taking it back removes the entry and the mark, the bike is as before; Undo puts it back', async () => {
    await setup();
    await bookTickKm(db, { entry: TICK, bikeId: 'b1', km: 32.5 });
    const gone = await removeTickKm(db, 'e1');
    expect(gone).toHaveLength(1);
    expect((await db.flowLog.get('e1')).kmId).toBeUndefined();
    expect((await db.bikes.get('b1')).km).toBe(1000);
    expect(await db.kmBook.count()).toBe(1);
    await restoreTickKm(db, 'e1', gone);
    expect((await db.flowLog.get('e1')).kmId).toBe(gone[0].id);
    expect((await db.bikes.get('b1')).km).toBe(1033);
  });
  it('nothing is written without a bike or without km', async () => {
    await setup();
    expect(await bookTickKm(db, { entry: TICK, bikeId: 'b1', km: 'x' })).toBeNull();
    expect(await db.kmBook.count()).toBe(1);
  });
});
