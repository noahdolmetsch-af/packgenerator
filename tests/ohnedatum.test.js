// Bereich: Touren
// «Ohne Datum planen» (Noah 27.12.2026 «a»): a ridden or rated tour is planned again without a start day; packing list and debrief stay.
import { describe, it, expect } from 'vitest';
import { tripStateInfo } from '../src/lib/tripstate.js';
import { tripsOverview } from '../src/lib/tripsoverview.js';
import { undatedChanges, beforeOf } from '../src/lib/trip/fixed.js';

const today = '2026-12-27';
const base = { id: 't1', title: 'test_data_gtp_ Tour', startDate: '2026-12-23', days: 1, entries: [{ itemId: 'a', slot: 'pack', qty: 1 }], domain: 'ski' };

describe('undatedChanges', () => {
  it('turns a finished tour into a planned one without a date, keeps the list', () => {
    const done = { ...base, finished: '2026-12-23' };
    expect(tripStateInfo(done, { today }).state).toBe('done');
    const after = { ...done, ...undatedChanges(done) };
    expect(after.startDate).toBeNull();
    expect(after.entries).toHaveLength(1);
    const info = tripStateInfo(after, { today });
    expect(info.state).toBe('plan');
    expect(info.ask).toBe(false);
  });
  it('also when the debrief is saved or the tour was made from a ride', () => {
    const rated = { ...base, status: 'done', fromRide: 'r1' };
    const debrief = { tripId: 't1', status: 'done' };
    expect(tripStateInfo(rated, { debrief, today }).state).toBe('rated');
    const after = { ...rated, ...undatedChanges(rated) };
    expect(tripStateInfo(after, { debrief, today }).state).toBe('plan');
  });
  it('Undo puts the old fields back', () => {
    const done = { ...base, finished: '2026-12-23' };
    const changes = undatedChanges(done);
    const back = { ...done, ...changes, ...beforeOf(done, changes) };
    expect(back.startDate).toBe('2026-12-23');
    expect(back.finished).toBe('2026-12-23');
    expect(tripStateInfo(back, { today }).state).toBe('done');
  });
  it('the planned list of Touren shows it as a planned tour', () => {
    const done = { ...base, finished: '2026-12-23' };
    const after = { ...done, ...undatedChanges(done) };
    const o = tripsOverview([after], [], today, []);
    expect(o.plan.map((r) => r.tripId)).toContain('t1');
    expect(o.done.map((r) => r.tripId)).not.toContain('t1');
  });
});
