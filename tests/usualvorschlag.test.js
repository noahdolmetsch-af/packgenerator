// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { usualSuggestions, ownEntries } from '../src/lib/flow/usualvorschlag.js';

const gym = { id: 'gym', name: 'Gym', ring: 'move' };
const cold = { id: 'cold', name: 'Kaltwasser', ring: 'rest' };
const tick = (actId, i, min, extra = {}) => ({ id: `${actId}${i}`, actId, day: `2026-12-0${i}`, at: `2026-12-0${i}T18:00:00`, min, ...extra });

describe('Übliche Dauer aus deinen Einträgen', () => {
  it('schlägt die Mitte der eigenen Einträge vor, auf 5 Minuten gerundet', () => {
    const log = [40, 35, 45, 40, 38].map((m, i) => tick('gym', i + 1, m));
    expect(usualSuggestions(log, [gym], {})).toEqual([{ actId: 'gym', min: 40, n: 5, now: 60 }]);
  });
  it('zählt nur eigene Einträge: nie Strava, Uhr oder automatisch', () => {
    const log = [tick('gym', 1, 40), tick('gym', 2, 40, { via: 'strava' }), tick('gym', 3, 40, { via: 'fitbit' }), tick('gym', 4, 40, { auto: true }), tick('gym', 5, 0)];
    expect(ownEntries(log, 'gym')).toHaveLength(1);
    expect(usualSuggestions(log, [gym], {})).toEqual([]);
  });
  it('kommt erst ab 4 Einträgen und nur bei echtem Unterschied', () => {
    expect(usualSuggestions([40, 40, 40].map((m, i) => tick('gym', i + 1, m)), [gym], {})).toEqual([]);
    expect(usualSuggestions([60, 60, 55, 65].map((m, i) => tick('gym', i + 1, m)), [gym], {})).toEqual([]);
  });
  it('Dein eigener Wert zählt als Vergleich; «Nur abhaken» bekommt nie einen Vorschlag', () => {
    const log = [40, 40, 40, 40].map((m, i) => tick('gym', i + 1, m));
    expect(usualSuggestions(log, [gym], { gym: 40 })).toEqual([]);
    expect(usualSuggestions(log, [gym], { gym: 'only' })).toEqual([]);
    expect(usualSuggestions([20, 20, 20, 20].map((m, i) => tick('cold', i + 1, m)), [cold], {})).toEqual([]);
  });
  it('nur die letzten 12 Einträge zählen, damit eine neue Gewohnheit sichtbar wird', () => {
    const old = Array.from({ length: 12 }, (_, i) => ({ ...tick('gym', 1, 60), id: `o${i}`, at: `2026-11-${10 + i}T18:00:00` }));
    const recent = [30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30].map((m, i) => ({ ...tick('gym', 1, m), id: `r${i}`, at: `2026-12-${10 + i}T18:00:00` }));
    expect(usualSuggestions([...old, ...recent], [gym], { gym: 60 })[0]).toMatchObject({ min: 30, n: 12 });
  });
});
