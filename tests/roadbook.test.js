// Bereich: Rennen
// «Roadbook einlesen» (Noah «a) Alles einlesen» 29.12.2026): the text of a road book becomes checkpoints, stops and warnings.
// Fictional road book «Testinsel», in the form organisers write them (English, km first, «//» between place and services).
import { describe, it, expect } from 'vitest';
import { readRoadbook, entriesOf, hoursOf, clockOf, cutoffOf, metaOf, scaleOf, cutoffAt, offKmOf, servicesOf } from '../src/lib/race/roadbook.js';

const BOOK = `
12/29/26, 8:52 PM        Road Book // Testinsel Overnighter

ROAD BOOK
200km · 5,000m+ · 40% unpaved

An epic route. The route is best ridden over two days.

 km-0 Teststadt                                  Start
The route starts in a small town. Set off well stocked.

 km-50 Bergdorf                                  CP1
Check Point 1 is located in front of a good restaurant (8:00 am–6:00 pm). CP1 closes at 12:00 pm.

 km 60-65 // Descent on steep exposed road

 km-80 Talhafen
Small hotel, hostel, apts, bars & rest, supermarket (7:00 am–10:00 pm). Resupply before the next section!

https://example.org/road-book/                                    1/2
12/29/26, 8:52 PM        Road Book // Testinsel Overnighter

Seeweg // long unpaved climb with no resupply. A short steep section may require a short hike.
 km-120 Hochstadt                                CP2
Small hotel, bars & rest (9:00 am–11:00 pm) grocery (9:00 am–1:00 pm, 4:00 pm–7:30 pm). Water fountain in the church square. CP2 closes at 6:00 pm.
 km 130, Passhoehe // Hotels, bar & rest (9:00 am–8:30 pm)
 km 150, Marktflecken // (1 km off route) Apts, bar & rest, grocery (8:00 am–10:00 pm)
 km 150, water fountain in a park.
 km 165–168 // Hike-a-bike on exposed singletrack (20 minutes)
 km-200 Hafenstadt                               Finish
Hotels & apts, bars & rest., supermarket. The finish line is next to a fast-food restaurant (7:30 am–10:30 pm).
Cut-off time: Sunday, 12:00 pm.
`;

describe('small readers', () => {
  it('hours: 12 h with am and pm, 24 h, nothing', () => {
    expect(hoursOf('9:00 am–8:30 pm')).toBe('09:00–20:30');
    expect(hoursOf('7:00 am-10:00 pm')).toBe('07:00–22:00');
    expect(hoursOf('12:00 pm–12:00 am')).toBe('12:00–00:00');
    expect(hoursOf('09:00–20:30')).toBe('09:00–20:30');
    expect(hoursOf('opening hours uncertain')).toBeNull();
  });
  it('a clock, the header numbers, the km off the route, the cut-off', () => {
    expect(clockOf('6:00 pm')).toBe('18:00');
    expect(clockOf('12:00 pm')).toBe('12:00');
    expect(metaOf('ROAD BOOK\n270km · 7,000m+ · 35% unpaved')).toEqual({ km: 270, hm: 7000, unpaved: 35 });
    expect(offKmOf('(2km off route) Apts')).toBe(2);
    expect(offKmOf('Apts')).toBe(0);
    expect(cutoffOf('CP1 closes at 12:00 pm.')).toEqual({ clock: '12:00', day: null });
    expect(cutoffOf('Cut-off time: Sunday, 12:00 pm.')).toEqual({ clock: '12:00', day: 0 });
    expect(cutoffOf('open all day')).toBeNull();
  });
  it('services: the hours belong to the words in the same piece', () => {
    const s = Object.fromEntries(servicesOf('Bar & rest (7:00 am–10:00 pm) grocery (opening hours uncertain)').map((x) => [x.kind, x]));
    expect(s.food.hours).toBe('07:00–22:00');
    expect(s.shop.hours).toBeNull();
    expect(s.shop.uncertain).toBe(true);
    const f = Object.fromEntries(servicesOf('Hotels & apts, bars & rest., supermarket. Next to a fast-food restaurant (7:30 am–10:30 pm).').map((x) => [x.kind, x]));
    expect(f.sleep.hours).toBeNull();
    expect(f.shop.hours).toBeNull();
    expect(f.food.hours).toBe('07:30–22:30');
  });
});

