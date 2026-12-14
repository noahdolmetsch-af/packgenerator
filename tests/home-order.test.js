// Bereich: Heute
// «Heute frei anordnen» (Noah 14.12.2026 «1-5a»): die eine Reihenfolge für Blöcke und Kacheln (src/lib/home/order.js, teile.js). Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import { ORDER_KEY, FIXED_BLOCKS, TILE_BLOCK, normOrder, isCustom, orderRecord, arrange, startOrder, moveStep, moveEdge, hidePart, showPart } from '../src/lib/home/order.js';
import { BLOCK_INFO, defaultParts, infoOf, MORE_AREAS } from '../src/lib/home/teile.js';
import { READY } from '../src/lib/home/tiles.js';
import DE from '../src/lib/i18n/de/index.js';

const D = ['b:A', 'b:B', 't:c', 't:d', 'b:E'];

describe('Heute: die gespeicherte Reihenfolge', () => {
  it('der Schlüssel heisst homeOrder', () => {
    expect(ORDER_KEY).toBe('homeOrder');
  });
  it('normOrder lässt nur Ids und keine Doppelten durch', () => {
    expect(normOrder({ order: ['b:A', 'b:A', 'x', 3, 't:c'], hidden: ['t:c', 'q'] })).toEqual({ order: ['b:A', 't:c'], hidden: ['t:c'] });
    expect(normOrder(null)).toEqual({ order: [], hidden: [] });
    expect(normOrder('kaputt')).toEqual({ order: [], hidden: [] });
  });
  it('eine eigene Reihenfolge gibt es nur mit mindestens einem Teil', () => {
    expect(isCustom(null)).toBe(false);
    expect(isCustom({ order: [] })).toBe(false);
    expect(isCustom({ order: ['b:A'] })).toBe(true);
    expect(orderRecord({ order: ['b:A'], hidden: [] })).toEqual({ v: 1, order: ['b:A'], hidden: [] });
  });
});

describe('Heute: arrange', () => {
  it('ohne Eintrag steht alles in der Reihenfolge der App', () => {
    expect(arrange(D, null)).toEqual({ all: D, shown: D, hidden: [] });
  });
  it('die gespeicherte Reihenfolge gilt, Unbekanntes fällt weg', () => {
    const a = arrange(D, { order: ['t:d', 'b:gibt-es-nicht', 'b:A', 'b:E', 't:c', 'b:B'], hidden: [] });
    expect(a.all).toEqual(['t:d', 'b:A', 'b:E', 't:c', 'b:B']);
  });
  it('ein neuer Teil steht gleich hinter seinem Vorgänger der App', () => {
    const a = arrange(D, { order: ['b:E', 'b:A', 'b:B', 't:c'], hidden: [] });
    // t:d folgt in der App auf t:c
    expect(a.all).toEqual(['b:E', 'b:A', 'b:B', 't:c', 't:d']);
  });
  it('ein neuer erster Teil steht ganz oben', () => {
    expect(arrange(['b:Neu', ...D], { order: D, hidden: [] }).all[0]).toBe('b:Neu');
  });
  it('Ausgeblendetes bleibt an seinem Platz in der Liste, zeigt sich aber nicht', () => {
    const a = arrange(D, { order: D, hidden: ['b:B', 'b:weg'] });
    expect(a.shown).toEqual(['b:A', 't:c', 't:d', 'b:E']);
    expect(a.hidden).toEqual(['b:B']);
    expect(a.all).toEqual(D);
  });
});

describe('Heute: verschieben, ausblenden, zurück', () => {
  it('eine Stelle nach oben und unten', () => {
    expect(moveStep(D, null, 't:c', -1).order).toEqual(['b:A', 't:c', 'b:B', 't:d', 'b:E']);
    expect(moveStep(D, null, 'b:A', 1).order).toEqual(['b:B', 'b:A', 't:c', 't:d', 'b:E']);
  });
  it('am Rand passiert nichts', () => {
    expect(moveStep(D, null, 'b:A', -1).order).toEqual(D);
    expect(moveStep(D, null, 'b:E', 1).order).toEqual(D);
  });
  it('ein ausgeblendeter Teil dazwischen wird übersprungen', () => {
    const cfg = { order: D, hidden: ['b:B'] };
    const m = moveStep(D, cfg, 'b:A', 1);
    expect(m.order).toEqual(['t:c', 'b:B', 'b:A', 't:d', 'b:E']);
    expect(arrange(D, m).shown).toEqual(['t:c', 'b:A', 't:d', 'b:E']);
  });
  it('ganz nach oben und ganz nach unten', () => {
    expect(moveEdge(D, null, 't:d', 'top').order).toEqual(['t:d', 'b:A', 'b:B', 't:c', 'b:E']);
    expect(moveEdge(D, null, 'b:A', 'bottom').order).toEqual(['b:B', 't:c', 't:d', 'b:E', 'b:A']);
  });
  it('ausblenden und wieder zeigen, an derselben Stelle', () => {
    const h = hidePart(D, null, 't:c');
    expect(arrange(D, h).shown).toEqual(['b:A', 'b:B', 't:d', 'b:E']);
    const s = showPart(D, h, 't:c');
    expect(arrange(D, s).shown).toEqual(D);
  });
  it('startOrder blendet nur bekannte Teile aus', () => {
    expect(startOrder(D, ['t:c', 't:fremd'])).toEqual({ order: D, hidden: ['t:c'] });
  });
  it('nichts davon verändert die übergebene Eingabe', () => {
    const cfg = Object.freeze({ order: Object.freeze([...D]), hidden: Object.freeze([]) });
    expect(() => [moveStep(D, cfg, 'b:B', 1), moveEdge(D, cfg, 'b:B', 'top'), hidePart(D, cfg, 'b:B'), showPart(D, cfg, 'b:B')]).not.toThrow();
  });
});

