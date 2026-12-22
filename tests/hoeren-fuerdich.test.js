// Bereich: Kochen und Alltag
// «Hören» › Hörbücher › «Für dich» und Tour-Regal nach dem Ort (Hörbuch-Idee 4, Noah 22.12.2026 «Eigenes Regal 'Für dich' oben»,
// «Auch dieselbe Stimme», «Daumen hoch und Gehört», «Ort zuerst, dann Art»). Erfundene Bücher, erfundene Namen.
import { describe, it, expect } from 'vitest';
import {
  seedsOf,
  dislikedOf,
  readerOf,
  kindsOf,
  bookMetaFrom,
  tasteOf,
  tasteQueries,
  hitsUrl,
  forYouFrom,
  tasteKey,
  placeWords,
  placeQuery,
  placeFirst,
  regionWords,
  tourWords,
  placeOrder,
  inAlps,
  SEEDS_MAX,
  FOR_YOU_MAX,
} from '../src/lib/hoeren/fuerdich.js';
import { withDone, withThumb } from '../src/lib/hoeren/regal.js';
import { withBook } from '../src/lib/hoeren/buecher.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';

const A = { id: 'erfundene_bergfahrt_librivox', title: 'Die erfundene Bergfahrt', author: 'Erna Beispiel', min: 300 };
const B = { id: 'erfundene_seereise_librivox', title: 'Die erfundene Seereise', author: 'Otto Muster', min: 120 };
const C = { id: 'erfundene_waldnacht_librivox', title: 'Eine erfundene Waldnacht', author: 'Lea Probe', min: 60 };

describe('what it learns from', () => {
  it('takes heard books and thumbs up, not a thumb down, not a book only starred', () => {
    let st = withBook(stateOf({}), C, true);
    st = withDone(st, A, '2026-12-20', 1000);
    st = withDone(st, B, '2026-12-21', 2000);
    st = withThumb(st, B.id, -1);
    expect(seedsOf(st).map((b) => b.id)).toEqual([A.id]);
    expect(dislikedOf(st).map((b) => b.id)).toEqual([B.id]);
  });
  it('keeps the newest at most', () => {
    let st = stateOf({});
    for (let i = 0; i < SEEDS_MAX + 3; i++) st = withDone(st, { ...A, id: `erfundenes_buch_${i}` }, '2026-12-20', 1000 + i);
    const s = seedsOf(st);
    expect(s).toHaveLength(SEEDS_MAX);
    expect(s[0].id).toBe(`erfundenes_buch_${SEEDS_MAX + 2}`);
  });
  it('the key changes with a new thumb', () => {
    let st = withDone(stateOf({}), A, '2026-12-20', 1000);
    const k = tasteKey(st, 'deu');
    st = withThumb(st, A.id, 1);
    expect(tasteKey(st, 'deu')).not.toBe(k);
  });
});

describe('what the archive says about a book', () => {
  it('finds the voice in the text', () => {
    expect(readerOf('<a href="x">LibriVox</a> recording of Die Probe, by Erna Beispiel.\nRead in German by Hokus Probe.\n\nText')).toBe('Hokus Probe');
    expect(readerOf('LibriVox recording of a test. Read by Otto Muster. More')).toBe('Otto Muster');
    expect(readerOf('Gelesen von Lea Probe. Weiter')).toBe('Lea Probe');
  });
  it('no voice for a group or when unclear', () => {
    expect(readerOf('Read by various readers.')).toBe('');
    expect(readerOf('Read in German by LibriVox Volunteers.')).toBe('');
    expect(readerOf('A text without a voice.')).toBe('');
  });
  it('finds the kinds from the keywords', () => {
    expect(kindsOf('librivox; audiobook; Märchen; Krimi')).toEqual(['krimi', 'maerchen']);
    expect(kindsOf(['librivox', 'Alpen'])).toEqual(['berge']);
    expect(kindsOf('')).toEqual([]);
  });
  it('reads one answer of the archive', () => {
    const m = bookMetaFrom({ metadata: { creator: 'Erna Beispiel', description: 'Read by Otto Muster.', subject: 'librivox; Reise' } });
    expect(m).toEqual({ author: 'Erna Beispiel', reader: 'Otto Muster', kinds: ['abenteuer'] });
  });
});

