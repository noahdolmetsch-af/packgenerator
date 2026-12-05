// Bereich: Training, Woche und Challenge
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { WEEKPLAN_KEY, planOf } from '../src/lib/training/wochenplan.js';
import { WEEKLOG_KEY, logOf, weekLog, weekFor, setDone } from '../src/lib/training/wochenlog.js';
import { withMedTick, tickMedUnit } from '../src/lib/training/medtick.js';
import { saveSession } from '../src/lib/flowdb.js';
import { mondayOf } from '../src/lib/training.js';
import { localDay } from '../src/lib/localday.js';

// «Meditation hakt die Gewohnheit selbst ab» (Noah «1a» 04.12.2026): a meditation of a day ticks the unit «Meditation» of that day
const MON = '2026-11-30';
const stored = planOf(null);
const units = weekFor(stored, MON).week.units;
const med = units.find((u) => u.type === 'med');
const entry = (day, extra = {}) => ({ id: `fl-${day}`, actId: 'meditation', day, at: `${day}T07:00:00.000Z`, n: 1, min: 10, ...extra });

describe('Meditation tickt die Gewohnheit der Woche', () => {
  it('withMedTick ticks the unit of the day once and leaves a ticked or let-go unit alone', () => {
    const log = logOf(null);
    const day = med ? med.d : 0;
    const dayStr = new Date(Date.parse(`${MON}T12:00:00Z`) + day * 864e5).toISOString().slice(0, 10);
    const next = withMedTick(log, MON, dayStr, units);
    expect(weekLog(next, MON).done[med.id]).toBe(dayStr);
    expect(withMedTick(next, MON, dayStr, units)).toBe(next); // already ticked: the same log comes back
    const letGo = { ...log, weeks: { [MON]: { ...weekLog(log, MON), released: [med.id] } } };
    expect(withMedTick(letGo, MON, dayStr, units)).toBe(letGo);
    expect(withMedTick(log, MON, dayStr, [])).toBe(log); // no such unit that day
  });

  it('tickMedUnit writes the tick to the weekly log; a tick taken away stays away on a second save', async () => {
    const db = createDb('medtick-a');
    await db.settings.put({ key: WEEKPLAN_KEY, value: stored });
    const day = [0, 1, 2, 3, 4, 5, 6].map((d) => new Date(Date.parse(`${MON}T12:00:00Z`) + d * 864e5).toISOString().slice(0, 10))[med.d];
    expect(await tickMedUnit(db, entry(day), day)).toBe(true);
    let log = logOf((await db.settings.get(WEEKLOG_KEY)).value);
    expect(weekLog(log, MON).done[med.id]).toBe(day);
    // the person takes the tick away
    log = setDone(log, MON, med.id, false, day);
    await db.settings.put({ key: WEEKLOG_KEY, value: log });
    expect(weekLog(logOf((await db.settings.get(WEEKLOG_KEY)).value), MON).done[med.id]).toBeUndefined();
  });

  it('saveSession ticks only on the first save of a meditation; other sports and plan ticks never', async () => {
    const db = createDb('medtick-b');
    await db.settings.put({ key: WEEKPLAN_KEY, value: stored });
    const T = localDay(); // the tick only goes into the running week
    const m = mondayOf(T);
    const u = weekFor(stored, m).week.units.find((x) => x.type === 'med');
    const day = new Date(Date.parse(`${m}T12:00:00Z`) + u.d * 864e5).toISOString().slice(0, 10);
    const done = async () => weekLog(logOf((await db.settings.get(WEEKLOG_KEY))?.value), m).done[u.id];
    const session = { id: 's1', actId: 'meditation', day, at: `${day}T07:00:00.000Z`, min: 10, marks: [] };
    expect(await tickMedUnit(db, { ...entry(day), actId: 'yoga' })).toBe(false); // another sport
    expect(await tickMedUnit(db, entry(day, { via: 'plan', unit: u.id }))).toBe(false); // the tick came from the plan itself
    await saveSession(db, { entry: entry(day, { id: 's1' }), session });
    expect(await done()).toBe(day);
    // taken away by hand, then the same session is saved again (a note afterwards): it stays away
    const log = setDone(logOf((await db.settings.get(WEEKLOG_KEY)).value), m, u.id, false, T);
    await db.settings.put({ key: WEEKLOG_KEY, value: log });
    await saveSession(db, { entry: entry(day, { id: 's1' }), session });
    expect(await done()).toBeUndefined();
  });

  it('a past week and a missing weekly plan are left alone', async () => {
    const db = createDb('medtick-c');
    const day = '2026-11-30';
    expect(await tickMedUnit(db, entry(day), '2026-12-02')).toBe(false); // no weekly plan saved
    await db.settings.put({ key: WEEKPLAN_KEY, value: stored });
    expect(await tickMedUnit(db, entry(day), '2026-12-20')).toBe(false); // the week is over
  });
});
