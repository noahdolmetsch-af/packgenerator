// «Favoriten» on Heute (Noah 27.11.2026 «1-5a», step 2): the cards of the tile and the number behind «All n ›» (lib/quick/favcards.js).
import { describe, it, expect } from 'vitest';
import { FEATURE } from '../src/lib/features.js';
import { starter, addGroup, addPin, addView } from '../src/lib/quick/quicklinks.js';
import { favCards, favHidden, favTotal, favIcon, FAV_SHOWN, FAV_SUGGESTED } from '../src/lib/quick/favcards.js';
import { defaultParts, logPart } from '../src/lib/care.js';
import DE from '../src/lib/i18n/de/index.js';

describe('Favoriten cards', () => {
  it('3a: the first six favourites show as cards, the rest sits behind «All n ›»', () => {
    const s = starter();
    expect(FAV_SHOWN).toBe(6);
    expect(FAV_SUGGESTED).toBe(2);
    expect(favCards(s)).toHaveLength(6);
    expect(favTotal(s)).toBe(s.pins.length);
    expect(favHidden(s)).toBe(s.pins.length - 6);
    expect(favHidden({ ...s, pins: s.pins.slice(0, 4) })).toBe(0);
    expect(favCards({ ...s, pins: s.pins.slice(0, 4) })).toHaveLength(4);
  });
  it('2a: a card has the name, an icon and a quiet second line only when it says something of its own (the note)', () => {
    const s = starter();
    const c = favCards(s)[0];
    expect(c.label).toBeTruthy();
    expect(c.sub).toBe(''); // no note: calmer cards (Noah 27.11.2026 «1, 2, 3, 4», point 2), the group shows in the window «All»
    expect(c.icon).toBeTruthy();
    const noted = { ...s, pins: s.pins.map((p, i) => (i === 0 ? { ...p, note: 'my note' } : p)) };
    const first = favCards(noted)[0];
    expect(first.pin.note).toBe('my note');
    expect(first.sub).toBe('my note');
  });
  it('the group name never shows as the second line, typed or not', () => {
    let s = addGroup({ groups: [], pins: [] }, 'Weekend');
    s = addPin(s, 'f.sos', s.groups[0].id);
    expect(favCards(s, (x) => `DE ${x}`)[0].sub).toBe('');
    expect(favCards(addPin({ groups: [], pins: [] }, 'f.sos', ''))[0].sub).toBe('');
  });
  it('the icon follows the group of the function; a view gets the link icon', () => {
    const ids = Object.keys(FEATURE).filter((f) => FEATURE[f].group);
    expect(favIcon({ feature: ids[0] })).not.toBe('link');
    expect(favIcon({ feature: 'f.gone' })).toBe('star');
    expect(favIcon({ href: '#/calendar' })).toBe('link');
    expect(favIcon({ href: '#/pack?day' })).toBe('backpack'); // a view of the packing page or of a bike wears the icon of its area
    expect(favIcon({ href: '#/bikes?tab=care&bike=b1' })).toBe('bike');
    expect(typeof addView).toBe('function');
  });
  it('the new words are German', () => {
    for (const k of ['Change favourites', 'Often used', 'Add «{name}» to your favourites', 'No favourites yet. Tap the small star on a card, or «Change favourites».', 'A tap on the star takes a favourite out, the arrows put them in order.']) expect(DE[k], k).toBeTruthy();
  });
});

