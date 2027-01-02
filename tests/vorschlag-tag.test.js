// Bereich: Heute
// «Vorschlag des Tages» (Noah «1-5a» 02.01.2027): die Rangfolge der Ideen, die ruhigen Tage und die Sätze, die nur Bekanntes sagen.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ideas, vorschlag, facts, DATED_AHEAD, MIN_FREE_H, LAST_HOUR } from '../src/lib/vorschlag/rechnen.js';

const today = '2027-01-12';
const passt = (over = {}) => ({ id: 'd1', title: 'Nebelmeer', day: today, today: true, ...over });
const woche = (over = {}) => ({ dream: { id: 'd2', title: 'Gotthard' }, dated: true, until: 5, start: '2027-01-17', end: '2027-01-17', good: true, known: true, night: false, window: null, ...over });
const gem = { left: 1200, total: 2100 };

describe('Vorschlag des Tages: die Rangfolge', () => {
  it('ein Traum von heute geht vor einem von morgen, vor dem Traum der Woche, vor den Gemeinden', () => {
    const l = ideas({ today, hour: 9, traum: [passt({ id: 'd3', today: false, day: '2027-01-13' }), passt()], woche: woche(), gemeinde: gem, dry: true });
    expect(l.map((x) => x.kind)).toEqual(['traum', 'traum', 'woche', 'gemeinde']);
    expect(l[0].today).toBe(true);
    expect(vorschlag({ today, hour: 9, traum: [passt()], woche: woche(), gemeinde: gem, dry: true }).more).toBe(2);
  });
  it('derselbe Traum steht nicht zweimal (Traum passt und Traum der Woche)', () => {
    const l = ideas({ today, traum: [passt({ id: 'd2' })], woche: woche() });
    expect(l).toHaveLength(1);
  });
  it('ein Traum mit Datum zählt erst ab 14 Tage vorher, einer ohne Datum, sobald sein trockenes Fenster heute oder morgen beginnt', () => {
    expect(ideas({ today, woche: woche({ until: DATED_AHEAD }) })).toHaveLength(1);
    expect(ideas({ today, woche: woche({ until: DATED_AHEAD + 1 }) })).toHaveLength(0);
    const undated = (from) => woche({ dated: false, until: 0, window: { from, to: from, n: 2 }, start: from });
    expect(ideas({ today, woche: undated('2027-01-13') })).toHaveLength(1);
    expect(ideas({ today, woche: undated('2027-01-14') })).toHaveLength(0);
  });
  it('ein Traum, dessen Tage schlecht aussehen, ist keine Idee des Tages', () => {
    expect(ideas({ today, woche: woche({ good: false }) })).toHaveLength(0);
    expect(ideas({ today, woche: woche({ good: null, known: false }) })).toHaveLength(1); // unbekannt ist kein «schlecht»
  });
});

describe('Vorschlag des Tages: Wetter, freie Zeit und Körper', () => {
  it('neue Gemeinden nur an einem trockenen Tag, vor dem Abend und mit genug freier Zeit', () => {
    const base = { today, hour: 10, gemeinde: gem, dry: true, free: null };
    expect(ideas(base).map((x) => x.kind)).toEqual(['gemeinde']);
    expect(ideas({ ...base, dry: false })).toHaveLength(0);
    expect(ideas({ ...base, dry: null })).toHaveLength(0);
    expect(ideas({ ...base, hour: LAST_HOUR })).toHaveLength(0);
    expect(ideas({ ...base, free: { hours: MIN_FREE_H - 0.5 } })).toHaveLength(0);
    expect(ideas({ ...base, free: { hours: MIN_FREE_H } })).toHaveLength(1);
    expect(ideas({ ...base, gemeinde: { left: 0, total: 2100 } })).toHaveLength(0);
  });
  it('an einem Tag, an dem der Körper Ruhe verlangt, schweigt die Karte (wie «Für heute»)', () => {
    for (const level of ['rest', 'easy']) expect(ideas({ today, traum: [passt()], woche: woche(), gemeinde: gem, dry: true, level })).toEqual([]);
    for (const level of ['normal', 'hard', null]) expect(ideas({ today, traum: [passt()], level })).toHaveLength(1);
    expect(vorschlag({ today, traum: [], level: 'normal' })).toBeNull();
  });
  it('die Begründung sagt nur, was bekannt ist, und nie ein Urteil', () => {
    expect(facts({})).toEqual([]);
    expect(facts({ dry: false })).toEqual([]);
    expect(facts({ dry: true, free: { hours: 6, from: '13:00', to: '19:00' }, level: 'normal' }).map((f) => f.key)).toEqual(['dry', 'free', 'body']);
    expect(facts({ free: { hours: 0 } })).toEqual([]);
    expect(facts({ level: 'rest' })).toEqual([]);
  });
});

describe('Vorschlag des Tages: wie er auf Heute sitzt', () => {
  const block = readFileSync('src/lib/home/heute/bausteine/VorschlagDesTages.svelte', 'utf8');
  it('er steht nur ohne geplante Tour; die losen Zeilen stehen nur mit einer', () => {
    expect(block).toMatch(/show = \(h\) => .*!h\.bildTrip && !h\.meineCard/);
    expect(readFileSync('src/lib/home/heute/bausteine/TraumPasstBlock.svelte', 'utf8')).toMatch(/show = \(h\) => h\.loaded && \(!!h\.bildTrip \|\| !!h\.meineCard\)/);
    expect(readFileSync('src/lib/home/heute/bausteine/GemeindenBlock.svelte', 'utf8')).toMatch(/\{#if h\.bildTrip \|\| h\.meineCard\}<GemeindenZeile \/>\{\/if\}/);
    expect(readFileSync('src/pages/Home.svelte', 'utf8')).toMatch(/wochen && \(bildTrip \|\| meineCard\) \? \[\] : \['wochentraum'\]/);
  });
  it('er liest die Tagesform von derselben Stelle wie das Fenster der Woche', () => {
    expect(readFileSync('src/lib/vorschlag/VorschlagKarte.svelte', 'utf8')).toContain('fensterStand.level');
    expect(readFileSync('src/lib/fenster/FensterKarte.svelte', 'utf8')).toContain('fensterStand.level = d?.ein?.level');
  });
});
