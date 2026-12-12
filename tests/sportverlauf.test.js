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

import { paceAtBand, paceHalves, seasonOf, seasonTotals } from '../src/lib/flow/sportverlauf.js';

describe('Laufen: Tempo bei ruhigem Puls', () => {
  const run = (day, hr, km, movingS) => ({ day, hrAvg: hr, km, movingS, type: 'Run' });
  it('zählt nur Läufe mit Puls im Band, Strecke und mindestens 10 Minuten', () => {
    expect(paceAtBand(run('2026-05-01', 140, 8, 2880))).toBe(360);
    expect(paceAtBand(run('2026-05-01', 160, 8, 2880))).toBeNull();
    expect(paceAtBand(run('2026-05-01', 140, 8, 300))).toBeNull();
    expect(paceAtBand(run('2026-05-01', 140, 0, 2880))).toBeNull();
    expect(paceAtBand(run('2026-05-01', null, 8, 2880))).toBeNull();
  });
  it('Halbjahr für Halbjahr, erst ab 3 Läufen', () => {
    const rows = [run('2026-01-05', 140, 8, 2880), run('2026-02-05', 140, 8, 2800), run('2026-03-05', 145, 8, 2960), run('2026-08-05', 140, 8, 2880), run('2026-09-05', 140, 8, 2880)];
    expect(paceHalves(rows)).toEqual([{ key: '2026-H1', year: 2026, half: 1, n: 3, v: 360 }]);
  });
});

describe('Skitour: Höhenmeter je Saison', () => {
  it('die Saison läuft von Juli bis Juni', () => {
    expect(seasonOf('2026-01-10')).toBe('2025/26');
    expect(seasonOf('2025-12-10')).toBe('2025/26');
    expect(seasonOf('2026-07-01')).toBe('2026/27');
  });
  it('summiert Touren mit Höhenmetern je Saison, nichts anderes', () => {
    const rows = [
      { day: '2025-12-10', type: 'BackcountrySki', hm: 800, km: 9.5 },
      { day: '2026-01-10', type: 'BackcountrySki', hm: 1000, km: 12 },
      { day: '2026-01-11', type: 'Ride', hm: 500, km: 30 },
      { day: '2026-02-01', type: 'BackcountrySki', hm: 0, km: 5 },
      { day: '2024-03-01', type: 'NordicSki', hm: 300, km: 10 },
    ];
    expect(seasonTotals(rows)).toEqual([{ season: '2023/24', n: 1, hm: 300, km: 10 }, { season: '2025/26', n: 2, hm: 1800, km: 21.5 }]);
  });
});
