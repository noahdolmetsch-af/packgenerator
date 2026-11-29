// «Zählen?» reads only the last 90 days (Noah 27.11.2026 «2a»): fictional rows in a fresh database.
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { readZaehlen } from '../src/lib/flow/zaehlenlese.js';
import { suggestions, HANDLED_KEY } from '../src/lib/flow/fitbittraining.js';

const TODAY = '2026-10-09';
let db;
beforeEach(async () => {
  db = createDb(`zl-${Math.random()}`);
  await db.open();
});
const ex = (name, min) => ({ type: 'OTHER', name, start: '10:00', end: '11:00', min });

describe('readZaehlen', () => {
  it('reads the last 90 days of health, log and activities, and the handled ids', async () => {
    await db.healthDays.bulkPut([
      { date: '2026-10-07', exercises: [ex('Sport', 60)] },
      { date: '2026-01-01', exercises: [ex('Sport', 60)] }, // far back: not read
    ]);
    await db.flowLog.bulkPut([
      { id: 'a', actId: 'gym', day: '2026-10-01', at: '2026-10-01T10:00:00Z', n: 1 },
      { id: 'b', actId: 'gym', day: '2025-01-01', at: '2025-01-01T10:00:00Z', n: 1 },
    ]);
    await db.activities.bulkPut([
      { id: '1', day: '2026-10-05', kind: 'bike' },
      { id: '2', day: '2024-01-01', kind: 'bike' },
    ]);
    await db.settings.put({ key: HANDLED_KEY, value: ['x'] });
    const r = await readZaehlen(db, TODAY);
    expect(r.health.map((h) => h.date)).toEqual(['2026-10-07']);
    expect(r.log.map((l) => l.id)).toEqual(['a']);
    expect(r.activities.map((a) => a.id)).toEqual(['1']);
    expect(r.handled).toEqual(['x']);
  });
  it('its answer goes straight into the suggestions: a «Sport» workout is offered for the gym', async () => {
    await db.flowActs.put({ id: 'gym', name: 'Gym', ring: 'move', icon: 'gym', order: 0, goals: [] });
    await db.healthDays.put({ date: '2026-10-07', exercises: [ex('Sport', 60)] });
    const list = suggestions({ ...(await readZaehlen(db, TODAY)), today: TODAY });
    expect(list.map((s) => `${s.day} ${s.actId} ${s.min}`)).toEqual(['2026-10-07 gym 60']);
  });
});
