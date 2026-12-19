// Bereich: Suche und Finden
// «Suche verbessern und mit KI verknuepfen» (Noah «1b 2b 3a 4b 5a» 19.12.2026): die Suche versteht Saetze und Alltagswoerter,
// zeigt aehnliche Treffer, neue Antwortkarten, Suche nach Bedeutung (reine Teile), «In Worten erklaeren», Fragen ohne Antwort.
// Erfundene Daten.
import { describe, it, expect, beforeAll } from 'vitest';
import { termsOf, hayOf, allTerms, foldWord, stemOf } from '../src/lib/suche/verstehen.js';
import { findFeatures } from '../src/lib/features.js';
import { helpAnswers, loadHowto } from '../src/lib/clear/help.js';

// the «So geht's» steps load with the first question in the app (Start kleiner, 19.12.2026); here once before all tests
beforeAll(() => loadHowto());
import { zahlenKind } from '../src/lib/assistent/zahlenfragen.js';
import { asksBikeKm, asksLongest, asksLuggage } from '../src/lib/assistent/answers.js';
import { nearest, hashOf, queryText, passageText, MEANING_MIN } from '../src/lib/suche/bedeutung.js';
import { explainLines, explainChat, EXPLAIN_LINES } from '../src/lib/suche/erklaeren.js';
import { recentOpen } from '../src/lib/assistent/offen.js';
import { SUCHE_DEFAULTS, sucheOf } from '../src/lib/suche/logic.js';

const ids = (rows) => rows.map((r) => r.featureId);

describe('the search understands sentences', () => {
  it('drops small words and joins a split verb', () => {
    const u = termsOf('Wie lade ich eine Route hoch?');
    expect(u.terms.map((x) => x.word)).toEqual(['hochlade', 'route']);
    expect(u.dropped).toEqual(expect.arrayContaining(['wie', 'ich', 'eine']));
    expect(u.changed).toBe(true);
  });
  it('knows everyday and Swiss words', () => {
    const [pneu] = termsOf('pneu').terms;
    expect(pneu.alts).toContain('reifen');
    const [znueni] = termsOf('znüni').terms;
    expect(znueni.alts).toEqual(expect.arrayContaining(['verpflegung', 'snack']));
  });
  it('folds umlauts and keeps stems of at least five letters', () => {
    expect(foldWord('Müdigkeit')).toBe('muedigkeit');
    expect(stemOf('trainieren')).toBe('trainier');
    expect(stemOf('fahrten')).toBe('fahrt');
    expect(stemOf('reifen')).toBe('reife');
    expect(stemOf('sichern')).toBe('sicher');
  });
  it('a short form fits only as a whole word', () => {
    const terms = termsOf('gym').terms;
    expect(allTerms(hayOf('Abends ins Gym'), terms)).toBe(true);
    expect(allTerms(hayOf('Gymnastik am Morgen'), terms)).toBe(false);
  });
  it('a word with «_» stays one word', () => {
    expect(termsOf('test_data_sm_ zzzqqq').terms.map((x) => x.word)).toEqual(['test_data_sm_', 'zzzqqq']);
  });
  it('a whole sentence finds the function a keyword finds', () => {
    const u = termsOf('wie lade ich eine route hoch');
    expect(findFeatures('wie lade ich eine route hoch').length).toBe(0);
    expect(findFeatures('wie lade ich eine route hoch', (s) => s, u.terms).length).toBeGreaterThan(0);
  });
});

describe('similar results', () => {
  it('a question gives how many of its words fit', () => {
    const rows = helpAnswers('wo stelle ich das backup passwort ein', (s) => s, 6);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.n).toBeLessThanOrEqual(r.of);
  });
});

