// Bereich: Training, Woche und Challenge
// «Von Hand eingetragene Fahrten zählen überall mit» (Noah 28.12.2026 «Ja, überall mitzählen», Widersprüche-Jagd Fund D):
// die Wochenzahl «Velo km» (Heute, Auswerten, Woche) zählt eine von Hand eingetragene Fahrt mit, aber nie zweimal.
// Fictional data only (test_data_gtp_), calendar days.
import { describe, it, expect } from 'vitest';
import { weekCalc } from '../src/lib/weekcalc.js';
import { handRides } from '../src/lib/kmbook.js';

const P = 'test_data_gtp_';
const MON = '2026-10-12';
const strava = (id, date, f = {}) => ({ id: `${P}e${id}`, date, kind: 'ride', source: 'strava', state: 'counted', bikeId: `${P}bike`, km: 40, hm: 500, stravaId: `${P}${id}`, ...f });
const hand = (id, date, f = {}) => ({ id: `${P}h${id}`, date, kind: 'ride', source: 'hand', state: 'counted', bikeId: `${P}bike`, km: 46, hm: 300, name: `${P}Runde`, ...f });
const act = (id, day, f = {}) => ({ id: `${P}${id}`, day, time: '08:00', name: `${P}Runde ${id}`, type: 'Ride', kind: 'bike', km: 40, hm: 500, movingS: 3600, ...f });

describe('a ride typed in by hand counts in the week Velo km', () => {
  it('adds to the Strava ride of the week', () => {
    const r = weekCalc({ acts: [act('a', '2026-10-13')], book: [strava('a', '2026-10-13'), hand('1', '2026-10-15')] }, MON);
    expect(r.km).toBe(86);
    expect(r.hm).toBe(800);
    expect(r.items.rides.map((x) => x.source)).toEqual(['strava', 'hand']);
  });
  it('a hand ride outside the week does not count', () => {
    expect(weekCalc({ acts: [], book: [hand('2', '2026-10-20')] }, MON).km).toBe(0);
  });
  it('a hand ride that is the same ride as a listed one counts once', () => {
    const r = weekCalc({ acts: [act('a', '2026-10-13')], book: [strava('a', '2026-10-13'), hand('3', '2026-10-13', { km: 41 })] }, MON);
    expect(r.km).toBe(40);
  });
  it('an entry that does not count (open, correction) stays out', () => {
    expect(handRides([hand('4', '2026-10-14', { state: 'open' }), hand('5', '2026-10-14', { kind: 'correction' })], [])).toEqual([]);
  });
});
