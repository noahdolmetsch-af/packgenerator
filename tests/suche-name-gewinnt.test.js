// Bereich: Suche und Finden
// «Der genaue Name gewinnt» (Noah «Ja, jetzt reparieren» 12.12.2026, Gesamt-Navigationstest N-6 und N-7): eine Seite oder Funktion, die genau so heisst
// wie das Suchwort, steht vor allem, was das Wort nur erwähnt; der heutige Name einer umbenannten Seite zählt als ihr Name.
import { describe, it, expect } from 'vitest';
import { pageStep, exactPageNow, exactFeature, searchAll } from '../src/lib/search.js';
import { mapPages } from '../src/lib/nav/seiten.js';
import { ALTE_NAMEN, neuList } from '../src/lib/nav/altenamen.js';

const page = (id, title, href) => ({ id, title, href });
const groups = [{ kind: 'page', rows: [page('blocks', 'Bausteine', '#/blocks'), page('analysis', 'Auswerten', '#/auswerten'), page('week', 'Woche', '#/week'), page('gear', 'Material', '#/gear')] }];

describe('pageStep: the present name of a renamed page is its name', () => {
  it('«Stand» is the name of the page whose row is called «Auswerten»', () => {
    expect(pageStep(page('analysis', 'Auswerten', '#/auswerten'), 'Stand')).toBe(0);
    expect(pageStep(page('analysis', 'Auswerten', '#/auswerten'), 'stand')).toBe(0);
  });
  it('«Diese Woche» is the name of the page whose row is called «Woche»', () => {
    expect(pageStep(page('week', 'Woche', '#/week'), 'Diese Woche')).toBe(0);
  });
  it('every present name in ALTE_NAMEN is step 0 for its address', () => {
    for (const e of ALTE_NAMEN) {
      expect(neuList(e.href), e.href).toContain(e.neu);
      expect(pageStep({ title: 'irgendwas', href: e.href }, e.neu), e.href).toBe(0);
    }
  });
  it('a word that merely starts a name stays at step 2', () => {
    expect(pageStep(page('blocks', 'Bausteine', '#/blocks'), 'Baus')).toBe(2);
  });
});

describe('exactPageNow: only a page named exactly like the search', () => {
  it('finds the renamed page by its present name', () => {
    expect(exactPageNow(groups, 'Stand')?.id).toBe('analysis');
    expect(exactPageNow(groups, 'Diese Woche')?.id).toBe('week');
    expect(exactPageNow(groups, 'Material')?.id).toBe('gear');
  });
  it('finds nothing for a word that only starts or contains a name', () => {
    expect(exactPageNow(groups, 'Baus')).toBeNull();
    expect(exactPageNow(groups, 'Standard')).toBeNull();
  });
  it('a page without an address never wins', () => {
    expect(exactPageNow([{ kind: 'page', rows: [{ id: 'x', title: 'Stand', action: 'data' }] }], 'Stand')).toBeNull();
  });
});

describe('exactFeature: the function named like the search', () => {
  const feats = [{ id: 'a', title: 'Gruppenfahrt' }, { id: 'b', title: 'Zuletzt gelöscht' }, { id: 'c', title: 'Papierkorb' }];
  it('finds it whatever its place in the list, with umlauts and case', () => {
    expect(exactFeature(feats, 'Zuletzt gelöscht')?.id).toBe('b');
    expect(exactFeature(feats, 'zuletzt geloescht')?.id).toBe('b');
    expect(exactFeature(feats, '  ZULETZT   gelöscht ')?.id).toBe('b');
  });
  it('finds nothing when no function has exactly that name', () => {
    expect(exactFeature(feats, 'Zuletzt')).toBeNull();
    expect(exactFeature([], 'Papierkorb')).toBeNull();
  });
});

describe('exactPageNow: also the functions under «Ich»', () => {
  it('«Zuletzt gelöscht» is found among the rows of kind setting, a page of that name comes first', () => {
    const g = [{ kind: 'setting', rows: [{ id: 's', title: 'Recently deleted', href: '#/me/trash' }] }, { kind: 'page', rows: [{ id: 'p', title: 'Recently deleted', href: '#/trash' }] }];
    expect(exactPageNow(g, 'Recently deleted')?.id).toBe('p');
    expect(exactPageNow([g[0]], 'Recently deleted')?.id).toBe('s');
    expect(exactPageNow([g[0]], 'Recently')).toBeNull();
  });
});

describe('the tab of a place that leads to the place\'s own address is another name of that page', () => {
  it('Auswerten › Stand: the row of the place knows the name of its first tab', () => {
    const row = mapPages().find((r) => r.href === '#/auswerten');
    expect(row?.also, JSON.stringify(row)).toContain('Status|tab');
  });
  it('searching that name finds the page, and the row carries the name that was typed', () => {
    const rows = searchAll('Status', { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? [];
    const hit = rows.find((r) => r.href === '#/auswerten');
    expect(hit, rows.map((r) => `${r.title}|${r.href}`).join(' ; ')).toBeTruthy();
    expect(hit.title).toBe('Status');
    expect(rows[0].href).toBe('#/auswerten');
  });
});
