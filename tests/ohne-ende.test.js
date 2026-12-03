// Bereich: Training, Woche und Challenge
// «Meditations-Timer: Ohne Ende und Sanduhr» (Noah 01.12.2026): a session without a time limit with a gong every N minutes
// that counts up, a fixed session whose only gong is the last one («Gong am Start» off), the templates that keep the clock,
// the lead-in and «open», and the two new suggestions that come once. Fictional data only.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { bowlOf, bowlTimes, openBowlTimes, OPEN_AHEAD_SEC, OPEN_MAX_STROKES } from '../src/lib/flowbowl.js';
import { startTimer, elapsedSec, isDone, isOpen, leadLeft, dueBowls, topUpOpen, sinceStart, shownSec, forgottenSince, timerOf } from '../src/lib/flowtimer.js';
import { strokesOf, soundAt } from '../src/lib/flowsounds.js';
import { tplOf, seedTemplates, seedTemplates2, SEED_TEMPLATES_2, sessionPlan, sessionRecords, lastSession, bowlWords, tplSuggestion, challenge, compareSession, nextUp, leadOf, MED_SEED2_KEY } from '../src/lib/flowmed.js';
import { ensureMedSeed, ensureMedSeed2 } from '../src/lib/flowdb.js';

const T0 = Date.UTC(2026, 11, 1, 9, 0, 0);
const MIN = 60000;
const day = (ms) => new Date(ms).toISOString().slice(0, 10);

describe('«Gong am Start»', () => {
  it('on is the default: the old behaviour (a gong at the start and at the end)', () => {
    expect(bowlOf({}).start).toBe(true);
    expect(bowlTimes(1200, { mode: 'none' })).toEqual([0, 1200]);
  });
  it('off: a fixed session of 20 minutes has only the gong at the end', () => {
    expect(bowlTimes(1200, { mode: 'none', start: false })).toEqual([1200]);
    expect(bowlTimes(1200, { mode: 'every', every: 10, start: false })).toEqual([600, 1200]);
  });
  it('the end gong still sounds when the page slept past it', () => {
    const tm = startTimer({ actId: 'meditation', minutes: 20, bowl: { mode: 'none', start: false }, now: T0 });
    const r = dueBowls(tm, T0 + 25 * MIN);
    expect(r.play).toBe(1200);
    expect(isDone(tm, T0 + 25 * MIN)).toBe(true);
  });
});

