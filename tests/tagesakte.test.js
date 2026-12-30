// Bereich: Auswerten und Analyse
// «Tagesakte» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 2): akte.js setzt einen Tag aus den bestehenden Stellen zusammen. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { akteOf, bodyOf, BODY_KEYS } from '../src/lib/tagesakte/akte.js';
import { dayTable } from '../src/lib/messwerte.js';

const TODAY = '2026-12-29';
const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
// 60 Tage Uhr: Ruhepuls 50 bis 54, ein Ausreisser vor 3 Tagen
const health = () => {
  const out = [];
  for (let i = 1; i <= 60; i++) out.push({ date: addDays(TODAY, -i), restingHr: i === 3 ? 66 : 50 + (i % 5), hrvMs: 40 + (i % 7), steps: 8000 + i, azm: 30, sleep: { asleepMin: 420 + (i % 4) * 10 } });
  return out;
};

describe('Tagesakte', () => {
  it('der Koerper eines Tages hat Wert und uebliche Spanne, Ausreisser steht ueber der Spanne', () => {
    const table = dayTable({ health: health() });
    const body = bodyOf(table, addDays(TODAY, -3), TODAY);
    const rhr = body.find((b) => b.key === 'rhr');
    expect(rhr.value).toBe(66);
    expect(rhr.place).toBe('above');
    expect(rhr.usual.lo).toBeLessThan(rhr.usual.hi);
    expect(body.map((b) => b.key)).toEqual(BODY_KEYS.filter((k) => body.some((b) => b.key === k)));
    // Schritte und Zonenminuten haben keine Spanne
    expect(body.find((b) => b.key === 'steps').usual).toBeNull();
  });

  it('ein Tag ohne Daten ist leer, ein kommender Tag ist ein kommender Tag', () => {
    const a = akteOf({ day: addDays(TODAY, -100), today: TODAY });
    expect(a.empty).toBe(true);
    const f = akteOf({ day: addDays(TODAY, 1), today: TODAY, health: health() });
    expect(f.future).toBe(true);
    expect(f.empty).toBe(true);
  });

  it('Aktivitaeten, Haken, Antworten, Wetter und Ruhe-Vorschlag des Tages kommen zusammen; Fahrten stehen nicht doppelt bei den Antworten', () => {
    const day = addDays(TODAY, -2);
    const rows = [
      { id: 'a1', day, time: '08:10', actId: 'velo' },
      { id: 'a2', day: addDays(TODAY, -5), time: '08:10', actId: 'velo' },
    ];
    const log = [
      { id: 'l1', day, actId: 'velo' },
      { id: 'l2', day, actId: 'yoga' },
      { id: 'l3', day, actId: 'yoga' },
    ];
    const answers = [
      { id: 'q2', qid: 'spass.stimmung', day, at: `${day}T20:10`, kind: 'scale', value: 8 },
      { id: 'q1', qid: 'erholung.schlaf', day, at: `${day}T08:10`, kind: 'scale', value: 6 },
      { id: 'r1', qid: 'tour', day, at: `${day}T12:00`, kind: 'ride', value: 40 },
      { id: 'q3', qid: 'spass.stimmung', day: addDays(day, -1), at: '', kind: 'scale', value: 3 },
    ];
    const a = akteOf({
      day,
      today: TODAY,
      rows,
      health: health(),
      log,
      answers,
      weather: { [day]: { tmax: 7.4, rainMm: 0, sunH: 3.2 } },
      outdoor: { [day]: 75 },
      ruhe: { days: [{ day, kind: 'night', ex: null, helped: 'yes' }] },
    });
    expect(a.empty).toBe(false);
    expect(a.moved.map((r) => r.id)).toEqual(['a1']);
    // «velo» steht schon in der Zeile der Aktivitaet, «yoga» nur einmal als Haken
    expect(a.ticked).toEqual(['yoga']);
    expect(a.felt.map((r) => r.id)).toEqual(['q1', 'q2']);
    expect(a.weather.tmax).toBe(7.4);
    expect(a.outdoorMin).toBe(75);
    expect(a.said).toMatchObject({ kind: 'night', helped: 'yes' });
  });
});
