// Bereich: Packen
// «Passt die Tour zu mir?» (Noah 06.12.2026): die Tour neben den eigenen letzten Fahrten. Erfundene Fahrten.
import { describe, it, expect } from 'vitest';
import { passtMir, lastRides, dayBefore } from '../src/lib/vorschlaege/passtmir.js';

const today = '2026-12-06';
const ride = (date, km, gainM, o = {}) => ({ id: `${date}T08:00-${km}`, date, km, gainM, movingH: km / 18, ...o });
const rides = [ride('2026-12-01', 40, 700), ride('2026-11-20', 55, 900), ride('2026-11-05', 30, 400), ride('2026-08-01', 120, 2500)];
const tour = (km, up) => ({ id: 't', km, up, lenM: km * 1000 });

describe('passtMir', () => {
  it('looks at the last 90 days only', () => {
    expect(dayBefore(today, 90)).toBe('2026-09-07');
    expect(lastRides(rides, today)).toHaveLength(3);
  });
  it('the verdict: less, fits, more, big', () => {
    expect(passtMir(tour(30, 400), { rides, today }).verdict).toBe('less');
    expect(passtMir(tour(55, 900), { rides, today }).verdict).toBe('fits');
    expect(passtMir(tour(75, 1100), { rides, today }).verdict).toBe('more');
    expect(passtMir(tour(100, 2000), { rides, today }).verdict).toBe('big');
  });
  it('shows the longest and a usual ride', () => {
    const r = passtMir(tour(60, 800), { rides, today });
    expect(r.longest).toEqual({ km: 55, gainM: 900 });
    expect(r.typical).toEqual({ km: 40, gainM: 700 });
    expect(r.n).toBe(3);
  });
  it('the climb counts too: a short but very steep tour is not «less»', () => {
    expect(passtMir(tour(20, 1800), { rides, today }).verdict).toBe('big');
  });
  it('too few rides say nothing but the time is still there', () => {
    const r = passtMir(tour(40, 500), { rides: [ride('2026-12-01', 40, 700)], today });
    expect(r.verdict).toBe('none');
    expect(r.n).toBe(1);
    expect(r.hours).toBeGreaterThan(0);
  });
  it('rides you switched off and tiny trips do not count', () => {
    const r = [ride('2026-12-01', 40, 700), ride('2026-12-02', 90, 1800, { use: false }), ride('2026-12-03', 5, 20), ride('2026-11-20', 50, 800)];
    expect(passtMir(tour(60, 900), { rides: r, today }).longest.km).toBe(50);
  });
  it('your own pace gives less time than the standard pace', () => {
    const r = passtMir(tour(60, 900), { rides, today, pace: { kmh: 24, climbMh: 800, mine: true } });
    expect(r.mine).toBe(true);
    expect(r.hours).toBeLessThan(r.stdHours);
  });
});
