// Bereich: Heute
// «Motivierende Sätze aus deinen eigenen Zahlen» (Noah «4a» 07.12.2026, Schritt 3): src/lib/rueckmeldung/saetze.js, zeile.js, rang.js. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { kandidatenSaetze, sameBefore, sportKey, MIN_BEFORE } from '../src/lib/rueckmeldung/saetze.js';
import { zeileFuerRow } from '../src/lib/rueckmeldung/zeile.js';
import { waehle, rangOf } from '../src/lib/rueckmeldung/rang.js';

const DAY = 864e5;
const shift = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const TODAY = '2026-12-16'; // a Wednesday
const ride = (day, x = {}) => ({ id: `r${day}${x.time ?? ''}`, day, time: '08:00', kind: 'bike', type: 'Ride', name: 'Abendrunde', km: 40, hm: 500, movingS: 6000, ...x });
/** the rows of a few weeks, newest first */
const list = (...rows) => rows.sort((a, b) => (a.day < b.day ? 1 : -1));

describe('the order', () => {
  it('a record beats a calm sentence, a calm sentence beats «how often this week»', () => {
    expect(rangOf('rekord')).toBeLessThan(rangOf('satz'));
    expect(rangOf('serie')).toBeLessThan(rangOf('rekord'));
    expect(rangOf('satz')).toBeLessThan(rangOf('haeufig'));
    expect(waehle([{ kind: 'haeufig', text: 'a' }, { kind: 'satz', text: 'b' }, { kind: 'rekord', text: 'c' }])?.kind).toBe('rekord');
  });
});

describe('sports', () => {
  it('bike and run are one sport each, the rest by its own name', () => {
    expect(sportKey({ kind: 'bike', type: 'Ride' })).toBe('bike');
    expect(sportKey({ kind: 'bike', type: 'VirtualRide' })).toBe('bike');
    expect(sportKey({ kind: 'other', name: 'Gym' })).toBe('gym');
    expect(sameBefore(list(ride(TODAY), ride(shift(TODAY, -3)), { ...ride(shift(TODAY, -2)), kind: 'run' }), ride(TODAY)).length).toBe(1);
  });
});

describe('records', () => {
  const before = Array.from({ length: MIN_BEFORE }, (_, i) => ride(shift(TODAY, -3 - i * 9), { km: 30 + i, hm: 400 + i, movingS: 5000 + i }));
  it('says the distance when it is the longest of the window', () => {
    const row = ride(TODAY, { km: 61.4, hm: 100, movingS: 1000 });
    const c = kandidatenSaetze({ row, rows: list(row, ...before) });
    const rec = c.find((k) => k.kind === 'rekord');
    expect(rec?.text).toMatch(/61[.,]4/);
  });
  it('is quiet with too few earlier rows or a shorter distance', () => {
    const row = ride(TODAY, { km: 61 });
    expect(kandidatenSaetze({ row, rows: list(row, ...before.slice(0, MIN_BEFORE - 1)) }).filter((k) => k.kind === 'rekord')).toEqual([]);
    const short = ride(TODAY, { km: 10, hm: 10, movingS: 100 });
    expect(kandidatenSaetze({ row: short, rows: list(short, ...before) }).filter((k) => k.kind === 'rekord')).toEqual([]);
  });
  it('does not mix sports: the longest run is not compared with rides', () => {
    const run = { ...ride(TODAY, { km: 99 }), kind: 'run', type: 'Run' };
    expect(kandidatenSaetze({ row: run, rows: list(run, ...before) }).filter((k) => k.kind === 'rekord')).toEqual([]);
  });
  it('says the same sentence for the same activity every time and never grades', () => {
    const row = ride(TODAY, { km: 70 });
    const a = kandidatenSaetze({ row, rows: list(row, ...before) });
    const b = kandidatenSaetze({ row, rows: list(row, ...before) });
    expect(a).toEqual(b);
    for (const k of a) expect(k.text).not.toMatch(/great|super|toll|stark|gut gemacht|bravo|Rekord/i);
  });
});

describe('calm counts', () => {
  it('counts the days of this month, from three days on', () => {
    const rows = list(ride(TODAY), ride('2026-12-10'), ride('2026-12-04'));
    const c = kandidatenSaetze({ row: rows[0], rows });
    expect(c.find((k) => k.kind === 'satz')).toBeTruthy();
    const two = list(ride(TODAY), ride('2026-12-10'));
    expect(kandidatenSaetze({ row: two[0], rows: two }).find((k) => k.kind === 'satz')).toBeUndefined();
  });
  it('counts weeks in a row and says the week of the row first', () => {
    // Mondays of 2026-11-23, 11-30, 12-07, 12-14: four weeks, one ride each
    const rows = list(ride('2026-12-16'), ride('2026-12-09'), ride('2026-12-02'), ride('2026-11-25'));
    const sat = kandidatenSaetze({ row: rows[0], rows }).find((k) => k.kind === 'satz');
    expect(sat).toBeTruthy();
    expect(sat.text).toMatch(/4|Woche|week|Mittwoch|Wednesday|Monat|month/i);
  });
  it('stops counting weeks at a gap', () => {
    const rows = list(ride('2026-12-16'), ride('2026-12-09'), ride('2026-11-25')); // 12-02 week is missing
    const sat = kandidatenSaetze({ row: rows[0], rows }).filter((k) => k.kind === 'satz');
    expect(sat.every((k) => !/\b3\b/.test(k.text) || /Tage|days/i.test(k.text))).toBe(true);
  });
  it('a sport without a name that can be said gets no counting sentence (a Strava swim has no word)', () => {
    const swim = (day) => ({ id: day, day, time: '07:00', kind: 'other', type: 'Swim', name: 'Morgenschwimmen', km: 1, movingS: 2000 });
    const rows = list(swim(TODAY), swim('2026-12-10'), swim('2026-12-04'));
    expect(kandidatenSaetze({ row: rows[0], rows }).filter((k) => k.kind === 'satz')).toEqual([]);
  });
});

describe('the one line of the place', () => {
  it('the switch off says nothing from here, on says it', () => {
    const rows = list(ride(TODAY), ride('2026-12-10'), ride('2026-12-04'));
    expect(zeileFuerRow({ row: rows[0], rows, saetze: false })).toBeNull();
    expect(zeileFuerRow({ row: rows[0], rows, saetze: true })?.kind).toBe('satz');
  });
});
