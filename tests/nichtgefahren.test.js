// Bereich: Auswerten und Analyse
// «Nicht gefahren» in Auswerten › Verlauf (Noah «1a 2a 3a 4a» 29.12.2026): welche Touren zählen und wann die Zeile «am häufigsten» spricht.
// Rein, ohne Daten und Uhr; erfundene Touren.
import { describe, it, expect } from 'vitest';
import { notRiddenOf, countsAsNotRidden, reasonOf } from '../src/lib/auswerten/nichtgefahren.js';

const TODAY = '2026-12-29';
const trip = (id, day, o = {}) => ({ id, title: `Tour ${id}`, startDate: day, skipped: true, ...o });
const why = (reason) => ({ changeWhy: { kind: 'skipped', reason } });

describe('welche Tour zählt als «nicht gefahren»', () => {
  it('geplant, abgesagt, mit Starttag', () => {
    expect(countsAsNotRidden(trip('a', '2026-12-20'))).toBe(true);
  });
  it('eine Tour ohne Absage, ohne Starttag oder aus «Aufräumen» zählt nicht', () => {
    expect(countsAsNotRidden(trip('a', '2026-12-20', { skipped: false }))).toBe(false);
    expect(countsAsNotRidden(trip('a', '', {}))).toBe(false);
    expect(countsAsNotRidden(trip('a', '2026-12-20', { tidiedAt: '2026-10-17T20:32:33' }))).toBe(false);
    expect(countsAsNotRidden(null)).toBe(false);
  });
  it('ausgeblendet (archiviert) zählt weiter: die Absage war echt', () => {
    expect(countsAsNotRidden(trip('a', '2026-12-20', { archivedAt: '2026-12-21T10:00:00' }))).toBe(true);
  });
});

describe('der Zeitraum', () => {
  const all = [trip('heute', TODAY), trip('alt', '2026-09-01'), trip('zukunft', '2027-01-05'), trip('grenze', '2026-12-02'), trip('davor', '2026-12-01')];
  it('zählt von heute (mit) so viele Tage zurück, nie die Zukunft', () => {
    const r = notRiddenOf(all, TODAY, 28);
    expect(r.from).toBe('2026-12-02');
    expect(r.rows.map((x) => x.id)).toEqual(['heute', 'grenze']);
    expect(r.n).toBe(2);
  });
  it('ein längerer Zeitraum nimmt mehr mit; neueste zuerst', () => {
    const r = notRiddenOf(all, TODAY, 365);
    expect(r.rows.map((x) => x.id)).toEqual(['heute', 'grenze', 'davor', 'alt']);
  });
  it('ohne Touren ist alles leer', () => {
    expect(notRiddenOf([], TODAY, 91)).toMatchObject({ n: 0, rows: [], top: null });
    expect(notRiddenOf(undefined, TODAY, 91).n).toBe(0);
  });
});

describe('der Grund', () => {
  it('nur eine Antwort für «Fällt aus» zählt als Grund', () => {
    expect(reasonOf(trip('a', '2026-12-20', why('weather')))).toBe('weather');
    expect(reasonOf(trip('a', '2026-12-20', { changeWhy: { kind: 'shorter', reason: 'weather' } }))).toBe(null);
    expect(reasonOf(trip('a', '2026-12-20', { changeWhy: { kind: 'skipped', skip: true } }))).toBe(null);
    expect(reasonOf(trip('a', '2026-12-20'))).toBe(null);
  });
  it('die Zeile «am häufigsten» schweigt unter drei Antworten', () => {
    const r = notRiddenOf([trip('a', '2026-12-20', why('weather')), trip('b', '2026-12-21', why('weather')), trip('c', '2026-12-22')], TODAY, 91);
    expect(r.n).toBe(3);
    expect(r.answered).toBe(2);
    expect(r.top).toBe(null);
  });
  it('nennt den häufigsten Grund mit seiner Zahl', () => {
    const r = notRiddenOf([trip('a', '2026-12-20', why('weather')), trip('b', '2026-12-21', why('weather')), trip('c', '2026-12-22', why('time')), trip('d', '2026-12-23')], TODAY, 91);
    expect(r.answered).toBe(3);
    expect(r.top).toEqual(['weather']);
    expect(r.topCount).toBe(2);
  });
  it('zwei gleich häufige Gründe werden beide genannt, drei nicht', () => {
    const two = notRiddenOf([trip('a', '2026-12-20', why('weather')), trip('b', '2026-12-21', why('weather')), trip('c', '2026-12-22', why('time')), trip('d', '2026-12-23', why('time'))], TODAY, 91);
    expect(two.top).toEqual(['time', 'weather']);
    const three = notRiddenOf(['weather', 'time', 'legs'].map((x, i) => trip(`t${i}`, `2026-12-2${i}`, why(x))), TODAY, 91);
    expect(three.top).toBe(null);
  });
  it('lauter verschiedene Gründe sagen nichts über «am häufigsten»', () => {
    const r = notRiddenOf(['weather', 'time', 'legs'].map((x, i) => trip(`t${i}`, `2026-12-2${i}`, why(x))).concat(trip('x', '2026-12-25', why('gear'))), TODAY, 91);
    expect(r.top).toBe(null);
  });
});
