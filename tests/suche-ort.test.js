// «Suche am Ort» (Warteliste 1, V2; Noah «2a», «3b»): rules in src/lib/suche/ort.js
import { describe, it, expect } from 'vitest';
import { hereKind, placeRows, featuresOf, PAGE_ROWS, groupOfHref, searchCount } from '../src/lib/suche/ort.js';
import DE from '../src/lib/i18n/de/index.js';

const tr = (s) => DE[s] ?? s.replace(/\|[a-z]+$/, '');

describe('hereKind', () => {
  it('knows the two pages and nothing else (Touren has its own bar since 26.11.2026)', () => {
    expect(hereKind('#/me')).toBe('me');
    expect(hereKind('#/trips?tab=x')).toBe(null);
    expect(hereKind('#/auswerten/')).toBe(null); // Stand starts with «Bereit», no field (Noah «1a» 13.12.2026)
    expect(hereKind('#/me/data')).toBe(null);
    expect(hereKind('#/')).toBe(null);
  });
});

describe('placeRows', () => {
  it('has functions under Ich and under Auswerten', () => {
    expect(featuresOf('me').length).toBeGreaterThan(10);
    expect(featuresOf('auswerten').length).toBeGreaterThan(0);
  });
  it('finds only rows of the page and functions of the place', () => {
    const mine = new Set(featuresOf('me').map((f) => f.id));
    for (const r of placeRows('backup', 'me')) expect(r.rowKey ? true : mine.has(r.featureId)).toBe(true);
    expect(placeRows('x', 'me')).toEqual([]);
  });
  // Impeccable Ich 01.01.2027 (F1, Noah «1a»): the rows the page shows come first, under the heading the page shows
  it('puts the row of the page first: «Wohnort» finds the row Wohnort, «Sprache» the row Sprache', () => {
    const w = placeRows('wohnort', 'me', tr);
    expect(w[0]).toMatchObject({ rowKey: 'place', title: 'Wohnort', sub: 'Einstellungen', href: '#/me?wohnort' });
    const l = placeRows('sprache', 'me', tr);
    expect(l[0]).toMatchObject({ rowKey: 'lang', title: 'Sprache', sub: 'Einstellungen', jump: '[data-row="lang"]' });
  });
  it('finds a row by a word the page does not show (dunkel, Mitteilung, Papierkorb)', () => {
    expect(placeRows('dunkel', 'me', tr)[0].rowKey).toBe('look');
    expect(placeRows('mitteilung', 'me', tr)[0].rowKey).toBe('reminders');
    expect(placeRows('papierkorb', 'me', tr)[0].rowKey).toBe('trash');
  });
  it('never names a group the page does not show, and never lists a title twice', () => {
    const groups = new Set(['Daten', 'Erinnerungen', 'Einstellungen', 'Die App', 'Weitere Orte', 'Ausprobieren und Aufräumen']);
    for (const q of ['backup', 'listen', 'strava', 'gemini', 'schrift', 'löschen', 'datenschutz', 'sprache']) {
      const rows = placeRows(q, 'me', tr);
      for (const r of rows) expect(groups.has(r.sub), `${q}: ${r.title} → ${r.sub}`).toBe(true);
      const titles = rows.map((r) => r.title.toLowerCase());
      expect(new Set(titles).size, q).toBe(titles.length);
    }
  });
  it('counts the rows of the page with the functions', () => {
    expect(searchCount('me')).toBe(featuresOf('me').length + PAGE_ROWS.me.length);
    expect(searchCount('auswerten')).toBe(featuresOf('auswerten').length);
  });
});

describe('groupOfHref', () => {
  it('maps an address to the heading of Ich', () => {
    expect(groupOfHref('#/me/data?x=1')).toBe('Data');
    expect(groupOfHref('#/me/push')).toBe('Reminders');
    expect(groupOfHref('#/me/ruhig/aus')).toBe('Settings');
    expect(groupOfHref('#/assistent/gemini')).toBe('The app');
    expect(groupOfHref('#/me', 'Keyboard shortcuts')).toBe('The app');
    expect(groupOfHref('#/me', 'Tidy up test data')).toBe('Try out and tidy up');
    expect(groupOfHref('#/me/mini')).toBe('Other places|list');
  });
});
