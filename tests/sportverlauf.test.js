// Bereich: Auswerten und Analyse
import { describe, it, expect } from 'vitest';
import { wattPerBeat, calmRides, efficiencyMonths, efficiencyChange, driftSummary } from '../src/lib/flow/sportverlauf.js';
import { pulsAnstieg, anstiegPct } from '../src/lib/flow/einheitfakten.js';

const ride = (day, w, hr, movingS = 3600, extra = {}) => ({ day, wAvg: w, hrAvg: hr, movingS, ...extra });

describe('Watt pro Herzschlag (ruhige Fahrten)', () => {
  it('rechnet nur Fahrten mit Leistung und Puls, ab 30 Minuten, bis Ende Zone 2', () => {
    expect(wattPerBeat(ride('2026-10-01', 180, 120), 130)).toBeCloseTo(1.5);
    expect(wattPerBeat(ride('2026-10-01', 180, 135), 130)).toBeNull(); // zu hart
    expect(wattPerBeat(ride('2026-10-01', 180, 120, 1200), 130)).toBeNull(); // zu kurz
    expect(wattPerBeat(ride('2026-10-01', 0, 120), 130)).toBeNull();
    expect(wattPerBeat(ride('2026-10-01', 180, null), 130)).toBeNull();
  });
  it('Monat für Monat die Mitte, Fahrten ohne Wert zählen nie als 0', () => {
    const rows = [ride('2026-09-02', 150, 100), ride('2026-09-20', 160, 100), ride('2026-09-25', 170, 100), ride('2026-10-03', 140, 100), ride('2026-10-04', 0, 100)];
    expect(efficiencyMonths(rows, 130)).toEqual([{ month: '2026-09', n: 3, v: 1.6 }, { month: '2026-10', n: 1, v: 1.4 }]);
  });
  it('vergleicht die letzten 90 Tage mit den 90 davor, nur mit je 3 Fahrten', () => {
    const rows = [
      ...['2026-06-10', '2026-06-20', '2026-07-05'].map((d) => ride(d, 140, 100)),
      ...['2026-09-10', '2026-10-10', '2026-11-05'].map((d) => ride(d, 150, 100)),
    ];
    expect(efficiencyChange(rows, 130, '2026-12-01')).toMatchObject({ now: 1.5, before: 1.4, pct: 7, nNow: 3, nBefore: 3 });
    expect(efficiencyChange(rows.slice(1), 130, '2026-12-01')).toBeNull();
  });
  it('ordnet die Fahrten nach Tag', () => {
    expect(calmRides([ride('2026-10-05', 150, 100), ride('2026-10-01', 150, 100)], 130).map((r) => r.day)).toEqual(['2026-10-01', '2026-10-05']);
  });
});

describe('Pulsanstieg bei langen Fahrten über Monate', () => {
  const halves = (h1, h2, w = 150) => ({ halves: [{ s: 2400, hr: h1, w }, { s: 2400, hr: h2, w }] });
  it('anstiegPct gibt auch einen kleinen Anstieg, pulsAnstieg lässt ihn weg', () => {
    expect(anstiegPct(halves(130, 131))).toMatchObject({ pct: 1 });
    expect(pulsAnstieg(halves(130, 131))).toBeNull();
    expect(pulsAnstieg(halves(130, 138))).toMatchObject({ pct: 6 });
  });
  it('fasst die langen Fahrten der letzten 180 Tage zusammen, erst ab 3', () => {
    const rows = [
      { day: '2026-11-01', ...halves(130, 139) },
      { day: '2026-11-10', ...halves(130, 131) },
      { day: '2026-11-20', ...halves(130, 136) },
      { day: '2026-11-25', halves: [{ s: 600, hr: 130 }, { s: 600, hr: 150 }] }, // zu kurz
      { day: '2025-01-01', ...halves(130, 150) }, // zu alt
    ];
    expect(driftSummary(rows, '2026-12-01')).toEqual({ n: 3, rose: 2, mean: 5 });
    expect(driftSummary(rows.slice(0, 2), '2026-12-01')).toBeNull();
  });
});