describe('entries', () => {
  it('starts at «km …» and at a title with «//», leaves out the page furniture', () => {
    const e = entriesOf(BOOK);
    expect(e.map((x) => x.km)).toEqual([0, 50, 60, 80, null, 120, 130, 150, 150, 165, 200]);
    expect(e[2]).toMatchObject({ km: 60, toKm: 65 });
    expect(JSON.stringify(e)).not.toMatch(/example\.org|8:52 PM/);
  });
});

describe('the road book', () => {
  const r = readRoadbook(BOOK);
  it('the numbers of the header', () => {
    expect(r.meta).toEqual({ km: 200, hm: 5000, unpaved: 40 });
  });
  it('start, checkpoints with their cut-off, finish with the cut-off of the last paragraph', () => {
    expect(r.checkpoints.map((c) => [c.km, c.name, c.tag, c.label])).toEqual([
      [0, 'Teststadt', 'start', ''],
      [50, 'Bergdorf', 'cp', 'CP1'],
      [120, 'Hochstadt', 'cp', 'CP2'],
      [200, 'Hafenstadt', 'finish', ''],
    ]);
    expect(r.checkpoints[1].cutoff).toEqual({ clock: '12:00', day: null });
    expect(r.checkpoints[2].cutoff).toEqual({ clock: '18:00', day: null });
    expect(r.checkpoints[3].cutoff).toEqual({ clock: '12:00', day: 0 });
    expect(r.checkpoints[0].cutoff).toBeNull();
  });
  it('stops with kind, hours and the km off the route', () => {
    const at = (km, kind) => r.stops.find((s) => s.km === km && s.kind === kind);
    expect(at(50, 'food').hours).toBe('08:00–18:00');
    expect(at(80, 'sleep').name).toBe('Talhafen');
    expect(at(80, 'shop').hours).toBe('07:00–22:00');
    expect(at(120, 'water')).toBeTruthy();
    expect(at(120, 'shop').hours).toBe('09:00–13:00');
    expect(at(130, 'sleep').name).toBe('Passhoehe');
    expect(at(150, 'shop')).toMatchObject({ name: 'Marktflecken', offKm: 1, hours: '08:00–22:00' });
    expect(r.stops.find((s) => s.km === 150 && s.kind === 'water').name).toMatch(/water fountain in a park/i);
    expect(at(200, 'food').hours).toBe('07:30–22:30');
    expect(at(200, 'sleep').hours).toBeNull();
  });
  it('warnings with their stretch, and a stretch without km is listed, not placed', () => {
    expect(r.warnings.map((w) => [w.km, w.toKm, w.name])).toEqual([
      [60, 65, 'Descent on steep exposed road'],
      [165, 168, 'Hike-a-bike on exposed singletrack (20 minutes)'],
    ]);
    expect(r.open.map((o) => o.name)).toEqual(['Seeweg']);
    expect(r.left).toEqual([]);
  });
  it('an empty or foreign text gives nothing and does not fail', () => {
    for (const t of ['', 'Hello world', null, undefined]) {
      const x = readRoadbook(t);
      expect([x.checkpoints, x.stops, x.warnings, x.open].every((a) => a.length === 0)).toBe(true);
    }
  });
});

describe('on the loaded route', () => {
  it('the km are scaled to the route within 10 %, not beyond', () => {
    expect(scaleOf(270, 264.6)).toBeCloseTo(0.98, 2);
    expect(scaleOf(200, 200.2)).toBe(1);
    expect(scaleOf(200, 100)).toBe(1);
    expect(scaleOf(null, 100)).toBe(1);
  });
  it('the cut-off gets its day from the start day of the race', () => {
    expect(cutoffAt({ clock: '12:00', day: null }, '2027-05-01')).toBe('2027-05-01T12:00'); // a Saturday
    expect(cutoffAt({ clock: '12:00', day: 0 }, '2027-05-01')).toBe('2027-05-02T12:00'); // the Sunday after
    expect(cutoffAt({ clock: '12:00', day: 6 }, '2027-05-01')).toBe('2027-05-01T12:00'); // the same Saturday
    expect(cutoffAt({ clock: '12:00', day: 0 }, '')).toBeNull();
    expect(cutoffAt(null, '2027-05-01')).toBeNull();
  });
});

describe('a text whose lines were joined (some PDFs)', () => {
  it('still finds the entries', () => {
    const one = BOOK.replace(/\n/g, ' ');
    const r = readRoadbook(one);
    expect(r.checkpoints.map((c) => c.km)).toEqual([0, 50, 120, 200]);
    expect(r.warnings.map((w) => w.km)).toEqual(expect.arrayContaining([60, 165])); // the title line without a km is lost when all lines are joined
  });
});
