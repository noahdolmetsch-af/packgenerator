// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch als Sammelalbum» (Noah «1b 2a 3a 4a 5a» 19.12.2026): the cards of the album, their photo, temperature,
// sky and at most two stamps. Pure; fictional data only.
import { describe, it, expect } from 'vitest';
import { emptyBook, addPlace, addVisit } from '../src/lib/gipfelbuch.js';
import { albumYears, cardsById, stampsOf, skyOf, atSunrise, isWinter, STAMPS_MAX } from '../src/lib/gipfelalbum.js';

const place = (b, name, sport, ele, day, extra = {}) => addPlace(b, { name, sport, ele, lat: extra.lat ?? null, lon: extra.lon ?? null }, { day, ref: extra.ref ?? 'hand', hm: null });
const idOf = (b, name) => b.places.find((p) => p.name === name).id;
const visitId = (b, name, day) => b.visits.find((v) => v.placeId === idOf(b, name) && v.day === day).id;

describe('Gipfelbuch album', () => {
  it('puts a card in the year of its first visit, newest year and newest card first', () => {
    let b = place(emptyBook(), 'Testpass Nord', 'bike', 2150, '2024-07-21');
    b = addVisit(b, idOf(b, 'Testpass Nord'), { day: '2026-08-01', ref: 'hand' });
    b = place(b, 'Testgipfel Ost', 'hike', 1200, '2026-03-02');
    b = place(b, 'Testgipfel West', 'hike', 900, '2026-05-10');
    const years = albumYears(b);
    expect(years.map((y) => y.year)).toEqual(['2026', '2024']);
    expect(years[0].cards.map((c) => c.place.name)).toEqual(['Testgipfel West', 'Testgipfel Ost']);
    expect(years[1].cards[0]).toMatchObject({ n: 2, first: '2024-07-21', last: '2026-08-01' });
  });

  it('filters by sport like the chips', () => {
    let b = place(emptyBook(), 'Testpass Nord', 'bike', 2150, '2026-07-21');
    b = place(b, 'Testgipfel Ost', 'hike', 1200, '2026-03-02');
    expect(albumYears(b, { sport: 'hike' }).flatMap((y) => y.cards).map((c) => c.place.name)).toEqual(['Testgipfel Ost']);
  });

  it('takes your photo first, else the Strava photo of the newest visit', () => {
    let b = place(emptyBook(), 'Testgipfel Ost', 'hike', 1200, '2025-03-02', { ref: 'act:test_a1' });
    b = addVisit(b, idOf(b, 'Testgipfel Ost'), { day: '2026-03-02', ref: 'hand' });
    const acts = [{ id: 'test_a1', name: 'Testrunde', photos: [{ url: 'https://example.test/a.jpg' }], tempMax: 11.4 }];
    const strava = cardsById(b, { acts }).get(idOf(b, 'Testgipfel Ost'));
    expect(strava.photo).toEqual({ url: 'https://example.test/a.jpg', own: false });
    expect(strava.temp).toBe(11);
    const fotos = { [visitId(b, 'Testgipfel Ost', '2025-03-02')]: ['data:image/jpeg;base64,AAA'] };
    expect(cardsById(b, { acts, fotos }).get(idOf(b, 'Testgipfel Ost')).photo).toEqual({ url: 'data:image/jpeg;base64,AAA', own: true });
  });

  it('shows the weather of the place, not the highest reading of the bike computer (Noah «1a» 01.01.2027)', () => {
    let b = place(emptyBook(), 'Testpass Hoch', 'bike', 2757, '2026-07-16', { ref: 'act:test_hot' });
    b = { ...b, visits: b.visits.map((v) => ({ ...v, wx: { tmin: 6, tmax: 16, mm: 0.3, code: 51 } })) };
    const acts = [{ id: 'test_hot', name: 'Testrunde', tempMin: 15, tempMax: 37 }];
    expect(cardsById(b, { acts }).get(idOf(b, 'Testpass Hoch')).temp).toBe(16); // not 37
    const noWx = { ...b, visits: b.visits.map(({ wx, ...v }) => v) };
    expect(cardsById(noWx, { acts }).get(idOf(noWx, 'Testpass Hoch')).temp).toBe(37); // only then the device
  });

  it('reads the temperature fetched for the day when Strava has none', () => {
    let b = place(emptyBook(), 'Testgipfel Ost', 'hike', 1200, '2026-03-02');
    b = { ...b, visits: b.visits.map((v) => ({ ...v, wx: { tmin: 2, tmax: 7, mm: 0 } })) };
    expect(cardsById(b).get(idOf(b, 'Testgipfel Ost')).temp).toBe(7);
  });

  it('draws the sky of the day: fog sea, rain, winter, else sun', () => {
    const fogDays = [{ date: '2026-11-29' }];
    expect(skyOf({ day: '2026-11-29' }, { fogDays })).toBe('fog');
    expect(skyOf({ day: '2026-06-01', wx: { mm: 3 } })).toBe('rain');
    expect(skyOf({ day: '2026-01-10' })).toBe('snow');
    expect(skyOf({ day: '2026-06-01' })).toBe('sun');
    expect(isWinter('2026-12-01')).toBe(true);
    expect(isWinter('2026-03-01')).toBe(false);
  });

  it('knows a ride that was out at sunrise at the place', () => {
    const where = { lat: 47.35, lon: 8.49 };
    // sunrise in Zurich on 20 July is about 05:50 local = 03:50 UTC
    expect(atSunrise({ start: '2026-07-20T03:00:00Z', elapsedS: 3 * 3600 }, where, '2026-07-20')).toBe(true);
    expect(atSunrise({ start: '2026-07-20T08:00:00Z', elapsedS: 3 * 3600 }, where, '2026-07-20')).toBe(false);
    expect(atSunrise({ start: '2026-07-20T03:00:00Z', elapsedS: 3 * 3600 }, { lat: null, lon: null }, '2026-07-20')).toBe(false);
    expect(atSunrise(null, where, '2026-07-20')).toBe(false);
  });

  it('gives at most two stamps, the rare ones first', () => {
    let b = place(emptyBook(), 'Testpass Nord', 'bike', 2150, '2026-01-11', { ref: 'act:test_a2', lat: 46.6, lon: 8.4 });
    const acts = [{ id: 'test_a2', start: '2026-01-11T06:00:00Z', elapsedS: 4 * 3600 }];
    const fogDays = [{ date: '2026-01-11' }];
    const row = { place: b.places[0], visits: b.visits };
    const all = stampsOf(row, { stars: [], acts, fogDays });
    expect(all.map((s) => s.kind)).toEqual(['fog', 'sunrise']);
    const card = cardsById(b, { acts, fogDays }).get(b.places[0].id);
    expect(card.stamps).toHaveLength(STAMPS_MAX);
    expect(card.stamps[0].kind).toBe('pass2000'); // the first pass over 2000 m by bike comes before all
    expect(stampsOf(row, { stars: [] }).map((s) => s.kind)).toEqual(['winter']);
  });
});
