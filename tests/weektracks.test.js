// Bereich: Auswerten und Analyse
// «Spuren-Karte» und «Wochenring» (Noah «D und E» 13.12.2026): the pure rules of lib/weektracks.js and weekGoalRows of lib/weekreview.js.
// Fictional data only (test_data_gtp_); calendar days, never «now + n × 24 h».
import { describe, it, expect } from 'vitest';
import { weekTracks, trackUsual } from '../src/lib/weektracks.js';
import { weekGoalRows, weekGoalsMet, weekStrip, weekStreak, weekTrend } from '../src/lib/weekreview.js';
import { shiftDay } from '../src/lib/training.js';

const MON = '2026-11-30';
const THU = shiftDay(MON, 3);
const calcOf = (sessions) => ({ items: { sessions } });
const sess = (day, min) => ({ day, min, id: `test_data_gtp_${day}`, name: `test_data_gtp_${day}`, quelle: 'strava' });
const stripOf = (moods = {}) => Array.from({ length: 7 }, (_, i) => ({ day: shiftDay(MON, i), kinds: [], sleep: null, mood: moods[i] ?? null, future: shiftDay(MON, i) > THU }));
// the Fitbit day of a morning holds the night before it
const night = (day, asleepMin, restingHr) => ({ date: day, restingHr, sleep: { asleepMin } });

describe('weekTracks: the week in tracks', () => {
  it('sums the minutes of a day, takes the night after a day and the resting pulse of the day itself', () => {
    const health = [night(shiftDay(MON, 1), 420, 52), night(shiftDay(MON, 2), 360, 55), night(shiftDay(MON, 3), 430, 53)];
    const t = weekTracks({ calc: calcOf([sess(MON, 30), sess(MON, 20), sess(shiftDay(MON, 1), 95)]), health, strip: stripOf({ 0: 4, 1: 3 }), monday: MON, today: THU });
    expect(t.days[0]).toMatchObject({ move: 50, n: 2, sleep: 420 }); // Monday: the night to Tuesday
    expect(t.days[1]).toMatchObject({ move: 95, sleep: 360, rhr: 52, mood: 3 });
    expect(t.days[2]).toMatchObject({ move: null, sleep: 430, rhr: 55 });
    expect(t.days[3].sleep).toBeNull(); // the night after Thursday has not happened
    expect(t.days[5]).toMatchObject({ future: true, move: null, sleep: null, rhr: null });
    expect(t.show).toBe(true);
  });
  it('is not worth drawing without movement or with a single value besides it', () => {
    const health = [night(shiftDay(MON, 1), 420, 52)];
    expect(weekTracks({ calc: calcOf([]), health, strip: stripOf({ 0: 4, 1: 3 }), monday: MON, today: THU }).show).toBe(false);
    expect(weekTracks({ calc: calcOf([sess(MON, 30)]), health, strip: stripOf(), monday: MON, today: THU }).show).toBe(false);
  });
  it('says one quiet sentence about the night after the longest day, only with enough other nights and a clear difference', () => {
    const health = [night(shiftDay(MON, 1), 420, 52), night(shiftDay(MON, 2), 300, 56), night(shiftDay(MON, 3), 430, 53), night(shiftDay(MON, 4), 425, 52)];
    const t = weekTracks({ calc: calcOf([sess(MON, 30), sess(shiftDay(MON, 1), 95)]), health, strip: stripOf(), monday: shiftDay(MON, 0), today: shiftDay(MON, 5) });
    expect(t.note).toMatchObject({ day: shiftDay(MON, 1), move: 95, sleep: 300, shorter: true });
    const same = [night(shiftDay(MON, 1), 420, 52), night(shiftDay(MON, 2), 425, 52), night(shiftDay(MON, 3), 430, 52), night(shiftDay(MON, 4), 415, 52)];
    expect(weekTracks({ calc: calcOf([sess(MON, 30), sess(shiftDay(MON, 1), 95)]), health: same, strip: stripOf(), monday: MON, today: shiftDay(MON, 5) }).note).toBeNull();
    expect(weekTracks({ calc: calcOf([sess(MON, 30)]), health: health.slice(0, 2), strip: stripOf(), monday: MON, today: shiftDay(MON, 5) }).note).toBeNull();
  });
});

