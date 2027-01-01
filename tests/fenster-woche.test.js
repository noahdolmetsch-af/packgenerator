// Bereich: Heute
// «Fenster der Woche» (Noah «1-5a» 01.01.2027, Idee C): die Rechnung hinter der zugeklappten Zeile auf Heute. Reine Funktionen, erfundene Zahlen.
import { describe, it, expect } from 'vitest';
import { kmOf, hoursFor, tripDays, plannedMins, quietDays, offers, nearest, duLine, weekLine, closedLine, MAX_COST, FULL_MINS } from '../src/lib/fenster/rechnen.js';

const TODAY = '2027-01-06'; // Mittwoch
const day = (date, cost, extra = {}) => ({ date, start: Date.parse(`${date}T09:00:00Z`), end: Date.parse(`${date}T13:00:00Z`), cost, line: { tmin: 4, tmax: 8, rainMm: 0 }, warnings: [], ...extra });
const WEEK = [day('2027-01-06', 2), day('2027-01-07', 5), day('2027-01-08', 1), day('2027-01-09', 0.8), day('2027-01-10', 1.2), day('2027-01-11', 4), day('2027-01-12', 2)];

describe('Fenster der Woche: Länge der Runde', () => {
  it('ohne genug lange Fahrten gilt die Standardlänge', () => {
    expect(kmOf([], TODAY)).toBe(60);
    expect(kmOf([{ date: '2026-12-20', km: 70 }, { date: '2026-12-21', km: 75 }], TODAY)).toBe(60);
  });
  it('sonst die nächste Länge zur Mitte deiner längeren Fahrten der letzten 90 Tage', () => {
    const rides = [85, 90, 95, 100].map((km, i) => ({ date: `2026-12-${10 + i}`, km }));
    expect(kmOf(rides, TODAY)).toBe(100);
    // kurze Fahrten und alte Fahrten zählen nicht
    expect(kmOf([...rides, { date: '2026-12-15', km: 10 }, { date: '2026-06-01', km: 40 }], TODAY)).toBe(100);
  });
  it('die Stunden sind ganz und mindestens 1', () => {
    expect(hoursFor(5, 0, null)).toBe(1);
    expect(hoursFor(60, 700, { kmh: 22, climbMh: 600 })).toBe(Math.ceil(60 / 22 + 700 / 600 - 0.01));
  });
});

describe('Fenster der Woche: wer einen Tag belegt', () => {
  it('eine Tour belegt alle ihre Tage, eine übersprungene keinen', () => {
    const d = tripDays([{ startDate: '2027-01-08', days: 2 }, { startDate: '2027-01-12', skipped: true }]);
    expect([...d].sort()).toEqual(['2027-01-08', '2027-01-09']);
  });
  it('Plan: Minuten je Tag, freie Tage des Plans zählen nicht', () => {
    const s = [{ day: '2027-01-09', mins: 90 }, { day: '2027-01-09', mins: 45 }, { day: '2027-01-10', rest: true, mins: 0 }];
    expect(plannedMins(s, '2027-01-09')).toBe(135);
    expect(plannedMins(s, '2027-01-10')).toBe(0);
  });
  it('ruhige Tage: nach einer langen Fahrt so viele Tage, wie dein Körper brauchte, und heute bei müder Antwort', () => {
    const q = quietDays({ today: TODAY, need: { days: 2, source: 'body' }, ridden: ['2027-01-05'], level: 'easy' });
    expect([...q].sort()).toEqual(['2027-01-06', '2027-01-07']);
    expect(quietDays({ today: TODAY, level: 'normal' }).size).toBe(0);
    // eine lange geplante Einheit zählt wie eine gefahrene
    expect(quietDays({ today: TODAY, need: { days: 1 }, sessions: [{ day: '2027-01-08', mins: 240 }] }).has('2027-01-09')).toBe(true);
  });
});

