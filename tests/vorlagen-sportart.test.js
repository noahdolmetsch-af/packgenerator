// Bereich: Touren
// «Ein Editor» (Noah «Ja, so umsetzen» und «Ja, Sportart mitspeichern» 19.12.2026): die Vorlage merkt ihre Sportart.
import { describe, it, expect } from 'vitest';
import { kindChoices, kindLabel, kindKey, tplSport, withKind } from '../src/lib/tpl/kinds.js';
import { blankTemplate, templateFrom, bestTemplate } from '../src/lib/templates.js';

describe('Sportart der Vorlage', () => {
  it('«Neue Vorlage» bietet dieselben Sportarten wie «Neue Tour»', () => {
    const keys = kindChoices([]).map((c) => c.key);
    for (const k of ['cycling', 'gravel', 'xc', 'downhill', 'bikepacking', 'ski', 'hiking', 'weekend', 'travel']) expect(keys).toContain(k);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('eine Fahrrad-Sportart packt aus dem Bike-Bereich, Skitour aus ihrem eigenen', () => {
    const by = Object.fromEntries(kindChoices([]).map((c) => [c.key, c]));
    expect(by.cycling.area).toBe('bikepacking');
    expect(by.gravel.area).toBe('bikepacking');
    expect(by.ski.area).toBe('ski');
    expect(by.weekend.sport).toBeNull();
  });
  it('die Namen kommen durch t()', () => {
    const by = Object.fromEntries(kindChoices([]).map((c) => [c.key, c]));
    expect(kindLabel(by.cycling, (x) => `<${x}>`)).toMatch(/^<Cycling/);
  });
  it('eine neue Vorlage trägt Bereich und Sportart; eine ältere hat keine Sportart und zeigt ihren Bereich', () => {
    const tpl = blankTemplate({ id: 'a', name: 'x', domain: 'bikepacking', sport: 'gravel' });
    expect(tpl).toMatchObject({ domain: 'bikepacking', sport: 'gravel' });
    expect(tplSport(tpl)).toBe('gravel');
    expect(kindKey(tpl)).toBe('gravel');
    const old = { id: 'b', domain: 'ski' };
    expect(tplSport(old)).toBeNull();
    expect(kindKey(old)).toBe('ski');
    expect(kindKey({ id: 'c' })).toBe('bikepacking');
  });
  it('eine Sportart aus einem anderen Bereich zählt nicht', () => {
    expect(tplSport({ domain: 'ski', sport: 'gravel' })).toBeNull();
  });
  it('Sportart wechseln: Bereich und Sportart ändern sich; ohne Velo im neuen Bereich fällt das Velo weg', () => {
    const by = Object.fromEntries(kindChoices([]).map((c) => [c.key, c]));
    const tpl = { ...blankTemplate({ id: 'a', name: 'x', domain: 'bikepacking', sport: 'cycling' }), bikeId: 'v1', setup: { frame: 'bag1' } };
    expect(withKind(tpl, by.gravel)).toMatchObject({ domain: 'bikepacking', sport: 'gravel', bikeId: 'v1' });
    expect(withKind(tpl, by.ski)).toMatchObject({ domain: 'ski', sport: 'ski', bikeId: null, setup: {} });
  });
  it('«Als Vorlage merken» nimmt die Sportart der Tour mit', () => {
    const trip = { id: 't1', domain: 'bikepacking', sport: 'gravel', days: 1, entries: [] };
    expect(templateFrom(trip, { id: 'tpl', name: 'Runde' }).sport).toBe('gravel');
    expect(templateFrom({ id: 't2', days: 1, entries: [] }, { id: 'tpl', name: 'Alt' }).sport).toBeNull();
  });
  it('«Neue Tour» schlägt bei sonst gleichem Stand die Vorlage der Sportart vor', () => {
    const tpl = (id, extra = {}) => ({ id, name: id, days: 1, createdAt: '2026-01-01T00:00:00Z', ...extra });
    const list = [tpl('a'), tpl('b', { sport: 'gravel' })];
    expect(bestTemplate(list, { days: 1, sport: 'gravel' }, [], '2026-12-18').id).toBe('b');
    expect(bestTemplate(list, { days: 1, sport: 'xc' }, [], '2026-12-18').id).toBe('a');
  });
});