describe('answer cards: the right one or none', () => {
  it('a sleeping bag is no sleep question', () => {
    expect(zahlenKind('schlafsack')).toBe(null);
    expect(zahlenKind('schlafsak')).toBe(null);
    expect(zahlenKind('wie habe ich geschlafen')).toBe('sleep');
  });
  it('tired or how am I compares the body', () => {
    expect(zahlenKind('bin ich müde')).toBe('form');
    expect(zahlenKind('soll ich heute trainieren')).toBe('form');
    expect(zahlenKind('wie war meine woche')).toBe('week');
  });
  it('bike km, longest ride and luggage are their own questions', () => {
    expect(asksBikeKm('welches velo hat am meisten km')).toBe(true);
    expect(asksBikeKm('velo putzen')).toBe(false);
    expect(asksLongest('was ist meine laengste tour')).toBe(true);
    expect(asksLuggage('wie schwer ist mein gepaeck')).toBe(true);
    expect(asksLuggage('gewicht')).toBe(false);
  });
});

describe('search by meaning: the pure parts', () => {
  const unit = (v) => {
    const n = Math.hypot(...v);
    return v.map((x) => x / n);
  };
  const index = { ids: ['a', 'b', 'c'], dim: 3, vecs: Float32Array.from([...unit([1, 0, 0]), ...unit([0.9, 0.1, 0]), ...unit([0, 1, 0])]) };
  it('gives the close ones, best first, and leaves out what is shown', () => {
    const q = Float32Array.from(unit([1, 0.02, 0]));
    expect(nearest(q, index).map((x) => x.id)).toEqual(['a', 'b']);
    expect(nearest(q, index, { skip: new Set(['a']) }).map((x) => x.id)).toEqual(['b']);
  });
  it('gives nothing below the line', () => {
    const q = Float32Array.from(unit([0.5, 0.5, 0.7]));
    expect(nearest(q, index, { min: MEANING_MIN })).toEqual([]);
  });
  it('texts carry the prefixes of the model, and the fingerprint follows the texts', () => {
    expect(queryText(' Bin  ich «müde»? ')).toBe('query: bin ich müde?');
    expect(passageText({ title: 'Form', text: 'Readiness', words: 'erholung' })).toBe('passage: Form. Readiness erholung');
    expect(hashOf(['a', 'b'])).toBe(hashOf(['a', 'b']));
    expect(hashOf(['a', 'b'])).not.toBe(hashOf(['a', 'c']));
  });
  it('is off by default and stays off until switched on', () => {
    expect(SUCHE_DEFAULTS.meaning).toBe(false);
    expect(sucheOf('meaning', null)).toBe(false);
    expect(sucheOf('meaning', '1')).toBe(true);
    expect(sucheOf('explain', null)).toBe(true);
  });
});

describe('explain in words', () => {
  it('keeps at most a few lines, without doubles', () => {
    const many = ['A', 'a', '', 'B', ...Array.from({ length: 20 }, (_, i) => `L${i}`)];
    const out = explainLines(many);
    expect(out[0]).toBe('A');
    expect(out).not.toContain('a');
    expect(out.length).toBe(EXPLAIN_LINES);
  });
  it('the chat has the search and the lines', () => {
    const chat = explainChat('regenjacke', ['Regenjacke (Material)'], { de: true });
    expect(chat[0].role).toBe('system');
    expect(chat[1].content).toContain('«regenjacke»');
    expect(chat[1].content).toContain('Regenjacke (Material)');
  });
});

describe('questions without an answer', () => {
  it('shows the last 30 days, the most asked first, at most three', () => {
    const list = [
      { key: 'a', q: 'a?', n: 1, day: '2026-12-18' },
      { key: 'b', q: 'b?', n: 4, day: '2026-12-01' },
      { key: 'c', q: 'c?', n: 9, day: '2026-10-01' },
      { key: 'd', q: 'd?', n: 2, day: '2026-12-10' },
      { key: 'e', q: 'e?', n: 1, day: '2026-12-11' },
    ];
    expect(recentOpen(list, '2026-12-19').map((e) => e.key)).toEqual(['b', 'd', 'a']);
    expect(recentOpen([], '2026-12-19')).toEqual([]);
  });
});
