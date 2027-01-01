import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { makeEntry, rematchOpen } from '../src/lib/kmbook.js';
import { createDb } from '../src/lib/db.js';
import { autoAssign, autoAssignAtStart, undoAutoAssign, autoText, checkRide, PREFS_KEY } from '../src/lib/strava/client.svelte.js';
import { RULES_KEY } from '../src/lib/kmbookdb.js';

// Gesamttest 20.10.2026 B1 (Noah «1a»): rides waiting with a Strava bike the app did not know at
// import time are assigned once a bike has that name (or a gear rule). Fictional bikes only.
const GRAVEL = 'test_data_rm_gravel';
const TRAIL = 'test_data_rm_trail';
const BIKES = [
  { id: GRAVEL, name: 'Demo Kies LS' },
  { id: TRAIL, name: 'Demo Trail' },
];
const at = new Date('2026-10-10T08:00:00Z');
let n = 0;
const open = (f) => makeEntry({ source: 'strava', state: 'open', sure: 'unclear', stravaId: `s${++n}`, km: 20, date: '2026-10-01', gear: 'Demo Kies LS', reason: { code: 'none', gear: f.gear ?? 'Demo Kies LS', profile: '' }, ...f }, at);

describe('rematchOpen: which waiting rides fit a bike now', () => {
  it('a Strava bike with the same name (spaces and case aside) → that bike', () => {
    const a = open({ gear: 'demo  kies ls' });
    const b = open({ gear: 'Unbekannt' });
    const c = open({ gear: '' });
    const hits = rematchOpen([a, b, c], { bikes: BIKES });
    expect(hits.map((h) => [h.entry.id, h.bikeId])).toEqual([[a.id, GRAVEL]]);
  });
  it('a gear rule counts too', () => {
    const a = open({ gear: 'Altes Velo' });
    const rules = [{ id: 'r1', kind: 'gear', value: 'Altes Velo', bikeIds: [TRAIL] }];
    expect(rematchOpen([a], { bikes: BIKES, rules }).map((h) => h.bikeId)).toEqual([TRAIL]);
  });
  it('contradictions, other reasons, undone and ignored rides keep waiting', () => {
    const sensor = open({ sensors: ['FP1'] });
    const rules = [{ id: 'r1', kind: 'sensor', value: 'FP1', bikeIds: [TRAIL] }];
    const conflict = open({ reason: { code: 'conflict', by: 'gear', said: GRAVEL, bike: TRAIL } });
    const undone = { ...open({}), noAuto: true };
    const ignored = open({ gear: 'Demo Trail', reason: { code: 'none', gear: 'Demo Trail', profile: '' } });
    const counted = open({ state: 'counted', bikeId: GRAVEL });
    const hits = rematchOpen([sensor, conflict, undone, ignored, counted], { bikes: BIKES, rules, skipGear: ['Demo Trail'] });
    expect(hits).toEqual([]);
  });
  it('never counts a ride twice: not in the start value, not when a twin counts already', () => {
    const start = makeEntry({ bikeId: GRAVEL, kind: 'start', date: '2026-09-01', km: 500, source: 'hand' }, at);
    const old = open({ date: '2026-08-20' });
    const fresh = open({ date: '2026-09-10', km: 31 });
    const twin = makeEntry({ bikeId: GRAVEL, date: '2026-09-10', km: 31, source: 'fit', state: 'counted' }, at);
    const later = open({ date: '2026-09-20' });
    const hits = rematchOpen([start, old, fresh, twin, later], { bikes: BIKES });
    // Noah 20.10.2026 «Fehler oder?»: the two no longer wait, they are marked «already in» instead of counted
    expect(hits.map((h) => [h.entry.id, h.as])).toEqual([
      [old.id, 'start'],
      [fresh.id, 'twin'],
      [later.id, 'count'],
    ]);
  });
});

describe('rematchOpen: «unusually long» does not hold back an old ride (Noah 30.11.2026 «1a»)', () => {
  const start = makeEntry({ bikeId: GRAVEL, kind: 'start', date: '2026-10-20', km: 3000, source: 'hand', inclusive: true }, at);
  const shortRides = (k) => Array.from({ length: k }, (_, i) => makeEntry({ bikeId: GRAVEL, date: `2026-10-${21 + (i % 9)}`, km: 15 + (i % 5), source: 'fit', state: 'counted', stravaId: `c${i}` }, at));
  it('a long ride before the start value is «already in», also when the bike knows only a few short rides', () => {
    const old = open({ date: '2026-09-05', km: 97 });
    const hits = rematchOpen([start, ...shortRides(3), old], { bikes: BIKES });
    expect(hits.map((h) => [h.entry.id, h.as])).toEqual([[old.id, 'start']]);
  });
  it('a long ride before the start value is «already in», even when the bike knows many rides', () => {
    const old = open({ date: '2026-09-05', km: 97 });
    expect(rematchOpen([start, ...shortRides(12), old], { bikes: BIKES }).map((h) => h.as)).toEqual(['start']);
  });
  it('a long ride after the start value counts when the bike knows few rides, and waits when it knows many', () => {
    const fresh = open({ date: '2026-11-02', km: 97 });
    expect(rematchOpen([start, ...shortRides(3), fresh], { bikes: BIKES }).map((h) => h.as)).toEqual(['count']);
    expect(rematchOpen([start, ...shortRides(12), fresh], { bikes: BIKES })).toEqual([]);
  });
});

