import { describe, it, expect } from 'vitest';
import {
  JOURNAL_KEY, lies, titelKey, neuesDepot, aendereDepot, loescheDepot, schiebeDepot, pruefeEintrag, neuerEintrag, aendereEintrag, loescheEintrag,
  rechne, bankKopf, bestandAm, geordnet, nurTitel, echteEintraege, symbole, bewerteRechnung, kasse, verlauf, leseListe, uebernimmListe, kopiereDepot, exportListe, setzeDepotZurueck, BEISPIEL, hatBeispiel, beispielDepot, eroeffnungAus, uebernehmen, standardJournal,
} from '../src/lib/kurse/journal.js';
import { lies as liesBestand, neuerPosten, neuesEreignis, mengeJetzt } from '../src/lib/kurse/bestand.js';

/** Invented numbers only. */
const leer = () => standardJournal();
function mit(eintraege, art = 'echt') {
  let s = neuesDepot(leer(), { name: 'Test', art }, 'd1').state;
  let i = 0;
  for (const e of eintraege) {
    const r = neuerEintrag(s, 'd1', e, `e${++i}`);
    if (r.error) throw new Error(`${e.art} ${e.tag}: ${r.error}`);
    s = r.state;
  }
  return s;
}
const kauf = (tag, menge, preis, gebuehr = 0, titel = 'gold') => ({ art: 'kauf', titel, tag, menge, preis, gebuehr });
const verkauf = (tag, menge, preis, gebuehr = 0, titel = 'gold') => ({ art: 'verkauf', titel, tag, menge, preis, gebuehr });

