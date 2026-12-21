// Bereich: Auswerten und Analyse
// «Mein Fortschritt» (Noah «1a» 21.12.2026): src/lib/auswerten/fortschritt.js. Fiktive Daten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { fortschritt, yearWindows, FORTSCHRITT_KEYS } from '../src/lib/auswerten/fortschritt.js';
import { addDays } from '../src/lib/flow.js';

const TODAY = '2026-12-21';
const unit = (day, min = 60) => ({ day, min, minQuelle: 'gemessen', sport: 'run', km: 5 });
const span = (from, n, f) => Array.from({ length: n }, (_, i) => f(addDays(from, i)));

describe('Zeitfenster', () => {
  it('dieses Jahr bis heute gegen dieselben Tage im Vorjahr', () => {
    const w = yearWindows(TODAY);
    expect(w.now).toEqual({ from: '2026-01-01', to: TODAY });
    expect(w.prev).toEqual({ from: '2025-01-01', to: '2025-12-21' });
  });
});

describe('fortschritt', () => {
  it('ohne Daten keine Zeile', () => {
    expect(fortschritt({ today: TODAY })).toEqual([]);
  });
  it('Stunden: Wort und Basis', () => {
    const units = [...span('2026-01-01', 10, (d) => unit(d, 120)), ...span('2025-01-01', 10, (d) => unit(d, 60))];
    const l = fortschritt({ today: TODAY, units }).find((x) => x.key === 'hours');
    expect(l).toMatchObject({ now: 1200, before: 600, change: 100, word: 'up', nNow: 10, nBefore: 10, basis: 'units' });
  });
  it('Stunden: unter 5 Einheiten auf einer Seite keine Zeile', () => {
    const units = [...span('2026-01-01', 4, (d) => unit(d)), ...span('2025-01-01', 10, (d) => unit(d))];
    expect(fortschritt({ today: TODAY, units }).some((x) => x.key === 'hours')).toBe(false);
  });
  it('Stunden: bis 5 % ist «gleich»', () => {
    const units = [...span('2026-01-01', 10, (d) => unit(d, 61)), ...span('2025-01-01', 10, (d) => unit(d, 60))];
    expect(fortschritt({ today: TODAY, units }).find((x) => x.key === 'hours').word).toBe('same');
  });
  it('Ruhepuls: Mittel von 28 Tagen gegen 28 Tage davor, tiefer', () => {
    const get = (key) => (d) => (key === 'rhr' ? (d > addDays(TODAY, -28) ? 55 : d > addDays(TODAY, -56) ? 58 : null) : null);
    const l = fortschritt({ today: TODAY, get }).find((x) => x.key === 'rhr');
    expect(l).toMatchObject({ now: 55, before: 58, change: -3, word: 'down', nNow: 28, nBefore: 28, basis: 'days' });
  });
  it('Ruhepuls: weniger als 10 Tage mit Wert auf einer Seite keine Zeile', () => {
    const get = (key) => (d) => (key === 'rhr' && d > addDays(TODAY, -28) ? 55 : key === 'rhr' && d > addDays(TODAY, -35) ? 58 : null);
    expect(fortschritt({ today: TODAY, get }).some((x) => x.key === 'rhr')).toBe(false);
  });
  it('Höhenmeter: Fahrten mit Aufstieg in beiden Fenstern', () => {
    const hm = new Map([...span('2026-03-01', 4, (d) => [d, 500]), ...span('2025-03-01', 4, (d) => [d, 250])]);
    expect(fortschritt({ today: TODAY, hm }).find((x) => x.key === 'climb')).toMatchObject({ now: 2000, before: 1000, word: 'up', nNow: 4, nBefore: 4, basis: 'rides' });
  });
  it('alle Schlüssel sind bekannt', () => {
    expect(FORTSCHRITT_KEYS).toEqual(['hours', 'climb', 'watt', 'pace', 'easy', 'rhr', 'hrv', 'vo2']);
  });
});