describe('rematchOpen: a ride that stands several times waits once (Noah 30.11.2026 «1a»)', () => {
  const start = makeEntry({ bikeId: GRAVEL, kind: 'start', date: '2026-10-20', km: 3000, source: 'hand', inclusive: true }, at);
  const manyShort = Array.from({ length: 12 }, (_, i) => makeEntry({ bikeId: GRAVEL, date: `2026-10-${21 + (i % 9)}`, km: 15, source: 'fit', state: 'counted', stravaId: `c${i}` }, at));
  it('keeps the first open copy and leaves the others out as copies', () => {
    const a = open({ date: '2026-11-02', km: 97, stravaId: 'same' });
    const b = open({ date: '2026-11-02', km: 97, stravaId: 'same' });
    const c = open({ date: '2026-11-02', km: 97, stravaId: 'same' });
    const hits = rematchOpen([start, ...manyShort, a, b, c], { bikes: BIKES });
    expect(hits.map((h) => [h.entry.id, h.as])).toEqual([[b.id, 'copy'], [c.id, 'copy']]);
  });
  it('an open copy of a ride that is settled already is a copy, also without a known bike', () => {
    const settled = makeEntry({ bikeId: GRAVEL, date: '2026-11-05', km: 40, source: 'strava', state: 'counted', stravaId: 'old' }, at);
    const again = open({ date: '2026-11-05', km: 40, stravaId: 'old', gear: '', reason: { code: 'none', gear: '', profile: '' } });
    const hits = rematchOpen([start, settled, again], { bikes: BIKES });
    expect(hits.map((h) => [h.entry.id, h.as])).toEqual([[again.id, 'copy']]);
  });
  it('a ride that stays open once is never turned into a copy', () => {
    const only = open({ date: '2026-11-02', km: 97, stravaId: 'single' });
    expect(rematchOpen([start, ...manyShort, only], { bikes: BIKES })).toEqual([]);
  });
});

describe('rematchOpen: rides without a Strava bike (Noah 20.10.2026 «hat es geklappt?»)', () => {
  const start = makeEntry({ bikeId: GRAVEL, kind: 'start', date: '2026-09-01', km: 500, source: 'hand', state: 'counted', inclusive: true }, at);
  const trailStart = makeEntry({ bikeId: TRAIL, kind: 'start', date: '2026-09-03', km: 100, source: 'hand', state: 'counted', inclusive: true }, at);
  const bare = (f) => open({ gear: '', reason: { code: 'none', gear: '', profile: '' }, ...f });
  const toGravel = () => ({ bikeId: GRAVEL });
  it('before every start value: already in the km, also with no suggestion', () => {
    const old = bare({ date: '2026-08-01' });
    const hits = rematchOpen([start, trailStart, old], { bikes: BIKES });
    expect(hits.map((h) => [h.entry.id, h.bikeId, h.as])).toEqual([[old.id, null, 'start']]);
  });
  it('a newer one waits, unless «assign by ride type» is on and there is a suggestion', () => {
    const fresh = bare({ date: '2026-09-10' });
    expect(rematchOpen([start, trailStart, fresh], { bikes: BIKES, suggest: toGravel })).toEqual([]);
    const hits = rematchOpen([start, trailStart, fresh], { bikes: BIKES, suggest: toGravel, byType: true });
    expect(hits.map((h) => [h.bikeId, h.as, h.by])).toEqual([[GRAVEL, 'count', 'type']]);
    expect(rematchOpen([start, trailStart, fresh], { bikes: BIKES, suggest: () => null, byType: true })).toEqual([]);
  });
});

