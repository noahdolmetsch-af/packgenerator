// Bereich: Suche und Finden
import { describe, it, expect } from 'vitest';
import { SUGGESTIONS, THEMES, THEME, appState, suggestionsOf, countOf, setHidden, themeOfHash, themeFromHash, themeHref } from '../src/lib/inspiration/appvorschlaege.js';
import de from '../src/lib/i18n/de/appvorschlaege.js';

describe('Vorschläge der App: die Liste', () => {
  it('hat 43 Links, jeder mit eigener Id und einer sauberen Adresse', () => {
    expect(SUGGESTIONS.length).toBe(43);
    expect(new Set(SUGGESTIONS.map((x) => x.id)).size).toBe(SUGGESTIONS.length);
    expect(new Set(SUGGESTIONS.map((x) => x.url)).size).toBe(SUGGESTIONS.length);
    for (const x of SUGGESTIONS) expect(() => new URL(x.url)).not.toThrow();
    for (const x of SUGGESTIONS) expect(x.url.startsWith('https://')).toBe(true);
  });
  it('gehört jeder Link zu einem Thema, und jedes Thema hat Links', () => {
    for (const x of SUGGESTIONS) expect(THEME[x.theme]).toBeTruthy();
    for (const th of THEMES) expect(SUGGESTIONS.some((x) => x.theme === th.key)).toBe(true);
  });
  it('sagt bei jedem Link die Sprache und nur einer ist teils bezahlt', () => {
    for (const x of SUGGESTIONS) expect(['de', 'en']).toContain(x.lang);
    expect(SUGGESTIONS.filter((x) => x.cost === 'part').map((x) => x.id)).toEqual(['whiterisk']);
  });
  it('hat zu jedem Text einen deutschen Eintrag', () => {
    for (const x of SUGGESTIONS) {
      expect(de[x.title], x.title).toBeTruthy();
      expect(de[x.why], x.why).toBeTruthy();
    }
    for (const th of THEMES) expect(de[th.name], th.name).toBeTruthy();
  });
  it('nimmt nichts mit persönlichen Daten in die Adressen', () => {
    for (const x of SUGGESTIONS) expect(x.url).not.toMatch(/token|key=|@|password/i);
  });
});

describe('Vorschläge der App: Auswahl', () => {
  it('zeigt ohne Auswahl alle Links', () => {
    expect(suggestionsOf().length).toBe(43);
    expect(countOf('all')).toBe(43);
  });
  it('filtert nach Thema', () => {
    const ski = suggestionsOf({ theme: 'ski' });
    expect(ski.length).toBeGreaterThan(3);
    expect(ski.every((x) => x.theme === 'ski')).toBe(true);
  });
  it('blendet mit «Nur Deutsch» die englischen Seiten aus', () => {
    const de = suggestionsOf({ onlyDe: true });
    expect(de.length).toBeGreaterThan(10);
    expect(de.length).toBeLessThan(43);
    expect(de.every((x) => x.lang === 'de')).toBe(true);
  });
  it('blendet weggelegte Links aus und holt sie zurück', () => {
    const away = setHidden(undefined, 'sac-lawinen', true);
    expect(suggestionsOf({ ...away }).some((x) => x.id === 'sac-lawinen')).toBe(false);
    expect(countOf('all', away)).toBe(42);
    const back = setHidden(away, 'sac-lawinen', false);
    expect(back.hidden).toEqual([]);
  });
  it('legt einen Link nie doppelt weg und kennt keine fremden Ids', () => {
    const s = setHidden(setHidden(undefined, 'lighterpack', true), 'lighterpack', true);
    expect(s.hidden).toEqual(['lighterpack']);
    expect(appState({ onlyDe: 1, hidden: ['nope', 'sleep'] })).toEqual({ onlyDe: true, hidden: ['sleep'] });
    expect(appState(undefined)).toEqual({ onlyDe: false, hidden: [] });
  });
});

describe('Vorschläge der App: welches Thema passt zur Seite', () => {
  it.each([
    ['#/ski/check', 'ski'],
    ['#/ski/start', 'ski'],
    ['#/flow/act/meditation', 'meditation'],
    ['#/flow/act/meditation/log', 'meditation'],
    ['#/flow/sport/act%3Atennis', 'tennis'],
    ['#/flow/training', 'training'],
    ['#/flow/form', 'training'],
    ['#/race/abc', 'races'],
    ['#/me/alltag/einkauf', 'cooking'],
    ['#/trips/fuel', 'cooking'],
    ['#/bikes?tab=care&view=wear', 'repair'],
    ['#/bikes?view=x&tab=care', 'repair'],
    ['#/pack', 'bikepacking'],
    ['#/trips/dreams', 'tours'],
    ['#/mountain', 'tours'],
  ])('%s → %s', (hash, theme) => expect(themeOfHash(hash)).toBe(theme));
  it('kennt Seiten ohne Thema', () => {
    for (const h of ['', '#/', '#/inspiration', '#/bikes', '#/bikes?tab=rig', '#/me/data', '#/skiing']) expect(themeOfHash(h)).toBe(null);
  });
  it('findet das Thema in der Adresse von Inspiration wieder', () => {
    for (const th of THEMES) expect(themeFromHash(themeHref(th.key))).toBe(th.key);
    expect(themeFromHash('#/inspiration')).toBe(null);
    expect(themeFromHash('#/inspiration?thema=gibtsnicht')).toBe(null);
  });
});
