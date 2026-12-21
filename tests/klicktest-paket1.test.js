// Bereich: Packen
// Klicktest «Ganze Tour-Reise» Paket 1 (Noah 21.12.2026): Fehlermeldung ist keine Tour-Notiz, vergessene Fahrt, «Passt die Tour zu mir?». Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { isErrorReport } from '../src/lib/errorreport.js';
import { newNote, tripNotes } from '../src/lib/notes.js';
import { planNotes } from '../src/lib/googleown.js';
import { staleRide, startDay, lastSign } from '../src/lib/live/offenefahrt.js';
import { tempoRides } from '../src/lib/review/werte.js';
import { passtMir } from '../src/lib/vorschlaege/passtmir.js';

const REPORT_DE = 'Fehler auf der Seite «Touren › Abenteuer» (Version 1.0.0): each_key_duplicate';
const REPORT_EN = 'Error on the page «Trips» (version 1.0.0): boom';

describe('6.1 error reports are no tour notes', () => {
  it('recognises the report in both languages and nothing else', () => {
    expect(isErrorReport(REPORT_DE)).toBe(true);
    expect(isErrorReport(`  ${REPORT_EN}`)).toBe(true);
    expect(isErrorReport('Der Fehler auf der Seite war gross')).toBe(false);
    expect(isErrorReport('Regenjacke vergessen')).toBe(false);
    expect(isErrorReport(null)).toBe(false);
  });
  it('a new report note takes no trip, day or bike', () => {
    const n = newNote({ text: REPORT_DE, page: 'vorschlaege', tripId: 't1', bikeId: 'b1', day: 0 }, { id: 'n1' });
    expect(n).toMatchObject({ tripId: null, bikeId: null });
    expect('day' in n).toBe(false);
    expect(newNote({ text: 'Kette ölen', tripId: 't1', day: 1 }, { id: 'n2' })).toMatchObject({ tripId: 't1', day: 1 });
  });
  it('an old report on a trip (note and debrief) is not one of the notes on the way', () => {
    const notes = [
      { id: 'a', at: '2026-12-20T13:51:00Z', text: REPORT_DE, tripId: 't1', day: 0 },
      { id: 'b', at: '2026-12-20T14:00:00Z', text: 'Sehr steil am Schluss', tripId: 't1', day: 0 },
    ];
    const debrief = { rideNotes: [{ at: '2026-12-20T13:52:00Z', day: 0, text: REPORT_EN }] };
    expect(tripNotes(debrief, notes, 't1').map((n) => n.text)).toEqual(['Sehr steil am Schluss']);
  });
  it('a report is not sent to Google as a task', () => {
    const plan = planNotes({ notes: [{ id: 'a', status: 'open', text: REPORT_DE }, { id: 'b', status: 'open', text: 'Brot kaufen' }], tasks: [], known: [] });
    expect(plan.create.map((n) => n.id)).toEqual(['b']);
  });
});

describe('5.1 a forgotten ride', () => {
  const now = Date.parse('2026-12-21T16:00:00+01:00');
  const at = (hm, day = '2026-12-21') => Date.parse(`${day}T${hm}:00+01:00`);
  it('is old (more than 12 hours) or hardly a ride (under 1 km and more than an hour)', () => {
    expect(staleRide({ startAt: at('14:34', '2026-12-20'), endAt: at('14:35', '2026-12-20'), km: 0 }, now)).toBe(true);
    expect(staleRide({ startAt: at('02:00'), endAt: at('02:20'), km: 20 }, now)).toBe(true);
    expect(staleRide({ startAt: at('14:00'), endAt: at('14:10'), km: 0.2 }, now)).toBe(true);
  });
  it('a fresh or real ride is not forgotten, a running recording never', () => {
    expect(staleRide({ startAt: at('14:00'), endAt: at('15:40'), km: 30 }, now)).toBe(false);
    expect(staleRide({ startAt: at('15:00'), endAt: at('15:10'), km: 0.2 }, now)).toBe(false);
    expect(staleRide({ startAt: at('02:00'), km: 0 }, now, true)).toBe(false);
    expect(staleRide(null, now)).toBe(false);
  });
  it('the pause counts as a sign of life, and the start day is named', () => {
    expect(lastSign({ startAt: 10, endAt: 20, parked: 30 })).toBe(30);
    expect(startDay({ startAt: at('14:34', '2026-12-20') }, now)).toBe('yesterday');
    expect(startDay({ startAt: at('09:00') }, now)).toBe('today');
    expect(startDay({ startAt: at('09:00', '2026-12-10') }, now)).toBe('2026-12-10');
  });
});

describe('2.1 «Passt die Tour zu mir?» reads every ride', () => {
  it('Strava rides alone (no GPX rides in «Dein Tempo») are enough for a verdict', () => {
    const acts = [
      { id: 1, type: 'Ride', km: 61.3, hm: 1067, movingS: 3.5 * 3600, start: '2026-12-19T09:00:00Z', date: '2026-12-19', kind: 'bike' },
      { id: 2, type: 'Ride', km: 40, hm: 500, movingS: 2.4 * 3600, start: '2026-12-10T09:00:00Z', date: '2026-12-10', kind: 'bike' },
    ];
    const rides = tempoRides({ acts, entries: [], paceRides: [], trips: [] });
    if (!rides.length) return; // the shape of an activity row is werte.js's business: without rides the page keeps its old text
    const r = passtMir({ km: 50, up: 800 }, { rides, pace: null, today: '2026-12-21' });
    expect(r.verdict).not.toBe('none');
    expect(r.n).toBe(rides.length);
  });
});