describe('titles and reading', () => {
  it('knows gold and symbols', () => {
    expect(titelKey('Gold')).toBe('gold');
    expect(titelKey(' nesn.sw ')).toBe('NESN.SW');
    expect(titelKey('')).toBeNull();
    expect(titelKey('a b')).toBeNull();
  });
  it('reads nothing or rubbish as an empty state', () => {
    expect(lies(null)).toEqual({ depots: [] });
    expect(lies({ depots: 'x' })).toEqual({ depots: [] });
    expect(standardJournal()).toEqual({ depots: [] });
  });
  it('leaves out broken depots and entries and keeps the good ones', () => {
    const s = lies({ depots: [
      { id: 'd1', name: ' Mein Depot ', art: 'echt', eintraege: [
        { id: 'a', art: 'kauf', titel: 'gold', tag: '2025-01-02', menge: 10, preis: 90, gebuehr: 5 },
        { id: 'a', art: 'kauf', titel: 'gold', tag: '2025-01-03', menge: 1, preis: 90 }, // same id
        { id: 'b', art: 'kauf', titel: 'gold', tag: '2025-13-40', menge: 1, preis: 90 }, // no day
        { id: 'c', art: 'kauf', titel: 'gold', tag: '2025-01-02', menge: 0, preis: 90 },
        { id: 'd', art: 'kauf', titel: 'bad symbol', tag: '2025-01-02', menge: 1, preis: 90 },
        { id: 'e', art: 'split', titel: 'abc.sw', tag: '2025-05-01', faktor: 1 },
        { id: 'f', art: 'split', titel: 'abc.sw', tag: '2025-05-01', faktor: 2 },
        { id: 'g', art: 'dividende', titel: 'abc.sw', tag: '2025-05-01', betrag: 12 },
        { id: 'h', art: 'kauf', titel: 'gold', tag: '2025-02-01', menge: 2, preis: 80, gebuehr: -3 },
        { id: 'i', art: 'wasauchimmer', titel: 'gold', tag: '2025-02-01' },
      ] },
      { id: 'd1', name: 'doppelt', eintraege: [] },
      { id: '', name: 'ohne id' },
      { id: 'd2', name: 'Übung', art: 'komisch', eintraege: 'x' },
    ] });
    expect(s.depots.map((d) => [d.id, d.name, d.art])).toEqual([['d1', 'Mein Depot', 'echt'], ['d2', 'Übung', 'echt']]);
    expect(s.depots[0].eintraege.map((e) => e.id)).toEqual(['a', 'f', 'g', 'h']);
    expect(s.depots[0].eintraege[1].titel).toBe('ABC.SW');
    expect(s.depots[0].eintraege[3].gebuehr).toBe(0);
  });
  it('a saved state reads back unchanged', () => {
    const s = mit([kauf('2025-01-02', 10, 90, 5), verkauf('2025-03-03', 4, 100, 2), { art: 'dividende', titel: 'gold', tag: '2025-04-01', betrag: 7 }]);
    expect(lies(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(JOURNAL_KEY).toBe('kurse.journal');
  });
});

describe('depots', () => {
  it('adds, renames, changes the kind, moves and deletes', () => {
    let s = neuesDepot(leer(), { name: ' Echt ', art: 'echt' }, 'a').state;
    s = neuesDepot(s, { name: 'ETF-Test', art: 'uebung' }, 'b').state;
    expect(s.depots.map((d) => [d.name, d.art])).toEqual([['Echt', 'echt'], ['ETF-Test', 'uebung']]);
    expect(neuesDepot(s, { name: '  ' }).error).toBe('name');
    s = aendereDepot(s, 'b', { name: 'Gold-Test' }).state;
    s = aendereDepot(s, 'b', { art: 'echt' }).state;
    expect(s.depots[1]).toMatchObject({ name: 'Gold-Test', art: 'echt' });
    expect(aendereDepot(s, 'b', { name: '' }).error).toBe('name');
    expect(aendereDepot(s, 'x', { name: 'y' }).error).toBe('gone');
    s = schiebeDepot(s, 'b', -1);
    expect(s.depots.map((d) => d.id)).toEqual(['b', 'a']);
    expect(schiebeDepot(s, 'b', -1)).toBe(s);
    s = loescheDepot(s, 'a');
    expect(s.depots.map((d) => d.id)).toEqual(['b']);
  });
  it('keeps a start capital for a practice portfolio only, changes it and takes it away', () => {
    let s = neuesDepot(leer(), { name: 'Übung', art: 'uebung', start: "100'000" }, 'u').state;
    s = neuesDepot(s, { name: 'Echt', art: 'echt', start: 5000 }, 'r').state;
    expect(s.depots[0].start).toBe(100000);
    expect(s.depots[1].start).toBeUndefined(); // a real portfolio has none
    expect(neuesDepot(s, { name: 'X', art: 'uebung', start: 'viel' }).error).toBe('start');
    expect(neuesDepot(s, { name: 'X', art: 'uebung', start: -5 }).error).toBe('start');
    expect(neuesDepot(s, { name: 'X', art: 'uebung', start: '' }).depot.start).toBeUndefined();
    s = aendereDepot(s, 'u', { name: 'Übung 2' }).state; // not given: stays
    expect(s.depots[0].start).toBe(100000);
    s = aendereDepot(s, 'u', { start: '250,5' }).state;
    expect(s.depots[0].start).toBe(250.5);
    expect(aendereDepot(s, 'u', { start: '0' }).error).toBe('start');
    expect(aendereDepot(s, 'u', { start: '' }).state.depots[0].start).toBeUndefined();
    expect(aendereDepot(s, 'u', { art: 'echt' }).state.depots[0].start).toBeUndefined(); // made real: no start capital
    expect(lies(JSON.parse(JSON.stringify(s))).depots[0].start).toBe(250.5);
    expect(lies({ depots: [{ id: 'r', name: 'Echt', art: 'echt', start: 7, eintraege: [] }, { id: 'u', name: 'U', art: 'uebung', start: 'x', eintraege: [] }] }).depots.map((d) => d.start)).toEqual([undefined, undefined]);
  });
  it('works out the cash: start − paid in + proceeds + dividends, null without a start capital', () => {
    let s = neuesDepot(leer(), { name: 'Übung', art: 'uebung', start: 10000 }, 'u').state;
    s = neuerEintrag(s, 'u', { art: 'kauf', titel: 'NESN.SW', tag: '2025-01-02', menge: 10, preis: 90, gebuehr: 10 }, 'e1').state; // 910
    s = neuerEintrag(s, 'u', { art: 'verkauf', titel: 'NESN.SW', tag: '2025-02-02', menge: 4, preis: 100, gebuehr: 5 }, 'e2').state; // 395
    s = neuerEintrag(s, 'u', { art: 'dividende', titel: 'NESN.SW', tag: '2025-03-02', betrag: 20 }, 'e3').state;
    expect(kasse(s.depots[0], rechne(s.depots[0].eintraege))).toBeCloseTo(10000 - 910 + 395 + 20, 6);
    expect(kasse({ name: 'ohne', eintraege: [] }, rechne([]))).toBeNull();
    expect(kasse(s.depots[0], rechne([{ id: 'x', art: 'kauf', titel: 'gold', tag: '2025-01-02', menge: 1, preis: 20000, gebuehr: 0 }]))).toBe(-10000); // below zero is not blocked
  });
  it('a real portfolio keeps the paid-in amount, and the head works out like the bank app (invented numbers)', () => {
    let s = neuesDepot(leer(), { name: 'Echt', art: 'echt', einbezahlt: "10'000" }, 'r').state;
    expect(s.depots[0].einbezahlt).toBe(10000);
    expect(neuesDepot(leer(), { name: 'U', art: 'uebung', einbezahlt: 500 }, 'u').state.depots[0].einbezahlt).toBeUndefined();
    expect(neuesDepot(leer(), { name: 'X', art: 'echt', einbezahlt: 'viel' }).error).toBe('start');
    s = neuerEintrag(s, 'r', { art: 'kauf', titel: 'NESN.SW', tag: '2025-01-02', menge: 10, preis: 90, gebuehr: 10 }, 'e1').state; // 910 paid
    const r = rechne(s.depots[0].eintraege);
    const kopf = bankKopf(s.depots[0], r, bewerteRechnung(r, { 'NESN.SW': 100 }));
    expect(kopf.verfuegbar).toBeCloseTo(10000 - 910, 6);
    expect(kopf.positionen).toBe(1000);
    expect(kopf.total).toBeCloseTo(10090, 6);
    expect(kopf.performance).toBeCloseTo(90, 6); // value of everything minus what was paid in
    expect(kopf.performancePct).toBeCloseTo(0.9, 6);
    expect(bankKopf(s.depots[0], r, bewerteRechnung(r, {})).total).toBeNull(); // a price is missing: nothing is guessed
    expect(bankKopf({ eintraege: [] }, r, bewerteRechnung(r, { 'NESN.SW': 100 }))).toBeNull();
    // change and keep through a save; made practice it goes, made real the example flag goes
    s = aendereDepot(s, 'r', { einbezahlt: '12000' }).state;
    expect(s.depots[0].einbezahlt).toBe(12000);
    expect(lies(JSON.parse(JSON.stringify(s))).depots[0].einbezahlt).toBe(12000);
    expect(aendereDepot(s, 'r', { einbezahlt: '' }).state.depots[0].einbezahlt).toBeUndefined();
    expect(aendereDepot(s, 'r', { art: 'uebung' }).state.depots[0].einbezahlt).toBeUndefined();
    const bsp = { depots: [{ id: 'b', name: 'Beispiel', art: 'uebung', start: 1000, beispiel: true, eintraege: [] }] };
    const echt = aendereDepot(bsp, 'b', { art: 'echt', einbezahlt: 300 }).state.depots[0];
    expect(echt).toMatchObject({ art: 'echt', einbezahlt: 300 });
    expect(echt.beispiel).toBeUndefined();
    expect(echt.start).toBeUndefined();
  });
  it('moves the entries to another portfolio when one is chosen, else they go with it', () => {
    let s = neuesDepot(leer(), { name: 'Eins' }, 'a').state;
    s = neuesDepot(s, { name: 'Zwei' }, 'b').state;
    s = neuerEintrag(s, 'a', kauf('2025-01-02', 10, 100), 'e1').state;
    s = neuerEintrag(s, 'b', kauf('2025-02-02', 5, 100), 'e2').state;
    const dahin = loescheDepot(s, 'a', 'b');
    expect(dahin.depots.map((d) => d.id)).toEqual(['b']);
    expect(dahin.depots[0].eintraege.map((e) => e.id)).toEqual(['e2', 'e1']);
    expect(loescheDepot(s, 'a').depots[0].eintraege.map((e) => e.id)).toEqual(['e2']);
    expect(loescheDepot(s, 'a', 'a').depots.map((d) => d.id)).toEqual(['b']); // to itself or to a gone one: just deleted
    expect(loescheDepot(s, 'a', 'gone').depots[0].eintraege).toHaveLength(1);
  });
});

describe('entries', () => {
  it('checks what was typed', () => {
    expect(pruefeEintrag(kauf('2025-01-02', '1\'250.5', '90,5', '9.90')).eintrag).toMatchObject({ menge: 1250.5, preis: 90.5, gebuehr: 9.9, titel: 'gold' });
    expect(pruefeEintrag({ ...kauf('2025-01-02', 1, 1), gebuehr: '' }).eintrag.gebuehr).toBe(0);
    expect(pruefeEintrag({ art: 'x' }).error).toBe('art');
    expect(pruefeEintrag({ art: 'kauf', titel: 'a b', tag: '2025-01-02' }).error).toBe('titel');
    expect(pruefeEintrag({ ...kauf('gestern', 1, 1) }).error).toBe('tag');
    expect(pruefeEintrag(kauf('2025-01-02', 0, 1)).error).toBe('menge');
    expect(pruefeEintrag(kauf('2025-01-02', 1, 0)).error).toBe('preis');
    expect(pruefeEintrag(kauf('2025-01-02', 1, 1, -1)).error).toBe('gebuehr');
    expect(pruefeEintrag({ art: 'dividende', titel: 'gold', tag: '2025-01-02', betrag: 0 }).error).toBe('betrag');
    expect(pruefeEintrag({ art: 'split', titel: 'gold', tag: '2025-01-02', faktor: 1 }).error).toBe('faktor');
  });
  it('adds, changes and deletes entries', () => {
    let s = mit([kauf('2025-01-02', 10, 90)]);
    const r = neuerEintrag(s, 'd1', kauf('2025-02-03', 5, 95, 3), 'x');
    s = r.state;
    expect(s.depots[0].eintraege).toHaveLength(2);
    expect(neuerEintrag(s, 'nix', kauf('2025-02-03', 5, 95)).error).toBe('gone');
    expect(neuerEintrag(s, 'd1', kauf('2025-02-03', 0, 95)).error).toBe('menge');
    s = aendereEintrag(s, 'd1', 'x', { menge: '6', preis: '96' }).state;
    expect(s.depots[0].eintraege[1]).toMatchObject({ id: 'x', menge: 6, preis: 96, gebuehr: 3 });
    expect(aendereEintrag(s, 'd1', 'nix', {}).error).toBe('gone');
    expect(aendereEintrag(s, 'd1', 'x', { menge: '-1' }).error).toBe('menge');
    s = loescheEintrag(s, 'd1', 'x');
    expect(s.depots[0].eintraege.map((e) => e.id)).toEqual(['e1']);
  });
  it('refuses a sale of more than was held that day, but never blocks a delete', () => {
    let s = mit([kauf('2025-01-02', 10, 90)]);
    const zuviel = neuerEintrag(s, 'd1', verkauf('2025-02-03', 11, 100));
    expect(zuviel).toMatchObject({ error: 'zuviel', gehalten: 10 });
    expect(neuerEintrag(s, 'd1', verkauf('2025-01-01', 1, 100)).error).toBe('zuviel'); // before the purchase
    s = neuerEintrag(s, 'd1', verkauf('2025-02-03', 10, 100), 'v').state;
    expect(aendereEintrag(s, 'd1', 'v', { menge: 12 }).error).toBe('zuviel');
    s = loescheEintrag(s, 'd1', 'e1'); // the purchase goes: the sale stays, flagged
    expect(s.depots[0].eintraege).toHaveLength(1);
    expect(Object.keys(rechne(s.depots[0].eintraege).zuviel)).toEqual(['v']);
  });
  it('a change keeps the «Eröffnung» mark and drops «ohneTag» when the day is set', () => {
    let s = lies({ depots: [{ id: 'd1', name: 'x', art: 'echt', eintraege: [{ id: 'k', art: 'kauf', titel: 'gold', tag: '2026-11-23', menge: 5, preis: 90, gebuehr: 0, eroeffnung: true, ohneTag: true, quelle: 'p1' }] }] });
    s = aendereEintrag(s, 'd1', 'k', { menge: 6 }).state;
    expect(s.depots[0].eintraege[0]).toMatchObject({ eroeffnung: true, ohneTag: true, quelle: 'p1', menge: 6 });
    s = aendereEintrag(s, 'd1', 'k', { tag: '2024-02-01' }).state;
    expect(s.depots[0].eintraege[0].ohneTag).toBeUndefined();
    expect(s.depots[0].eintraege[0].eroeffnung).toBe(true);
  });
});

describe('working out a list of entries', () => {
  it('orders by day: a split first, then buys, sales, dividends', () => {
    const es = [
      { id: 'a', art: 'dividende', titel: 'X', tag: '2025-01-02', betrag: 1 },
      { id: 'b', art: 'verkauf', titel: 'X', tag: '2025-01-02', menge: 1, preis: 1, gebuehr: 0 },
      { id: 'c', art: 'kauf', titel: 'X', tag: '2025-01-02', menge: 1, preis: 1, gebuehr: 0 },
      { id: 'd', art: 'split', titel: 'X', tag: '2025-01-02', faktor: 2 },
      { id: 'e', art: 'kauf', titel: 'X', tag: '2025-01-01', menge: 1, preis: 1, gebuehr: 0 },
    ];
    expect(geordnet(es).map((e) => e.id)).toEqual(['e', 'd', 'c', 'b', 'a']);
  });
  it('buys with fees and sells at the average price', () => {
    const r = rechne(mit([kauf('2025-01-02', 10, 90, 10), kauf('2025-02-03', 10, 110, 10), verkauf('2025-03-03', 5, 120, 5)]).depots[0].eintraege);
    // cost: 910 + 1110 = 2020 for 20 -> average 101; sold 5: cost 505, proceeds 600 - 5 = 595
    expect(r.eingesetzt).toBe(2020);
    expect(r.erloes).toBe(595);
    expect(r.realisiert).toBeCloseTo(90, 9);
    expect(r.gebuehren).toBe(25);
    expect(r.positionen.gold.menge).toBe(15);
    expect(r.positionen.gold.kosten).toBeCloseTo(1515, 9);
  });
  it('counts a split from its day on, not for a purchase on the same day or later', () => {
    const r = rechne([
      { id: 'a', art: 'kauf', titel: 'X', tag: '2025-01-01', menge: 10, preis: 100, gebuehr: 0 },
      { id: 'b', art: 'split', titel: 'X', tag: '2025-06-01', faktor: 2 },
      { id: 'c', art: 'kauf', titel: 'X', tag: '2025-06-01', menge: 5, preis: 55, gebuehr: 0 },
    ]);
    expect(r.positionen.X.menge).toBe(25);
    expect(r.positionen.X.kosten).toBe(1000 + 275);
  });
  it('adds up dividends and sells everything cleanly', () => {
    const r = rechne([
      { id: 'a', art: 'kauf', titel: 'X', tag: '2025-01-01', menge: 3, preis: 10, gebuehr: 0 },
      { id: 'b', art: 'dividende', titel: 'X', tag: '2025-02-01', betrag: 4 },
      { id: 'c', art: 'verkauf', titel: 'X', tag: '2025-03-01', menge: 3, preis: 12, gebuehr: 0 },
    ]);
    expect(r.dividenden).toBe(4);
    expect(r.positionen.X).toEqual({ menge: 0, kosten: 0 });
    expect(r.realisiert).toBe(6);
  });
  it('knows what was held at the end of a day, and filters by title or by real depots', () => {
    const es = mit([kauf('2025-01-02', 10, 90), kauf('2025-01-03', 2, 50, 0, 'ABC.SW'), verkauf('2025-02-03', 4, 100)]).depots[0].eintraege;
    expect(bestandAm(es, '2025-01-02')).toEqual({ gold: 10 });
    expect(bestandAm(es, '2025-02-03')).toEqual({ gold: 6, 'ABC.SW': 2 });
    expect(bestandAm(es, '2024-12-31')).toEqual({});
    expect(nurTitel(es, 'ABC.SW')).toHaveLength(1);
    expect(nurTitel(es, '')).toHaveLength(3);
    let s = mit([kauf('2025-01-02', 1, 1)]);
    s = neuesDepot(s, { name: 'Übung', art: 'uebung' }, 'u').state;
    s = neuerEintrag(s, 'u', kauf('2025-01-02', 100, 1, 0, 'XYZ'), 'u1').state;
    expect(echteEintraege(s)).toHaveLength(1);
    expect(symbole(s)).toEqual(['XYZ']);
  });
});

describe('value and course', () => {
  const es = () => mit([kauf('2025-01-02', 10, 90, 10), verkauf('2025-03-03', 4, 100, 0), { art: 'dividende', titel: 'gold', tag: '2025-04-01', betrag: 20 }]).depots[0].eintraege;
  it('values the positions and the whole', () => {
    const b = bewerteRechnung(rechne(es()), { gold: 110 });
    // 6 left: cost 910 * 6/10 = 546, value 660; sale 400 - 0; dividends 20; bought 910
    expect(b.wert).toBe(660);
    expect(b.offenGewinn).toBeCloseTo(114, 9);
    expect(b.realisiert).toBeCloseTo(400 - 364, 9);
    expect(b.gesamt).toBeCloseTo(660 + 400 + 20 - 910, 9);
    expect(b.gesamtPct).toBeCloseTo(((660 + 400 + 20 - 910) / 910) * 100, 9);
    expect(b.positionen[0]).toMatchObject({ titel: 'gold', menge: 6 });
    expect(b.positionen[0].schnitt).toBeCloseTo(91, 9);
  });
  it('guesses nothing: a held title without a price makes the total «not known»', () => {
    const b = bewerteRechnung(rechne(es()), {});
    expect(b.fehlt).toEqual(['gold']);
    expect(b.gesamt).toBeNull();
    expect(b.gesamtPct).toBeNull();
    expect(b.wert).toBe(0);
  });
  it('makes the course of value and net payment over the days', () => {
    const tage = ['2025-01-01', '2025-01-02', '2025-01-03', '2025-03-03', '2025-03-04'];
    const preise = { '2025-01-02': 90, '2025-01-03': null, '2025-03-03': 100, '2025-03-04': 105 };
    const v = verlauf(es(), tage, (t, d) => preise[d] ?? null);
    expect(v.tage).toEqual(tage.slice(1));
    expect(v.wert[0]).toBe(900);
    expect(v.wert[1]).toBe(900); // no price that day: the last known one is kept
    expect(v.netto).toEqual([910, 910, 510, 510]);
    expect(v.wert[3]).toBe(6 * 105);
    expect(verlauf([], tage, () => 1)).toBeNull();
    expect(verlauf(es(), [], () => 1)).toBeNull();
    expect(verlauf(es(), ['2024-01-01'], () => 1)).toBeNull();
  });
});

describe('taking over «Meine Zahlen»', () => {
  function bestand() {
    let b = neuerPosten(liesBestand(null), { art: 'titel', symbol: 'abc.sw', menge: '10', einstand: '1000', gekauft: '2024-02-01' }, 'p1').state;
    b = neuerPosten(b, { art: 'gold', menge: '50', einstand: '4500', gekauft: '2022-03-01' }, 'p2').state;
    b = neuerPosten(b, { art: 'hand', name: 'Mein Sparkonto', wert: '5000', stand: '2026-11-01' }, 'p3').state;
    b = neuerPosten(b, { art: 'titel', symbol: 'xyz', menge: '4', einstand: '', gekauft: '' }, 'p4').state;
    b = neuerPosten(b, { art: 'titel', symbol: 'old.sw', menge: '20', einstand: '600', gekauft: '' }, 'p5').state;
    b = neuesEreignis(b, 'p1', { typ: 'dividende', tag: '2025-05-01', betrag: '30' }, 'e1').state;
    b = neuesEreignis(b, 'p1', { typ: 'split', tag: '2025-09-01', faktor: '2' }, 'e2').state;
    b = neuesEreignis(b, 'p5', { typ: 'split', tag: '2025-01-15', faktor: '3' }, 'e3').state;
    return b;
  }
  let k = 0;
  const idFn = (p) => `${p}${++k}`;
  it('turns positions into «Eröffnung» entries and names what it leaves', () => {
    const r = eroeffnungAus(bestand(), '2026-11-23', idFn);
    expect(r.uebersprungen).toEqual([{ id: 'p3', grund: 'hand' }, { id: 'p4', grund: 'einstand' }]);
    const kaufe = r.eintraege.filter((e) => e.art === 'kauf');
    expect(kaufe.map((e) => [e.titel, e.tag, e.menge, e.preis, e.ohneTag ?? false])).toEqual([
      ['ABC.SW', '2024-02-01', 10, 100, false],
      ['gold', '2022-03-01', 50, 90, false],
      ['OLD.SW', '2025-01-14', 20, 30, true],
    ]);
    expect(r.eintraege.every((e) => e.eroeffnung === true)).toBe(true);
    expect(r.eintraege.filter((e) => e.art === 'dividende')).toHaveLength(1);
    expect(r.eintraege.filter((e) => e.art === 'split')).toHaveLength(2);
  });
  it('gives the same pieces as «Meine Zahlen» does (splits only from the purchase day on)', () => {
    const b = bestand();
    const { eintraege } = eroeffnungAus(b, '2026-11-23', idFn);
    const r = rechne(eintraege);
    for (const p of b.posten) {
      if (p.art === 'hand' || !(p.einstand > 0)) continue;
      const titel = p.art === 'gold' ? 'gold' : p.symbol;
      expect(r.positionen[titel].menge).toBeCloseTo(mengeJetzt(p), 9);
    }
    expect(r.dividenden).toBe(30);
    expect(r.positionen['ABC.SW'].kosten).toBeCloseTo(1000, 9);
  });
  it('takes over into a new real depot, reads the originals only, and does not double on a second go', () => {
    const b = bestand();
    const vorher = JSON.stringify(b);
    const a = uebernehmen(leer(), b, '2026-11-23', { name: 'Mein Depot', idFn });
    expect(JSON.stringify(b)).toBe(vorher);
    expect(a.state.depots).toHaveLength(1);
    expect(a.state.depots[0]).toMatchObject({ name: 'Mein Depot', art: 'echt' });
    expect(a.neu).toBe(6);
    expect(lies(JSON.parse(JSON.stringify(a.state)))).toEqual(a.state);
    const again = uebernehmen(a.state, b, '2026-11-23', { depotId: a.depotId, idFn });
    expect(again.neu).toBe(0);
    expect(again.state.depots[0].eintraege).toHaveLength(a.state.depots[0].eintraege.length);
    // a position added later is taken over alone
    const b2 = neuerPosten(b, { art: 'titel', symbol: 'new.sw', menge: '1', einstand: '50', gekauft: '2026-01-02' }, 'p9').state;
    expect(uebernehmen(a.state, b2, '2026-11-23', { depotId: a.depotId, idFn }).neu).toBe(1);
    // a practice depot is never the target
    const u = neuesDepot(leer(), { name: 'Üb', art: 'uebung' }, 'u').state;
    const c = uebernehmen(u, b, '2026-11-23', { depotId: 'u', name: 'Neu', idFn });
    expect(c.state.depots).toHaveLength(2);
    expect(c.state.depots[0].eintraege).toHaveLength(0);
  });
  it('an empty or missing holding takes over nothing', () => {
    expect(eroeffnungAus(null, '2026-11-23')).toEqual({ eintraege: [], uebersprungen: [] });
    expect(uebernehmen(leer(), liesBestand(null), '2026-11-23', { idFn }).neu).toBe(0);
  });
});

describe('reading in a list', () => {
  it('reads a line a title, with or without price and fee, a heading and empty lines', () => {
    const r = leseListe('titel;menge;preis;gebuehr\nnesn.sw;100;90.5;4,5\n\nGOLD;10\nMSFT;1\'250;338.84;\n');
    expect(r.fehler).toEqual([]);
    expect(r.zeilen).toEqual([
      { titel: 'NESN.SW', menge: 100, preis: 90.5, gebuehr: 4.5 },
      { titel: 'gold', menge: 10, preis: null, gebuehr: 0 },
      { titel: 'MSFT', menge: 1250, preis: 338.84, gebuehr: 0 },
    ]);
  });
  it('takes tabs as separators, and names the lines it does not understand', () => {
    const r = leseListe('NESN.SW\t5\t90\n?!;3\nSAP.DE;viel\nSAP.DE;2;-4\nROG.SW;1;5;-1');
    expect(r.zeilen.map((z) => z.titel)).toEqual(['NESN.SW']);
    expect(r.fehler).toEqual([{ nr: 2, grund: 'titel' }, { nr: 3, grund: 'menge' }, { nr: 4, grund: 'preis' }, { nr: 5, grund: 'gebuehr' }]);
    expect(leseListe('').zeilen).toEqual([]);
    expect(leseListe(null).fehler).toEqual([]);
  });
  it('writes the lines as «Opening» purchases without a known day, and names what it leaves out', () => {
    let s = neuesDepot(leer(), { name: 'Übung', art: 'uebung' }, 'u').state;
    const zeilen = [{ titel: 'NESN.SW', menge: 100, preis: 90.5, gebuehr: 0 }, { titel: 'SAP.DE', menge: 5, preis: null, gebuehr: 0 }];
    let n = 0;
    const r = uebernimmListe(s, 'u', zeilen, '2026-06-30', () => `e${++n}`);
    expect(r.neu).toBe(1);
    expect(r.ohnePreis).toEqual(['SAP.DE']);
    expect(r.state.depots[0].eintraege).toEqual([{ id: 'e1', art: 'kauf', titel: 'NESN.SW', tag: '2026-06-30', menge: 100, preis: 90.5, gebuehr: 0, eroeffnung: true, ohneTag: true, quelle: 'liste:NESN.SW' }]);
    // it survives saving and reading
    expect(lies(JSON.parse(JSON.stringify(r.state))).depots[0].eintraege[0]).toMatchObject({ eroeffnung: true, ohneTag: true, quelle: 'liste:NESN.SW' });
    // the same list twice does not double anything
    const zwei = uebernimmListe(r.state, 'u', zeilen.map((z) => ({ ...z, preis: z.preis ?? 20 })), '2026-06-30', () => `f${++n}`);
    expect(zwei.schon).toEqual(['NESN.SW']);
    expect(zwei.neu).toBe(1); // SAP.DE has its price now
    expect(zwei.state.depots[0].eintraege).toHaveLength(2);
    expect(uebernimmListe(r.state, 'u', zeilen, 'kein Tag').error).toBe('tag');
    expect(uebernimmListe(r.state, 'gone', zeilen, '2026-06-30').error).toBe('gone');
    const nichts = uebernimmListe(r.state, 'u', [{ titel: 'NESN.SW', menge: 1, preis: 1, gebuehr: 0 }], '2026-06-30');
    expect(nichts.state).toBe(r.state); // nothing new: the state is the same object
  });
});

describe('copying a portfolio', () => {
  const basis = () => {
    let s = neuesDepot(leer(), { name: 'Echt', art: 'echt' }, 'a').state;
    s = neuesDepot(s, { name: 'Spiel', art: 'uebung', start: 5000 }, 'b').state;
    s = neuerEintrag(s, 'b', kauf('2025-01-02', 10, 100, 0, 'NESN.SW'), 'e1').state;
    s = neuerEintrag(s, 'b', kauf('2025-03-02', 5, 110, 0, 'NESN.SW'), 'e2').state;
    s = neuerEintrag(s, 'b', verkauf('2025-04-02', 2, 120, 0, 'NESN.SW'), 'e3').state;
    return s;
  };
  it('copies everything with new ids, right after the original, always as a practice portfolio, with the start capital', () => {
    let n = 0;
    const r = kopiereDepot(basis(), 'b', { name: ' Spiel Kopie ' }, (p) => `${p}x${++n}`);
    expect(r.state.depots.map((d) => d.id)).toEqual(['a', 'b', `dx${n}`]);
    expect(r.depot).toMatchObject({ name: 'Spiel Kopie', art: 'uebung', start: 5000 });
    expect(r.depot.eintraege.map((e) => e.titel)).toEqual(['NESN.SW', 'NESN.SW', 'NESN.SW']);
    expect(new Set(r.depot.eintraege.map((e) => e.id)).size).toBe(3);
    expect(r.depot.eintraege.every((e) => !['e1', 'e2', 'e3'].includes(e.id))).toBe(true);
    expect(r.state.depots[1].eintraege.map((e) => e.id)).toEqual(['e1', 'e2', 'e3']); // the original is untouched
    // a real portfolio becomes a practice portfolio in the copy and has no start capital to take
    const echt = kopiereDepot(neuerEintrag(basis(), 'a', kauf('2025-01-02', 1, 1), 'x').state, 'a', { name: 'K' });
    expect(echt.depot).toMatchObject({ art: 'uebung' });
    expect(echt.depot.start).toBeUndefined();
    expect(echt.state.depots.map((d) => d.name)).toEqual(['Echt', 'K', 'Spiel']);
  });
  it('copies only up to a day (that day included), and the copy can go its own way', () => {
    const r = kopiereDepot(basis(), 'b', { name: 'Was wäre wenn', bis: '2025-03-02' });
    expect(r.depot.eintraege.map((e) => e.tag)).toEqual(['2025-01-02', '2025-03-02']);
    const w = rechne(r.depot.eintraege);
    expect(w.positionen['NESN.SW'].menge).toBe(15);
    const weiter = neuerEintrag(r.state, r.depot.id, verkauf('2025-03-10', 15, 130, 0, 'NESN.SW'));
    expect(weiter.error).toBeUndefined();
    expect(kopiereDepot(basis(), 'b', { name: 'K', bis: '2024-12-31' }).depot.eintraege).toEqual([]);
  });
  it('refuses a missing portfolio, an empty name and a day that is no day', () => {
    expect(kopiereDepot(basis(), 'x', { name: 'K' }).error).toBe('gone');
    expect(kopiereDepot(basis(), 'b', { name: '  ' }).error).toBe('name');
    expect(kopiereDepot(basis(), 'b', { name: 'K', bis: 'gestern' }).error).toBe('tag');
  });
});

describe('the example portfolio', () => {
  const zeilen = () => leseListe(BEISPIEL.liste).zeilen.map((z, i) => ({ ...z, preis: 10 + i }));
  it('has invented pieces of known titles and a start capital', () => {
    const l = leseListe(BEISPIEL.liste);
    expect(l.fehler).toEqual([]);
    expect(l.zeilen.length).toBeGreaterThanOrEqual(6);
    expect(l.zeilen.map((z) => z.titel)).toContain('gold');
    expect(BEISPIEL.start).toBeGreaterThan(0);
  });
  it('adds a practice portfolio with the start capital and the purchases of one day, marked as the example', () => {
    const r = beispielDepot(leer(), 'Beispielkonto', zeilen(), '2026-09-22');
    expect(r.error).toBeUndefined();
    expect(r.depot).toMatchObject({ name: 'Beispielkonto', art: 'uebung', start: BEISPIEL.start, beispiel: true });
    expect(r.depot.eintraege).toHaveLength(zeilen().length);
    expect(r.depot.eintraege.every((e) => e.art === 'kauf' && e.tag === '2026-09-22' && !e.ohneTag)).toBe(true);
    expect(hatBeispiel(r.state)).toBe(true);
    expect(hatBeispiel(leer())).toBe(false);
    // it survives saving, renaming and a copy does not carry the mark
    const gelesen = lies(JSON.parse(JSON.stringify(r.state)));
    expect(hatBeispiel(gelesen)).toBe(true);
    const umbenannt = aendereDepot(gelesen, r.depot.id, { name: 'Mein Spiel' }).state;
    expect(hatBeispiel(umbenannt)).toBe(true);
    expect(hatBeispiel(kopiereDepot(umbenannt, r.depot.id, { name: 'Kopie' }).state.depots.slice(1).map((d) => ({ depots: [d] }))[0])).toBe(false);
    // deleted: the example can be brought back
    expect(hatBeispiel(loescheDepot(umbenannt, r.depot.id))).toBe(false);
  });
  it('leaves out lines without a price and adds nothing when no line has one', () => {
    const z = zeilen();
    z[0] = { ...z[0], preis: null };
    const r = beispielDepot(leer(), 'B', z, '2026-09-22');
    expect(r.ohnePreis).toEqual([z[0].titel]);
    expect(r.depot.eintraege).toHaveLength(z.length - 1);
    expect(beispielDepot(leer(), 'B', z.map((x) => ({ ...x, preis: null })), '2026-09-22').error).toBe('leer');
    expect(beispielDepot(leer(), '  ', zeilen(), '2026-09-22').error).toBe('name');
    expect(beispielDepot(leer(), 'B', zeilen(), 'x').error).toBe('tag');
  });
});

describe('export as a list and back to the start', () => {
  const depot = () => {
    let s = neuesDepot(leer(), { name: 'Spiel', art: 'uebung', start: 5000 }, 'b').state;
    s = neuerEintrag(s, 'b', kauf('2025-01-02', 10, 100, 10, 'NESN.SW'), 'e1').state; // 1010 for 10
    s = neuerEintrag(s, 'b', kauf('2025-02-02', 10, 120, 0, 'NESN.SW'), 'e2').state; // 1200 for 10: average 110.5
    s = neuerEintrag(s, 'b', kauf('2025-02-03', 2.5, 40, 0, 'gold'), 'e3').state;
    s = neuerEintrag(s, 'b', kauf('2025-02-04', 5, 10, 0, 'MSFT'), 'e4').state;
    s = neuerEintrag(s, 'b', verkauf('2025-03-01', 5, 11, 0, 'MSFT'), 'e5').state; // all of it
    return s;
  };
  it('writes the titles held with pieces and average price, and the list reads back the same', () => {
    const d = depot().depots[0];
    const text = exportListe(d);
    expect(text).toBe('titel;menge;preis;gebuehr\nNESN.SW;20;110.5;\ngold;2.5;40;\n');
    const zurueck = leseListe(text);
    expect(zurueck.fehler).toEqual([]);
    expect(zurueck.zeilen).toEqual([{ titel: 'NESN.SW', menge: 20, preis: 110.5, gebuehr: 0 }, { titel: 'gold', menge: 2.5, preis: 40, gebuehr: 0 }]);
    expect(exportListe({ eintraege: [] })).toBe('');
    expect(exportListe(null)).toBe('');
  });
  it('resets a portfolio to the start: no entries, name, kind, start capital and mark stay', () => {
    const s = depot();
    const r = setzeDepotZurueck(s, 'b');
    expect(r.state.depots[0]).toEqual({ id: 'b', name: 'Spiel', art: 'uebung', start: 5000, eintraege: [] });
    expect(kasse(r.state.depots[0], rechne(r.state.depots[0].eintraege))).toBe(5000);
    expect(s.depots[0].eintraege).toHaveLength(5); // the old state is untouched, so Undo can bring it back
    expect(setzeDepotZurueck(s, 'x').error).toBe('gone');
  });
});
