// Bereich: Auswerten und Analyse
// «Erholung nach einer Minute» zählt alle Trainings der Uhr, nicht nur die 60 neuesten Kurven (Noah 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»).
// Vorher: die App behielt höchstens 60 Pulskurven (KEEP_CURVES), die Karte las nur Kurven; bei 77 Trainings in 5 Wochen konnte sie nie alle zählen. Erfundene Daten.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { loadCurve, KEEP_CURVES, CURVE_PREFIX } from '../src/lib/flow/uhrkurve.js';
import { RECOV_PREFIX, recovRow, keepRecovery } from '../src/lib/flow/erholungspeicher.js';
import { recoveryDrops, pendingWorkouts, loadMissing, loadRecoveryState } from '../src/lib/flow/erholung.js';

/** A curve of a workout that ends at minute 12 and drops `fall` beats in the first minute after the end. */
const curve = (fall) => {
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const m = i * 0.5;
    pts.push([m, m <= 12 ? 150 : Math.round(150 - fall * Math.min(1, m - 12))]);
  }
  return pts;
};
const answer = (fall) => ({ ok: true, curve: curve(fall), stepS: 30, avg: 140, max: 160, n: 31, tailS: 180, endMin: 12 });
const dayOf = (i) => new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10);
const ex = () => ({ type: 'RUN', name: 'Lauf', start: '08:05', end: '08:17', min: 12, hr: 140 });
const N = 80; // more than the 60 curves the device keeps
const health = Array.from({ length: N }, (_, i) => ({ date: dayOf(i), exercises: [ex()] }));

describe('the small result of a workout', () => {
  it('a row per workout: day and beats of the first minute; none without the time after the end', () => {
    const c = { curve: curve(20), endMin: 12, tailS: 180 };
    expect(recovRow('2026-12-02|08:05|RUN', c, new Date('2026-12-03T10:00:00Z'))).toEqual({ key: `${RECOV_PREFIX}2026-12-02|08:05|RUN`, day: '2026-12-02', drop: 20, at: '2026-12-03T10:00:00.000Z' });
    expect(recovRow('2026-12-02|08:05|RUN', { ...c, tailS: null })).toBeNull();
    expect(recovRow('2026-12-02|08:05|RUN', null)).toBeNull();
    // the watch measured nothing after the end: the row says so (drop null) and nobody asks again
    expect(recovRow('2026-12-02|08:05|RUN', { curve: curve(20).filter((p) => p[0] <= 12), endMin: 12, tailS: 180 })?.drop).toBeNull();
  });
  it('a result row counts like a curve, a workout once, by its result', () => {
    const rows = [
      { key: `${RECOV_PREFIX}2026-12-02|08:05|RUN`, day: '2026-12-02', drop: 25 },
      { key: `${CURVE_PREFIX}2026-12-02|08:05|RUN`, value: { curve: curve(10), stepS: 30, tailS: 180, endMin: 12 } },
      { key: `${CURVE_PREFIX}2026-12-03|08:05|RUN`, value: { curve: curve(14), stepS: 30, tailS: 180, endMin: 12 } },
      { key: `${RECOV_PREFIX}2026-12-04|08:05|RUN`, day: '2026-12-04', drop: null },
    ];
    expect(recoveryDrops(rows).sort((a, b) => a.day.localeCompare(b.day))).toEqual([{ day: '2026-12-02', drop: 25 }, { day: '2026-12-03', drop: 14 }]);
  });
});

describe('every workout of the span counts, however many curves the device keeps', () => {
  it(`${N} workouts loaded one after the other: all ${N} results stay, nothing is pending again, though only ${KEEP_CURVES} curves are kept`, async () => {
    const db = createDb('erholung-speicher-1');
    const call = async () => answer(24);
    const feel = null;
    const first = pendingWorkouts(health, feel, [], dayOf(0), dayOf(N));
    expect(first).toHaveLength(N);
    const r = await loadMissing(db, first, { call, max: 100 });
    expect(r).toMatchObject({ asked: N, got: N, failed: 0, left: 0 });
    const state = await loadRecoveryState(db);
    expect(state.rows.filter((x) => x.key.startsWith(CURVE_PREFIX)).length).toBe(KEEP_CURVES); // the curves are limited ...
    expect(state.drops).toHaveLength(N); // ... the results are not
    expect(pendingWorkouts(health, feel, state.rows, dayOf(0), dayOf(N))).toHaveLength(0);
  });
  it('a curve kept before the result rows existed gets its row once, so dropping it later loses nothing', async () => {
    const db = createDb('erholung-speicher-2');
    await db.meta.put({ key: `${CURVE_PREFIX}2026-12-02|08:05|RUN`, ...answer(18), at: '2026-12-02T09:00:00.000Z' });
    const s1 = await loadRecoveryState(db);
    expect(s1.drops).toEqual([{ day: '2026-12-02', drop: 18 }]);
    expect((await db.meta.get(`${RECOV_PREFIX}2026-12-02|08:05|RUN`))?.drop).toBe(18);
    await db.meta.delete(`${CURVE_PREFIX}2026-12-02|08:05|RUN`); // the curve limit drops it
    expect((await loadRecoveryState(db)).drops).toEqual([{ day: '2026-12-02', drop: 18 }]);
  });
  it('a curve that was fetched earlier is not fetched again, a fresh load keeps its result', async () => {
    const db = createDb('erholung-speicher-3');
    let calls = 0;
    const call = async () => (calls++, answer(30));
    const e = ex();
    await loadCurve(db, '2026-12-02', e, { call });
    await loadCurve(db, '2026-12-02', e, { call });
    expect(calls).toBe(1);
    expect(await keepRecovery(db, '2026-12-02|08:05|RUN', { curve: curve(30), endMin: 12, tailS: 180 })).toBe(true);
    expect((await db.meta.get(`${RECOV_PREFIX}2026-12-02|08:05|RUN`))?.drop).toBe(30);
  });
});
