// Bereich: Kurse und Bezahlen
// «Kursblick» Leitsatz (Noah «1a» 19.12.2026, Ideen 30, 33 und 37): Warum ich das beobachte, Wunsch-Kasse, Entscheidungs-Tagebuch.
// Fictional entries only.
import { describe, it, expect } from 'vitest';
import { liesNotizen, setzeNotiz, bestaetigeNotiz, notizFaellig, danach, mitWarum, liesKasse, neueKasse, aendereKasse, loescheKasse, stand, wunschWahl } from '../src/lib/kurse/leitsatz.js';
import { lies, neuerEintrag, aendereEintrag, WARUM_MAX } from '../src/lib/kurse/journal.js';
import de from '../src/lib/i18n/de/kursblick-leitsatz.js';

describe('Kursblick Leitsatz: Warum ich das beobachte', () => {
  it('keeps good notes, drops broken ones, writes and removes', () => {
    expect(liesNotizen({ gold: { text: ' Schutz ', tag: '2025-01-02' }, smi: { text: '' }, x: 5 })).toEqual({ gold: { text: 'Schutz', tag: '2025-01-02' } });
    expect(liesNotizen(null)).toEqual({});
    let s = setzeNotiz({}, 'std-nesn', 'Treue Firma', '2026-12-20');
    expect(s['std-nesn']).toEqual({ text: 'Treue Firma', tag: '2026-12-20' });
    s = setzeNotiz(s, 'std-nesn', '   ', '2026-12-21');
    expect(s).toEqual({});
  });
  it('asks again after twelve months, and «still true» moves the day', () => {
    const n = { text: 'a', tag: '2025-12-20' };
    expect(notizFaellig(n, '2026-12-19')).toBe(false);
    expect(notizFaellig(n, '2026-12-20')).toBe(true);
    expect(notizFaellig({ text: 'a', tag: '' }, '2030-01-01')).toBe(false);
    expect(bestaetigeNotiz({ gold: n }, 'gold', '2026-12-20').gold.tag).toBe('2026-12-20');
  });
});

describe('Kursblick Leitsatz: Entscheidungs-Tagebuch', () => {
  it('a buy or a sale keeps its sentence why; a dividend has none; empty takes it away', () => {
    const st = lies({ depots: [{ id: 'd', name: 'D', art: 'echt', eintraege: [] }] });
    const r = neuerEintrag(st, 'd', { art: 'kauf', titel: 'gold', tag: '2026-01-05', menge: '10', preis: '100', warum: ' Preis tief ' }, 'e1');
    expect(r.eintrag.warum).toBe('Preis tief');
    const d = neuerEintrag(r.state, 'd', { art: 'dividende', titel: 'NESN.SW', tag: '2026-04-01', betrag: '5', warum: 'x' }, 'e2');
    expect(d.eintrag.warum).toBeUndefined();
    const back = lies(JSON.parse(JSON.stringify(d.state)));
    expect(back.depots[0].eintraege[0].warum).toBe('Preis tief');
    const c = aendereEintrag(back, 'd', 'e1', { warum: '' });
    expect(c.state.depots[0].eintraege[0].warum).toBeUndefined();
    expect(neuerEintrag(st, 'd', { art: 'kauf', titel: 'gold', tag: '2026-01-05', menge: '1', preis: '1', warum: 'x'.repeat(500) }, 'e3').eintrag.warum.length).toBe(WARUM_MAX);
  });
  it('shows the price 3 and 12 months later against the own price, open while the day lies ahead', () => {
    const e = { titel: 'gold', tag: '2026-01-05', preis: 100 };
    const preisAm = (titel, tag) => (tag === '2026-04-05' ? 110 : null);
    const d = danach(e, preisAm, '2026-12-20');
    expect(d.drei.pct).toBeCloseTo(10, 6);
    expect(d.zwoelf).toEqual({ tag: '2027-01-05', pct: null, offen: true });
  });
  it('lists only buys and sales with a sentence, newest first', () => {
    const es = [{ id: 1, art: 'kauf', tag: '2026-01-01', warum: 'a' }, { id: 2, art: 'kauf', tag: '2026-03-01' }, { id: 3, art: 'verkauf', tag: '2026-05-01', warum: 'b' }, { id: 4, art: 'dividende', tag: '2026-06-01', warum: 'c' }];
    expect(mitWarum(es).map((e) => e.id)).toEqual([3, 1]);
  });
});

describe('Kursblick Leitsatz: Wunsch-Kasse', () => {
  it('adds, changes and deletes a fund; checks the amounts', () => {
    let s = liesKasse(null);
    expect(neueKasse(s, { name: '', ziel: '100' }, 'k1').error).toBe('name');
    expect(neueKasse(s, { name: 'Velo', ziel: '0' }, 'k1').error).toBe('ziel');
    expect(neueKasse(s, { name: 'Velo', ziel: '100', gespart: 'x' }, 'k1').error).toBe('gespart');
    s = neueKasse(s, { name: 'Neues Gravelvelo', ziel: "3'000", gespart: '1200', quelle: 'gw-1', href: '#/gear?tab=wishlist' }, 'k1').state;
    expect(s.kassen[0]).toEqual({ id: 'k1', name: 'Neues Gravelvelo', ziel: 3000, gespart: 1200, quelle: 'gw-1', href: '#/gear?tab=wishlist' });
    s = aendereKasse(s, 'k1', { gespart: '3100' }).state;
    expect(stand(s.kassen[0])).toEqual({ pct: 100, fehlt: 0, erreicht: true });
    expect(liesKasse(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(loescheKasse(s, 'k1').kassen).toEqual([]);
  });
  it('never keeps a link that leaves the app, and offers the dreams and the wish list', () => {
    expect(liesKasse({ kassen: [{ id: 'a', name: 'x', ziel: 1, href: 'https://example.com' }] }).kassen[0].href).toBeUndefined();
    const ov = { dreams: { rows: [{ id: 'dr-1', text: 'Hope 1000', href: '#/trips/dreams', from: 'Adventure' }] }, wishes: { rows: [{ id: 'gw-2', text: 'Lampe', href: '#/gear?tab=wishlist', from: 'Wishlist|put' }] } };
    expect(wunschWahl(ov).map((w) => w.id)).toEqual(['dr-1', 'gw-2']);
  });
});

describe('Kursblick Leitsatz: German', () => {
  it('keeps the placeholders', () => {
    const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [en, d] of Object.entries(de)) expect(ph(d), en).toEqual(ph(en));
  });
});
