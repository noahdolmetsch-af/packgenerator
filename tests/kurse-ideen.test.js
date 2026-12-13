// «Kursblick» Ideen (Noah «1-4a 5b» 13.12.2026): branches, observations, follow and the practice purchase
// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { BRANCHEN, alleSymbole, brancheVon } from '../src/lib/kurse/branchen.js';
import { schnitt, prozent, hoch12, abstandHoch, beobachtungen, merke, istGemerkt, beispielVon, stueck, kaufeBeispiel, Y1 } from '../src/lib/kurse/ideen.js';
import { lies as liesMaerkte, symbolOk, artOk, gruppenName } from '../src/lib/kurse/maerkte.js';
import { standardJournal, BEISPIEL, rechne } from '../src/lib/kurse/journal.js';
import { addDays } from '../src/lib/kurse/rechnen.js';

const tr = (s) => s;
const LAST = '2026-12-11';
/** A straight series of 400 days from `a` to `b` (calendar days are enough here). */
const reihe = (a, b, n = 400) => Array.from({ length: n }, (_, i) => [addDays(LAST, i - (n - 1)), a + ((b - a) * i) / (n - 1)]);

describe('the branches', () => {
  it('has branches with valid symbols, known kinds, names and no symbol twice in a branch', () => {
    expect(BRANCHEN.length).toBeGreaterThanOrEqual(8);
    expect(BRANCHEN.some((b) => b.titel.some((x) => /\.(HK|KS|TW|T)$/.test(x.symbol)))).toBe(true); // Asia is there
    for (const b of BRANCHEN) {
      expect(b.titel.length).toBeGreaterThanOrEqual(4);
      const sym = b.titel.map((x) => x.symbol);
      expect(new Set(sym).size).toBe(sym.length);
      for (const x of b.titel) {
        expect(symbolOk(x.symbol)).toBe(true);
        expect(artOk(x.art)).toBe(true);
        expect(x.name && x.land).toBeTruthy();
      }
    }
    expect(new Set(BRANCHEN.map((b) => b.key)).size).toBe(BRANCHEN.length);
    expect(alleSymbole().length).toBeGreaterThan(40);
    expect(brancheVon('gibt-es-nicht').key).toBe(BRANCHEN[0].key);
  });
});

describe('numbers', () => {
  it('averages the numbers that are there, every firm the same', () => {
    expect(schnitt([10, null, 20, undefined])).toBe(15);
    expect(schnitt([null])).toBeNull();
    expect(schnitt([])).toBeNull();
  });
  it('the change over 12 months, the high and the distance to it', () => {
    const p = reihe(100, 150);
    expect(prozent(p, Y1)).toBeGreaterThan(40);
    expect(hoch12(p)).toBe(150);
    expect(abstandHoch(p)).toBe(0);
    const fall = [...reihe(100, 200, 380), ...reihe(200, 150, 20).map(([d, v], i) => [addDays(LAST, i - 19), v])];
    expect(abstandHoch(fall)).toBeGreaterThan(20);
    expect(prozent(null, Y1)).toBeNull();
  });
});

describe('observations from the prices', () => {
  const z = (symbol, points) => ({ symbol, name: symbol, points });
  it('names a firm at its high, one far ahead of the branch and one far below its high, strongest first', () => {
    const fall = [...reihe(100, 200, 380), ...reihe(200, 140, 20)].map(([d, v], i, a) => [addDays(LAST, i - (a.length - 1)), v]);
    const o = beobachtungen([z('A', reihe(100, 101)), z('B', reihe(100, 101)), z('HOCH', reihe(100, 180)), z('FALL', fall)]);
    expect(o.find((x) => x.symbol === 'HOCH')?.art).toBe('hoch');
    expect(o.find((x) => x.symbol === 'FALL')?.art).toBe('unten');
    expect(o.map((x) => x.symbol)).not.toContain('A');
    expect(o[0].staerke).toBeGreaterThanOrEqual(o[o.length - 1].staerke);
  });
  it('a firm far ahead but not at its high is «vorne»; a firm gets only one observation; none for short or missing series', () => {
    const spitze = [...reihe(100, 160, 390), ...reihe(160, 150, 10)].map(([d, v], i, a) => [addDays(LAST, i - (a.length - 1)), v]);
    const o = beobachtungen([z('A', reihe(100, 102)), z('B', reihe(100, 102)), z('C', reihe(100, 102)), z('V', spitze), z('KURZ', reihe(1, 2, 10)), { symbol: 'X', name: 'X', points: null }]);
    expect(o.filter((x) => x.symbol === 'V')).toHaveLength(1);
    expect(o.find((x) => x.symbol === 'V').art).toBe('vorne');
    expect(o.map((x) => x.symbol)).not.toContain('KURZ');
    expect(o.map((x) => x.symbol)).not.toContain('X');
  });
  it('says nothing when nothing stands out, and shows at most four', () => {
    expect(beobachtungen([z('A', reihe(100, 103)), z('B', reihe(100, 102))])).toEqual([]);
    const many = Array.from({ length: 8 }, (_, i) => z(`H${i}`, reihe(100, 150 + i)));
    expect(beobachtungen(many).length).toBeLessThanOrEqual(4);
  });
});

