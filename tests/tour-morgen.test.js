// Bereich: Heute
// «Für morgen» zählt Touren (Noah «2a» 08.12.2026): which tour is on a day, and which day of it. Fictional trips only.
import { describe, it, expect } from 'vitest';
import { tourOfDay, alreadyShown } from '../src/lib/tag/tour-morgen.js';

const trip = (id, startDate, days, extra = {}) => ({ id, title: `test_data_gtp_ ${id}`, startDate, days, ...extra });

describe('tourOfDay', () => {
  it('names the tour and its day on the day (day 3 of 4)', () => {
    expect(tourOfDay([trip('a', '2026-10-08', 4)], '2026-10-10')).toEqual({ id: 'a', title: 'test_data_gtp_ a', n: 3, m: 4 });
  });
  it('the first day is day 1, a one-day tour is 1 of 1', () => {
    expect(tourOfDay([trip('a', '2026-10-10', 2)], '2026-10-10')?.n).toBe(1);
    expect(tourOfDay([trip('a', '2026-10-10', undefined)], '2026-10-10')).toMatchObject({ n: 1, m: 1 });
  });
  it('nothing before, after, skipped, finished or done; hiking and ski trips (packs) count too', () => {
    expect(tourOfDay([trip('a', '2026-10-11', 2)], '2026-10-10')).toBeNull();
    expect(tourOfDay([trip('a', '2026-10-07', 3)], '2026-10-10')).toBeNull();
    expect(tourOfDay([trip('a', '2026-10-10', 2, { skipped: true })], '2026-10-10')).toBeNull();
    expect(tourOfDay([trip('a', '2026-10-10', 2, { finished: true })], '2026-10-10')).toBeNull();
    expect(tourOfDay([trip('a', '2026-10-10', 2, { status: 'done' })], '2026-10-10')).toBeNull();
    expect(tourOfDay([trip('a', '2026-10-10', 1, { packs: [{ key: 'pack' }] })], '2026-10-10')?.id).toBe('a');
    expect(tourOfDay(undefined, '2026-10-10')).toBeNull();
  });
  it('with two tours the one that started first leads', () => {
    expect(tourOfDay([trip('b', '2026-10-10', 2), trip('a', '2026-10-09', 3)], '2026-10-10')?.id).toBe('a');
  });
});

describe('alreadyShown', () => {
  it('is true only when the card My tour names the same tour', () => {
    const tour = { id: 'a', n: 1, m: 2 };
    expect(alreadyShown(tour, 'a')).toBe(true);
    expect(alreadyShown(tour, 'b')).toBe(false);
    expect(alreadyShown(tour, null)).toBe(false);
    expect(alreadyShown(null, 'a')).toBe(false);
  });
});
