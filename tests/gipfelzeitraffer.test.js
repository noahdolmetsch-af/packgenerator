// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch als Sammelalbum», Paket 3 (Noah «4a» 19.12.2026): the summit map fills year by year. Pure; fictional data.
import { describe, it, expect } from 'vitest';
import { emptyBook, addPlace, addVisit } from '../src/lib/gipfelbuch.js';
import { zrYears, bookUntil, zrLine, newIn, ZR_NAMES } from '../src/lib/gipfelzeitraffer.js';

const place = (b, name, day) => addPlace(b, { name, sport: 'bike', ele: 2000, lat: 46.6, lon: 8.4 }, { day, ref: 'hand', hm: null });
const idOf = (b, name) => b.places.find((p) => p.name === name).id;

describe('Gipfel-Karte time lapse', () => {
  it('runs over every year from the first visit to this year, empty years too', () => {
    let b = place(emptyBook(), 'Testpass A', '2022-07-01');
    b = place(b, 'Testpass B', '2024-08-01');
    expect(zrYears(b, '2026')).toEqual(['2022', '2023', '2024', '2025', '2026']);
    expect(zrYears(place(emptyBook(), 'Testpass A', '2026-07-01'), '2026')).toEqual([]);
    expect(zrYears(emptyBook(), '2026')).toEqual([]);
  });

  it('shows the book as it stood at the end of a year', () => {
    let b = place(emptyBook(), 'Testpass A', '2022-07-01');
    b = place(b, 'Testpass B', '2024-08-01');
    b = addVisit(b, idOf(b, 'Testpass A'), { day: '2025-06-01', ref: 'hand' });
    const y23 = bookUntil(b, '2023');
    expect(y23.places.map((p) => p.name)).toEqual(['Testpass A']);
    expect(y23.visits).toHaveLength(1);
    expect(bookUntil(b, '2026')).toEqual({ ...b });
  });

  it('names the places new in that year, at most a few, by their first visit', () => {
    let b = place(emptyBook(), 'Testpass A', '2022-07-01');
    for (const [i, n] of ['B', 'C', 'D', 'E'].entries()) b = place(b, `Testpass ${n}`, `2024-0${i + 3}-01`);
    b = addVisit(b, idOf(b, 'Testpass A'), { day: '2024-09-01', ref: 'hand' });
    const line = zrLine(b, '2024');
    expect(line.total).toBe(5);
    expect(line.n).toBe(4);
    expect(line.added).toEqual(['Testpass B', 'Testpass C', 'Testpass D'].slice(0, ZR_NAMES));
    expect(line.more).toBe(1);
    expect(zrLine(b, '2023')).toEqual({ total: 1, added: [], more: 0, n: 0 });
  });

  it('newIn names the places of the first visit in a year, the same ones the line counts', () => {
    let b = place(emptyBook(), 'Testpass A', '2022-07-01');
    b = place(b, 'Testpass B', '2024-08-01');
    b = addVisit(b, idOf(b, 'Testpass A'), { day: '2024-09-01', ref: 'hand' });
    expect([...newIn(b, '2024')]).toEqual([idOf(b, 'Testpass B')]);
    expect([...newIn(b, '2022')]).toEqual([idOf(b, 'Testpass A')]);
    expect(newIn(b, '2023').size).toBe(0);
    expect(newIn(b, '2024').size).toBe(zrLine(b, '2024').n);
  });
});
