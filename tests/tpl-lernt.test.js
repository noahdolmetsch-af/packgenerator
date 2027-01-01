// Bereich: Touren
// «Vorlage lernt aus der Fahrt» (tripLearn, applyLearn) und «Vorlagen-Gesundheit» (templateHealth), Noah «alles verbessern» 01.01.2027. Fictional data only.
import { describe, it, expect } from 'vitest';
import { tripLearn, applyLearn } from '../src/lib/review/vorlagelernt.js';
import { templateHealth } from '../src/lib/tpl/gesundheit.js';
import { lang } from '../src/lib/i18n.svelte.js';

lang.v = 'en';
const P = 'test_data_gtp_';
const item = (id, extra = {}) => ({ id, name: `${P}${id}`, category: 'clothing', weightG: 100, ownership: 'own', domains: ['bikepacking'], ...extra });
const ITEMS = [item('a'), item('b'), item('c'), item('d'), item('t', { category: 'tools' }), item('g', { ownership: 'gone' })];
const tpl = (extras, more = {}) => ({ id: 'tp', name: `${P}V`, blocks: [], extras: extras.map((itemId) => ({ itemId, qty: 1 })), without: {}, slots: {}, qty: {}, createdAt: '2026-01-01T00:00:00Z', ...more });
const trip = (ids) => ({ id: 'tr', title: 'T', startDate: '2026-12-01', days: 1, templateId: 'tp', entries: ids.map((itemId) => ({ itemId, qty: 1, slot: 'body' })) });

describe('tripLearn', () => {
  it('finds the items of the template not used and the used ones that are not in it', () => {
    const d = { gearAnswer: 'tapped', items: { a: 'unused', b: 'unused' } };
    const r = tripLearn(tpl(['a', 'b', 'c']), trip(['a', 'b', 'c', 'd']), d, ITEMS, []);
    expect(r.out).toEqual(['a', 'b']);
    expect(r.inn).toEqual(['d']);
  });
  it('says nothing when the debrief did not answer the gear', () => {
    expect(tripLearn(tpl(['a']), trip(['a', 'd']), { items: {} }, ITEMS, [])).toEqual({ out: [], inn: [] });
  });
  it('never offers tools or items you let go', () => {
    const d = { gearAnswer: 'all', items: { t: 'unused' } };
    const r = tripLearn(tpl(['t']), trip(['t', 'g']), d, ITEMS, []);
    expect(r).toEqual({ out: [], inn: [] });
  });
});

describe('applyLearn', () => {
  it('takes the ticked ones out and puts the ticked ones in as single items', () => {
    const next = applyLearn(tpl(['a', 'b']), { out: ['a'], inn: ['d'] }, trip(['a', 'b', 'd']), ITEMS, []);
    expect(next.extras.map((x) => x.itemId).sort()).toEqual(['b', 'd']);
  });
  it('leaves the original template as it was', () => {
    const base = tpl(['a']);
    applyLearn(base, { out: ['a'], inn: [] }, trip(['a']), ITEMS, []);
    expect(base.extras.map((x) => x.itemId)).toEqual(['a']);
  });
});

describe('templateHealth', () => {
  const old = tpl(['a'], { id: 'old', createdAt: '2025-01-01T00:00:00Z' });
  const fresh = tpl(['b'], { id: 'fresh', createdAt: '2026-12-01T00:00:00Z' });
  const letgo = tpl(['g'], { id: 'letgo', createdAt: '2026-12-01T00:00:00Z' });
  it('names a template not used for a year and one with an item you let go', () => {
    const h = templateHealth([old, fresh, letgo], [], ITEMS, [], '2027-01-01');
    expect(h.stale.map((x) => x.id)).toEqual(['old']);
    expect(h.gone.map((x) => x.tpl.id)).toEqual(['letgo']);
    expect(h.n).toBe(2);
  });
  it('leaves archived templates out and is empty when all is well', () => {
    expect(templateHealth([{ ...old, archivedAt: '2026-12-01T00:00:00Z' }, fresh], [], ITEMS, [], '2027-01-01').n).toBe(0);
  });
});
