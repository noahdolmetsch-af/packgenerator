// Bereich: Touren
// Skitour-Weg Fragen 1a und 2a (Noah 19.12.2026 «1-5a»): the other planned ski tours, and the days the day window offers.
// Fictional data only.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { alsoPlanned, planHmOf } from '../src/lib/ski.js';
import { dayChoices, firstChoice } from '../src/lib/skivorschlaege/tagwahl.js';

const trip = (id, startDate, over = {}) => ({ id: `test_data_gtp_${id}`, title: `test_data_gtp_ ${id}`, domain: 'ski', startDate, ...over });

describe('Also planned', () => {
  const today = '2026-12-19';
  const trips = [
    trip('next', '2026-12-19'),
    trip('later', '2027-01-09', { ski: { plan: { hm: 1250 } } }),
    trip('soon', '2026-12-26'),
    trip('past', '2026-12-12'),
    trip('skipped', '2026-12-27', { skipped: true }),
    trip('done', '2026-12-28', { finished: true }),
    trip('bike', '2026-12-29', { domain: 'bikepacking' }),
    trip('noday', null),
  ];
  it('lists the other ski tours from today on, soonest first, without the next one', () => {
    expect(alsoPlanned(trips, today, 'test_data_gtp_next').map((x) => x.id)).toEqual(['test_data_gtp_soon', 'test_data_gtp_later']);
  });
  it('the next one counts too when no id is given', () => {
    expect(alsoPlanned(trips, today).map((x) => x.id)).toEqual(['test_data_gtp_next', 'test_data_gtp_soon', 'test_data_gtp_later']);
  });
  it('the planned climb, 0 without one', () => {
    expect(planHmOf(trips[1])).toBe(1250);
    expect(planHmOf(trips[0])).toBe(0);
  });
});

describe('the day window', () => {
  it('on a Saturday evening: Sunday, then next Saturday and Sunday (today is never offered)', () => {
    const days = dayChoices('2026-12-19');
    expect(days).toEqual(['2026-12-20', '2026-12-26', '2026-12-27']);
    expect(firstChoice(days)).toBe('2026-12-20');
  });
  it('on a Tuesday: Wednesday, then Saturday and Sunday; the first weekend day is chosen', () => {
    const days = dayChoices('2026-12-22');
    expect(days).toEqual(['2026-12-23', '2026-12-26', '2026-12-27']);
    expect(firstChoice(days)).toBe('2026-12-26');
  });
  it('on a Friday: Saturday is tomorrow and comes once', () => {
    expect(dayChoices('2026-12-25')).toEqual(['2026-12-26', '2026-12-27', '2027-01-02']);
  });
  it('«Als Skitour planen» makes no tour before the day is chosen', () => {
    const src = fs.readFileSync('src/lib/skivorschlaege/SkiVorschlaege.svelte', 'utf8');
    const plan = src.slice(src.indexOf('async function plan('), src.indexOf('async function makeTrip('));
    expect(plan).not.toContain('db.trips.put');
    expect(plan).toContain('dayFor = r');
  });
});
