// Bereich: Rennen
// Widersprüche-Jagd Runde 4 (28.12.2026): «Save for day {n}» in race mode never counts past the last day of the race
// (a race of 2025 opened in 2026 said «day 556»).
import { describe, it, expect } from 'vitest';
import { stageOf } from '../src/lib/race/ride-lib.js';

const at = (iso) => Date.parse(`${iso}T12:00:00Z`);

describe('stageOf', () => {
  it('counts the days from the start', () => {
    expect(stageOf(at('2026-06-12'), at('2026-06-12'))).toBe(1);
    expect(stageOf(at('2026-06-12'), at('2026-06-14'))).toBe(3);
  });
  it('is 1 before the start and without a start', () => {
    expect(stageOf(at('2026-06-12'), at('2026-06-01'))).toBe(1);
    expect(stageOf(null, at('2026-06-01'))).toBe(1);
  });
  it('stops at the last day of the race', () => {
    expect(stageOf(at('2025-06-21'), at('2026-12-28'), 5)).toBe(5);
    expect(stageOf(at('2026-06-12'), at('2026-06-20'), 10)).toBe(9);
    expect(stageOf(at('2026-06-12'), at('2026-06-30'), undefined)).toBe(19);
  });
});
