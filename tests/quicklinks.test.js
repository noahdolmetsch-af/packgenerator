// «Quick Links» (Noah 28.10.2026 «1a 2a 3a 4a 5a»): the pins and their groups (lib/quick/quicklinks.js).
import { describe, it, expect } from 'vitest';
import { FEATURE } from '../src/lib/features.js';
import {
  STARTER, QUICK_KEYS, QUICK_ALL, flatPins, moveFlat, starter, cleanQuick, deviceKind, otherKind, groupLabel, pinLabel, pinsIn, isPinned, shownGroups,
  addPin, addView, removePin, editPin, movePin, addGroup, renameGroup, deleteGroup, moveGroup, findForPin, mergeQuick, quickFrom, groupChips, pinsFor,
} from '../src/lib/quick/quicklinks.js';

describe('Quick Links', () => {
  it('Heute (Noah 01.11.2026): one flat list in the order of the groups; a move keeps all pins and their order inside each group', () => {
    const s = starter();
    const flat = flatPins(s);
    expect(flat).toHaveLength(13);
    const m = moveFlat(s, 0, 5);
    expect(flatPins(m).map((p) => p.id).sort()).toEqual(flat.map((p) => p.id).sort());
    expect(flatPins(m)[5].id).toBe(flat[0].id);
    expect(moveFlat(s, 0, 99)).toBe(s);
  });
  it('starts with 12 suggestions in five groups, each a function of the catalogue', () => {
    const s = starter();
    expect(s.groups).toHaveLength(5);
    expect(s.pins).toHaveLength(13);
    expect(STARTER.flatMap((g) => g.pins).every((f) => FEATURE[f])).toBe(true);
    expect(new Set(s.pins.map((p) => p.id)).size).toBe(13);
  });

  it('nothing stored: the suggestions; a broken record too; unknown functions are left out', () => {
    expect(cleanQuick(null).pins).toHaveLength(13);
    expect(cleanQuick({ groups: 'x' }).pins).toHaveLength(13);
    const s = cleanQuick({ groups: [{ id: 'g1', name: 'Mine' }], pins: [{ id: 'a', feature: 'f.live', group: 'g1' }, { id: 'b', feature: 'f.gone', group: 'g1' }, { id: 'c', feature: 'f.sos', group: 'nope' }] });
    expect(s.pins.map((p) => p.id)).toEqual(['a', 'c']);
    expect(s.pins[1].group).toBe(''); // a group that no longer exists: «Without a group»
  });

  it('the old records stay one per kind of device (read only, for the first merge)', () => {
    expect(QUICK_KEYS.phone).not.toBe(QUICK_KEYS.computer);
    expect(otherKind('phone')).toBe('computer');
    expect(deviceKind({ matchMedia: () => ({ matches: true }) })).toBe('phone');
    expect(deviceKind({ matchMedia: () => ({ matches: false }) })).toBe('computer');
    expect(deviceKind(null)).toBe('computer');
  });

  it('names: a typed name is never translated, a suggested group is', () => {
    const tr = (k) => `DE:${k}`;
    expect(groupLabel({ std: 'Before the trip', name: '' }, tr)).toBe('DE:Before the trip');
    expect(groupLabel({ std: 'Before the trip', name: 'Morgens' }, tr)).toBe('Morgens');
    expect(groupLabel(null, tr)).toBe('DE:Without a group|quick');
    expect(pinLabel({ feature: 'f.live', name: '' }, tr)).toBe(`DE:${FEATURE['f.live'].title}`);
    expect(pinLabel({ feature: 'f.live', name: 'Karte' }, tr)).toBe('Karte');
  });

  it('pins: add once, edit, move, unpin', () => {
    let s = starter();
    const g = s.groups[0].id;
    s = addPin(s, 'f.heatmap', g);
    expect(pinsIn(s, g).filter((p) => p.feature === 'f.heatmap')).toHaveLength(0); // already pinned elsewhere
    s = addPin(s, 'f.race', g);
    expect(isPinned(s, 'f.race')).toBe(true);
    expect(pinsIn(s, g)[0].feature).toBe('f.race'); // a new favourite stands first
    const id = pinsIn(s, g)[0].id;
    s = editPin(s, id, { name: '  Rennen  ', note: 'Mai' });
    expect(s.pins.find((p) => p.id === id)).toMatchObject({ name: 'Rennen', note: 'Mai' });
    s = editPin(s, id, { group: 'nope' });
    expect(s.pins.find((p) => p.id === id).group).toBe(g);
    const n = pinsIn(s, g).length;
    s = movePin(s, g, 0, n - 1);
    expect(pinsIn(s, g).at(-1).id).toBe(id);
    expect(movePin(s, g, 0, 99)).toBe(s);
    s = removePin(s, id);
    expect(isPinned(s, 'f.race')).toBe(false);
  });

  it('groups: add, rename (empty: back to its own name), order, delete without losing a pin', () => {
    let s = starter();
    s = addGroup(s, '  Winter ');
    const w = s.groups.at(-1);
    expect(w.name).toBe('Winter');
    expect(addGroup(s, '   ')).toBe(s);
    s = renameGroup(s, s.groups[0].id, 'Vorher');
    expect(s.groups[0].name).toBe('Vorher');
    s = renameGroup(s, s.groups[0].id, '');
    expect(s.groups[0].name).toBe('');
    expect(renameGroup(s, w.id, '').groups.at(-1).name).toBe('Winter'); // an own group keeps a name
    s = moveGroup(s, s.groups.length - 1, 0);
    expect(s.groups[0].id).toBe(w.id);
    const first = s.groups[1].id;
    const count = pinsIn(s, first).length;
    const d = deleteGroup(s, first, w.id);
    expect(d.pins).toHaveLength(s.pins.length);
    expect(pinsIn(d, w.id)).toHaveLength(count);
    const none = deleteGroup(s, first, null);
    expect(pinsIn(none, '')).toHaveLength(count);
    expect(shownGroups(none).at(-1)).toBe(null); // «Without a group» shows last
  });

  it('finds functions by their words', () => {
    const all = [{ id: 'a', title: 'Chain wear', text: 'x', words: 'kette' }, { id: 'b', title: 'Weather', text: 'y', words: 'wetter' }];
    expect(findForPin(all, 'kette').map((f) => f.id)).toEqual(['a']);
    expect(findForPin(all, '')).toEqual([]);
  });
});