describe('a session without an end', () => {
  const bowl = { mode: 'every', every: 10, start: true };
  it('plans the start and one gong every 10 minutes, at most 3 hours and 48 strokes ahead', () => {
    const list = openBowlTimes(bowl, 0);
    expect(list.slice(0, 4)).toEqual([0, 600, 1200, 1800]);
    expect(list.at(-1)).toBeLessThanOrEqual(OPEN_AHEAD_SEC);
    expect(list.length).toBeLessThanOrEqual(OPEN_MAX_STROKES);
    expect(openBowlTimes({ mode: 'every', every: 1, start: true }, 0).length).toBe(OPEN_MAX_STROKES);
  });
  it('without «Gong am Start» it starts quietly; without gongs there is none', () => {
    expect(openBowlTimes({ mode: 'every', every: 10, start: false }, 0)[0]).toBe(600);
    expect(openBowlTimes({ mode: 'none', start: true }, 0)).toEqual([0]);
    expect(openBowlTimes({ mode: 'none', start: false }, 0)).toEqual([]);
    // marks and random need an end: nothing without one
    expect(openBowlTimes({ mode: 'random', count: 3, start: false }, 0)).toEqual([]);
  });
  it('counts up beyond any target and never ends by itself', () => {
    const tm = startTimer({ actId: 'meditation', bowl, now: T0, open: true });
    expect(isOpen(tm)).toBe(true);
    expect(tm.targetSec).toBe(0);
    expect(elapsedSec(tm, T0 + 75 * MIN)).toBe(75 * 60);
    expect(isDone(tm, T0 + 75 * MIN)).toBe(false);
    expect(shownSec(tm, T0 + 75 * MIN)).toBe(75 * 60);
  });
  it('a pause is left out of the time', () => {
    let tm = startTimer({ actId: 'meditation', bowl, now: T0, open: true });
    tm = { ...tm, pausedAt: T0 + 30 * MIN };
    expect(elapsedSec(tm, T0 + 90 * MIN)).toBe(30 * 60);
  });
  it('the gong comes every 10 minutes and is not played twice', () => {
    let tm = startTimer({ actId: 'meditation', bowl, now: T0, open: true });
    let r = dueBowls(tm, T0 + 100);
    expect(r.play).toBe(0);
    tm = r.timer;
    r = dueBowls(tm, T0 + 10 * MIN + 500);
    expect(r.play).toBe(600);
    tm = r.timer;
    expect(dueBowls(tm, T0 + 10 * MIN + 900).play).toBeNull();
  });
  it('a gong the page missed by more than 5 seconds is not played late (not even the last one)', () => {
    const tm = startTimer({ actId: 'meditation', bowl, now: T0, open: true });
    expect(dueBowls({ ...tm, played: [0] }, T0 + 45 * MIN).play).toBeNull();
  });
  it('the plan is topped up while the session runs', () => {
    const tm = startTimer({ actId: 'meditation', bowl, now: T0, open: true });
    expect(topUpOpen(tm, T0 + 10 * MIN)).toBe(tm); // plenty planned
    const late = topUpOpen(tm, T0 + 150 * MIN);
    expect(late.bowls.at(-1)).toBeGreaterThan(tm.bowls.at(-1));
    expect(new Set(late.bowls).size).toBe(late.bowls.length);
    // no «every»: nothing to top up
    const quiet = startTimer({ actId: 'meditation', bowl: { mode: 'none', start: true }, now: T0, open: true });
    expect(topUpOpen(quiet, T0 + 5 * 3600000)).toBe(quiet);
  });
  it('the start gong sounds as the start sound, the gongs between as the normal sound', () => {
    const tm = { ...startTimer({ actId: 'meditation', bowl, now: T0, open: true }), sound: 'bowlLow', endSound: 'bowlHigh' };
    expect(soundAt(tm, 0)).toBe('bowlHigh');
    expect(soundAt(tm, 600)).toBe('bowlLow');
    expect(strokesOf(tm, 0).map((s) => s.sec).slice(0, 3)).toEqual([600, 1200, 1800]);
  });
  it('a stored open timer is read back; a broken one is not', () => {
    const tm = startTimer({ actId: 'meditation', bowl, now: T0, open: true });
    expect(timerOf(JSON.parse(JSON.stringify(tm)))?.open).toBe(true);
    expect(timerOf({ actId: 'meditation', startedAt: T0, targetSec: 0 })).toBeNull();
  });
});

describe('the lead-in («Vorlauf»)', () => {
  it('the clock and the gongs start only after it', () => {
    const tm = startTimer({ actId: 'meditation', minutes: 20, bowl: { mode: 'none', start: true }, now: T0, lead: 20 });
    expect(leadLeft(tm, T0)).toBe(20);
    expect(leadLeft(tm, T0 + 5000)).toBe(15);
    expect(leadLeft(tm, T0 + 25000)).toBe(0);
    expect(dueBowls(tm, T0 + 10000).play).toBeNull();
    expect(elapsedSec(tm, T0 + 10000)).toBe(0);
    expect(dueBowls(tm, T0 + 20100).play).toBe(0);
  });
  it('the planned gongs are measured from the start of the lead-in, the start gong included', () => {
    const tm = startTimer({ actId: 'meditation', minutes: 20, bowl: { mode: 'none', start: true }, now: T0, lead: 10 });
    expect(sinceStart(tm, T0)).toBe(-10);
    expect(strokesOf(tm, sinceStart(tm, T0)).map((s) => s.sec)).toEqual([0, 1200]);
  });
  it('only 0, 10, 20 or 30 seconds exist', () => {
    expect([0, 10, 20, 30, 15, -5, 'x'].map(leadOf)).toEqual([0, 10, 20, 30, 0, 0, 0]);
  });
});