describe('weekGoalRows: the goals one by one', () => {
  it('is empty without activities and agrees with the count of weekGoalsMet', () => {
    expect(weekGoalRows({}, MON, THU)).toEqual([]);
    const data = { flowActs: [], log: [], tripDays: [] };
    expect(weekGoalRows(data, MON, THU).length).toBe(weekGoalsMet(data, MON, THU)?.of ?? 0);
  });
  it('the strip is the source of the mood', () => {
    expect(weekStrip({ answers: [], checks: [], acts: [], log: [], flowActs: [], tripDays: [] }, MON, THU).length).toBe(7);
  });
});

import { dayFacts } from '../src/lib/weektracks.js';

describe('dayFacts: everything of one day', () => {
  const health = [night(shiftDay(MON, 1), 330, 56), night(shiftDay(MON, 2), 440, 53)];
  const calc = { items: { sessions: [sess(shiftDay(MON, 1), 60), sess(shiftDay(MON, 1), 35)], rides: [{ day: shiftDay(MON, 1), km: 46, hm: 281.4 }, { day: shiftDay(MON, 2), km: 10, hm: 20 }] } };
  const log = [{ day: shiftDay(MON, 1), actId: 'med' }, { day: shiftDay(MON, 1), actId: 'med' }, { day: shiftDay(MON, 1), actId: 'x' }, { day: MON, actId: 'y' }];
  it('sums minutes, km and Hm of the day, takes the night before and after and lists the ticks once', () => {
    const f = dayFacts({ calc, health, strip: stripOf({ 1: 3 }), log, names: new Map([['med', 'Meditation']]), day: shiftDay(MON, 1), today: THU });
    expect(f).toMatchObject({ min: 95, km: 46, hm: 281, sleepBefore: 330, sleepAfter: 440, rhr: 56, mood: 3, future: false });
    expect(f.ticked).toEqual(['Meditation', 'x']);
    expect(f.sessions).toHaveLength(2);
  });
  it('says nothing for a day that has not happened (no night, no pulse)', () => {
    const f = dayFacts({ calc: { items: { sessions: [], rides: [] } }, health, strip: stripOf(), log: [], day: shiftDay(MON, 5), today: THU });
    expect(f).toMatchObject({ future: true, min: null, km: null, sleepBefore: null, sleepAfter: null, rhr: null, mood: null });
  });
  it('does not tell the night after today (it has not happened yet)', () => {
    const f = dayFacts({ calc: { items: { sessions: [], rides: [] } }, health: [night(shiftDay(THU, 1), 400, 50)], strip: stripOf(), log: [], day: THU, today: THU });
    expect(f.sleepAfter).toBeNull();
  });
});

describe('weekTracks: more tracks (Paket 2a)', () => {
  it('splits the minutes of a day per sport, biggest first, and takes HRV, steps and active zone minutes of the day itself', () => {
    const sp = (day, min, actId, name) => ({ day, min, actId, name, id: `test_data_gtp_${day}_${actId}` });
    const health = [{ date: MON, restingHr: 52, hrvMs: 48.4, steps: 8123, azm: 37, sleep: { asleepMin: 400 } }, night(shiftDay(MON, 1), 420, 53)];
    const t = weekTracks({ calc: calcOf([sp(MON, 30, 'yoga', 'Yoga'), sp(MON, 90, 'bike', 'Velo'), sp(MON, 10, 'yoga', 'Yoga')]), health, strip: stripOf(), monday: MON, today: THU });
    expect(t.days[0].kinds).toEqual([{ id: 'bike', name: 'Velo', min: 90 }, { id: 'yoga', name: 'Yoga', min: 40 }]);
    expect(t.days[0]).toMatchObject({ move: 130, hrv: 48, steps: 8123, azm: 37 });
    expect(t.days[1]).toMatchObject({ hrv: null, steps: null, azm: null, kinds: [] });
    expect(t.has).toMatchObject({ hrv: 1, steps: 1, azm: 1, zones: 0 });
  });
  it('takes the pulse zones of a past day only when it holds seconds, and nothing from the future', () => {
    const zoneDays = { [MON]: [600, 1200, 0, 0, 0], [shiftDay(MON, 1)]: [0, 0, 0, 0, 0], [shiftDay(MON, 5)]: [60, 0, 0, 0, 0] };
    const t = weekTracks({ calc: calcOf([sess(MON, 30)]), health: [], strip: stripOf(), monday: MON, today: THU, zoneDays });
    expect(t.days[0].zones).toEqual([600, 1200, 0, 0, 0]);
    expect(t.days[1].zones).toBeNull();
    expect(t.days[5].zones).toBeNull();
    expect(t.has.zones).toBe(1);
  });
});

