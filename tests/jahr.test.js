// Bereich: Auswerten und Analyse
// «Mein Jahr» (Noah «1-5a» 01.01.2027, docs/decisions/mein-jahr.md): die Rechnung der Seite #/flow/jahr und das neue Jahresziel «Mindestens im Sommermonat».
import { describe, it, expect } from 'vitest';
import { jahrOf, yearsWithRides, startYear, vorschlaege, summerGap, direction, yearEnd } from '../src/lib/jahr/jahr.js';
import { goalsOf, monthKm, summerStand, yearSums, GOALS } from '../src/lib/flow/yeargoals.js';

// erfundene Fahrten: km pro Monat 2026 und ein Vorjahr
const ride = (date, km, gainM = null, extra = {}) => ({ id: `${date}-${km}`, date, km, gainM, ...extra });
const MONTH_KM = [150, 100, 90, 300, 320, 1400, 350, 3, 260, 120, 20, 40];
const rides2026 = MONTH_KM.map((km, i) => ride(`2026-${String(i + 1).padStart(2, '0')}-10`, km, km * 15));
const rides2025 = [ride('2025-05-03', 6000, 90000)];
const acts = [
  { id: 'a1', day: '2026-06-05', km: 395, hm: 10425, movingS: 72000, name: 'Testrunde Jura' },
  { id: 'a2', day: '2026-07-01', km: 120, hm: 1200, movingS: 18000, name: 'Feierabend' },
  { id: 'a3', day: '2025-05-03', km: 6000, hm: 90000, movingS: 360000, name: 'Vorjahr' },
];

describe('Mein Jahr: die Zahlen', () => {
  const y = jahrOf([...rides2026, ...rides2025], acts, '2026', '2027-01-01');
  it('km und Höhenmeter sind die Zahlen der Jahresziele', () => {
    const s = yearSums([...rides2026, ...rides2025], '2026-12-31');
    expect(y.km).toBe(s.km);
    expect(y.hm).toBe(s.hm);
    expect(y.km).toBe(MONTH_KM.reduce((a, b) => a + b, 0));
  });
  it('die Monate sind die zwölf km des Jahres, der stärkste trägt seinen Wert', () => {
    expect(y.months).toEqual(MONTH_KM);
    expect(y.best).toEqual({ month: 6, km: 1400 });
  });
  it('Fahrzeit, längste Fahrt und meiste Höhenmeter kommen aus den Strava-Fahrten des Jahres', () => {
    expect(y.hours).toBe(25);
    expect(y.longest).toMatchObject({ id: 'a1', km: 395, day: '2026-06-05' });
    expect(y.climb).toMatchObject({ id: 'a1', hm: 10425 });
  });
  it('ein laufendes Jahr zählt bis heute', () => {
    expect(yearEnd('2026', '2026-06-30')).toBe('2026-06-30');
    expect(jahrOf(rides2026, acts, '2026', '2026-06-30').km).toBe(150 + 100 + 90 + 300 + 320 + 1400);
    expect(yearEnd('2026', '2027-01-01')).toBe('2026-12-31');
  });
  it('ein Jahr ohne Fahrten ist leer und wirft nichts', () => {
    const e = jahrOf([], [], '2026', '2027-01-01');
    expect(e).toMatchObject({ km: 0, hm: 0, hours: 0, n: 0, best: null, longest: null, climb: null });
  });
});

describe('Mein Jahr: welches Jahr zuerst', () => {
  it('Jahre mit Fahrten, das neuste zuerst', () => {
    expect(yearsWithRides([...rides2026, ...rides2025], acts)).toEqual(['2026', '2025']);
    expect(yearsWithRides([], [])).toEqual([]);
  });
  it('im Januar und Februar das Vorjahr, sonst das laufende', () => {
    expect(startYear('2027-01-01', ['2026', '2025'])).toBe('2026');
    expect(startYear('2027-02-28', ['2027', '2026'])).toBe('2026');
    expect(startYear('2027-03-01', ['2027', '2026'])).toBe('2027');
    expect(startYear('2027-07-01', ['2026'])).toBe('2026');
  });
  it('der Vergleich sagt mehr, weniger oder etwa gleich', () => {
    expect(direction(110, 100)).toBe(1);
    expect(direction(90, 100)).toBe(-1);
    expect(direction(101, 100)).toBe(0);
    expect(direction(5, 0)).toBeNull();
  });
});

