// Bereich: Auswerten und Analyse
import { describe, it, expect } from 'vitest';
import { normalRange, NORMAL_MIN } from '../src/lib/flow/sportverlauf.js';

const day = (n) => new Date(Date.UTC(2026, 11, 9 - n, 12)).toISOString().slice(0, 10);
const row = (n, min, hr, w) => ({ day: day(n), movingS: min * 60, hrAvg: hr, wAvg: w });
const TODAY = '2026-12-09';

describe('Normalbereich einer Sportart', () => {
  it('braucht mindestens 8 frühere Einheiten und gibt sonst nichts', () => {
    const few = Array.from({ length: NORMAL_MIN }, (_, i) => row(i + 3, 60, 120, 150));
    expect(normalRange(few, TODAY)).toBeNull();
  });

  it('nimmt die mittlere Hälfte und ordnet die neueste Einheit ein', () => {
    // 12 frühere Einheiten: 40..95 Min, Puls 110..132, Leistung 120..175
    const base = Array.from({ length: 12 }, (_, i) => row(i + 10, 40 + i * 5, 110 + i * 2, 120 + i * 5));
    const r = normalRange([...base, row(1, 180, 128, 140)], TODAY);
    expect(r.n).toBe(12);
    expect(r.dur.lo).toBe(55);
    expect(r.dur.hi).toBe(80);
    expect(r.hr).toMatchObject({ lo: 116, hi: 127 });
    expect(r.last.dur).toBe('high');
    expect(r.last.hr).toBe('high');
    expect(r.last.w).toBe('in');
    expect(r.last.durMin).toBe(180);
  });

  it('lässt Werte weg, die zu wenige Einheiten kennen (Puls nur bei 5 von 13)', () => {
    const base = Array.from({ length: 12 }, (_, i) => row(i + 10, 40 + i * 5, i < 5 ? 120 + i : null, null));
    const r = normalRange([...base, row(1, 50, 120, null)], TODAY);
    expect(r.dur).toBeTruthy();
    expect(r.hr).toBeUndefined();
    expect(r.w).toBeUndefined();
  });

  it('zählt nur die letzten 12 Monate', () => {
    const old = Array.from({ length: 20 }, (_, i) => row(400 + i, 300, 150, 200));
    const base = Array.from({ length: 9 }, (_, i) => row(i + 10, 60 + i, 120, 150));
    const r = normalRange([...old, ...base, row(1, 61, 120, 150)], TODAY);
    expect(r.n).toBe(9);
    expect(r.dur.hi).toBeLessThan(80);
  });

  it('gibt null zurück, wenn alle Werte gleich sind (keine Spanne)', () => {
    const same = Array.from({ length: 12 }, (_, i) => ({ day: day(i + 2), movingS: 3600 }));
    expect(normalRange(same, TODAY)).toBeNull();
  });
});
