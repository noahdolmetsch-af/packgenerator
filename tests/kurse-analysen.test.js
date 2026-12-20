// Bereich: Kurse und Bezahlen
// «Kursblick» Analysen (Noah «1a» 19.12.2026, Ideen 9, 10, 15 und 20): grösster Rückschlag, Franken-Effekt, das gleiche Geld
// im Index und die Treue zur eigenen Regel. Fictional prices and entries only.
import { describe, it, expect } from 'vitest';
import { rueckschlag, monateZwischen, frankenEffekt, gleichesGeld, treue } from '../src/lib/kurse/analysen.js';
import { addDays } from '../src/lib/kurse/rechnen.js';
import { closeOnOrBefore } from '../src/lib/kurse/rechnen.js';
import de from '../src/lib/i18n/de/kursblick-analysen.js';

/** Weekdays from a start day with the given closes (calendar days, no clock). */
function reihe(start, closes) {
  const out = [];
  let d = start;
  const wt = (day) => new Date(`${day}T12:00:00Z`).getUTCDay();
  for (const c of closes) {
    while ([0, 6].includes(wt(d))) d = addDays(d, 1);
    out.push([d, c]);
    d = addDays(d, 1);
  }
  return out;
}
/** One close a month on the 1st (or the next weekday), for n months from a month. */
function monatlich(startMonat, werte) {
  const out = [];
  const [y0, m0] = startMonat.split('-').map(Number);
  werte.forEach((v, k) => {
    const y = y0 + Math.floor((m0 - 1 + k) / 12);
    const m = ((m0 - 1 + k) % 12) + 1;
    out.push(...reihe(`${y}-${String(m).padStart(2, '0')}-01`, [v]));
  });
  return out;
}

describe('Kursblick Analysen: grösster Rückschlag', () => {
  it('finds the deepest fall below an earlier high and the day it was back', () => {
    const p = reihe('2024-01-01', [100, 120, 90, 60, 80, 110, 125, 118]);
    const r = rueckschlag(p, 10);
    expect(r.pct).toBeCloseTo(-50, 6);
    expect(r.hochTag).toBe(p[1][0]);
    expect(r.tiefTag).toBe(p[3][0]);
    expect(r.zurueckTag).toBe(p[6][0]);
    expect(r.jetztPct).toBeCloseTo((118 / 125 - 1) * 100, 6);
  });
  it('says when the high has not come back, and only looks at the chosen years', () => {
    const alt = reihe('2010-01-01', [500, 50]);
    const neu = reihe('2024-01-01', [100, 80, 90]);
    const r = rueckschlag([...alt, ...neu], 5);
    expect(r.pct).toBeCloseTo(-20, 6);
    expect(r.zurueckTag).toBeNull();
    expect(r.von).toBe(neu[0][0]);
  });
  it('is null without a fall or without enough prices', () => {
    expect(rueckschlag(reihe('2024-01-01', [1, 2, 3, 4]))).toBeNull();
    expect(rueckschlag([['2024-01-02', 1]])).toBeNull();
    expect(rueckschlag(null)).toBeNull();
  });
  it('counts whole months between two days', () => {
    expect(monateZwischen('2020-03-16', '2021-06-15')).toBe(14);
    expect(monateZwischen('2020-03-16', '2021-06-16')).toBe(15);
    expect(monateZwischen('2021-01-01', '2020-01-01')).toBe(0);
  });
});

describe('Kursblick Analysen: Franken-Effekt', () => {
  it('splits the change in francs into the title and the currency', () => {
    const titel = reihe('2025-12-01', [100, 110, 120]).concat(reihe('2026-12-01', [120]));
    const fx = reihe('2025-12-01', [0.9, 0.85, 0.8]).concat(reihe('2026-12-01', [0.81]));
    const f = frankenEffekt(titel, fx, 12);
    expect(f.eigen).toBeCloseTo(20, 6);
    expect(f.waehrung).toBeCloseTo((0.81 / 0.9 - 1) * 100, 6);
    expect(f.chf).toBeCloseTo(((120 * 0.81) / (100 * 0.9) - 1) * 100, 6);
    expect(f.von).toBe(titel[0][0]);
  });
  it('is null when a series is missing or too short', () => {
    expect(frankenEffekt(reihe('2025-01-01', [1, 2]), null)).toBeNull();
    expect(frankenEffekt(reihe('2026-12-01', [1, 2]), reihe('2026-12-01', [1, 1]), 12)).toBeNull();
  });
});