describe('trackUsual: your usual behind the bars', () => {
  // a week before: Monday and Thursday move, the rest days are 0
  const week = (m) => ({ items: { sessions: [{ day: '2026-11-02', min: m }, { day: '2026-11-05', min: 30 }] } });
  const weeks = (n, m = 60) => Array.from({ length: n }, (_, i) => week(m + i));
  it('needs eight weeks, otherwise it says nothing', () => {
    expect(trackUsual({ weeks: weeks(7), health: [], monday: MON })).toBeNull();
    expect(trackUsual({ weeks: weeks(8), health: [], monday: MON })).not.toBeNull();
  });
  it('is the middle half of the same weekday, a rest day stays without a band', () => {
    const u = trackUsual({ weeks: weeks(8), health: [], monday: MON });
    expect(u.move[0].lo).toBeGreaterThanOrEqual(60);
    expect(u.move[0].hi).toBeLessThanOrEqual(67);
    expect(u.move[3]).toEqual({ lo: 30, hi: 30 }); // Thursday
    expect(u.move[1]).toBeNull(); // Tuesday: always rest
    expect(u.weeks).toBe(8);
  });
  it('takes the middle half of the nights of the half year before the week, from 14 nights on', () => {
    const nights = (n) => Array.from({ length: n }, (_, i) => night(shiftDay('2026-11-01', -i), 400 + i * 2, 52));
    expect(trackUsual({ weeks: weeks(8), health: nights(13), monday: MON }).sleep).toBeNull();
    const s = trackUsual({ weeks: weeks(8), health: nights(20), monday: MON }).sleep;
    expect(s.lo).toBeLessThan(s.hi);
    expect(s.lo).toBeGreaterThanOrEqual(400);
    expect(s.hi).toBeLessThanOrEqual(438);
  });
});

describe('weekStreak: weeks in a row with all goals of a ring reached', () => {
  const act = (id, ring) => ({ id, name: id, ring, goals: [{ id: 'g', count: 1, days: 7 }], order: 1, perTap: 1, minMin: 0, paused: false, season: null, counts: [] });
  const tick = (actId, day) => ({ id: `test_data_gtp_${actId}_${day}`, actId, day, at: `${day}T08:00:00+01:00`, n: 1, min: 40 });
  const NOW = shiftDay(MON, 9); // Wednesday of the week after MON
  const data = (ticks) => ({ flowActs: [act('test_data_gtp_gym', 'move'), act('test_data_gtp_sauna', 'rest')], log: ticks, tripDays: [] });
  it('counts the finished weeks before and the shown one when it is complete', () => {
    const d = data([-14, -7, 0, 7].map((o) => tick('test_data_gtp_gym', shiftDay(MON, o))));
    expect(weekStreak(d, shiftDay(MON, 7), NOW)).toEqual({ ring: 'move', n: 4 });
  });
  it('lets a running week that is not complete yet keep the series of the weeks before', () => {
    const d = data([-7, 0].map((o) => tick('test_data_gtp_gym', shiftDay(MON, o))));
    expect(weekStreak(d, shiftDay(MON, 7), NOW)).toEqual({ ring: 'move', n: 2 });
  });
  it('ends with a finished week that missed its goal, and says nothing for a ring without goals', () => {
    const d = data([tick('test_data_gtp_gym', shiftDay(MON, -14))]);
    expect(weekStreak(d, MON, NOW)?.n).toBe(0); // shown week is finished and empty
    expect(weekStreak(d, MON, NOW, 'mind')).toBeNull();
  });
});

describe('weekTrend: the last 12 weeks', () => {
  const NOW = shiftDay(MON, 9);
  it('ends with the running week and holds twelve Mondays', () => {
    const t = weekTrend({}, shiftDay(MON, 7), NOW);
    expect(t.length).toBe(12);
    expect(t.at(-1)).toMatchObject({ monday: shiftDay(MON, 7), shown: true, running: true, future: false });
    expect(t[0].monday).toBe(shiftDay(MON, 7 - 77));
  });
  it('keeps an older shown week in the strip', () => {
    const old = shiftDay(MON, -140);
    const t = weekTrend({}, old, NOW);
    expect(t.find((w) => w.shown)?.monday).toBe(old);
    expect(t.at(-1).monday).toBe(shiftDay(old, 77));
  });
});
