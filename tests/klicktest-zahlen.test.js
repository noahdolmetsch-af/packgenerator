// Bereich: Auswerten und Analyse
// Klicktest Auswerten live (Noah 21.12.2026 «alle reparaturen und vorschläge»): Funde A1, A4, A7, A8 (A5 sitzt in flowms.test.js: 100 Minuten sind 1.667 Stunden) an der gemeinsamen Stelle. Fiktive Daten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { answerOf } from '../src/lib/fragen/fragen.js';
import { rituale } from '../src/lib/flow/rituale.js';
import { bestTable, LONG_MIN } from '../src/lib/flow/auswertung.js';
import { doneWeek } from '../src/lib/training/wochenzahlen.js';
import { normAct } from '../src/lib/flow.js';

describe('A1: «Dieses Jahr gegen letztes» rechnet mit den Velo-km von «Erreicht»', () => {
  it('nimmt rideKm statt der Tabelle aller Sportarten, wenn es da ist', () => {
    const rideKm = (d) => (d.startsWith('2026') ? 20 : d.startsWith('2025') ? 10 : 0);
    const get = () => () => 999; // die Tabelle aller Sportarten dürfte hier nicht gelesen werden
    const a = answerOf('jahr', { today: '2026-03-10', get, rideKm });
    expect(a).toMatchObject({ state: 'ok', now: 20 * 69, prev: 10 * 69 });
  });
});

describe('A7: eine Einheit über 12 Stunden ist nie «Minuten an einem Tag»', () => {
  const e = (id, day, min) => ({ id, actId: 'bike', day, at: `${day}T07:00:00Z`, n: 1, min });
  it('zählt sie nicht bei minDay und nennt ihre Zahl', () => {
    const log = [e('a', '2026-06-05', 1786), e('b', '2026-06-05', 90), e('c', '2026-06-06', 120)];
    const b = bestTable(log, '2026-06-01', '2026-06-30');
    expect(b.rows.find((r) => r.k === 'minDay').me).toBe(120);
    expect(b.longN).toBe(1);
    expect(LONG_MIN).toBe(720);
  });
  it('ohne lange Einheit ist longN 0', () => {
    expect(bestTable([e('a', '2026-06-05', 90)], '2026-06-01', '2026-06-30').longN).toBe(0);
  });
});

describe('A8: ein Mittel pro Woche braucht Wochen', () => {
  it('sagt, wie viele Wochen der Zeitraum hat', () => {
    const acts = [{ id: 'sauna', name: 'sauna', ring: 'rest', goals: [] }].map(normAct);
    const units = [{ id: 'u1', actId: 'sauna', day: '2026-12-21', quelle: 'hand', min: 20 }];
    const eins = rituale(units, acts, '2026-12-21', '2026-12-21', { all: true });
    const lang = rituale(units, acts, '2026-11-24', '2026-12-21', { all: true });
    expect(eins[0].weeks).toBeLessThan(4);
    expect(lang[0].weeks).toBeGreaterThanOrEqual(4);
  });
});

describe('A4: Was die Uhr geschrieben hat, ist gemessen, nicht «nur abgehakt»', () => {
  it('doneWeek zählt einen Uhr-Haken nicht unter «davon nur abgehakt»', () => {
    const FLOW = [normAct({ id: 'run', name: 'Laufen', icon: 'run', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] })];
    const tick = (id, f = {}) => ({ id, actId: 'run', day: '2026-12-15', at: '2026-12-15T07:00:00.000Z', n: 1, min: 77, ...f });
    const MON = '2026-12-14';
    const hand = doneWeek({ acts: [], flowActs: FLOW, log: [tick('h1')] }, MON);
    const uhr = doneWeek({ acts: [], flowActs: FLOW, log: [tick('fl-fbl-2026-12-15-0700', { via: 'fitbit' })] }, MON);
    expect(hand.tickedSecs).toBe(77 * 60);
    expect(uhr.tickedSecs).toBe(0);
    expect(uhr.secs).toBe(hand.secs);
  });
});
