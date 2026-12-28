// Bereich: Auswerten und Analyse
// «Dein Normal» ist überall die Mitte der letzten 12 Monate (Noah «4a» 16.12.2026): jede Seite, die ein Normal zeigt, liest 12 Monate Fitbit-Tage,
// nicht 30 oder 40 (Widersprüche-Jagd Runde 6: Check zeigte den Schnitt der letzten 30 Tage als «normal», Auswerten die Mitte von 12 Monaten). Erfundene Daten.
import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { db } from '../src/lib/db.js';
import { checkQuery } from '../src/lib/flow/data.svelte.js';
import { normalOf, NORMAL_DAYS, addDays } from '../src/lib/health.js';
import { widgetValues } from '../src/lib/wohl.js';

const T = '2026-12-28';
// 300 Tage: die älteren 270 Tage schlafen 6 h (360 min), die letzten 30 Tage 7 h (420 min): die Mitte der 12 Monate ist 360, die der 30 Tage 420
const rows = Array.from({ length: 300 }, (_, i) => {
  const date = addDays(T, -(i + 1));
  return { date, hrvMs: i < 30 ? 80 : 60, restingHr: i < 30 ? 44 : 50, sleep: { asleepMin: i < 30 ? 420 : 360 } };
});

describe('«dein Normal» is the middle of the 12 months everywhere', () => {
  it('the Check pages read 12 months of Fitbit days, so their normal is the one of Auswerten', async () => {
    await db.healthDays.bulkPut(rows);
    const data = await new Promise((res, rej) => {
      const sub = checkQuery(T).subscribe({ next: (v) => { sub.unsubscribe(); res(v); }, error: rej });
    });
    expect(data.health.length).toBe(300);
    expect(normalOf(data.health, 'sleep', T)).toBe(360);
    expect(normalOf(data.health, 'sleep', T, 30)).toBe(420);
  });
  it('the small tiles give the same normal as normalOf over the same rows', () => {
    const w = widgetValues({ health: [...rows, { date: T, hrvMs: 55, restingHr: 48, sleep: { asleepMin: 400 } }], today: T });
    expect(w.sleepNormal).toBe(6);
    expect(w.hrvNormal).toBe(normalOf(rows, 'hrvMs', T));
    expect(w.restingNormal).toBe(normalOf(rows, 'restingHr', T));
    expect(NORMAL_DAYS).toBe(365);
  });
});
