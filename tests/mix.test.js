// Bereich: Training, Woche und Challenge
// «Mein Mix» (Noah 13.12.2026 «1-5a», Frage 2a): die Stunden einer Woche nach Art, zwei Grenzen (Velo hoechstens, Kraft mindestens);
// die App sagt nur, wo eine Grenze ueberschritten ist. Fiktive Daten.
import { describe, it, expect } from 'vitest';
import { mixOf, MIX_START, groupOfUnit, groupOfSession, sumGroups, sharesOf, mixChecks, stepMix } from '../src/lib/training/mix.js';
import { planWeekNumbers } from '../src/lib/training/wochenzahlen.js';

describe('mixOf', () => {
  it('starts with 40 % bike and 15 % strength, and says whether it is the person\'s own', () => {
    expect(mixOf(null)).toEqual({ ...MIX_START, own: false });
    expect(mixOf({ bikeMax: 35, kraftMin: 20 })).toEqual({ bikeMax: 35, kraftMin: 20, own: true });
  });
  it('takes nothing wild: a value outside the range falls back to the start value', () => {
    expect(mixOf({ bikeMax: 500, kraftMin: -3 })).toEqual({ bikeMax: 40, kraftMin: 15, own: true });
    expect(mixOf('x').own).toBe(false);
  });
});

describe('groups', () => {
  it('units and sessions fall into the kinds of sport', () => {
    expect(groupOfUnit('bikeOut')).toBe('bike');
    expect(groupOfUnit('tp')).toBe('bike');
    expect(groupOfUnit('gym')).toBe('kraft');
    expect(groupOfUnit('tennis')).toBe('game');
    expect(groupOfUnit('runIn')).toBe('run');
    expect(groupOfUnit('yoga')).toBe('calm');
    expect(groupOfUnit('whatever')).toBe('other');
    expect(groupOfSession({ kind: 'bike', name: 'Intervals' })).toBe('bike');
    expect(groupOfSession({ kind: 'other', name: 'Kraft 30 min' })).toBe('kraft');
    expect(groupOfSession({ kind: 'other', name: 'Strength, 30 min' })).toBe('kraft');
    expect(groupOfSession({ kind: 'hike', name: 'Day hike' })).toBe('other');
    expect(groupOfSession({ kind: 'other', name: 'Eishockey' })).toBe('game');
    expect(groupOfSession({ kind: 'other', name: 'Yoga am Morgen' })).toBe('calm');
  });
  it('the shared week numbers carry the minutes by group, the rest day holds none', () => {
    const units = [
      { id: 'u1', type: 'bikeOut', mins: 120 },
      { id: 'u2', type: 'gym', mins: 50 },
      { id: 'u3', type: 'tennis', mins: 60 },
      { id: 'u4', type: 'rest', mins: 300 },
    ];
    const sessions = [{ id: 's1', day: '2026-12-15', kind: 'bike', name: 'Steady', mins: 60 }];
    const n = planWeekNumbers({ units, sessions, team: [{ mins: 90 }], monday: '2026-12-14' });
    expect(n.groups.mins).toMatchObject({ bike: 180, kraft: 50, game: 150, run: 0 });
    expect(n.groups.total).toBe(n.mins);
  });
});

describe('shares and checks', () => {
  const sum = (m) => sumGroups(Object.entries(m).map(([group, mins]) => ({ group, mins })));
  it('shares are whole percent of the week', () => {
    expect(sharesOf(sum({ bike: 180, kraft: 60, game: 60 })).bike).toBe(60);
    expect(sharesOf(sum({})).bike).toBe(0);
  });
  it('says where the bike is over its limit and strength under its limit', () => {
    const c = mixChecks(sum({ bike: 350, kraft: 30, game: 120 }), mixOf(null));
    expect(c.map((x) => x.key)).toEqual(['bike', 'kraft']);
    expect(c[0]).toMatchObject({ pct: 70, limit: 40 });
  });
  it('says nothing for a week that is fine, or too small to say anything', () => {
    expect(mixChecks(sum({ bike: 120, kraft: 90, game: 150 }), mixOf(null))).toEqual([]);
    expect(mixChecks(sum({ bike: 100 }), mixOf(null))).toEqual([]);
  });
  it('a limit moves by one step and stays inside its range', () => {
    expect(stepMix(mixOf(null), 'bikeMax', -1)).toEqual({ bikeMax: 35, kraftMin: 15 });
    expect(stepMix({ bikeMax: 80, kraftMin: 15 }, 'bikeMax', 1).bikeMax).toBe(80);
    expect(stepMix({ bikeMax: 40, kraftMin: 0 }, 'kraftMin', -1).kraftMin).toBe(0);
  });
});