describe('taste and questions', () => {
  const meta = {
    [A.id]: { author: 'Erna Beispiel', reader: 'Otto Muster', kinds: ['berge'] },
    [C.id]: { author: 'Erna Beispiel', reader: 'Lea Probe', kinds: ['berge', 'natur'] },
    [B.id]: { author: 'Otto Muster', reader: 'Lea Probe', kinds: ['krimi'] },
  };
  it('the most liked author, voice and kind first; the thumb-down ones never', () => {
    const t = tasteOf([A, C], [B], meta);
    expect(t.authors).toEqual(['Erna Beispiel']);
    expect(t.readers).toEqual(['Otto Muster']);
    expect(t.kinds).toEqual(['berge', 'natur']);
    expect(t.noAuthors).toEqual(['Otto Muster']);
  });
  it('asks the author, then the voice, then the kind, in the chosen language', () => {
    const qs = tasteQueries(tasteOf([A], [], meta), 'deu');
    expect(qs.map((q) => q.why)).toEqual(['author', 'reader', 'kind']);
    expect(qs[0].q).toBe('collection:librivoxaudio AND language:deu AND creator:("Erna Beispiel")');
    expect(qs[1].q).toContain('description:("by Otto Muster")');
    expect(qs[2].q).toContain('subject:(schweiz');
    expect(tasteQueries(tasteOf([A], [], meta), 'all')[0].q).not.toContain('language:');
    expect(hitsUrl(qs[0].q)).toContain('sort%5B%5D=downloads+desc');
  });
  it('no question without anything to ask', () => {
    expect(tasteQueries({ authors: [], readers: [], kinds: [] }, 'deu')).toEqual([]);
  });
});

describe('the shelf For you', () => {
  it('author first, then voice, then kind; no doubles, nothing on the shelf, no thumb-down author', () => {
    const st = withDone(stateOf({}), A, '2026-12-20', 1000);
    const x = (id, author = 'Erna Beispiel') => ({ id, title: id, author, min: 90 });
    const answers = [
      { why: 'author', names: ['Erna Beispiel'], books: [x(A.id), x('neu_eins')] },
      { why: 'reader', names: ['Otto Muster'], books: [x('neu_eins'), x('neu_zwei', 'Hans Erfunden'), x('neu_drei', 'Otto Muster')] },
      { why: 'kind', names: ['berge'], books: [x('neu_vier', 'Sara Fiktiv')] },
    ];
    const out = forYouFrom(answers, st, { noAuthors: ['Otto Muster'] });
    expect(out.map((b) => b.id)).toEqual(['neu_eins', 'neu_zwei', 'neu_vier']);
    expect(out[0].why).toEqual({ k: 'author', name: 'Erna Beispiel' });
    expect(out[1].why).toEqual({ k: 'reader', name: 'Otto Muster' });
    expect(out[2].why).toEqual({ k: 'kind', id: 'berge' });
  });
  it('keeps at most FOR_YOU_MAX', () => {
    const books = Array.from({ length: 30 }, (_, i) => ({ id: `buch_${i}`, title: 'x', author: 'y', min: 1 }));
    expect(forYouFrom([{ why: 'kind', names: ['krimi'], books }], stateOf({}), {})).toHaveLength(FOR_YOU_MAX);
  });
});

describe('the place of the tour', () => {
  it('words of the place, without tour words and numbers', () => {
    expect(placeWords({ place: { name: 'Engadin, Graubünden' } })).toEqual(['Engadin', 'Graubünden']);
    expect(placeWords({ place: { name: 'Velotour Chur – Bodensee 2026' } })).toEqual(['Chur', 'Bodensee']);
    expect(placeWords({ place: 'Albis' })).toEqual(['Albis']);
    expect(placeWords({})).toEqual([]);
  });
  it('asks title and keywords, not the long text', () => {
    const q = placeQuery(['Engadin', 'Graubünden'], 'deu');
    expect(q).toBe('collection:librivoxaudio AND language:deu AND (title:(Engadin OR Graubünden) OR subject:(Engadin OR Graubünden))');
    expect(q).not.toContain('description');
    expect(placeQuery([], 'deu')).toBe('');
  });
  it('place first, then kind, without doubles', () => {
    const out = placeFirst([{ id: 'ort' }, { id: 'beide' }], [{ id: 'beide' }, { id: 'art' }]);
    expect(out.map((b) => [b.id, b.place])).toEqual([
      ['ort', true],
      ['beide', true],
      ['art', false],
    ]);
  });
  it('the region: the Alps when it lies there, the country (none: Switzerland), in the language of the books', () => {
    expect(regionWords({ place: { name: 'Engadin', lat: 46.5, lon: 9.8 } }, 'deu')).toEqual(['Alpen', 'Schweiz']);
    expect(regionWords({ place: { name: 'Bodensee', lat: 47.6, lon: 9.4 }, country: 'DE' }, 'deu')).toEqual(['Alpen', 'Deutschland']);
    expect(regionWords({ place: { name: 'Lyon', lat: 45.76, lon: 4.83 }, country: 'FR' }, 'eng')).toEqual(['France']);
    expect(regionWords({}, 'deu')).toEqual(['Schweiz']);
    expect(inAlps(46.5, 9.8)).toBe(true);
    expect(inAlps(52.5, 13.4)).toBe(false);
  });
  it('place first, then region, at most 6, and a title with the place first', () => {
    expect(tourWords({ place: { name: 'Engadin', lat: 46.5, lon: 9.8 } }, 'deu')).toEqual(['Engadin', 'Alpen', 'Schweiz']);
    const out = placeOrder([{ id: 'a', title: 'Reise durch die Schweiz', author: 'x' }, { id: 'b', title: 'Tage im Engadin', author: 'y' }], ['Engadin']);
    expect(out.map((b) => b.id)).toEqual(['b', 'a']);
  });
});
