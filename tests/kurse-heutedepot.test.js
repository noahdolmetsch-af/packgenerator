// Bereich: Kurse und Bezahlen
// «Kursblick» eine Zeile auf Heute, wenn sich das Depot klar bewegt hat (Noah «5d» 27.12.2026). src/lib/kurse/heutedepot.js, invented numbers.
import { describe, it, expect } from 'vitest';
import { depotBewegung, klar, depotZeile, heuteDepot, benoetigteReihen, echteStuecke, SCHWELLE, MAX_ALT_TAGE } from '../src/lib/kurse/heutedepot.js';

const reihe = (...p) => ({ currency: 'CHF', points: p });
const saved = (extra = []) => ({
  depots: [
    { id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: [{ id: 'k1', art: 'kauf', titel: 'AAA.SW', tag: '2026-11-02', menge: 10, preis: 100, gebuehr: 0 }, ...extra] },
    { id: 'd2', name: 'Spiel', art: 'uebung', eintraege: [{ id: 'k2', art: 'kauf', titel: 'BBB.SW', tag: '2026-11-02', menge: 99, preis: 1, gebuehr: 0 }] },
  ],
});
const ruhig = { 'y:AAA.SW': reihe(['2026-11-18', 100], ['2026-11-19', 100.5], ['2026-11-20', 101]) };
const bewegt = { 'y:AAA.SW': reihe(['2026-11-18', 100], ['2026-11-19', 100], ['2026-11-20', 95]) };
const t = (en, v = {}) => en.replace(/\{(\w+)\}/g, (_, k) => v[k]);

describe('the move of the real portfolios', () => {
  it('counts only real portfolios with pieces', () => {
    expect(echteStuecke(saved())).toEqual({ 'AAA.SW': 10 });
    expect(echteStuecke(null)).toEqual({});
  });
  it('compares the last close with the one before, with the pieces of today', () => {
    const b = depotBewegung(saved(), bewegt, '2026-11-21');
    expect(b).toMatchObject({ tag: '2026-11-20', von: '2026-11-19' });
    expect(b.pct).toBeCloseTo(-5, 6);
    expect(b.aender).toBeCloseTo(-50, 6);
  });
  it('is quiet on a calm day', () => {
    const b = depotBewegung(saved(), ruhig, '2026-11-21');
    expect(Math.abs(b.pct)).toBeLessThan(SCHWELLE);
    expect(klar(b)).toBe(false);
    expect(depotZeile(b, t)).toBeNull();
  });
  it('speaks at the threshold, up and down', () => {
    expect(depotZeile(depotBewegung(saved(), bewegt, '2026-11-21'), t).text).toBe('Your portfolio lost 5.0 % at the last close, CHF 50.');
    const hoch = { 'y:AAA.SW': reihe(['2026-11-19', 100], ['2026-11-20', 102]) };
    expect(depotZeile(depotBewegung(saved(), hoch, '2026-11-21'), t).text).toContain('gained 2.0 %');
    const knapp = { 'y:AAA.SW': reihe(['2026-11-19', 100], ['2026-11-20', 101.9]) };
    expect(depotZeile(depotBewegung(saved(), knapp, '2026-11-21'), t)).toBeNull();
  });
  it('tells nothing when a price is missing or the last close is old', () => {
    expect(depotBewegung(saved(), {}, '2026-11-21')).toBeNull();
    expect(depotBewegung(saved(), bewegt, '2026-11-30')).toBeNull();
    expect(MAX_ALT_TAGE).toBe(4);
    expect(depotBewegung({ depots: [] }, bewegt, '2026-11-21')).toBeNull();
  });
  it('needs the series of its titles and, for gold, the dollar', () => {
    expect(benoetigteReihen({ 'AAA.SW': 1, gold: 5 }, {})).toEqual(['y:AAA.SW', 'gold', 'usdchf']);
  });
});

describe('reading the device', () => {
  it('asks only the kept answers and gives the line', async () => {
    const asked = [];
    const z = await heuteDepot({ lese: async () => saved(), heute: '2026-11-21', store: { get: async (id) => (asked.push(id), bewegt[id] ?? null) } });
    expect(asked).toContain('y:AAA.SW');
    expect(depotZeile(z, t).text).toContain('lost');
  });
  it('is nothing without a portfolio', async () => {
    expect(await heuteDepot({ lese: async () => ({ depots: [] }), heute: '2026-11-21', store: { get: async () => null } })).toBeNull();
  });
  it('is nothing on a calm day', async () => {
    expect(await heuteDepot({ lese: async () => saved(), heute: '2026-11-21', store: { get: async (id) => ruhig[id] ?? null } })).toBeNull();
  });
});
