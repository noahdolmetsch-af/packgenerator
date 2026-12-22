// Bereich: Auswerten und Analyse
// «Ziel anpassen?» (Noah «3c» 21.12.2026, Klicktest C3): src/lib/flow/zielabstand.js. Reine Zahlen.
import { describe, it, expect } from 'vitest';
import { goalGap, GAP_MIN_WEEKS } from '../src/lib/flow/zielabstand.js';

describe('goalGap', () => {
  it('sagt «low», wenn der Mittelwert weit unter dem Ziel liegt (Meditation 7 gegen 0,5)', () => {
    expect(goalGap({ goal: 7, perWeek: 0.5, weeks: 26, n: 13 })).toEqual({ kind: 'low', goal: 7, perWeek: 0.5 });
  });
  it('sagt «high» ab dem Doppelten mit mindestens zwei Einheiten', () => {
    expect(goalGap({ goal: 2, perWeek: 4, weeks: 20, n: 80 })?.kind).toBe('high');
    expect(goalGap({ goal: 1, perWeek: 2, weeks: 8, n: 1 })).toBeNull();
  });
  it('schweigt bei nahem Abstand, zu kurzem Fenster und ohne Ziel', () => {
    expect(goalGap({ goal: 3, perWeek: 2, weeks: 26, n: 52 })).toBeNull();
    expect(goalGap({ goal: 3, perWeek: 3.9, weeks: 26, n: 100 })).toBeNull();
    expect(GAP_MIN_WEEKS).toBe(8);
    expect(goalGap({ goal: 7, perWeek: 0, weeks: 7, n: 0 })).toBeNull();
    expect(goalGap({ goal: 7, perWeek: 0, weeks: 26, n: 0 })).toBeNull(); // nie abgehakt: noch nicht angefangen
    expect(goalGap({ goal: null, perWeek: 0, weeks: 26, n: 0 })).toBeNull();
    expect(goalGap({ goal: 0, perWeek: 5, weeks: 26, n: 130 })).toBeNull();
    expect(goalGap({})).toBeNull();
  });
  it('die Grenze bei 40 % zählt noch mit', () => {
    expect(goalGap({ goal: 5, perWeek: 2, weeks: 26, n: 52 })?.kind).toBe('low');
    expect(goalGap({ goal: 5, perWeek: 2.1, weeks: 26, n: 55 })).toBeNull();
  });
});
