// Bereich: Suche und Finden
// «Suche findet Menü-Seiten» (Noah «jetzt» 11.12.2026, Navigationstest N-1, N-3): die Seiten, die nur das Menü oder «Ich» erreicht, sind Seitentreffer;
// ein alter Name verdrängt nie den heutigen Namen einer anderen Seite.
import { describe, it, expect } from 'vitest';
import { searchAll, pageStep, exactPage } from '../src/lib/search.js';

const rowsOf = (q) => searchAll(q, { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? [];

describe('pages of the menu are page hits', () => {
  const cases = [
    ['Handbuch', '#/me/handbook'],
    ['Kursblick', '#/kurse'],
    ['Hilfe und Funktionen', '#/features'],
    ['Neue Gemeinden', '#/trips/gemeinden'],
    ['Meine Velos', '#/bikes'],
    ['Datenschutz', '#/me/privacy'],
    ['Favoriten', '#/quick'],
    ['Heute', '#/'],
  ];
  for (const [q, href] of cases) {
    it(`«${q}» finds ${href}`, () => {
      expect(rowsOf(q).some((r) => r.href === href), rowsOf(q).map((r) => r.href).join(' ')).toBe(true);
    });
  }
});

describe('the present name beats an old name', () => {
  const stand = { title: 'Stand', href: '#/auswerten' }; // its old name was «Heute»
  const heute = { title: 'Heute', href: '#/' };
  it('«Heute»: the page named Heute is step 0, the old name of Stand is step 1', () => {
    expect(pageStep(heute, 'Heute')).toBe(0);
    expect(pageStep(stand, 'Heute')).toBe(1);
  });
  it('Enter target for «Heute» is the start page, whatever the order of the rows', () => {
    const groups = [{ kind: 'page', rows: [stand, heute] }];
    expect(exactPage(groups, 'Heute')).toBe(heute);
  });
});

describe('«Meine Velos» is a name, not the filter «Velos»', () => {
  it('the smart search keeps the page hit and does not narrow to bikes', async () => {
    const { smartSearch, parseFilters } = await import('../src/lib/kisuche/smart.js');
    expect(parseFilters('Meine Velos').kinds.size).toBe(0);
    expect(parseFilters('velos jura').kinds.has('bike')).toBe(true);
    const g = smartSearch('Meine Velos', { items: [], trips: [], templates: [], bikes: [], notes: [], events: [], diary: [] }).groups;
    expect(g.find((x) => x.kind === 'page')?.rows.some((r) => r.href === '#/bikes')).toBe(true);
  });
});
