// Bereich: Heute
// «Nicht jetzt» (Noah 01.12.2026): the rules of the one button with three levels.
import { describe, it, expect } from 'vitest';
import { untilOf, isAway, putAwayNj, bringBack, awayList, normNj, NJ_CARDS } from '../src/lib/nichtjetzt/nichtjetzt.js';

// Tuesday 1 December 2026 (its week ends on Sunday 6 December)
const TUE = '2026-12-01';

describe('Nicht jetzt: levels', () => {
  it('today ends today, the week ends on Sunday, never has no end', () => {
    expect(untilOf('today', TUE)).toBe('2026-12-01');
    expect(untilOf('week', TUE)).toBe('2026-12-06');
    expect(untilOf('week', '2026-12-06')).toBe('2026-12-06');
    expect(untilOf('week', '2026-12-07')).toBe('2026-12-13');
    expect(untilOf('never', TUE)).toBe('never');
  });
  it('a card is away until its last day, never for good', () => {
    const rec = putAwayNj({}, 'fuerHeute', 'today', TUE);
    expect(isAway(rec, 'fuerHeute', TUE)).toBe(true);
    expect(isAway(rec, 'fuerHeute', '2026-12-02')).toBe(false);
    const wk = putAwayNj({}, 'gestern', 'week', TUE);
    expect(isAway(wk, 'gestern', '2026-12-06')).toBe(true);
    expect(isAway(wk, 'gestern', '2026-12-07')).toBe(false);
    const nev = putAwayNj({}, 'entdecken', 'never', TUE);
    expect(isAway(nev, 'entdecken', '2030-01-01')).toBe(true);
    expect(isAway(rec, 'gestern', TUE)).toBe(false);
  });
  it('bring back removes the card and keeps the others', () => {
    let rec = putAwayNj(putAwayNj({}, 'gestern', 'never', TUE), 'fuerHeute', 'today', TUE);
    rec = bringBack(rec, 'gestern');
    expect(Object.keys(rec)).toEqual(['fuerHeute']);
  });
  it('the list shows only what is away now, and only known cards', () => {
    const rec = { fuerHeute: '2026-11-30', gestern: 'never', entdecken: '2026-12-03', fremd: 'never' };
    expect(awayList(rec, TUE).map((x) => x.id).sort()).toEqual(['entdecken', 'gestern']);
    expect(Object.keys(NJ_CARDS)).toEqual(['fuerHeute', 'gestern', 'entdecken', 'letzte', 'koerperWeek', 'koerperTour', 'koerperRace', 'koerperWeather']);
  });
  it('a broken record gives an empty one', () => {
    expect(normNj(null)).toEqual({});
    expect(normNj([1])).toEqual({});
    expect(normNj({ a: 'x', b: '2026-12-01' })).toEqual({ b: '2026-12-01' });
  });
});
