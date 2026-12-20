// Bereich: Auswerten und Analyse
// «Deine Woche als Geschichte» (UX mutiger, Probe 4, Noah «1-5a» 19.12.2026): which week, which pictures, from which numbers.
import { describe, it, expect } from 'vitest';
import { storyMonday, storyHref, wantsStory, withoutStory, weekOver, outdoorDots, tripOfWeek, weekStory } from '../src/lib/woche/geschichte.js';

const MON = '2026-12-14';

describe('the week of the story', () => {
  it('tells the running week on a Sunday, otherwise the week of the review', () => {
    expect(storyMonday('2026-12-20')).toBe(MON); // Sunday
    expect(storyMonday('2026-12-21')).toBe(MON); // Monday: the week just finished
    expect(storyMonday('2026-12-17')).toBe(MON); // Thursday: the running week
  });
  it('builds and reads its address', () => {
    expect(storyHref(MON)).toBe('#/auswerten/woche?w=2026-12-14&geschichte=1');
    expect(wantsStory(storyHref(MON))).toBe(true);
    expect(wantsStory('#/auswerten/woche?geschichte')).toBe(true);
    expect(wantsStory('#/auswerten/woche?w=2026-12-14')).toBe(false);
    expect(wantsStory('#/auswerten/woche?geschichten=1')).toBe(false);
  });
  it('closing takes the word out of the address and keeps the week', () => {
    expect(withoutStory(storyHref(MON))).toBe('#/auswerten/woche?w=2026-12-14');
    expect(withoutStory('#/auswerten/woche?geschichte')).toBe('#/auswerten/woche');
  });
  it('the week is over from its Sunday on', () => {
    expect(weekOver(MON, '2026-12-19')).toBe(false);
    expect(weekOver(MON, '2026-12-20')).toBe(true);
  });
});

describe('outdoors in the week', () => {
  const acts = [{ day: '2026-12-15', type: 'Ride', movingS: 3 * 3600 }];
  it('uses the rule of the challenge and marks days outside it', () => {
    const rec = { from: '2026-12-16', until: '2026-12-31', goalMin: 60, hand: { '2026-12-17': [60] } };
    const dots = outdoorDots(rec, acts, MON, '2026-12-20');
    expect(dots.map((d) => d.out)).toEqual([true, true, false, false, false, false, false]);
    expect(dots.filter((d) => d.done).map((d) => d.day)).toEqual(['2026-12-17']);
  });
  it('is null without a challenge in the week', () => {
    expect(outdoorDots(null, acts, MON, '2026-12-20')).toBeNull();
    expect(outdoorDots({ from: '2027-01-01', until: '2027-02-01', goalMin: 60 }, acts, MON, '2026-12-20')).toBeNull();
    expect(outdoorDots({ from: '2026-12-01', until: '2026-12-31', goalMin: 60, stopped: '2026-12-10' }, acts, MON, '2026-12-20')).toBeNull();
  });
});

describe('the trip of the week', () => {
  it('takes the trip touching the week with the most km', () => {
    const facts = [
      { kind: 'trip', id: 'a', start: '2026-12-05', end: '2026-12-06', km: 300 },
      { kind: 'trip', id: 'b', start: '2026-12-13', end: '2026-12-14', km: 90 },
      { kind: 'trip', id: 'c', start: '2026-12-19', end: '2026-12-19', km: 60 },
      { kind: 'ride', id: 'd', start: '2026-12-16', km: 500 },
    ];
    expect(tripOfWeek(facts, MON).id).toBe('b');
    expect(tripOfWeek(facts, '2026-11-23')).toBeNull();
  });
});

describe('the pictures', () => {
  const five = [{ key: 'hours', value: 22800 }, { key: 'km', value: 120 }, { key: 'n', value: 5 }];
  const dots = { dots: Array.from({ length: 7 }, (_, i) => ({ day: `2026-12-${14 + i}`, active: i % 2 === 0, future: false })), active: 4, of: 7 };
  it('with everything: cover, outdoors, trip, good, take', () => {
    const s = weekStory({
      monday: MON,
      five,
      dots,
      outdoor: { dots: dots.dots.map((d) => ({ day: d.day, done: d.active, future: false, out: false })), stand: { days: 4, of: 7 } },
      trip: { id: 't', title: 'Albis', start: '2026-12-19', end: '2026-12-19', km: 61.4, rides: [{ line: [[47, 8], [47.1, 8.1]] }] },
      lever: { line: 'Mehr als 7 h Schlaf: Akku im Schnitt +1.2', tip: 'Heute ausprobieren: früher ins Bett.', level: 'trend' },
      ahead: { key: 'keep', secs: 22800 },
      goal: 'zweimal draussen',
    });
    expect(s.map((x) => x.kind)).toEqual(['cover', 'days', 'trip', 'good', 'take']);
    expect(s[0]).toMatchObject({ sunday: '2026-12-20', hours: 22800, km: 120, n: 5 });
    expect(s[1]).toMatchObject({ what: 'outdoor', n: 4, of: 7 });
    expect(s[2]).toMatchObject({ km: 61, lines: [[[47, 8], [47.1, 8.1]]] });
    expect(s[3].level).toBe('trend');
    expect(s[4]).toMatchObject({ next: '2026-12-21', goal: 'zweimal draussen' });
  });
  it('without a challenge the days in motion; the longest activity stands in for a trip', () => {
    const s = weekStory({ monday: MON, five, dots, longest: { id: 'x', name: 'Zürichberg', type: 'Ride', kind: 'bike', movingS: 5400, km: 42.26 } });
    expect(s.map((x) => x.kind)).toEqual(['cover', 'days', 'act', 'take']);
    expect(s[1].what).toBe('move');
    expect(s[2]).toMatchObject({ secs: 5400, km: 42.3, sport: 'bike' });
  });
  it('an empty week keeps the first and the last picture', () => {
    const s = weekStory({ monday: MON });
    expect(s.map((x) => x.kind)).toEqual(['cover', 'take']);
    expect(s[0]).toMatchObject({ hours: 0, km: 0, n: 0 });
    expect(s[1].ahead).toBeNull();
  });
});