describe('Mein Jahr: die Ziel-Vorschläge', () => {
  const y = jahrOf(rides2026, acts, '2026', '2027-01-01');
  const goals = goalsOf(null);
  it('rund über dem, was das Jahr brachte', () => {
    const o = vorschlaege(y, goals);
    expect(o.map((x) => x.key)).toEqual(['km', 'hm', 'min']);
    expect(o[0].of).toBe(3500); // 3153 km: erst 5 % mehr (3310), dann auf 500 gerundet
    expect(o[0].of).toBeGreaterThan(y.km);
    expect(o[1].of).toBeGreaterThan(y.hm);
    expect(o[1].of % 1000).toBe(0);
  });
  it('ein Vorschlag, der schon dein Ziel ist, sagt es', () => {
    const o = vorschlaege(y, { ...goals, km: { on: true, of: vorschlaege(y, goals)[0].of } });
    expect(o[0].same).toBe(true);
    expect(o[0].now).toBe(o[0].of);
  });
  it('die Sommer-Lücke ist der Monat fast ohne Fahren, wenn die anderen gut waren', () => {
    const gap = summerGap(y.months);
    expect(gap).toMatchObject({ month: 8, km: 3 });
    expect(gap.of % 50).toBe(0);
    expect(gap.of).toBeGreaterThanOrEqual(50);
  });
  it('ohne Lücke oder ohne drei Sommermonate kein dritter Vorschlag', () => {
    expect(summerGap([0, 0, 0, 200, 210, 190, 180, 150, 170, 160, 0, 0])).toBeNull(); // alle Sommermonate ähnlich: keine Lücke
    expect(summerGap([0, 0, 0, 300, 0, 0, 0, 0, 0, 0, 0, 0])).toBeNull();
    expect(summerGap(Array(12).fill(200))).toBeNull();
  });
  it('kleine Jahre bieten nichts Unsinniges an', () => {
    const small = jahrOf([ride('2026-05-01', 120, 400)], [], '2026', '2027-01-01');
    expect(vorschlaege(small, goals)).toEqual([]);
  });
});

describe('Das Jahresziel «Mindestens im Sommermonat»', () => {
  it('es gibt es, und ohne Eingabe ist es leer', () => {
    expect(GOALS.map((g) => g.key)).toContain('min');
    expect(goalsOf(null).min).toEqual({ on: true, of: null });
    expect(goalsOf({ min: { on: true, of: 150 } }).min.of).toBe(150);
    expect(goalsOf({ min: { on: false, of: 150.4 } }).min).toEqual({ on: false, of: 150 });
    expect(goalsOf({ km: { of: 5000 } }).min.of).toBeNull();
  });
  it('die Monats-km sind die der Jahreszahl', () => {
    const m = monthKm(rides2026, '2026-12-31');
    expect(m).toEqual(MONTH_KM);
    expect(m.reduce((a, b) => a + b, 0)).toBe(yearSums(rides2026, '2026-12-31').km);
    expect(monthKm(rides2026, '2026-03-15')).toEqual([150, 100, 90, ...Array(9).fill(0)]);
  });
  it('wie das Jahr steht: vergangene Monate zählen, der laufende bleibt offen', () => {
    const months = monthKm(rides2026, '2026-12-31');
    expect(summerStand(months, 150, '2026-12-31')).toEqual({ reached: 5, passed: 7, open: null, missed: [8, 10] });
    // im August noch offen
    const aug = monthKm(rides2026.filter((r) => r.date <= '2026-08-20'), '2026-08-20');
    expect(summerStand(aug, 150, '2026-08-20')).toEqual({ reached: 4, passed: 4, open: { month: 8, km: 3 }, missed: [] });
    // vor dem Sommer
    expect(summerStand(monthKm(rides2026, '2026-03-15'), 150, '2026-03-15')).toEqual({ reached: 0, passed: 0, open: null, missed: [] });
  });
});