describe('Heute: die Reihenfolge der App als Liste', () => {
  const blocks = [
    { name: 'AbhakenOben', slot: 'gruss', order: 4 },
    { name: 'LetzteAktivitaet', slot: 'gruss', order: 2 },
    { name: 'AppWartet', slot: 'gruss', order: 45 },
    { name: 'FavoritenOben', slot: 'gruss', order: 20 },
    { name: 'Weitermachen', slot: 'unter-gruss', order: 20 },
    { name: 'WarnZeile', slot: 'vor-wand', order: 10 },
    { name: 'WetterOben', slot: 'vor-wand', order: 20 },
    { name: 'KmZeile', slot: 'nach-wand', order: 10 },
    { name: 'NeuSeit', slot: 'nach-wand', order: 20 },
  ];
  const tiles = [{ id: 'haken', size: 'long' }, { id: 'pins', size: 'long' }, { id: 'body', size: 'l' }, { id: 'week', size: 'l' }, { id: 'bikes', size: 'long' }, { id: 'milestones', size: 's' }];
  const { ids, more } = defaultParts(blocks, tiles, null);
  it('Blöcke vor der Wand, die Kacheln, dann Blöcke darunter; feste Blöcke fehlen', () => {
    expect(ids.indexOf('b:LetzteAktivitaet')).toBeLessThan(ids.indexOf('t:haken'));
    expect(ids.indexOf('t:haken')).toBeLessThan(ids.indexOf('t:pins'));
    expect(ids.indexOf('t:pins')).toBeLessThan(ids.indexOf('b:Weitermachen'));
    expect(ids.indexOf('b:WetterOben')).toBeLessThan(ids.indexOf('t:body'));
    expect(ids.indexOf('t:bikes')).toBeLessThan(ids.indexOf('b:NeuSeit'));
    for (const f of FIXED_BLOCKS) expect(ids).not.toContain(`b:${f}`);
    expect(ids).not.toContain('b:AbhakenOben');
    expect(ids).not.toContain('b:FavoritenOben');
  });
  it('«Heute abhaken» und «Favoriten» stehen nur, wenn sie auf der Wand stehen', () => {
    const r = defaultParts(blocks, tiles.filter((x) => x.id !== 'haken'), null);
    expect(r.ids).not.toContain('t:haken');
    expect(r.ids).toContain('t:pins');
  });
  it('was unter «Mehr» stand, ist in `more` (Körperwerte, unterwegs, schnell öffnen, entdecken)', () => {
    expect(MORE_AREAS).toEqual(['body', 'away', 'quick', 'discover']);
    expect(more).toContain('t:bikes');
    expect(more).toContain('t:milestones');
    expect(more).not.toContain('t:body');
    expect(more).not.toContain('t:week');
    expect(more.every((id) => ids.includes(id))).toBe(true);
  });
  it('die fertige Wand der App gibt eine Liste ohne Doppelte', () => {
    const r = defaultParts(blocks, READY, null);
    expect(new Set(r.ids).size).toBe(r.ids.length);
  });
});

describe('Heute: jeder Teil hat einen Namen', () => {
  const dir = 'src/lib/home/heute/bausteine';
  const names = readdirSync(dir).filter((f) => f.endsWith('.svelte')).map((f) => f.replace('.svelte', ''));
  it('jeder Block ist fest, wird von einer Kachel gezeichnet oder hat Name und Zeile', () => {
    for (const n of names) {
      if (FIXED_BLOCKS.includes(n) || Object.values(TILE_BLOCK).includes(n)) continue;
      expect(BLOCK_INFO[n], `${n}: Name in teile.js fehlt`).toBeTruthy();
    }
  });
  it('die Namen und Zeilen haben deutsche Texte', () => {
    for (const [n, i] of Object.entries(BLOCK_INFO)) {
      expect(DE[i.label], `${n}: ${i.label}`).toBeTruthy();
      expect(DE[i.pitch], `${n}: ${i.pitch}`).toBeTruthy();
    }
  });
  it('infoOf nimmt bei Kacheln Name und Zeile der Kachel', () => {
    expect(infoOf('t:body').label).toBe('Your body today');
    expect(infoOf('b:Satz').label).toBe('Sentence of the day|teil');
  });
});