describe('a session the page lost sight of', () => {
  const tm = { ...startTimer({ actId: 'meditation', bowl: { mode: 'every', every: 10, start: true }, now: T0, open: true }), seenAt: T0 + 40 * MIN };
  it('after more than 90 minutes away the app asks», before it does not', () => {
    expect(forgottenSince(tm, T0 + 40 * MIN + 89 * MIN)).toBeNull();
    expect(forgottenSince(tm, T0 + 40 * MIN + 91 * MIN)).toBe(T0 + 40 * MIN);
  });
  it('not for a paused or a fixed session', () => {
    expect(forgottenSince({ ...tm, pausedAt: T0 + 50 * MIN }, T0 + 400 * MIN)).toBeNull();
    expect(forgottenSince({ ...tm, open: false }, T0 + 400 * MIN)).toBeNull();
  });
});

describe('templates keep «open», the lead-in, the clock and «Gong am Start»', () => {
  it('a plain old template is unchanged apart from the new defaults', () => {
    const x = tplOf({ id: 'a', name: 'Old', minutes: 30, bowl: { mode: 'every', every: 5 } });
    expect(x.open).toBe(false);
    expect(x.lead).toBe(0);
    expect(x.clock).toBeNull();
    expect(x.bowl.start).toBe(true);
    expect(x.bowl.mode).toBe('every');
  });
  it('an open template keeps its gong interval, marks and random fall back to none', () => {
    const x = tplOf({ id: 'o', name: 'Open', open: true, minutes: 20, bowl: { mode: 'every', every: 10, start: true }, lead: 20, clock: { view: 'glass', hideTime: true } });
    expect(x).toMatchObject({ open: true, lead: 20, clock: { view: 'glass', hideTime: true }, bowl: { mode: 'every', every: 10, start: true } });
    const y = tplOf({ id: 'p', name: 'Open', open: true, bowl: { mode: 'random', count: 3 } });
    expect(y.bowl.mode).toBe('none');
    expect(y.bowl.marks).toEqual([]);
  });
  it('the words: «Ohne Ende» is told, a missing start gong is told', () => {
    expect(bowlWords({ mode: 'none', start: false })).toEqual({ key: 'only at the end', vars: {} });
    expect(bowlWords({ mode: 'none', start: false }, true)).toEqual({ key: 'off', vars: {} });
    expect(bowlWords({ mode: 'none', start: true }, true)).toEqual({ key: 'only at the start', vars: {} });
    expect(bowlWords({ mode: 'every', every: 10 }, true)).toEqual({ key: 'every {t}', vars: { t: '10:00' } });
    expect(tplSuggestion({ kind: 'Sitting', minutes: 20, bowl: { mode: 'every', every: 10 }, open: true })).toEqual({ head: 'Sitting', key: 'no end, every {n} min', vars: { n: 10 } });
  });
  it('the session plan of an open template has no end gong and no marks', () => {
    const p = sessionPlan({ minutes: 20, bowl: { mode: 'every', every: 10, start: true }, open: true, lead: 10, clock: { view: 'digits' } });
    expect(p.open).toBe(true);
    expect(p.lead).toBe(10);
    expect(p.clock).toEqual({ view: 'digits', hideTime: false });
    expect(p.bowl).toMatchObject({ ends: false, mode: 'every', every: 10, marks: [] });
    expect(sessionPlan({ minutes: 20, bowl: { mode: 'marks', marks: [{ sec: 60 }] }, open: false }).bowl.ends).toBe(true);
  });
});

