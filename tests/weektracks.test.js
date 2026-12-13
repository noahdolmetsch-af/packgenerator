// Bereich: Auswerten und Analyse
// «Spuren-Karte» und «Wochenring» (Noah «D und E» 13.12.2026): the pure rules of lib/weektracks.js and weekGoalRows of lib/weekreview.js.
// Fictional data only (test_data_gtp_); calendar days, never «now + n × 24 h».
import { describe, it, expect } from 'vitest';
import { weekTracks } from '../src/lib/weektracks.js';
import { weekGoalRows, weekGoalsMet, weekStrip } from '../src/lib/weekreview.js';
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
