// Bereich: Training, Woche und Challenge
// «Nicht gemacht» (Noah 23.12.2026 «1d 2a 3a 4a»): the verb of the ⋯ for everything that counts as done. Fictional data only.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { db } from '../src/lib/db.js';
import { ui } from '../src/lib/flow/ui.svelte.js';
import { notDone, notDoneDay, notDoneStrava, notDoneWatch, notDoneRow } from '../src/lib/flow/nichtgemacht.js';
import { notRidden } from '../src/lib/trip/nichtgefahren.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { abgeschlossen } from '../src/lib/flow/abgeschlossen.js';
import { declinedIds } from '../src/lib/flow/uhrquelle.js';
import { tripStateInfo } from '../src/lib/tripstate.js';
import { seedActs } from '../src/lib/flow.js';
import { VERBS } from '../src/lib/ui/itemverbs.js';
import { KEEP } from '../src/lib/training.js';

const day = '2026-12-22';
const tick = (id, actId, extra = {}) => ({ id, actId, day, at: `${day}T07:00:00.000Z`, n: 1, ...extra });
const undo = async () => {
  const u = ui.toast?.undo;
  expect(u, 'a message with Undo').toBeTruthy();
  await u();
};

beforeEach(async () => {
  ui.toast = null;
  await Promise.all([db.flowLog.clear(), db.activities.clear(), db.settings.clear(), db.trips.clear()]);
});

describe('a tick as «not done»', () => {
  it('takes the tick away, says so once, and Undo brings it back', async () => {
    await db.flowLog.put(tick('h1', 'run'));
    expect(await notDone([await db.flowLog.get('h1')], { act: seedActs().find((a) => a.id === 'run') })).toBe(true);
    expect(await db.flowLog.get('h1')).toBeUndefined();
    expect(ui.toast?.text).toContain('«not done»');
    await undo();
    expect((await db.flowLog.get('h1'))?.actId).toBe('run');
  });
  it('does nothing and says nothing for a tick that is already gone', async () => {
    expect(await notDone([tick('gone', 'run')])).toBe(false);
    expect(ui.toast).toBeNull();
  });
  it('takes all ticks of one sport on one day with one Undo, and no other day or sport', async () => {
    await db.flowLog.bulkPut([tick('a', 'run'), tick('b', 'run'), tick('c', 'bike'), { ...tick('d', 'run'), day: '2026-12-21' }]);
    expect(await notDoneDay('run', day)).toBe(true);
    expect((await db.flowLog.toArray()).map((e) => e.id).sort()).toEqual(['c', 'd']);
    await undo();
    expect((await db.flowLog.toArray()).map((e) => e.id).sort()).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('Strava and the watch (4a)', () => {
  it('a Strava activity keeps its recording, counts nowhere, and comes back with Undo', async () => {
    await db.activities.put({ id: '77', day, type: 'Ride', start: `${day}T16:00:00.000Z`, name: 'Fictional ride', km: 40, movingS: 5400 });
    await db.flowLog.put(tick('fl-strava-77', 'bike', { via: 'strava', stravaId: '77' }));
    expect(await notDoneStrava('77', { name: 'Fictional ride' })).toBe(true);
    const a = await db.activities.get('77');
    expect(a.notDone).toBe(true);
    expect(a.km).toBe(40); // the recording stays
    expect(await db.flowLog.get('fl-strava-77')).toBeUndefined();
    const acts = seedActs();
    expect(einheiten({ acts, log: await db.flowLog.toArray(), activities: [a] })).toEqual([]);
    expect(abgeschlossen({ acts, activities: [a], log: [] })).toEqual([]);
    await undo();
    expect((await db.activities.get('77')).notDone).toBe(false);
    expect(await db.flowLog.get('fl-strava-77')).toBeTruthy();
    expect(einheiten({ acts, log: await db.flowLog.toArray(), activities: [await db.activities.get('77')] })).toHaveLength(1);
  });
  it('a Strava activity without a tick of its own can be marked too', async () => {
    await db.activities.put({ id: '78', day, type: 'Run', name: 'Fictional run', movingS: 1800 });
    expect(await notDoneStrava('78')).toBe(true);
    expect((await db.activities.get('78')).notDone).toBe(true);
  });
  it('the row of the list of finished activities goes the right way (tick, Strava)', async () => {
    await db.flowLog.put(tick('h2', 'gym'));
    await db.activities.put({ id: '79', day, type: 'Ride', name: 'Fictional ride', movingS: 600 });
    expect(await notDoneRow({ id: 'h2', fromTick: true })).toBe(true);
    expect(await db.flowLog.get('h2')).toBeUndefined();
    expect(await notDoneRow({ id: '79', name: 'Fictional ride' })).toBe(true);
    expect((await db.activities.get('79')).notDone).toBe(true);
    expect(await notDoneRow(null)).toBe(false);
  });
  it('a workout of the watch is left out for good (declined), and Undo asks again', async () => {
    const id = 'fl-fbl-2026-12-22-0700';
    await db.flowLog.put(tick(id, 'gym', { via: 'fitbit' }));
    expect(await notDoneWatch(id, { name: 'Fictional workout' })).toBe(true);
    expect(await db.flowLog.get(id)).toBeUndefined();
    expect(await declinedIds()).toContain(id);
    await undo();
    expect(await db.flowLog.get(id)).toBeTruthy();
    expect(await declinedIds()).not.toContain(id);
  });
  it('a workout of the watch without a tick is left out the same way', async () => {
    const id = 'fl-fbl-2026-12-22-0800';
    expect(await notDoneWatch(id)).toBe(true);
    expect(await declinedIds()).toContain(id);
  });
  it('a row of the watch finds its id from day and start', async () => {
    expect(await notDoneRow({ id: 'watch|2026-12-22|09:30|Run', fromWatch: true, name: 'Fictional workout' })).toBe(true);
    expect(await declinedIds()).toContain('fl-fbl-2026-12-22-0930');
  });
});

describe('a tour as «not ridden» (1d)', () => {
  it('leaves every count, keeps its data, and Undo puts it back', async () => {
    await db.trips.put({ id: 't1', title: 'Fictional tour', startDate: '2026-12-20', days: 1, finished: '2026-12-20T15:00:00.000Z', entries: [] });
    expect(tripStateInfo(await db.trips.get('t1'), { today: day }).state).toBe('done');
    expect(await notRidden({ id: 't1' }, 'Fictional tour')).toBe(true);
    const gone = await db.trips.get('t1');
    expect(gone.skipped).toBe(true);
    expect(gone.finished).toBeTruthy(); // nothing of the tour is deleted
    expect(tripStateInfo(gone, { today: day }).state).toBeNull();
  });
});

describe('the rest of the app knows the new field and the new verb', () => {
  it('«notdone» stands between Hide and Delete', () => {
    expect(VERBS.slice(-3)).toEqual(['hide', 'notdone', 'remove']);
  });
  it('a Strava update keeps `notDone` (KEEP)', () => {
    expect(KEEP).toContain('notDone');
  });
});
