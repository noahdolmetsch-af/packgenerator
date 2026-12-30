// Bereich: Heute
// «Favoriten aufräumen» (Noah «alle Befunde lösen» 29.12.2026, Impeccable-Test Favoriten): Kacheln nur wenn sie mehr sagen als die Liste (F1),
// Handy zeigt zuerst 10 Zeilen (F2), gleiche Namen bekommen ein Wort dahinter (F3). Reine Funktionen aus lib/quick/sicht.js.
import { describe, it, expect } from 'vitest';
import { addView, starter } from '../src/lib/quick/quicklinks.js';
import { cleanUsage } from '../src/lib/quick/usage.js';
import { topPins, showTop, phoneRows, shownNames, PHONE_ROWS, PHONE_FREE } from '../src/lib/quick/sicht.js';

const pages = (n) => {
  let s = { groups: [], pins: [] };
  for (let i = 0; i < n; i++) s = addView(s, `#/trips/x${i}`, `Seite ${i}`, '', '2026-12-01');
  return s;
};

describe('F1: Kacheln nur, wenn sie mehr sagen als die Liste', () => {
  it('«Lately pinned» is the list order: no tiles', () => {
    const s = starter();
    expect(showTop(s, topPins(s, cleanUsage(null), '2026-12-29'))).toBe(false);
  });
  it('a list that is not longer than the tiles needs none', () => {
    const s = pages(3);
    const u = cleanUsage({ days: { '#/trips/x0': ['2026-12-28', '2026-12-27', '2026-12-26'], '#/trips/x1': ['2026-12-28', '2026-12-27'], '#/trips/x2': ['2026-12-28'] } });
    const top = topPins(s, u, '2026-12-29');
    expect(top.byUse).toBe(true);
    expect(showTop(s, top)).toBe(false);
  });
  it('the use re-ordered a long list: tiles show', () => {
    const s = pages(12);
    const u = cleanUsage({ days: { '#/trips/x9': ['2026-12-28', '2026-12-27'], '#/trips/x7': ['2026-12-28'], '#/trips/x8': ['2026-12-27'] } });
    const top = topPins(s, u, '2026-12-29');
    expect(top.byUse).toBe(true);
    expect(showTop(s, top)).toBe(true);
  });
  it('the most used are already the first rows: no tiles', () => {
    const s = pages(12); // a new favourite stands first: x11, x10, x9 ...
    const d = (n) => ['2026-12-28', '2026-12-27', '2026-12-26', '2026-12-25'].slice(0, n);
    const u = cleanUsage({ days: { '#/trips/x11': d(4), '#/trips/x10': d(3), '#/trips/x9': d(2), '#/trips/x8': d(1) } });
    const top = topPins(s, u, '2026-12-29');
    expect(top.byUse).toBe(true);
    expect(top.top.map((x) => x.pin.href)).toEqual(['#/trips/x11', '#/trips/x10', '#/trips/x9', '#/trips/x8']);
    // the four used ones are the first four rows: the tiles say nothing the list does not
    expect(showTop(s, top)).toBe(false);
  });
});

describe('F2: Handy zeigt zuerst zehn Zeilen', () => {
  it('a long list shows 10, a short one all, «all» shows everything', () => {
    expect(PHONE_ROWS).toBe(10);
    expect(phoneRows(55)).toBe(10);
    expect(phoneRows(55, true)).toBe(55);
    expect(phoneRows(PHONE_FREE)).toBe(PHONE_FREE);
    expect(phoneRows(13)).toBe(10);
    expect(phoneRows(0)).toBe(0);
  });
});

describe('F3: gleiche Namen bekommen ein Wort dahinter', () => {
  const lab = (p) => p.name || p.title;
  const place = (p) => ({ '#/flow/training': 'Woche › Training', '#/flow/training?view=list': 'Woche › Training', '#/trips/vorschlaege/ski': 'Touren › Skitouren', '#/trips/vorschlaege/sm-33': 'Touren › Abenteuer' })[p.href] ?? '';
  const pin = (id, href, title, extra = {}) => ({ id, feature: '', href, title, name: '', note: '', group: '', ...extra });
  it('a page and its list view: «Page» and «List»', () => {
    const pins = [pin('a', '#/flow/training', 'Training'), pin('b', '#/flow/training?view=list', 'Training'), pin('c', '#/week', 'Woche')];
    const m = shownNames(pins, lab, place, (x) => ({ 'List|view': 'Liste', 'Page|quick': 'Seite' })[x] ?? x);
    expect(m.get('a')).toBe('Training · Seite');
    expect(m.get('b')).toBe('Training · Liste');
    expect(m.get('c')).toBe('Woche');
  });
  it('same name, different place: the last part of the place tells them apart', () => {
    const pins = [pin('a', '#/trips/vorschlaege/ski', 'Tourenvorschläge'), pin('b', '#/trips/vorschlaege/sm-33', 'Tourenvorschläge')];
    const m = shownNames(pins, lab, place);
    expect(m.get('a')).toBe('Tourenvorschläge · Skitouren');
    expect(m.get('b')).toBe('Tourenvorschläge · Abenteuer');
  });
  it('a row shows its place: different places keep the plain name there', () => {
    const pins = [pin('a', '#/trips/vorschlaege/ski', 'Tourenvorschläge'), pin('b', '#/trips/vorschlaege/sm-33', 'Tourenvorschläge')];
    const m = shownNames(pins, lab, place, (x) => x, { viaPlace: true });
    expect(m.get('a')).toBe('Tourenvorschläge');
  });
  it('a name you typed yourself is left alone', () => {
    const pins = [pin('a', '#/flow/training', 'Training', { name: 'Mein Training' }), pin('b', '#/flow/training?view=list', 'Training')];
    const m = shownNames(pins, lab, place);
    expect(m.get('a')).toBe('Mein Training');
    expect(m.get('b')).toBe('Training');
  });
  it('no same names: nothing changes', () => {
    const pins = [pin('a', '#/week', 'Woche'), pin('b', '#/trips', 'Touren')];
    const m = shownNames(pins, lab, place);
    expect([...m.values()]).toEqual(['Woche', 'Touren']);
  });
});
