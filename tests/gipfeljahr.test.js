// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch im Jahresrückblick» (Noah «alles umsetzen» 01.01.2027, Idee c): what the summit book says about one year.
// Fictional places and days.
import { describe, it, expect } from 'vitest';
import { emptyBook, addPlace, addVisit } from '../src/lib/gipfelbuch.js';
import { gipfelJahr } from '../src/lib/gipfeljahr.js';

const mk = () => {
  let b = emptyBook();
  b = addPlace(b, { name: 'Testpass Nord', sport: 'bike', ele: 2100, lat: 46.5, lon: 8.4 }, { day: '2025-08-10', ref: 'hand', hm: 900 });
  const a = b.places[0].id;
  b = addVisit(b, a, { day: '2026-06-14', ref: 'hand', hm: 1000 });
  b = addPlace(b, { name: 'Piz Fiktiv', sport: 'ski', ele: 2940, lat: 46.6, lon: 8.5 }, { day: '2026-08-02', ref: 'hand', hm: 1300 });
  b = addPlace(b, { name: 'Col Test', sport: 'bike', ele: 1800, lat: 46.7, lon: 8.6 }, { day: '2026-08-20', ref: 'hand', hm: 700 });
  b = addVisit(b, a, { day: '2026-08-30', ref: 'hand', hm: 950 });
  return b;
};

describe('the summit book of one year', () => {
  it('is null for a year without a visit', () => {
    expect(gipfelJahr(mk(), 2024)).toBeNull();
    expect(gipfelJahr(emptyBook(), 2026)).toBeNull();
  });

  it('counts visits, places, new places, the highest point and the metres like the summit book does', () => {
    const r = gipfelJahr(mk(), 2026);
    expect(r).toMatchObject({ year: '2026', visits: 4, places: 3, fresh: 2, hm: 3950 });
    expect(r.top).toMatchObject({ name: 'Piz Fiktiv', ele: 2940, day: '2026-08-02' });
    // a year given as text is the same
    expect(gipfelJahr(mk(), '2026').visits).toBe(4);
  });

  it('takes the warmest and the coldest day from the weather of the place first, the bike computer only without weather', () => {
    const b = mk();
    const ids = b.visits.filter((v) => v.day.startsWith('2026')).map((v) => v.id);
    const wx = { [ids[0]]: { v: 2, tmin: 4, tmax: 13 }, [ids[1]]: { v: 2, tmin: 9, tmax: 21 } };
    // one visit has a ride whose computer said 37 °: the weather of the day (16 °) wins where it is known
    const acts = [{ id: 'a9', tempMin: 20, tempMax: 37, climbs: [] }];
    const b2 = { ...b, visits: b.visits.map((v) => (v.id === ids[2] ? { ...v, ref: 'act:a9' } : v)) };
    const wx2 = { ...wx, [ids[2]]: { v: 2, tmin: 7, tmax: 16 } };
    const r = gipfelJahr(b2, 2026, wx2, { acts });
    expect(r.warmest).toMatchObject({ t: 21, day: '2026-08-02', name: 'Piz Fiktiv' });
    expect(r.coldest).toMatchObject({ t: 4, day: '2026-06-14' });
    // without any weather the computer counts
    const r2 = gipfelJahr(b2, 2026, {}, { acts });
    expect(r2.warmest).toMatchObject({ t: 37, day: '2026-08-20' });
    // nothing known: no warmest day
    expect(gipfelJahr(b, 2026).warmest).toBeNull();
  });

  it('names a favourite month only with three visits and a month that has more than the others', () => {
    const r = gipfelJahr(mk(), 2026);
    expect(r.month).toEqual({ m: 8, n: 3 });
    let b = emptyBook();
    b = addPlace(b, { name: 'Eins', sport: 'bike', ele: 2000, lat: 46.5, lon: 8.4 }, { day: '2026-05-01', ref: 'hand' });
    b = addVisit(b, b.places[0].id, { day: '2026-06-01', ref: 'hand' });
    expect(gipfelJahr(b, 2026).month).toBeNull(); // two visits
    b = addVisit(b, b.places[0].id, { day: '2026-07-01', ref: 'hand' });
    expect(gipfelJahr(b, 2026).month).toBeNull(); // three visits, three months: a tie is no favourite
  });

  it('compares the fastest time of the year with the fastest earlier one, place by place (timesUp)', () => {
    let b = emptyBook();
    b = addPlace(b, { name: 'Testpass Nord', sport: 'bike', ele: 2100, lat: 46.5, lon: 8.4 }, { day: '2025-06-01', ref: 'act:n1' });
    const nord = b.places[0].id;
    b = addVisit(b, nord, { day: '2026-06-10', ref: 'act:n2' });
    b = addPlace(b, { name: 'Col Test', sport: 'bike', ele: 1800, lat: 46.7, lon: 8.6 }, { day: '2025-07-01', ref: 'act:c1' });
    const col = b.places[1].id;
    b = addVisit(b, col, { day: '2026-07-05', ref: 'act:c2' });
    b = addPlace(b, { name: 'Piz Neu', sport: 'bike', ele: 2900, lat: 46.6, lon: 8.5 }, { day: '2026-08-02', ref: 'act:p1' });
    const acts = [
      { id: 'n1', climbs: [{ name: 'Testpass Nord', s: 4000 }] },
      { id: 'n2', climbs: [{ name: 'Testpass Nord', s: 3700 }] },
      { id: 'c1', climbs: [{ name: 'Col Test', s: 2000 }] },
      { id: 'c2', climbs: [{ name: 'Col Test', s: 2100 }] },
      { id: 'p1', climbs: [{ name: 'Piz Neu', s: 5000 }] },
    ];
    const r = gipfelJahr(b, 2026, {}, { acts });
    // Nord 300 s faster, Col 100 s slower, Piz Neu has no earlier time: two places compared, one faster
    expect(r.faster).toEqual({ of: 2, n: 1, list: [{ placeId: nord, name: 'Testpass Nord', gain: 300 }] });
    // without times in both years nothing is compared
    expect(gipfelJahr(b, 2026, {}, { acts: [] }).faster).toBeNull();
    expect(gipfelJahr(mk(), 2026).faster).toBeNull();
  });
});