describe('Fenster der Woche: der beste Tag', () => {
  it('nimmt den Tag mit dem besten Fenster und lässt schlechte Tage weg', () => {
    const list = offers({ days: WEEK, today: TODAY });
    expect(list[0].day).toBe('2027-01-09');
    expect(list.map((x) => x.day)).not.toContain('2027-01-07'); // Regen
    expect(list.map((x) => x.day)).not.toContain('2027-01-11');
    expect(list.every((x) => x.cost <= MAX_COST)).toBe(true);
  });
  it('lässt Tage mit einer Tour, einer vollen Einheit oder einem ruhigen Tag weg', () => {
    const list = offers({
      days: WEEK,
      today: TODAY,
      trips: [{ startDate: '2027-01-09', days: 1 }],
      sessions: [{ day: '2027-01-10', mins: FULL_MINS }],
      quiet: new Set(['2027-01-08']),
    });
    expect(list.map((x) => x.day)).toEqual(['2027-01-06', '2027-01-12']);
  });
  it('eine kurze Einheit lässt den Tag offen, ein freier Tag und dein langer Wochentag zählen etwas', () => {
    const a = offers({ days: [day('2027-01-09', 1), day('2027-01-10', 1)], today: TODAY, sessions: [{ day: '2027-01-09', mins: 45 }] });
    expect(a.map((x) => x.day)).toEqual(['2027-01-10', '2027-01-09']); // 10. ist frei: vorn
    const b = offers({ days: [day('2027-01-09', 1), day('2027-01-10', 1)], today: TODAY, ideal: { long: 6 } }); // Sonntag = 6
    expect(b[0].day).toBe('2027-01-10');
    expect(b[0].ideal).toBe(true);
  });
  it('Tage ausserhalb der sieben und vergangene Tage kommen nicht vor', () => {
    expect(offers({ days: [day('2027-01-05', 0), day('2027-01-13', 0)], today: TODAY })).toEqual([]);
  });
  it('wenn nichts passt: der Tag mit dem besten Wetter als «am ehesten»', () => {
    const bad = [day('2027-01-07', 6), day('2027-01-08', 4.5), day('2027-01-09', 7)];
    expect(offers({ days: bad, today: TODAY })).toEqual([]);
    expect(nearest(bad, TODAY).day).toBe('2027-01-08');
    expect(nearest([], TODAY)).toBeNull();
  });
});

describe('Fenster der Woche: die Zeilen', () => {
  it('Du: müde, erholt, oder später mit Zeit; ohne Zahlen nichts', () => {
    expect(duLine({ day: TODAY, today: TODAY, level: 'rest' })).toEqual({ key: 'tired' });
    expect(duLine({ day: '2027-01-07', today: TODAY, level: 'hard' })).toEqual({ key: 'ready' });
    expect(duLine({ day: '2027-01-09', today: TODAY, level: 'hard', ridden: ['2027-01-05'] })).toEqual({ key: 'time', days: 0 });
    expect(duLine({ day: '2027-01-09', today: TODAY, level: 'hard' })).toBeNull();
    expect(duLine({ day: '2027-01-07', today: TODAY })).toBeNull();
  });
  it('Woche: lange Fahrten bis zum Vortag, Plan frei oder belegt', () => {
    const w = weekLine({ day: '2027-01-09', monday: '2027-01-04', ridden: ['2027-01-05', '2027-01-09'], sessions: [{ day: '2027-01-09', mins: 60 }, { day: '2027-01-07', mins: 200 }] });
    expect(w).toEqual({ long: 2, last: '2027-01-07', plan: 'unit', mins: 60 });
    expect(weekLine({ day: '2027-01-09', monday: '2027-01-04' })).toEqual({ long: 0, last: null, plan: 'free', mins: 0 });
  });
  it('die geschlossene Zeile: nichts ohne Wetter, sonst Tag oder «keiner»', () => {
    expect(closedLine({ core: null })).toBeNull();
    expect(closedLine({ core: {}, best: { day: '2027-01-09' } })).toEqual({ key: 'day', day: '2027-01-09' });
    expect(closedLine({ core: {}, near: { day: '2027-01-10' } })).toEqual({ key: 'none', day: '2027-01-10' });
    expect(closedLine({ core: {} })).toEqual({ key: 'none' });
  });
});
