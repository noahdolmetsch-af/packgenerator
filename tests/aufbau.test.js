// Bereich: Training, Woche und Challenge
// «Aufbau bis zum Rennen»: rueckwaerts vom Rennen rechnen, vorwaerts gegen das pruefen, was man heute traint.
import { describe, it, expect } from 'vitest';
import { aufbau, raceWeeks, currentLevel, taperWeeks, RAMP } from '../src/lib/training/aufbau.js';

// Montag 2026-12-07; Rennen am Sonntag in 12 Wochen: 2027-02-28 (Woche ab Montag 2027-02-22)
const TODAY = '2026-12-07';
const RACE = '2027-02-28';

describe('Aufbau bis zum Rennen', () => {
  it('zaehlt die Wochen von heute bis zur Rennwoche', () => {
    const w = raceWeeks(TODAY, RACE);
    expect(w).toHaveLength(12);
    expect(w[0]).toBe('2026-12-07');
    expect(w.at(-1)).toBe('2027-02-22');
    expect(raceWeeks(TODAY, TODAY)).toEqual([]);
    expect(raceWeeks(TODAY, '')).toEqual([]);
  });
  it('mittelt die letzten vier Wochen', () => {
    expect(currentLevel([])).toBe(0);
    expect(currentLevel([4, 6, 8, 10, 12])).toBe(9); // nur die letzten vier
    expect(currentLevel([5, 'x', 7])).toBe(6);
  });
  it('Ausdauer: je laenger das Rennen, desto laenger das Tapering', () => {
    expect(taperWeeks(100)).toBe(1);
    expect(taperWeeks(400)).toBe(2);
    expect(taperWeeks(1000)).toBe(3);
    expect(taperWeeks(null)).toBe(2);
  });
  it('baut von hinten: Rennwoche, Tapering, Spitze, davor jede Woche etwas weniger', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 12, current: 12, km: 400 });
    expect(p.weeks).toHaveLength(12);
    const kinds = p.weeks.map((x) => x.kind);
    expect(kinds.slice(-4)).toEqual(['peak', 'taper', 'taper', 'race']);
    expect(p.weeks.at(-1).hours).toBe(5); // 40 % von 12 = 4,8, auf halbe Stunden gerundet
  });
  it('die Spitze ist die hoechste Woche, und jede vierte Woche vor ihr ist leichter', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 12, current: 10, km: 400 });
    const build = p.weeks.filter((x) => x.kind !== 'taper' && x.kind !== 'race');
    const peak = build.at(-1);
    expect(peak.kind).toBe('peak');
    expect(peak.hours).toBe(Math.max(...p.weeks.map((x) => x.hours)));
    const easy = p.weeks.filter((x) => x.kind === 'easy');
    expect(easy.length).toBeGreaterThan(0);
    // eine leichte Woche liegt nie direkt vor der Spitze
    expect(p.weeks[p.weeks.length - 5].kind).not.toBe('easy'); // die Woche vor der Spitze (Spitze, zwei Tapering, Rennwoche folgen)
  });
  it('kein Schritt ueber der Rampe: eine Aufbauwoche waechst hoechstens um 8 Prozent (plus Rundung)', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 12, current: 8, km: 400 });
    const up = (x) => x.kind === 'build' || x.kind === 'peak';
    for (let i = 1; i < p.weeks.length; i++) if (up(p.weeks[i]) && up(p.weeks[i - 1])) expect(p.weeks[i].hours).toBeLessThanOrEqual(p.weeks[i - 1].hours * (1 + RAMP) + 0.5 + 1e-9);
  });
  it('wer schon auf der Spitze traint, wird nicht zurueckgeschickt', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 12, current: 12, km: 400 });
    for (const w of p.weeks.filter((x) => x.kind === 'build' || x.kind === 'peak')) expect(w.hours).toBe(12);
  });
  it('wer schon viel traint: bereit', () => {
    expect(aufbau({ today: TODAY, race: RACE, peak: 10, current: 14, km: 400 }).verdict).toBe('ready');
  });
  it('wer wenig traint, aber genug Wochen hat: es geht auf, mit Zulegen', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 12, current: 6, km: 400 });
    expect(p.verdict).toBe('steady');
    expect(p.peakHours).toBe(12);
  });
  it('zu wenig Wochen: die Spitze bleibt unter dem Wunsch und der Plan sagt es', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 20, current: 5, km: 400 });
    expect(p.verdict).toBe('short');
    expect(p.peakHours).toBeLessThan(20);
    // das Tapering haengt an der Spitze, die man wirklich erreicht, nicht am Wunsch
    const peak = p.weeks.find((x) => x.kind === 'peak').hours;
    const taper = p.weeks.filter((x) => x.kind === 'taper');
    expect(taper.every((x) => x.hours <= peak)).toBe(true);
  });
  it('zu spaet: nur Tapering und Rennwoche', () => {
    const p = aufbau({ today: '2027-02-15', race: RACE, peak: 12, current: 6, km: 400 }); // Rennwoche + eine Woche davor
    expect(p.verdict).toBe('late');
    expect(p.weeks.map((x) => x.kind)).toEqual(['taper', 'race']);
  });
  it('kein Renntag nach heute: nichts', () => {
    expect(aufbau({ today: TODAY, race: '2026-12-01', peak: 12 }).verdict).toBe('none');
    expect(aufbau({ today: TODAY, race: RACE, peak: 0 }).weeks).toEqual([]);
  });
  it('ohne bekannte Stunden haelt nichts den Plan zurueck', () => {
    const p = aufbau({ today: TODAY, race: RACE, peak: 12, current: 0, km: 400 });
    expect(p.peakHours).toBe(12);
    expect(p.verdict).toBe('ready');
  });
});
