// Bereich: Heute
// «Immer so?» (Probe 5 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, docs/decisions/immerso.md): after three times the same, one question a day.
// Fictional data only.
import { describe, it, expect } from 'vitest';
import { IMMER_KEY, REPEAT, immerOf, noteLater, laterAsks, bagAsks, careAsks, careGaps, pickAsk, answer, forget, ruleOf } from '../src/lib/immerso/immerso.js';
import { withRoom, UP_ROOM } from '../src/lib/immerso/zaehlen.js';
import { LEARN_OFF } from '../src/lib/pack/taschelernen.js';
import { BAG_OFF } from '../src/lib/home/heute/jetzt/immerso.svelte.js';

const P = 'test_data_immerso_';
const SETUP = { seat: 'b1', frame: 'b2', top: 'b3' };
const item = (id, f = {}) => ({ id, name: `${P}${id}`, ownership: 'owned', defaultBag: 'seat', ...f });
const trip = (id, slot) => ({ id, startDate: `2026-0${Number(id.slice(1))}-10`, setup: SETUP, entries: [{ itemId: 'jacke', slot, qty: 1 }] });
const done = (...ids) => ids.map((tripId) => ({ tripId, status: 'done' }));
const wax = (km) => ({ action: 'service', km, date: '2026-10-01', result: 'done' });
const bike = (history, f = {}) => ({ id: `${P}b`, name: `${P}Grau`, kind: 'gravel', km: 3000, parts: [{ key: 'chain', history }], ...f });

describe('immerso: the counter of «later»', () => {
  it('counts one row kind once a day, only kinds «Choose rows» can switch off', () => {
    let c = noteLater(null, 'idea', '2026-12-01');
    c = noteLater(c, 'idea', '2026-12-01');
    c = noteLater(c, 'idea', '2026-12-05');
    c = noteLater(c, 'immerso', '2026-12-05');
    expect(immerOf(c).seen).toEqual({ 'later:idea': ['2026-12-01', '2026-12-05'] });
  });
  it(`asks after ${REPEAT} days within 60 days, not for a kind already off`, () => {
    let c = null;
    for (const d of ['2026-12-01', '2026-12-05', '2026-12-09']) c = noteLater(c, 'idea', d);
    expect(laterAsks(c, null, '2026-12-10')).toEqual([{ key: 'later:idea', kind: 'later', rowKind: 'idea', n: 3 }]);
    expect(laterAsks(c, { off: ['idea'] }, '2026-12-10')).toEqual([]);
    expect(laterAsks(c, null, '2027-02-05')).toEqual([]); // the first two are older than 60 days
  });
});

describe('immerso: bags', () => {
  it('asks about an item you put into another bag on three finished trips', () => {
    const trips = [trip('t1', 'top'), trip('t2', 'top'), trip('t3', 'top')];
    const asks = bagAsks({ items: [item('jacke')], trips, debriefs: done('t1', 't2', 't3') });
    expect(asks).toHaveLength(1);
    expect(asks[0]).toMatchObject({ key: 'bag:jacke', kind: 'bag', slot: 'top', from: 'seat', n: 3, of: 3 });
    expect(bagAsks({ items: [item('jacke')], trips, debriefs: done('t1', 't2', 't3'), off: ['jacke'] })).toEqual([]);
  });
  it('shares the list «do not ask again» with the packing day', () => expect(BAG_OFF).toBe(LEARN_OFF));
});

