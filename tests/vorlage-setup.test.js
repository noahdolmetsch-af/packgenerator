// Bereich: Touren
// «Taschen-Setup und Vorlage sind eine Sache» (Packvorlagen auffindbar, Schritt 7; Noah «ja» 20.12.2026): a template
// with a bike points at one bag setup of that bike; nothing is rewritten at once. Fictional data only.
import { describe, it, expect } from 'vitest';
import { STD, tplSetupOf, withSetupBags, templatesOfSetup, sameBags } from '../src/lib/setups.js';
import { tripFromTemplate } from '../src/lib/templates.js';

const bike = {
  id: 'test_data_gtp_gravel',
  name: 'Gravel Test',
  slots: ['seat', 'frame', 'bar', 'top'],
  setup: { seat: 'seat13', frame: 'frame' },
  setups: [{ id: 'bp', name: 'Bikepacking', bags: { seat: 'seat13', frame: 'frame', bar: 'bar' }, items: [{ itemId: 'quilt', slot: 'bar', qty: 1 }] }],
};
const items = [
  { id: 'zelt', name: 'Zelt', ownership: 'owned', weightG: 1000 },
  { id: 'quilt', name: 'Quilt', ownership: 'owned', weightG: 600 },
];
const tpl = (more = {}) => ({ id: 'tpl-x', name: 'test_data_gtp_ Jura', domain: 'bikepacking', blocks: [], without: {}, extras: [{ itemId: 'zelt', qty: 1 }, { itemId: 'quilt', qty: 1 }], slots: {}, qty: {}, bikeId: bike.id, setup: {}, ...more });

describe('tplSetupOf', () => {
  it('a chosen setup wins', () => {
    expect(tplSetupOf(tpl({ setupId: 'bp' }), bike).id).toBe('bp');
  });
  it('without a choice: the setup with the same bags, no own bags = Standard', () => {
    expect(tplSetupOf(tpl({ setup: { seat: 'seat13', frame: 'frame', bar: 'bar' } }), bike).id).toBe('bp');
    expect(tplSetupOf(tpl({ setup: { frame: 'frame', seat: 'seat13' } }), bike).id).toBe(STD);
    expect(tplSetupOf(tpl(), bike).id).toBe(STD);
  });
  it('own bags that match no setup stay own (null), also when the chosen setup was deleted', () => {
    expect(tplSetupOf(tpl({ setup: { seat: 'seat13', top: 'top1' } }), bike)).toBeNull();
    expect(tplSetupOf(tpl({ setupId: 'gone', setup: { seat: 'seat13', top: 'top1' } }), bike)).toBeNull();
    expect(tplSetupOf(tpl({ setupId: 'gone', setup: { seat: 'seat13', frame: 'frame', bar: 'bar' } }), bike).id).toBe('bp');
  });
  it('no bike or another bike: no setup', () => {
    expect(tplSetupOf(tpl({ bikeId: null }), bike)).toBeNull();
    expect(tplSetupOf(tpl(), { ...bike, id: 'other' })).toBeNull();
  });
  it('a change under My setup reaches the template', () => {
    const changed = { ...bike, setups: [{ ...bike.setups[0], bags: { seat: 'seat13', bar: 'bar' } }] };
    expect(withSetupBags(tpl({ setupId: 'bp' }), changed).setup).toEqual({ seat: 'seat13', bar: 'bar' });
    expect(withSetupBags(tpl({ setup: { top: 'top1' } }), bike).setup).toEqual({ top: 'top1' });
  });
  it('sameBags ignores empty places and order', () => {
    expect(sameBags({ a: '1', b: null }, { a: '1' })).toBe(true);
    expect(sameBags({ a: '1' }, { a: '2' })).toBe(false);
  });
});

describe('templatesOfSetup', () => {
  it('lists the templates of one setup, without archived ones', () => {
    const list = [tpl({ id: 'a', setupId: 'bp' }), tpl({ id: 'b' }), tpl({ id: 'c', setupId: 'bp', archivedAt: '2026-12-01' }), tpl({ id: 'd', bikeId: null })];
    expect(templatesOfSetup(list, bike, 'bp').map((x) => x.id)).toEqual(['a']);
    expect(templatesOfSetup(list, bike, STD).map((x) => x.id)).toEqual(['b']);
  });
});

describe('tripFromTemplate with a setup', () => {
  const draft = { title: 'test_data_gtp_ Tour', startDate: '2026-10-05', days: 2, bike };
  it('starts with the setup of the template: its bags, its places and its id', () => {
    const trip = tripFromTemplate(draft, tpl({ setupId: 'bp' }), items, 5);
    expect(trip.setupId).toBe('bp');
    expect(trip.setup).toMatchObject({ seat: 'seat13', frame: 'frame', bar: 'bar' });
    expect(trip.entries.find((e) => e.itemId === 'quilt').slot).toBe('bar');
  });
  it('on another bike the template starts with that bike\'s Standard, as before', () => {
    const other = { ...bike, id: 'other', setup: { seat: 'seatX' } };
    const trip = tripFromTemplate({ ...draft, bike: other }, tpl({ setupId: 'bp' }), items, 5);
    expect(trip.setupId).toBe(STD);
    expect(trip.setup.bar).toBeUndefined();
  });
  it('own bags still go on top of Standard, as before', () => {
    const trip = tripFromTemplate(draft, tpl({ setup: { top: 'top1' } }), items, 5);
    expect(trip.setupId).toBe(STD);
    expect(trip.setup).toMatchObject({ seat: 'seat13', frame: 'frame', top: 'top1' });
  });
});
