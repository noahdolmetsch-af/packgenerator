// Bereich: Suche und Finden
// «Packvorlagen auffindbar» Schritt 5 (Noah «Ja, so umsetzen» 19.12.2026): «Vorlage», «Set» und «Baustein» finden zuerst die Seite Vorlagen,
// dann «Neue Vorlage», dann Bausteine (und Automatik); Treffer wie «Vorlagen auswählen» unter Woche › Notizen verschwinden bei diesen Wörtern.
import { describe, it, expect } from 'vitest';
import { searchAll } from '../src/lib/search.js';
import { familyOf, familyFeatures, NOT_PACK } from '../src/lib/suche/vorlagenfamilie.js';
import { FEATURE } from '../src/lib/features.js';

const path = (h) => String(h ?? '').split('?')[0];
const pages = (q) => (searchAll(q, { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? []).map((r) => path(r.href));

describe('die Familie der Packvorlage in der Suche', () => {
  for (const q of ['Vorlage', 'Vorlagen', 'Set', 'Sets', 'Packset']) {
    it(`«${q}»: Vorlagen, Neue Vorlage, Bausteine, Automatik in dieser Reihenfolge`, () => {
      expect(pages(q).slice(0, 4)).toEqual(['#/pack/templates', '#/pack/templates/new', '#/blocks', '#/blocks/automatik']);
    });
  }
  it('«Vorlage» zeigt keine Seite, die das Wort nur erwähnt (Meditation)', () => {
    expect(pages('Vorlage').some((h) => h.startsWith('#/flow/act/meditation'))).toBe(false);
  });
  for (const q of ['Baustein', 'Bausteine']) {
    it(`«${q}»: der genaue Name zuerst, dann Automatik und die Vorlagen`, () => {
      expect(pages(q).slice(0, 4)).toEqual(['#/blocks', '#/blocks/automatik', '#/pack/templates', '#/pack/templates/new']);
    });
  }
  it('«Automatik» und «Regel» führen zu Automatik', () => {
    expect(pages('Automatik')[0]).toBe('#/blocks/automatik');
    expect(pages('Regel')[0]).toBe('#/blocks/automatik');
  });
  it('jede Adresse steht nur einmal da', () => {
    const hrefs = (q) => (searchAll(q, { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? []).map((r) => r.href);
    for (const q of ['Set', 'Vorlage', 'Baustein']) expect(new Set(hrefs(q)).size, q).toBe(hrefs(q).length);
  });
  it('mit einem zweiten Wort bleibt alles wie vorher', () => {
    expect(familyOf('Vorlage Notiz')).toBeNull();
    expect(familyOf('Kette')).toBeNull();
  });
  it('die Notiz-Vorlagen und andere fallen bei «Vorlage» weg, bei «Notizvorlage» nicht', () => {
    for (const id of NOT_PACK) expect(FEATURE[id], id).toBeTruthy();
    const rows = NOT_PACK.map((id) => ({ featureId: id })).concat({ featureId: 'f.ruleuntil' });
    expect(familyFeatures(rows, 'Vorlage').map((r) => r.featureId)).toEqual(['f.ruleuntil']);
    expect(familyFeatures(rows, 'Notizvorlage')).toHaveLength(rows.length);
  });
  it('auch unter «Ich» steht bei «Vorlage» kein Tennis-Flyer', () => {
    const me = searchAll('Vorlage', { more: { rides: [], places: [], learnings: [], care: [], training: [], tasks: [] }, full: 'setting' }).find((g) => g.kind === 'setting')?.rows ?? [];
    expect(me.map((r) => r.id)).not.toContain('f.tennisflyer');
  });
});
