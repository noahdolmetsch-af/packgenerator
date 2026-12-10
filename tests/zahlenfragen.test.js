// Bereich: Suche und Finden
// «Frag deine Daten» (Noah 10.12.2026): feste Fragen zu Wochenstunden, Schlaf, Ruhepuls und HFV, und die Zahlenliste fuer Gemini.
// Erfundene Daten. Die Zahlen kommen aus der gemeinsamen Wochenrechnung und der gemeinsamen Tabelle der Koerperwerte.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { zahlenKind, asksZahlen, zahlenAnswer, zahlenListe, zahlenOf, LIST_MAX } from '../src/lib/assistent/zahlenfragen.js';
import { answerFor } from '../src/lib/assistent/answers.js';
import { dayTable } from '../src/lib/messwerte.js';
import { shiftDay } from '../src/lib/training.js';

const TODAY = '2026-12-10'; // a Thursday; its Monday is 2026-12-07

/** A week data with ticks of an invented activity: `min` minutes on each given day. */
function weekData(ticks = []) {
  const flowActs = [{ id: 'gym', name: 'Gym', ring: 'move', goals: [], perTap: 1, order: 0 }];
  const log = ticks.map(([day, min], i) => ({ id: `fl-${i}`, actId: 'gym', day, at: `${day}T08:00:00.000Z`, n: 1, min }));
  return { acts: [], flowActs, log, sessions: [], planner: {}, health: [], declined: [], value: null, usual: {}, rows: [] };
}
const healthDays = (from, n, f) => Array.from({ length: n }, (_, i) => {
  const r = f(i);
  return { date: shiftDay(from, i), ...(r.sleep != null ? { sleep: { asleepMin: r.sleep } } : {}), ...(r.rhr != null ? { restingHr: r.rhr } : {}), ...(r.hrv != null ? { hrvMs: r.hrv } : {}) };
});
function zahlen({ ticks = [], health = [] } = {}) {
  return { today: TODAY, week: weekData(ticks), table: dayTable({ health }) };
}

describe('which question', () => {
  it('the four kinds, and nothing else', () => {
    expect(zahlenKind('wie viele stunden habe ich diese woche trainiert')).toBe('hours');
    expect(zahlenKind('wie viel training diese woche')).toBe('hours');
    expect(zahlenKind('wie habe ich geschlafen')).toBe('sleep');
    expect(zahlenKind('wie ist mein ruhepuls')).toBe('rhr');
    expect(zahlenKind('wie ist meine hfv')).toBe('hrv');
    expect(zahlenKind('wie viele naechte habe ich draussen geschlafen')).toBeNull(); // that is the nights question of luecken.js
    expect(zahlenKind('wie viel kostet die kette')).toBeNull();
    expect(asksZahlen('Wie viele Stunden habe ich diese Woche trainiert?')).toBe(true);
  });
});

describe('the numbers come from the shared places', () => {
  it('the hours of this week and of the last one', () => {
    const z = zahlen({ ticks: [['2026-12-07', 60], ['2026-12-09', 30], ['2026-11-30', 45]] });
    const n = zahlenOf(z);
    expect(Math.round(n.thisWeek.secs / 60)).toBe(90);
    expect(Math.round(n.lastWeek.secs / 60)).toBe(45);
    const a = zahlenAnswer('wie viele stunden habe ich diese woche trainiert', z);
    expect(a.kind).toBe('zahlen');
    expect(a.title).toContain('1 h 30');
    expect(a.lines[0]).toContain('45 min');
  });
  it('sleep: the last 7 days against the 4 weeks before', () => {
    const health = healthDays('2026-11-05', 36, (i) => ({ sleep: i >= 29 ? 420 : 480 }));
    const a = zahlenAnswer('wie habe ich geschlafen', zahlen({ health }));
    expect(a.title).toContain('7 h');
    expect(a.lines[0]).toContain('8 h');
  });
  it('no days: it says so and points to the connections', () => {
    const a = zahlenAnswer('wie ist mein ruhepuls', zahlen());
    expect(a.link.href).toBe('#/me/connections');
  });
  it('answerFor uses it only with the numbers; without them the other rules go on', () => {
    expect(answerFor('wie viele stunden habe ich diese woche trainiert', { today: TODAY })?.kind).not.toBe('zahlen');
    expect(answerFor('wie viele stunden habe ich diese woche trainiert', { today: TODAY, zahlen: zahlen({ ticks: [['2026-12-08', 20]] }) })?.kind).toBe('zahlen');
  });
});

describe('the list for Gemini', () => {
  it('only numbers, as lines, short', () => {
    const health = healthDays('2026-11-05', 36, () => ({ sleep: 450, rhr: 52 }));
    const lines = zahlenListe(zahlen({ ticks: [['2026-12-07', 60]], health }));
    const text = lines.join('\n');
    expect(text).toContain('Training hours per week');
    expect(text).toContain('Night sleep, last 7 days');
    expect(text).toContain('Resting pulse, last 7 days');
    expect(text.length).toBeLessThanOrEqual(LIST_MAX);
    expect(text).not.toMatch(/Gym|gym/); // no names of activities
  });
  it('empty data: an empty list', () => {
    expect(zahlenListe(zahlen())).toEqual([]);
  });
});