describe('immerso: care by km', () => {
  it('three waxings about 280 km apart while 150 km is set: asks for 280', () => {
    const b = bike([wax(1000), wax(1290), wax(1560), wax(1840)]);
    expect(careGaps(b, 'wax')).toEqual([290, 270, 280]);
    const asks = careAsks([b]);
    expect(asks).toHaveLength(1);
    expect(asks[0]).toMatchObject({ key: `care:${P}b:wax`, kind: 'care', careKey: 'wax', everyKm: 280, from: 150 });
  });
  it('no question with too few times, uneven distances, the set distance, a care switched off or a retired bike', () => {
    expect(careAsks([bike([wax(1000), wax(1290), wax(1560)])])).toEqual([]);
    expect(careAsks([bike([wax(1000), wax(1100), wax(1500), wax(1700)])])).toEqual([]);
    expect(careAsks([bike([wax(1000), wax(1150), wax(1300), wax(1460)])])).toEqual([]);
    expect(careAsks([bike([wax(1000), wax(1290), wax(1560), wax(1840)], { retired: true })])).toEqual([]);
    const off = bike([wax(1000), wax(1290), wax(1560), wax(1840)]);
    off.parts[0].everyKm = null;
    off.parts[0].everyDays = null;
    expect(careAsks([off])).toEqual([]);
  });
});

describe('immerso: one question a day', () => {
  const bag = { key: 'bag:jacke', kind: 'bag', itemId: 'jacke', name: 'Jacke', slot: 'top', from: 'seat' };
  const later = { key: 'later:idea', kind: 'later', rowKind: 'idea' };
  const care = { key: 'care:b:wax', kind: 'care', bikeId: 'b', bikeName: 'B', careKey: 'wax', careName: 'Wax the chain', everyKm: 280, from: 150 };
  it('bags first, then care, then rows', () => {
    expect(pickAsk([later, care, bag], null, '2026-12-20')).toBe(bag);
    expect(pickAsk([later, care], null, '2026-12-20')).toBe(care);
  });
  it('after an answer no more question today; «No» never again; a rule is not asked again', () => {
    const yes = answer(null, bag, true, '2026-12-20');
    expect(pickAsk([bag, later], yes, '2026-12-20')).toBe(null);
    expect(pickAsk([bag, later], yes, '2026-12-21')).toBe(later);
    expect(immerOf(yes).rules).toEqual([ruleOf(bag, '2026-12-20')]);
    const no = answer(null, later, false, '2026-12-20');
    expect(pickAsk([later], no, '2026-12-22')).toBe(null);
    expect(immerOf(no).no).toEqual(['later:idea']);
  });
  it('a row put off for a week is skipped', () => {
    expect(pickAsk([bag, later], null, '2026-12-20', (k) => k === 'bag:jacke')).toBe(later);
  });
  it('the answer resets the counter; forget removes only the rule', () => {
    let c = null;
    for (const d of ['2026-12-01', '2026-12-05', '2026-12-09']) c = noteLater(c, 'idea', d);
    const yes = answer(c, later, true, '2026-12-10');
    expect(immerOf(yes).seen).toEqual({});
    expect(immerOf(forget(yes, 'later:idea')).rules).toEqual([]);
    expect(immerOf(forget(yes, 'later:idea')).day).toBe('2026-12-10');
  });
  it('the setting has its own key and survives junk', () => {
    expect(IMMER_KEY).toBe('immerSo');
    expect(immerOf({ day: 'x', seen: { a: ['nope'] }, rules: [{ id: 1 }, { id: 'k', kind: 'zzz' }], no: [3, 'a'] })).toEqual({ day: null, seen: {}, rules: [], no: ['a'] });
  });
});

describe('withRoom: the question never pushes a to-do behind Show all', () => {
  const todo = (n) => Array.from({ length: n }, (_, i) => ({ key: `t${i}`, tone: 'warn' }));
  const ask = { key: 'immerso:later:idea', tone: 'info', ask: true };
  it('keeps the question while the to-dos leave room', () => {
    expect(withRoom([...todo(3), ask]).map((r) => r.key)).toContain(ask.key);
    expect(withRoom([ask]).length).toBe(1);
  });
  it('drops the question when the to-dos fill the first rows', () => {
    expect(UP_ROOM).toBe(4);
    const out = withRoom([...todo(2), ask, ...todo(4).map((r) => ({ ...r, key: `u${r.key}` }))]);
    expect(out.some((r) => r.ask)).toBe(false);
    expect(out.length).toBe(6);
  });
});