describe('following a firm', () => {
  const x = { symbol: 'NVDA', name: 'Nvidia', art: 'share' };
  it('puts the firm into a group named like the branch and makes the group once', () => {
    const st = liesMaerkte(null);
    const r = merke(st, 'KI und Chips', x, tr);
    expect(r.gruppeNeu).toBe(true);
    const g = r.state.gruppen.find((y) => gruppenName(y, tr) === 'KI und Chips');
    expect(g).toBeTruthy();
    expect(r.state.titel.find((y) => y.symbol === 'NVDA').gruppe).toBe(g.id);
    expect(istGemerkt(r.state, 'NVDA')).toBe(true);
    const r2 = merke(r.state, 'ki und chips', { symbol: 'TSM', name: 'TSMC ADR', art: 'share' }, tr);
    expect(r2.gruppeNeu).toBe(false);
    expect(r2.state.gruppen).toHaveLength(r.state.gruppen.length);
    expect(r2.state.titel.filter((y) => y.gruppe === g.id)).toHaveLength(2);
  });
  it('does not follow a firm twice, also not one that the suggestions already hold', () => {
    const st = liesMaerkte(null);
    expect(merke(st, 'Gesundheit', { symbol: 'NOVN.SW', name: 'Novartis', art: 'share' }, tr).error).toBe('dup');
    const r = merke(st, 'KI', x, tr);
    expect(merke(r.state, 'KI', x, tr).error).toBe('dup');
  });
});

describe('the practice purchase', () => {
  it('works out pieces from an amount, rounded down to four decimals', () => {
    expect(stueck(1000, 250)).toBe(4);
    expect(stueck(1000, 300)).toBe(3.3333);
    expect(stueck(0, 10)).toBe(0);
    expect(stueck(10, 0)).toBe(0);
  });
  it('makes the example portfolio when there is none, and writes the purchase into it', () => {
    const r = kaufeBeispiel(standardJournal(), { symbol: '2330.TW', tag: LAST, betrag: 1000, preis: 40 }, 'Example');
    expect(r.error).toBeUndefined();
    expect(r.neuesDepot).toBe(true);
    const d = beispielVon(r.state);
    expect(d.beispiel).toBe(true);
    expect(d.art).toBe('uebung');
    expect(d.start).toBe(BEISPIEL.start);
    expect(d.eintraege).toHaveLength(1);
    expect(rechne(d.eintraege).positionen['2330.TW'].menge).toBe(25);
    expect(rechne(d.eintraege).eingesetzt).toBeCloseTo(1000, 6);
  });
  it('writes into the existing example portfolio and leaves other portfolios alone', () => {
    const a = kaufeBeispiel(standardJournal(), { symbol: 'NVDA', tag: LAST, betrag: 500, preis: 100 }, 'Example');
    const b = kaufeBeispiel(a.state, { symbol: '0700.HK', tag: LAST, betrag: 300, preis: 10 }, 'Example');
    expect(b.neuesDepot).toBe(false);
    expect(b.state.depots).toHaveLength(1);
    expect(beispielVon(b.state).eintraege.map((e) => e.titel)).toEqual(['NVDA', '0700.HK']);
  });
  it('refuses an amount that buys nothing', () => {
    expect(kaufeBeispiel(standardJournal(), { symbol: 'NVDA', tag: LAST, betrag: 0, preis: 100 }, 'Example').error).toBe('menge');
    expect(kaufeBeispiel(standardJournal(), { symbol: 'NVDA', tag: LAST, betrag: 100, preis: 0 }, 'Example').error).toBe('menge');
  });
});
