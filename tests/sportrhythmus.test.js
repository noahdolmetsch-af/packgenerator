// Bereich: Auswerten und Analyse
// «Rhythmus einer Sportart» (Klicktest 21.12.2026 B2): src/lib/flow/sportrhythmus.js. Fiktive Einheiten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { rhythmOf, RHYTHM_MIN } from '../src/lib/flow/sportrhythmus.js';

const TODAY = '2026-12-21'; // Montag
const u = (day) => ({ day });

describe('rhythmOf', () => {
  it('braucht mindestens drei Einheiten', () => {
    expect(RHYTHM_MIN).toBe(3);
    expect(rhythmOf([u('2026-12-20'), u('2026-12-18')], TODAY)).toBeNull();
  });
  it('rechnet Abstand, Wochen in Folge und Wochentage', () => {
    // Montag 14.12., Donnerstag 17.12., Samstag 19.12., Montag 07.12.: Wochen 07.12., 14.12. (diese Woche noch leer)
    const r = rhythmOf([u('2026-12-14'), u('2026-12-17'), u('2026-12-19'), u('2026-12-07')], TODAY);
    expect(r.n).toBe(4);
    expect(r.activeWeeks).toBe(2);
    expect(r.streak).toBe(2); // diese Woche hat noch keine, die Serie der letzten zwei Wochen läuft weiter
    expect(r.bestStreak).toBe(2);
    expect(r.byDay).toEqual([2, 0, 0, 1, 0, 1, 0]);
    expect(r.topDay).toBe(0);
    expect(r.gapDays).toBe(3); // Abstände 7, 3, 2 → Mitte 3
    expect(r.perWeek).toBe(0.2);
  });
  it('eine Lücke von einer Woche bricht die Serie', () => {
    const r = rhythmOf([u('2026-12-14'), u('2026-12-15'), u('2026-11-30'), u('2026-12-01')], TODAY);
    expect(r.streak).toBe(1);
    expect(r.bestStreak).toBe(1);
  });
  it('Einheiten älter als 26 Wochen zählen nicht', () => {
    expect(rhythmOf([u('2026-12-14'), u('2026-12-15'), u('2026-12-16'), u('2025-01-01')], TODAY).n).toBe(3);
  });
});
