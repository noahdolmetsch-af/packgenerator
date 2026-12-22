// Bereich: Kochen und Alltag
// «Hörbuch für die Tour» (Noah 21.12.2026, Idee 1, «1b 2c 3b 4a 5b»): welche Tour, welche Bücher zuerst, welche Kapitel aufs Handy.
import { describe, it, expect } from 'vitest';
import { TOUR_DAYS, tourSoon, artForTrip, ridesOf, rideNote, tourDayKey, rankForRide, chaptersForRide, addDays } from '../src/lib/hoeren/tourbuch.js';

const today = '2026-12-21';
const trip = (id, startDate, extra = {}) => ({ id, title: id, startDate, days: 1, domain: 'bikepacking', status: 'planned', ...extra });

describe('tourSoon', () => {
  it('nimmt die naechste Tour innerhalb einer Woche', () => {
    expect(tourSoon([trip('b', '2026-12-26'), trip('a', '2026-12-23')], today)?.id).toBe('a');
    expect(tourSoon([trip('x', addDays(today, TOUR_DAYS))], today)?.id).toBe('x');
  });
  it('nichts, wenn die Tour weiter weg ist, vorbei oder ausgelassen', () => {
    expect(tourSoon([trip('weit', addDays(today, TOUR_DAYS + 1))], today)).toBeNull();
    expect(tourSoon([trip('alt', '2026-12-10')], today)).toBeNull();
    expect(tourSoon([trip('nein', '2026-12-22', { skipped: true })], today)).toBeNull();
    expect(tourSoon(null, today)).toBeNull();
  });
});

describe('Art und Worte', () => {
  it('Art nach Tourart', () => {
    expect(artForTrip(trip('v', today))).toBe('abenteuer');
    expect(artForTrip(trip('s', today, { domain: 'ski' }))).toBe('berge');
  });
  it('Tag: heute, morgen, spaeter', () => {
    expect(tourDayKey('2026-12-20', today)).toBe('today');
    expect(tourDayKey(today, today)).toBe('today');
    expect(tourDayKey('2026-12-22', today)).toBe('tomorrow');
    expect(tourDayKey('2026-12-25', today)).toBe('later');
  });
  it('reicht fuer n Fahrten (2c)', () => {
    expect(ridesOf(600, 200)).toBe(3);
    expect(ridesOf(0, 200)).toBe(0);
    expect(rideNote(200, 200)).toEqual({ k: 'one', n: 1 });
    expect(rideNote(100, 200)).toEqual({ k: 'short', n: 0 });
    expect(rideNote(650, 200)).toEqual({ k: 'many', n: 3 });
    expect(rideNote(0, 200)).toBeNull();
  });
});

describe('rankForRide', () => {
  it('etwa so lang wie die Fahrt zuerst, dann lange (kuerzere zuerst), dann kurze, ohne Laenge zuletzt', () => {
    const books = [
      { id: 'kurz', min: 30 },
      { id: 'lang', min: 900 },
      { id: 'ohne', min: 0 },
      { id: 'passt', min: 190 },
      { id: 'mittel-lang', min: 400 },
      { id: 'fast', min: 260 },
    ];
    expect(rankForRide(books, 200).map((b) => b.id)).toEqual(['passt', 'fast', 'mittel-lang', 'lang', 'kurz', 'ohne']);
  });
});

describe('chaptersForRide (4a)', () => {
  const items = [1, 2, 3, 4, 5].map((n) => ({ id: `c${n}`, chapter: n, sec: 30 * 60, audio: `https://archive.org/download/x/${n}.mp3` }));
  it('ab dem Kapitel, bei dem du bist, bis die Fahrt gefuellt ist', () => {
    const r = chaptersForRide(items, 2, 60);
    expect(r.items.map((x) => x.id)).toEqual(['c2', 'c3']);
    expect(r.min).toBe(60);
    expect(r.items[0].min).toBe(30);
  });
  it('mindestens ein Kapitel, nie ueber das Ende', () => {
    expect(chaptersForRide(items, 1, 5).items).toHaveLength(1);
    expect(chaptersForRide(items, 4, 600).items.map((x) => x.id)).toEqual(['c4', 'c5']);
    expect(chaptersForRide(items, 99, 60).items.map((x) => x.id)).toEqual(['c5']);
    expect(chaptersForRide([], 1, 60).items).toEqual([]);
  });
});
