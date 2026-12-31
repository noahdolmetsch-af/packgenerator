// Bereich: Kochen und Alltag
// «Weiterhören» auf Heute (Noah 31.12.2026 «a»): wann die Zeile steht und was sie sagt (src/lib/hoeren/weiterhoeren.js).
import { describe, it, expect } from 'vitest';
import { weiterLine, minutesLeft, awayValue, putAway, HEUTE_DAYS } from '../src/lib/hoeren/weiterhoeren.js';

const NOW = Date.parse('2026-12-31T08:00:00Z');
const ep = { id: 'e1', title: 'Folge 12: Pausen', show: 'Rad und Weg', audio: 'https://example.test/a.mp3', min: 40 };
const raw = (extra = {}, at = NOW - 3600e3) => ({ e: { ...ep, ...extra }, at, t: 600, d: 2400 });

describe('weiterLine', () => {
  it('names the episode, its show and the minutes left', () => {
    expect(weiterLine(raw(), { now: NOW })).toEqual({ id: 'e1', title: 'Folge 12: Pausen', show: 'Rad und Weg', left: 30, book: false });
  });
  it('a chapter of a book names the book', () => {
    const r = raw({ book: 'b1', bookTitle: 'Die Bergfahrt', chapter: 2, chapters: 9 });
    expect(weiterLine(r, { now: NOW }).show).toBe('Die Bergfahrt');
    expect(weiterLine(r, { now: NOW }).book).toBe(true);
  });
  it('nothing for a station, a calm sound, a finished item, one without a place or one that is too old', () => {
    expect(weiterLine(raw({ live: true }), { now: NOW })).toBeNull();
    expect(weiterLine(raw({ loop: true }), { now: NOW })).toBeNull();
    expect(weiterLine({ ...raw(), t: 2390 }, { now: NOW })).toBeNull();
    expect(weiterLine({ ...raw(), t: 0 }, { now: NOW })).toBeNull();
    expect(weiterLine(raw({}, NOW - (HEUTE_DAYS * 24 + 1) * 3600e3), { now: NOW })).toBeNull();
    expect(weiterLine(null, { now: NOW })).toBeNull();
  });
  it('what is on in the player wins and follows its place', () => {
    const live = { e: ep, t: 1800, d: 2400 };
    expect(weiterLine(null, { now: NOW, live }).left).toBe(10);
    expect(weiterLine(null, { now: NOW, live: { ...live, e: { ...ep, live: true } } })).toBeNull();
    expect(weiterLine(null, { now: NOW, live: { ...live, t: 2390 } })).toBeNull();
  });
});

describe('minutes and putting away', () => {
  it('at least one minute left; unknown length says 0', () => {
    expect(minutesLeft(2390, 2400)).toBe(1);
    expect(minutesLeft(10, 0)).toBe(0);
  });
  it('put away only for the same day and the same item', () => {
    const v = awayValue('2026-12-31', 'e1');
    expect(putAway(v, '2026-12-31', 'e1')).toBe(true);
    expect(putAway(v, '2027-01-01', 'e1')).toBe(false);
    expect(putAway(v, '2026-12-31', 'e2')).toBe(false);
    expect(putAway(null, '2026-12-31', 'e1')).toBe(false);
  });
});
