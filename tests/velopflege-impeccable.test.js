// Bereich: Velos und Pflege
// Impeccable Velopflege 01.01.2027 (Noah «1a 2a 3a 4a 5a»): Fehlerbericht am Velo, Jahr zum Jahreswechsel, Schreibweisen. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { isErrorReport } from '../src/lib/errorreport.js';
import { taskBike, openRepairs } from '../src/lib/care.js';
import { verlaufRows } from '../src/lib/care/verlauf.js';

const REPORT = 'Fehler auf der Seite «Touren › Reise-Links» (Version 0.293.1): Failed to fetch dynamically imported module';

describe('R1 the error report with the start of the quick note is still a report', () => {
  it('knows «Das ist kaputt: » and «This is broken: » before it', () => {
    expect(isErrorReport(`Das ist kaputt: ${REPORT}`)).toBe(true);
    expect(isErrorReport(`This is broken: Error on the page «Trips» (version 1.0.0): boom`)).toBe(true);
    expect(isErrorReport('Das ist kaputt: Kette knackt')).toBe(false);
    expect(isErrorReport('Das ist kaputt: der Fehler auf der Seite war gross')).toBe(false);
  });
  it('is no repair of a bike: not in the history, not open', () => {
    const task = { id: 1, task: `Das ist kaputt: ${REPORT}`, bikeId: 'b1', status: 'done', statusDate: '2026-11-03' };
    const real = { id: 2, task: 'Sattel zu hoch', bikeId: 'b1', status: 'open' };
    expect(taskBike(task)).toBe(null);
    expect(taskBike(real)).toBe('b1');
    expect(openRepairs([{ ...task, status: 'open' }, real]).map((x) => x.id)).toEqual([2]);
    expect(verlaufRows({ id: 'b1', parts: [] }, [], [], [task]).filter((r) => r.kind === 'repair')).toEqual([]);
  });
});

import { yearToShow, yearEmpty } from '../src/lib/care/jahr.js';
import { costGlanceNow } from '../src/lib/care/glance.js';
import { doubleRides } from '../src/lib/care/doppel.js';
import DE from '../src/lib/i18n/de/index.js';
const de = (k) => DE[k];

describe('F2 the year around New Year', () => {
  it('January and empty: the year before; later or not empty: this year', () => {
    expect(yearToShow('2027-01-01', true)).toBe('2026');
    expect(yearToShow('2027-01-31', true)).toBe('2026');
    expect(yearToShow('2027-02-01', true)).toBe('2027');
    expect(yearToShow('2027-01-15', false)).toBe('2027');
    expect(yearToShow('2026-12-31', true)).toBe('2026');
  });
  it('knows an empty summary', () => {
    expect(yearEmpty({ km: 0, rides: 0, changed: 0, visits: 0, chf: 0 })).toBe(true);
    expect(yearEmpty({ km: 5, rides: 1 })).toBe(false);
    expect(yearEmpty(null)).toBe(true);
  });
  it('the cost block shows 2026 on 1 January when 2027 has nothing yet', () => {
    const bike = { id: 'b1', parts: [{ key: 'chain', history: [{ date: '2026-05-01', action: 'replace', chf: 40 }] }] };
    expect(costGlanceNow(bike, [], '2027-01-01').year).toBe('2026');
    expect(costGlanceNow(bike, [], '2027-01-01').total).toBe(40);
    const started = { id: 'b1', parts: [{ key: 'chain', history: [{ date: '2027-01-01', action: 'replace', chf: 30 }] }] };
    expect(costGlanceNow(started, [], '2027-01-05').year).toBe('2027');
    expect(costGlanceNow(bike, [], '2027-03-01').year).toBe('2027');
  });
});

describe('F1 the rides that stand twice, one number', () => {
  const ride = (id, stravaId, km) => ({ id, kind: 'ride', state: 'counted', stravaId, km, date: '2026-10-01' });
  it('counts the extra entries and their km, and nothing for single rides', () => {
    const d = doubleRides([ride('a', 's1', 20.04), ride('b', 's1', 20.04), ride('c', 's2', 10)]);
    expect(d.n).toBe(1);
    expect(d.km).toBe(20);
    expect(doubleRides([]).n).toBe(0);
  });
});

describe('German texts of this change', () => {
  it('the new lines have a German text without English words', () => {
    for (const k of ['Show:|filter', '{n} parts, all alike', 'of it {km} km twice', 'Without internet: load the small AI once', 'Ride ledger, bike sheets, care rules', 'The main parts, looked at every {km} km', 'Order, workshop visits and costs of the year']) {
      expect(de(k), k).toBeTruthy();
    }
    expect(de('Show:|filter')).toBe('Anzeigen:');
  });
});

describe('R3 «Kette geölt» stays, unless the chain part itself says wax', () => {
  const bike = (service) => ({ id: 'b1', parts: [{ key: 'chain', ...(service ? { service } : {}), history: [{ date: '2026-12-01', km: 100, action: 'service', result: 'done', by: 'self' }] }] });
  it('the default chain service does not turn an oil row into a wax row', () => {
    expect(verlaufRows(bike(), [], [], []).find((r) => r.kind === 'care')?.waxed).toBe(false);
  });
  it('a chain part with its own wax service does', () => {
    expect(verlaufRows(bike('Waxed'), [], [], []).find((r) => r.kind === 'care')?.waxed).toBe(true);
  });
});
