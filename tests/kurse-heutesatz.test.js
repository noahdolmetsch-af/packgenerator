// Bereich: Kurse und Bezahlen
// «Kursblick» ruhiger Wochensatz auf Heute (Noah «5b» 19.12.2026): the line of the day card reads only the prices kept on the device. src/lib/kurse/heutesatz.js.
import { describe, it, expect } from 'vitest';
import { HEUTE_REIHEN, punkteAus, satzAus, heuteSatz } from '../src/lib/kurse/heutesatz.js';
import { WOCHE_EXTRA, gemeinsamesEnde } from '../src/lib/kurse/woche.js';
import { wochenKette } from '../src/lib/kurse/wochensatz.js';
import { goldChfKg } from '../src/lib/kurse/rechnen.js';

const woche = (a, b) => [['2026-12-04', a], ['2026-12-11', a], ['2026-12-18', b]];

describe('the line on Heute', () => {
  it('needs gold, the dollar, the SMI and the extra rows of the week', () => {
    expect(HEUTE_REIHEN).toEqual(['gold', 'usdchf', 'smi', ...WOCHE_EXTRA]);
  });
  it('turns the kept answers into the series of the week, gold in francs per kilogram', () => {
    const p = punkteAus({ gold: { points: woche(3000, 3100) }, usdchf: { points: woche(0.8, 0.8) }, smi: null });
    expect(p.gold).toEqual(goldChfKg(woche(3000, 3100), woche(0.8, 0.8)));
    expect(p.smi).toBeUndefined();
  });
  it('gives the same sentence as the top of Kursblick', () => {
    const antworten = { smi: { points: woche(100, 107) }, 'y:SI=F': { points: woche(30, 30.3) } };
    const punkte = punkteAus(antworten);
    expect(satzAus(antworten)).toEqual(wochenKette(punkte, gemeinsamesEnde(punkte), 0)[0]);
    expect(satzAus(antworten)).toMatchObject({ art: 'stark', id: 'smi' });
  });
  it('is nothing while no prices are kept on the device', async () => {
    expect(satzAus({})).toBeNull();
    expect(await heuteSatz({ store: { get: async () => null } })).toBeNull();
  });
  it('reads the kept answers, nothing else', async () => {
    const asked = [];
    const s = await heuteSatz({ store: { get: async (id) => (asked.push(id), id === 'smi' ? { points: woche(100, 94) } : null) } });
    expect(asked).toEqual(HEUTE_REIHEN);
    expect(s).toMatchObject({ art: 'stark', ende: '2026-12-18' });
    expect(s.text).toContain('SMI');
  });
});