describe('autoAssign: one batch, Undo, idempotent', () => {
  let db;
  beforeEach(async () => {
    db = createDb(`rm-db-${Math.random()}`);
    await db.bikes.bulkPut(BIKES.map((b) => ({ ...b, km: null })));
    await db.settings.put({ key: RULES_KEY, value: [] });
    await db.settings.put({ key: PREFS_KEY, value: { gear: [{ id: 'g9', name: 'Demo Trail' }], ignore: ['g9'] } });
  });
  it('assigns, counts the km, then nothing more; Undo puts them back and they stay for you', async () => {
    const list = [open({ km: 10 }), open({ km: 15 }), open({ gear: 'Demo Trail', reason: { code: 'none', gear: 'Demo Trail', profile: '' } })];
    await db.kmBook.bulkPut(list);
    const r = await autoAssign(db);
    expect(r.n).toBe(2);
    expect((await db.bikes.get(GRAVEL)).km).toBe(25);
    const e = await db.kmBook.get(list[0].id);
    expect([e.state, e.bikeId, e.reason]).toEqual(['counted', GRAVEL, null]);
    expect((await db.kmBook.get(list[2].id)).state).toBe('open'); // ignored Strava bike
    expect((await autoAssign(db)).n).toBe(0);
    await undoAutoAssign(db, r.put, r.bikes);
    expect((await db.kmBook.get(list[0].id)).state).toBe('open');
    expect((await db.bikes.get(GRAVEL)).km).toBeNull();
    expect((await autoAssign(db)).n).toBe(0);
  });
  it('the line after the automatic assignment names the copies', () => {
    expect(autoText({ copies: 3, already: 0 })).toContain('3 rides that stood more than once');
    expect(autoText({ copies: 1, already: 0 })).toContain('1 ride that stood more than once');
  });
  it('a ride already in the start value leaves «Zum Prüfen» but does not count twice; Undo brings it back', async () => {
    const start = makeEntry({ bikeId: GRAVEL, kind: 'start', date: '2026-09-01', km: 500, source: 'hand', state: 'counted', inclusive: true }, at);
    const old = open({ date: '2026-08-20', km: 40 });
    const fresh = open({ date: '2026-09-05', km: 12 });
    await db.kmBook.bulkPut([start, old, fresh]);
    const r = await autoAssign(db);
    expect([r.n, r.counted, r.already]).toEqual([2, 1, 1]);
    expect(autoText(r)).toContain('1 older ride');
    const e = await db.kmBook.get(old.id);
    expect([e.state, e.bikeId, e.reason]).toEqual(['removed', GRAVEL, { code: 'start', bike: GRAVEL }]);
    expect((await db.bikes.get(GRAVEL)).km).toBe(512);
    expect(await db.kmBook.where('state').equals('open').count()).toBe(0);
    await undoAutoAssign(db, r.put, r.bikes);
    expect(await db.kmBook.where('state').equals('open').count()).toBe(2);
    expect((await db.bikes.get(GRAVEL)).km).toBe(500);
  });
  it('«Fits» on a ride inside the start value puts it on the bike without counting it twice', async () => {
    const start = makeEntry({ bikeId: GRAVEL, kind: 'start', date: '2026-09-01', km: 500, source: 'hand', state: 'counted', inclusive: true }, at);
    const old = open({ gear: '', date: '2026-08-20', km: 40, noAuto: true });
    await db.kmBook.bulkPut([start, old]);
    await checkRide(db, old, GRAVEL);
    const e = await db.kmBook.get(old.id);
    expect([e.state, e.bikeId, e.reason]).toEqual(['removed', GRAVEL, { code: 'start', bike: GRAVEL }]);
    expect((await db.bikes.get(GRAVEL)).km ?? 500).toBe(500);
  });
});

describe('autoAssignAtStart: the same assignment when the app opens (Noah «3a» 01.01.2027)', () => {
  it('assigns what fits, offers the line with Undo, and is quiet when nothing fits', async () => {
    const db = createDb(`rm-start-${Math.random()}`);
    await db.bikes.bulkPut(BIKES.map((b) => ({ ...b, km: null })));
    await db.settings.put({ key: RULES_KEY, value: [] });
    const a = open({ km: 10 });
    await db.kmBook.bulkPut([a]);
    const offers = [];
    const r = await autoAssignAtStart({ db, offer: (text, undo) => offers.push({ text, undo }) });
    expect(r.n).toBe(1);
    expect(offers).toHaveLength(1);
    expect(offers[0].text).toContain('assigned automatically');
    expect((await db.kmBook.get(a.id)).state).toBe('counted');
    await offers[0].undo();
    expect((await db.kmBook.get(a.id)).state).toBe('open');
    const quiet = [];
    expect((await autoAssignAtStart({ db, offer: (t1) => quiet.push(t1) })).n).toBe(0);
    expect(quiet).toEqual([]);
  });
  it('never throws: a broken database gives null', async () => {
    expect(await autoAssignAtStart({ db: { settings: null } })).toBeNull();
  });
});