describe('the two new suggestions', () => {
  it('«Sanduhr 20»: fixed, hourglass, only the end gong. «Ohne Ende · alle 10»: open, every 10', () => {
    const [glass, open] = seedTemplates2();
    expect(glass).toMatchObject({ id: 'tpl-glass20', minutes: 20, open: false, clock: { view: 'glass' }, bowl: { mode: 'none', start: false } });
    expect(open).toMatchObject({ id: 'tpl-open10', open: true, bowl: { mode: 'every', every: 10, start: true }, clock: { view: 'digits' } });
    expect(SEED_TEMPLATES_2.map((x) => x.nameDe)).toEqual(['Sanduhr 20', 'Ohne Ende · alle 10']);
    expect(seedTemplates().some((x) => SEED_TEMPLATES_2.some((y) => y.id === x.id))).toBe(false);
  });
  let db;
  beforeEach(() => {
    db = createDb(`ohne-ende-${Math.random().toString(36).slice(2)}`);
  });
  it('a fresh database gets only the three first suggestions', async () => {
    await ensureMedSeed(db);
    await ensureMedSeed2(db);
    expect(await db.flowTemplates.count()).toBe(3);
  });
  it('they come once for someone who already has templates, and stay away after they were deleted', async () => {
    await ensureMedSeed(db); // the three old ones
    await db.settings.delete(MED_SEED2_KEY); // what an existing user's database looks like
    expect(await db.flowTemplates.count()).toBe(3);
    await ensureMedSeed2(db);
    expect((await db.flowTemplates.toArray()).map((x) => x.id).sort()).toEqual(['tpl-glass20', 'tpl-morning20', 'tpl-oah30', 'tpl-open10', 'tpl-sit45']);
    await db.flowTemplates.delete('tpl-glass20');
    await ensureMedSeed2(db);
    expect(await db.flowTemplates.get('tpl-glass20')).toBeUndefined();
    expect((await db.settings.get(MED_SEED2_KEY)).value).toBe(true);
  });
  it('an own template with the same id is never overwritten', async () => {
    await db.flowTemplates.put({ id: 'tpl-open10', actId: 'meditation', name: 'Mine', minutes: 7, bowl: { mode: 'none' } });
    await ensureMedSeed2(db);
    expect((await db.flowTemplates.get('tpl-open10')).name).toBe('Mine');
  });
  it('existing templates and their uses stay as they are', async () => {
    await ensureMedSeed(db);
    await db.settings.delete(MED_SEED2_KEY);
    await db.flowTemplates.update('tpl-oah30', { uses: 4, usedAt: '2026-11-30T06:00:00.000Z' });
    await ensureMedSeed2(db);
    expect(await db.flowTemplates.get('tpl-oah30')).toMatchObject({ uses: 4, usedAt: '2026-11-30T06:00:00.000Z' });
  });
});

describe('saving a session without an end', () => {
  const open = { ...startTimer({ actId: 'meditation', bowl: { mode: 'every', every: 10, start: true }, now: T0, open: true }), session: { art: null, tplId: 'tpl-open10', name: null, place: null } };
  it('keeps the time that ran, marks it «open» and has no target', () => {
    const rec = sessionRecords(open, 95 * 60, T0 + 95 * MIN, day);
    expect(rec.entry).toMatchObject({ min: 95, open: true, via: 'timer' });
    expect(rec.session).toMatchObject({ min: 95, target: null, open: true, marks: [] });
  });
  it('under a minute nothing is saved', () => {
    expect(sessionRecords(open, 40, T0 + 40000, day)).toBeNull();
  });
  it('«Wie letztes Mal» knows the last session was open', () => {
    const rec = sessionRecords(open, 95 * 60, T0 + 95 * MIN, day);
    expect(lastSession([rec.session], [rec.entry], 'meditation')).toMatchObject({ open: true, min: 95 });
  });
  it('a long open session is no best time: no challenge from it, no «new best»', () => {
    const log = [
      { id: 'a', actId: 'meditation', day: '2026-11-20', min: 20 },
      { id: 'b', actId: 'meditation', day: '2026-11-21', min: 22 },
      { id: 'c', actId: 'meditation', day: '2026-11-25', min: 21 },
      { id: 'o', actId: 'meditation', day: '2026-11-28', min: 180, open: true },
    ];
    expect(challenge({ log, actId: 'meditation', today: '2026-12-01' }).best).toBe(22);
    expect(compareSession([...log, { id: 'n', actId: 'meditation', day: '2026-12-01', at: '2026-12-01T06:00:00Z', min: 25 }], 'meditation', 'n', '2026-12-01').best).toBe(22);
    expect(compareSession(log, 'meditation', 'o', '2026-12-01').isBest).toBe(false);
  });
  it('the next suggestion after an open session is a normal one of 20 minutes', () => {
    const n = nextUp({ log: [], tpls: [], session: { id: 'o', actId: 'meditation', day: '2026-12-01', at: '2026-12-01T05:00:00Z', min: 95, target: null, open: true }, today: '2026-12-01' });
    expect(n.minutes).toBe(20);
  });
});