describe('Kursblick Analysen: das gleiche Geld im Index', () => {
  const index = reihe('2025-01-01', [100, 100, 100, 200, 200, 150]);
  const preisAm = (tag) => closeOnOrBefore(index, tag)?.[1] ?? null;
  it('buys index with every purchase and its fee and takes the cash of a sale out again', () => {
    const e = [
      { art: 'kauf', titel: 'A', tag: index[0][0], menge: 10, preis: 9, gebuehr: 10 },
      { art: 'kauf', titel: 'B', tag: index[3][0], menge: 1, preis: 200, gebuehr: 0 },
      { art: 'verkauf', titel: 'A', tag: index[4][0], menge: 5, preis: 20, gebuehr: 0 },
      { art: 'dividende', titel: 'A', tag: index[4][0], betrag: 5 },
    ];
    const g = gleichesGeld(e, preisAm, index[5][0]);
    // 100 CHF → 1 part; 200 CHF → 1 part; sale 100 CHF at 200 → −0.5 part; 1.5 parts × 150
    expect(g.einbezahlt).toBeCloseTo(200, 6);
    expect(g.wert).toBeCloseTo(225, 6);
  });
  it('is null without a purchase or without an index price', () => {
    expect(gleichesGeld([{ art: 'dividende', tag: index[0][0], betrag: 3 }], preisAm, index[5][0])).toBeNull();
    expect(gleichesGeld([{ art: 'kauf', titel: 'A', tag: '2024-01-02', menge: 1, preis: 1 }], preisAm, index[5][0])).toBeNull();
  });
});

describe('Kursblick Analysen: Treue zur eigenen Regel', () => {
  // flat gold: the trend is never red, the price never very expensive, so the rule always says the base amount
  const gold = monatlich('2025-01', Array(14).fill(100000));
  const kauf = (tag, chf) => ({ art: 'kauf', titel: 'gold', tag, menge: chf / 100, preis: 100, gebuehr: 0 });
  it('counts the finished months since the first purchase in which about the rule amount was bought', () => {
    const tage = gold.map((p) => p[0]);
    const e = [kauf(addDays(tage[8], 2), 500), kauf(addDays(tage[9], 2), 450), kauf(addDays(tage[11], 2), 900), kauf(addDays(tage[13], 2), 500)];
    const r = treue(gold, e, { grundbetrag: 500, rot: 1, teuer: 1 }, { monate: 12 });
    // months 8, 9, 10, 11 are over; 12 has nothing, 13 is the running month and does not count
    expect(r.zeilen.map((z) => z.monat)).toEqual([tage[8], tage[9], tage[10], tage[11], tage[12]].map((d) => d.slice(0, 7)));
    expect(r.zeilen.map((z) => z.treu)).toEqual([true, true, false, false, false]);
    expect(r.monate).toBe(5);
    expect(r.treu).toBe(2);
    expect(r.eigenSchnitt).toBeCloseTo(100000, 3);
    expect(r.regelSchnitt).toBeCloseTo(100000, 3);
  });
  it('leaves out openings and other titles and is null without a base amount or a purchase', () => {
    const tage = gold.map((p) => p[0]);
    const eroeffnung = { ...kauf(tage[2], 500), eroeffnung: true };
    const fremd = { ...kauf(tage[2], 500), titel: 'NESN.SW' };
    expect(treue(gold, [eroeffnung, fremd], { grundbetrag: 500 })).toBeNull();
    expect(treue(gold, [kauf(tage[2], 500)], { grundbetrag: 0 })).toBeNull();
  });
});

describe('Kursblick Analysen: German', () => {
  it('has German for its texts and keeps the placeholders', () => {
    for (const [en, d] of Object.entries(de)) {
      const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(ph(d.split('|')[0]), en).toEqual(ph(en.split('|')[0]));
    }
  });
});