// «Favoriten mit Leben» (Noah 27.11.2026 «1, 2, 3, 4», point 1): the quiet line of a card from what Heute knows
describe('Favoriten with life (favlive.js)', () => {
  const tr = (k, v = {}) => k.replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const view = (href) => addView({ groups: [], pins: [] }, href, 'Page');
  const row = (date, km) => ({ date, km, value: null, action: 'service', result: 'done', by: 'self', model: null, note: '' });
  const bikeAt = (km) => ({ id: 'b1', name: 'Rad', type: 'Full suspension', km, kmDate: '2026-11-01', tyreSetup: { front: 'tubeless', rear: 'tubeless' }, parts: logPart(defaultParts({ type: 'Full suspension' }), 'chain', row('2026-10-01', 4000)) });
  const bike = bikeAt(4100);
  it('the packing page says how far packing is, an empty list says nothing', () => {
    const s = view('#/pack');
    expect(favCards(s, tr, 6, { packed: { packed: 12, of: 20 } })[0].sub).toBe('12 of 20 packed');
    expect(favCards(view('#/pack?day'), tr, 6, { packed: { packed: 1, of: 2 } })[0].sub).toBe('1 of 2 packed');
    expect(favCards(s, tr, 6, { packed: null })[0].sub).toBe('');
    expect(favCards(s, tr, 6)[0].sub).toBe('');
  });
  it('your own note beats the live line; a function or another page gets none', () => {
    const noted = { ...view('#/pack'), pins: view('#/pack').pins.map((p) => ({ ...p, note: 'mine' })) };
    expect(favCards(noted, tr, 6, { packed: { packed: 1, of: 2 } })[0].sub).toBe('mine');
    expect(favCards(addPin({ groups: [], pins: [] }, 'f.sos', ''), tr, 6, { packed: { packed: 1, of: 2 } })[0].sub).toBe('');
    expect(favCards(view('#/calendar'), tr, 6, { packed: { packed: 1, of: 2 } })[0].sub).toBe('');
  });
  it('a bike page says the km to the next chain care, overdue when it is past', () => {
    const live = (b) => ({ bikes: [b], visits: [], today: '2026-11-27' });
    const s = view('#/bikes?tab=care&bike=b1');
    const t1 = favCards(s, tr, 6, live(bike))[0].sub;
    expect(t1).toMatch(/^Chain in \d+ km$/);
    expect(favCards(s, tr, 6, live(bikeAt(9000)))[0].sub).toMatch(/^Chain: \d+ km overdue$/);
    expect(favCards(view('#/bikes?tab=care&bike=zzz'), tr, 6, live(bike))[0].sub).toBe('');
  });
  it('German names for the new text', () => {
    for (const k of ['Chain: {km} km overdue', '{p} of {n} packed', 'Chain in {km} km']) expect(DE[k], k).toBeTruthy();
  });
  // «Stern an Packseite und Tour» (Noah 29.11.2026 «b»): a favourite tour says when it is and how much is packed
  describe('a favourite tour', () => {
    const tour = (id = 'trip1') => view(`#/tour/${encodeURIComponent(`t:${id}`)}`);
    const live = (over = {}) => ({ today: '2026-11-29', trips: [{ id: 'trip1', startDate: '2026-12-04', days: 3 }], packed: { packed: 12, of: 20 }, packedId: 'trip1', ...over });
    it('says the days to go, and how much is packed for the next trip', () => {
      expect(favCards(tour(), tr, 6, live())[0].sub).toBe('In 5 days|fav · 12 of 20 packed');
    });
    it('says tomorrow, today and the day of a tour under way', () => {
      expect(favCards(tour(), tr, 6, live({ today: '2026-12-03' }))[0].sub).toBe('Tomorrow|fav · 12 of 20 packed');
      expect(favCards(tour(), tr, 6, live({ today: '2026-12-04' }))[0].sub).toBe('Day 1 of 3|fav · 12 of 20 packed');
      expect(favCards(tour(), tr, 6, live({ today: '2026-12-05' }))[0].sub).toBe('Day 2 of 3|fav');
    });
    it('says nothing once it is over, for an unknown tour or a one-day tour today without packing', () => {
      expect(favCards(tour(), tr, 6, live({ today: '2026-12-07' }))[0].sub).toBe('');
      expect(favCards(tour('zzz'), tr, 6, live())[0].sub).toBe('');
      expect(favCards(tour(), tr, 6, live({ trips: [{ id: 'trip1', startDate: '2026-11-29', days: 1 }], packed: null }))[0].sub).toBe('Today|countdown');
    });
    it('packing counts only for the next trip, and the card wears the compass', () => {
      expect(favCards(tour(), tr, 6, live({ packedId: 'other' }))[0].sub).toBe('In 5 days|fav');
      expect(favCards(tour(), tr, 6, live())[0].icon).toBe('compass');
    });
    it('German names for the new texts', () => {
      for (const k of ['In {n} days|fav', 'Tomorrow|fav', 'Day {d} of {n}|fav', 'Packing list|fav']) expect(DE[k], k).toBeTruthy();
    });
  });
});
