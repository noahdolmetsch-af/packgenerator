// Bereich: Touren
// «Rennsetups» Paket 2 (Noah «1a 2a 3a 4a» 01.01.2027): Liste einfügen, Setups vergleichen, Setup für mein Rennen, Summe des Fehlenden.
import { describe, it, expect } from 'vitest';
import { parseListe } from '../src/lib/rennsetup/einfuegen.js';
import { vergleich, comparable } from '../src/lib/rennsetup/vergleich.js';
import { setupsOfRace, setupStand, withRace } from '../src/lib/rennsetup/rennen.js';
import { wunschSumme } from '../src/lib/bestes/karten.js';

const item = (id, name, ownership = 'owned', category = 'elec', extra = {}) => ({ id, name, ownership, category, domains: ['bikepacking'], sets: [], qty: 1, ...extra });
const teil = (id, name, bag, area, g) => ({ id, name, bag, area, g, note: '' });

describe('Liste einfügen', () => {
  it('reads bag headings, weights in g and kg, bullets and the three separators', () => {
    const { rows, bags } = parseListe(`Lenkertasche:
Powerbank 240 g
- Velocomputer; 130g
Satteltasche:
1. Zelt | 1,2 kg
* Isomatte, 420 g
Kocher; Oberrohrtasche; 120 g`);
    expect(rows.map((r) => [r.name, r.bag, r.g])).toEqual([
      ['Powerbank', 'Lenkertasche', 240],
      ['Velocomputer', 'Lenkertasche', 130],
      ['Zelt', 'Satteltasche', 1200],
      ['Isomatte', 'Satteltasche', 420],
      ['Kocher', 'Oberrohrtasche', 120],
    ]);
    expect(bags).toEqual(['Lenkertasche', 'Satteltasche', 'Oberrohrtasche']);
  });
  it('takes the bag and the weight from the line, and the area from a piece of Material with the same name', () => {
    const { rows } = parseListe('Powerbank, Rahmentasche, 0,18 kg\nUnbekanntes Ding', [item('i1', 'powerbank', 'owned', 'elec')]);
    expect(rows[0]).toMatchObject({ name: 'Powerbank', bag: 'Rahmentasche', g: 180, area: 'elec' });
    expect(rows[1]).toMatchObject({ name: 'Unbekanntes Ding', bag: '', g: null, area: '' });
  });
  it('skips empty lines and holds up with nonsense', () => {
    expect(parseListe('\n  \n').rows).toEqual([]);
    expect(parseListe(null).rows).toEqual([]);
    expect(parseListe('### Lenkerrolle\nZelt 800g').rows[0]).toMatchObject({ bag: 'Lenkerrolle', g: 800 });
  });
});

describe('Setups vergleichen', () => {
  const a = { id: 'a', title: 'A', teile: [teil('1', 'Zelt', 'Sattel', 'sleep', 850), teil('2', 'Kocher', 'Rahmen', 'cook', 120), teil('3', 'Powerbank', 'Lenker', 'elec', 240)] };
  const b = { id: 'b', title: 'B', teile: [teil('1', 'zelt', 'Lenkerrolle', 'sleep', 700), teil('2', 'Biwaksack', 'Sattel', 'sleep', 380), teil('3', 'Loses Ding', '', '', 50)] };
  it('counts the weight by area and lists what only one has', () => {
    const v = vergleich(a, b);
    expect(v.a).toMatchObject({ g: 1210, n: 3 });
    expect(v.b).toMatchObject({ g: 1130, n: 3 });
    expect(v.areas.find((r) => r.area === 'sleep')).toMatchObject({ ga: 850, gb: 1080, na: 1, nb: 2 });
    expect(v.areas.find((r) => r.area === '')).toMatchObject({ ga: 0, gb: 50, na: 0, nb: 1 });
    expect(v.areas.map((r) => r.area)).toEqual(['sleep', 'cook', 'elec', '']);
    expect(v.both).toBe(1);
    expect(v.onlyA.map((x) => x.name)).toEqual(['Kocher', 'Powerbank']);
    expect(v.onlyB.map((x) => x.name)).toEqual(['Biwaksack', 'Loses Ding']);
  });
  it('compares only setups that have parts', () => {
    expect(comparable([a, { id: 'c', teile: [] }, { id: 'd' }, b]).map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('Setup für mein Rennen', () => {
  const links = [
    { id: 's1', kind: 'rig', tripId: 'T1', teile: [teil('1', 'Zelt', '', '', 1), teil('2', 'Kocher', '', '', 1), teil('3', 'Becher', '', '', 1)] },
    { id: 's2', kind: 'rig', tripId: 'T2', teile: [teil('1', 'Zelt', '', '', 1)] },
    { id: 's3', kind: 'rig', tripId: 'T1', teile: [] },
    { id: 's4', kind: 'race', tripId: 'T1', teile: [teil('1', 'Zelt', '', '', 1)] },
  ];
  it('finds the setups of a race, with parts only', () => {
    expect(setupsOfRace(links, 'T1').map((l) => l.id)).toEqual(['s1']);
    expect(setupsOfRace(links, '')).toEqual([]);
  });
  it('counts what you have, what is on the wishlist and what you miss', () => {
    const items = [item('i1', 'Zelt'), item('i2', 'Kocher', 'wishlist')];
    expect(setupStand(links[0], items)).toMatchObject({ n: 3, have: 1, wish: 1, missing: 1 });
  });
  it('ties and unties a setup without losing the rest', () => {
    expect(withRace(links[1], 'T9')).toMatchObject({ id: 's2', tripId: 'T9' });
    expect(withRace(links[1], '').tripId).toBe(null);
  });
});

describe('Summe des Fehlenden', () => {
  const cards = [
    { id: 'c1', area: 'sleep', name: 'Tent', priceChf: 300, itemId: null },
    { id: 'c2', area: 'sleep', name: 'Mat', priceChf: null, itemId: null },
    { id: 'c3', area: 'cook', name: 'Stove', priceChf: 89.5, itemId: null },
    { id: 'c4', area: 'elec', name: 'Bank', priceChf: 45, itemId: null },
  ];
  const items = [item('i1', 'Tent', 'wishlist', 'sleep'), item('i2', 'Mat', 'wishlist', 'sleep', { priceChf: 60 }), item('i3', 'Stove', 'wishlist', 'cook'), item('i4', 'Bank', 'owned', 'elec')];
  it('adds the pieces on the wishlist by area and in all; a piece you own does not count', () => {
    const s = wunschSumme(cards, items);
    expect(s.areas).toEqual([{ area: 'sleep', n: 2, chf: 360, open: 0 }, { area: 'cook', n: 1, chf: 89.5, open: 0 }]);
    expect(s).toMatchObject({ n: 3, chf: 449.5, open: 0 });
  });
  it('counts a piece without any price as open and never guesses one', () => {
    const s = wunschSumme([cards[1]], [item('i2', 'Mat', 'wishlist', 'sleep')]);
    expect(s).toMatchObject({ n: 1, chf: 0, open: 1 });
  });
  it('is empty without a wish', () => {
    expect(wunschSumme(cards, [])).toEqual({ areas: [], n: 0, chf: 0, open: 0 });
    expect(wunschSumme(null, null).n).toBe(0);
  });
});