describe('Quick Links step 3: views with their filter', () => {
  it('pins a view once, keeps it through cleanQuick, shows its title, unpins it', async () => {
    const { addView, isViewPinned, removeView } = await import('../src/lib/quick/quicklinks.js');
    let s = starter();
    s = addView(s, '#/trips?f=planned', 'Touren', s.groups[0].id);
    expect(isViewPinned(s, '#/trips?f=planned')).toBe(true);
    expect(addView(s, '#/trips?f=planned', 'Touren')).toBe(s);
    expect(addView(s, 'https://example.com', 'x')).toBe(s); // only addresses of the app
    const back = cleanQuick(JSON.parse(JSON.stringify(s)));
    const v = back.pins.find((p) => p.href === '#/trips?f=planned');
    expect(v).toMatchObject({ feature: '', title: 'Touren' });
    expect(pinLabel(v)).toBe('Touren');
    expect(isPinned(back, '')).toBe(false);
    expect(isViewPinned(removeView(back, '#/trips?f=planned'), '#/trips?f=planned')).toBe(false);
  });

  it('«Favoriten verlässlich» 1a: a new favourite, however it was pinned, is the first of the list, in no group', () => {
    let s = starter();
    s = addView(s, '#/flow/ziele', 'Ziele im Blick', '', '2026-12-06');
    expect(flatPins(s)[0]).toMatchObject({ href: '#/flow/ziele', group: '' });
    s = addPin(s, 'f.race', '', '2026-12-06');
    expect(flatPins(s).slice(0, 2).map((p) => p.feature || p.href)).toEqual(['f.race', '#/flow/ziele']);
    expect(flatPins(s)).toHaveLength(15);
  });

  it('1a: the list is in the order of the pins, a group does not change it; a move keeps every pin and its group', () => {
    const s = starter();
    const m = moveFlat(s, 12, 0);
    expect(flatPins(m).map((p) => p.id).sort()).toEqual(flatPins(s).map((p) => p.id).sort());
    expect(flatPins(m)[0].id).toBe(flatPins(s)[12].id);
    expect(flatPins(m)[0].group).toBe(flatPins(s)[12].group);
    expect(moveFlat(s, 0, 99)).toBe(s);
  });

  it('2a: the chips show only groups that hold pins, «Without a group» last; a filter shows one group, none shows all', () => {
    let s = starter();
    s = addGroup(s, 'Leer');
    s = addPin(s, 'f.race', '');
    const chips = groupChips(s);
    expect(chips.map((c) => c.id)).toEqual([...s.groups.slice(0, 5).map((g) => g.id), '']);
    expect(chips.at(-1).count).toBe(1);
    expect(pinsFor(s, null)).toHaveLength(14);
    expect(pinsFor(s, s.groups[0].id)).toHaveLength(3);
    expect(pinsFor(s, '')).toHaveLength(1);
  });

  it('3a: phone and computer are one list: merged once, the computer first, a function or view only once, nothing lost; the shared record wins afterwards', () => {
    const computer = cleanQuick({ groups: [{ id: 's1', std: 'Before the trip' }, { id: 'gc', name: 'Winter' }], pins: [
      { id: 'a', feature: 'f.live', group: 's1' }, { id: 'v1', feature: '', href: '#/flow/ziele', title: 'Ziele im Blick', group: 'gc' }] });
    const phone = cleanQuick({ groups: [{ id: 's1', std: 'Before the trip' }, { id: 'gp', name: 'Handy' }], pins: [
      { id: 'b', feature: 'f.live', group: 's1' }, { id: 'c', feature: 'f.sos', group: 'gp' }, { id: 'v2', feature: '', href: '#/flow/ziele', title: 'Ziele', group: '' }] });
    const m = mergeQuick(computer, phone);
    expect(m.groups.map((g) => g.id)).toEqual(['s1', 'gc', 'gp']);
    expect(m.pins.map((p) => p.feature || p.href)).toEqual(['f.live', '#/flow/ziele', 'f.sos']);
    expect(m.pins.map((p) => p.id)).toEqual(['a', 'v1', 'c']);
    expect(quickFrom({ computer: computer, phone: phone })).toEqual(m);
    expect(quickFrom({ phone, computer })).toEqual(m); // the same on both devices
    expect(quickFrom({ all: phone, computer, phone: computer })).toEqual(phone); // the shared record wins
    expect(quickFrom({ computer })).toEqual(computer);
    expect(quickFrom({ phone })).toEqual(phone);
    expect(quickFrom({}).pins).toHaveLength(13); // nothing stored: the suggestions
    expect(QUICK_ALL).not.toBe(QUICK_KEYS.phone);
    expect(QUICK_ALL).not.toBe(QUICK_KEYS.computer);
  });
});
