// Bereich: Kurse und Bezahlen
// «Kursblick» Hintergrund (Noah «2a» 19.12.2026): fixed texts and links per title, «In your prices», history on the long line,
// your titles first. Fictional prices only.
import { describe, it, expect } from 'vitest';
import { hintergrund, gemeinsam, HINTERGRUND, ART_TEXT, yahooLink } from '../src/lib/kurse/hintergrund.js';
import { EREIGNISSE, marken } from '../src/lib/kurse/geschichte.js';
import { teilen } from '../src/lib/kurse/liste.js';
import { STANDARD } from '../src/lib/kurse/maerkte.js';
import de from '../src/lib/i18n/de/kursblick-hintergrund.js';

/** Weekdays from a start day with the given closes. */
function reihe(start, closes) {
  const out = [];
  let d = new Date(`${start}T12:00:00Z`);
  for (const c of closes) {
    while ([0, 6].includes(d.getUTCDay())) d = new Date(d.getTime() + 864e5);
    out.push([d.toISOString().slice(0, 10), c]);
    d = new Date(d.getTime() + 864e5);
  }
  return out;
}

describe('Kursblick Hintergrund: texts per title', () => {
  it('gold, the SMI and every suggestion of the app have a text, the shares of Ideen the text of their kind', () => {
    expect(hintergrund({ id: 'gold' }).was).toMatch(/Gold/);
    expect(hintergrund({ id: 'smi' }).was).toMatch(/SMI/);
    for (const x of STANDARD.titel) expect(hintergrund({ id: x.id, symbol: x.symbol, art: x.art }).was, x.symbol).toBe(HINTERGRUND[x.symbol].was);
    expect(hintergrund({ id: 'x', symbol: 'NVDA', art: 'share' }).was).toBe(ART_TEXT.share.was);
  });
  it('every title with a symbol links its Yahoo page last; gold and the SMI do not', () => {
    const h = hintergrund({ id: 'x', symbol: 'SI=F', art: 'metal' });
    expect(h.links.at(-1)).toEqual(yahooLink('SI=F'));
    expect(h.links.at(-1).href).toBe('https://finance.yahoo.com/quote/SI%3DF/');
    expect(hintergrund({ id: 'gold' }).links.some((l) => l.href.includes('yahoo'))).toBe(false);
    expect(hintergrund({ id: 'x', symbol: 'ABC', art: 'unbekannt' })).toEqual({ was: '', bewegt: [], links: [yahooLink('ABC')] });
  });
  it('every link is https and every text has its German', () => {
    const all = [...Object.values(HINTERGRUND), ...Object.values(ART_TEXT)];
    for (const h of all) {
      expect(de[h.was], h.was).toBeTruthy();
      for (const b of h.bewegt) expect(de[b], b).toBeTruthy();
      for (const l of h.links) expect(l.href).toMatch(/^https:\/\//);
    }
    for (const e of EREIGNISSE) {
      expect(de[e.titel], e.titel).toBeTruthy();
      expect(de[e.text], e.text).toBeTruthy();
      expect(e.href).toMatch(/^https:\/\//);
    }
  });
});

describe('Kursblick Hintergrund: in your prices', () => {
  it('counts the big days of the reference and how often the title went the same way', () => {
    // the reference moves 2 % up or down every day, the title the same way on 3 of 4 days
    const ref = [100];
    const ti = [50];
    for (let i = 1; i <= 40; i++) {
      const up = i % 2 === 0;
      ref.push(ref[i - 1] * (up ? 1.02 : 0.98));
      const same = i % 4 !== 0;
      ti.push(ti[i - 1] * (same === up ? 1.01 : 0.99));
    }
    const g = gemeinsam(reihe('2026-09-01', ti), reihe('2026-09-01', ref));
    expect(g.n).toBe(40);
    expect(g.gleich).toBe(30);
  });
  it('says nothing with fewer than five big days', () => {
    const flat = reihe('2026-09-01', Array.from({ length: 30 }, (_, i) => 100 + (i % 2) * 0.5));
    expect(gemeinsam(flat, flat)).toBeNull();
    expect(gemeinsam([], flat)).toBeNull();
  });
});

describe('Kursblick Hintergrund: history on the long line', () => {
  it('names only the days inside the line, numbered, at the first column on or after the day', () => {
    const days = ['2014-12-31', '2015-01-14', '2015-01-16', '2020-01-02', '2020-03-31', '2021-01-04'];
    const m = marken(days);
    expect(m.map((x) => [x.nr, x.tag, x.at])).toEqual([
      [1, '2015-01-15', 2],
      [2, '2020-03-16', 4],
    ]);
    expect(marken(['2026-01-02', '2026-11-20'])).toEqual([]);
    expect(marken([])).toEqual([]);
  });
  it('the days are in order', () => {
    const tage = EREIGNISSE.map((e) => e.tag);
    expect([...tage].sort()).toEqual(tage);
  });
});

describe('Kursblick: your titles first', () => {
  const rows = [
    { id: 'gold', kind: 'gold' },
    { id: 'smi', kind: 'smi' },
    { id: 'std-nesn', kind: 'titel', symbol: 'NESN.SW' },
    { id: 'std-novn', kind: 'titel', symbol: 'NOVN.SW' },
    { id: 'std-rog', kind: 'titel', symbol: 'RO.SW' },
    { id: 'std-abbn', kind: 'titel', symbol: 'ABBN.SW' },
    { id: 'eigen-1', kind: 'titel', symbol: 'NVDA' },
  ];
  it('keeps gold, the SMI, your own and your held titles on top, the untouched suggestions below', () => {
    const r = teilen(rows, { gehalten: new Set(['RO.SW']), rest: 2 });
    expect(r.oben.map((x) => x.id)).toEqual(['gold', 'smi', 'std-rog', 'eigen-1']);
    expect(r.vorschlaege.map((x) => x.id)).toEqual(['std-nesn', 'std-novn', 'std-abbn']);
  });
  it('folds nothing for a group or for three suggestions or fewer', () => {
    expect(teilen(rows, { gruppe: 'aktien' }).vorschlaege).toEqual([]);
    expect(teilen(rows.slice(0, 5)).vorschlaege).toEqual([]);
  });
});
