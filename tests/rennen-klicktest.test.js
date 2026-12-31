// Bereich: Rennen
// La-Gloria-Klicktest (Noah 29.12.2026): die Nacht ohne bekanntes Hotel sagt nicht «Biwak». Erfundene Tage.
import { describe, it, expect } from 'vitest';
import { nightWhere } from '../src/lib/race/nacht-text.js';
import { darkLoad } from '../src/lib/toursky.js';
import { MAX_DAY_H } from '../src/lib/energie.js';

const t = (k) => k;

describe('nightWhere', () => {
  it('names the finish, a known place, a wild camp', () => {
    expect(nightWhere({ bed: 'finish' }, t)).toBe('Finish');
    expect(nightWhere({ bed: 'hotel', place: 'Hotel Muster' }, t)).toBe('Hotel Muster');
    expect(nightWhere({ bed: 'tent', place: '' }, t)).toBe('Wild camp');
  });
  it('a hotel night with no hotel known is no bivy night', () => {
    expect(nightWhere({ bed: 'hotel', place: '' }, t)).toBe('Hotel: none known yet');
    expect(nightWhere({ bed: 'bivy', place: '' }, t)).toBe('Bivy on the way');
  });
});

describe('a riding day over the limit is no plan', () => {
  const place = { lat: 47.37, lon: 8.54 };
  it('the light is counted for a 5 h day and not for a 20 h day', () => {
    const base = { id: 't', startDate: '2026-11-07', days: 1, rideStart: ['15:00'], entries: [] };
    expect(darkLoad({ ...base, hours: 5 }, place).darkH).toBeGreaterThan(0);
    expect(MAX_DAY_H).toBe(16);
    // one stage at a stretch (a night ride) keeps its light, several days of 20 h do not
    expect(darkLoad({ ...base, rideStart: ['02:00'], hours: 20 }, place)).not.toBe(null);
    expect(darkLoad({ ...base, days: 2, rideStart: ['02:00', '02:00'], hours: 20 }, place)).toBe(null);
  });
});

import { stateOf, summary, sinceOf, shiftedDue } from '../src/lib/race/countdown-lib.js';
import { paperDueSince } from '../src/lib/race/prep-lib.js';

describe('a race entered late: days before the entry count from today', () => {
  const ld = (d) => d.toISOString().slice(0, 10);
  const race = '2027-01-08';
  const today = '2026-12-30';
  const since = sinceOf('2026-12-14T22:56:05.360Z', ld);
  it('the day it was entered', () => {
    expect(since).toBe('2026-12-14');
    expect(sinceOf('', ld)).toBe('');
    expect(sinceOf('kein Datum', ld)).toBe('');
  });
  it('a step due before the entry is no failure, one due after it that has passed is', () => {
    expect(stateOf({ weeks: 6 }, race, today, since)).toBe('now'); // due 27 Nov, before the entry
    expect(stateOf({ weeks: 3 }, race, today, since)).toBe('late'); // due 18 Dec, after the entry
    expect(stateOf({ weeks: 6 }, race, today)).toBe('late'); // without `since` as before
    expect(summary([{ weeks: 6 }, { weeks: 5 }, { weeks: 3 }], race, today, since)).toMatchObject({ late: 1, now: 2 });
  });
  it('a day in the future stays, a day you wrote yourself stays', () => {
    expect(shiftedDue('2027-01-02', since, today)).toBe('2027-01-02');
    expect(paperDueSince({ daysBefore: 60 }, race, since, today)).toBe(today);
    expect(paperDueSince({ due: '2026-11-01' }, race, since, today)).toBe('2026-11-01');
    expect(paperDueSince({ daysBefore: 3 }, race, since, today)).toBe('2027-01-05');
  });
});

import { doublesOf } from '../src/lib/pack/doppelt.js';

describe('the same thing under different names', () => {
  const mk = (names) => {
    const items = {};
    const entries = names.map((n, i) => { items[`i${i}`] = { id: `i${i}`, name: n }; return { itemId: `i${i}`, qty: 1, packed: false }; });
    return { items, trip: { entries } };
  };
  it('a number mark, a word more or a unit do not make another thing', () => {
    const { items, trip } = mk(['Spare tube', 'Spare tube #2', 'Latex spare tube', 'Power bank 20,000', 'Power bank 20,000 mAh', 'Power bank 20,000 fast (2x USB-C)']);
    const g = doublesOf(trip, items);
    expect(g).toHaveLength(2);
    expect(g.map((x) => x.drop.length + 1).sort()).toEqual([3, 3]);
  });
  it('another size or a single word does not join', () => {
    const { items, trip } = mk(['Power bank 10,000', 'Power bank 20,000', 'Charger', 'Charger, electronic shifting', 'Mini pump', 'Mini cable lock']);
    expect(doublesOf(trip, items)).toHaveLength(0);
  });
  it('the old rule stays: the same name twice', () => {
    const { items, trip } = mk(['Reflective vest', 'Reflective vest']);
    expect(doublesOf(trip, items)).toHaveLength(1);
  });
});

// La-Gloria-Klicktest, Paket 4 (Noah «1b» 31.12.2026): the days the time plan needs are kept with the race.
describe('planDaysPatch', () => {
  it('writes the days of the plan once and only when they changed', async () => {
    const { planDaysPatch } = await import('../src/lib/race/planung-lib.js');
    const plan = { days: [{}, {}, {}, {}] };
    expect(planDaysPatch({}, plan)).toEqual({ planDays: 4 });
    expect(planDaysPatch({ planDays: 4 }, plan)).toBeNull();
    expect(planDaysPatch({ planDays: 2 }, plan)).toEqual({ planDays: 4 });
    expect(planDaysPatch({}, null)).toBeNull();
    expect(planDaysPatch({}, { days: [] })).toBeNull();
  });
});
