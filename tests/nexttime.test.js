// Bereich: Notizen, Dokumente und Eingang
import { describe, it, expect } from 'vitest';
import { isNext, tripsOfNote, bondOf, nextForTrip, nextForBike } from '../src/lib/notes/nexttime.js';

const note = (id, o = {}) => ({ id, kind: 'note', status: 'kept', at: '2026-09-01T10:00:00Z', title: id, text: '', topic: 'general', next: true, ...o });
const trips = [
  { id: 't-old', title: 'Jura', domain: 'bikepacking', bikeId: 'b1', startDate: '2026-06-01' },
  { id: 't-ski', title: 'Skitour', domain: 'ski', bikeId: null, startDate: '2026-02-01' },
  { id: 't-new', title: 'Alpen', domain: 'bikepacking', bikeId: 'b2', startDate: '2027-06-01' },
];

describe('notes for next time', () => {
  it('counts only kept, marked, not ticked-off notes', () => {
    expect(isNext(note('a'))).toBe(true);
    expect(isNext(note('a', { next: false }))).toBe(false);
    expect(isNext(note('a', { nextDone: true }))).toBe(false);
    expect(isNext(note('a', { status: 'open' }))).toBe(false);
  });
  it('knows what a note is bound to', () => {
    expect(tripsOfNote(note('a', { tripId: 't-old', links: [{ kind: 'trip', ref: 't-ski' }, { kind: 'note', ref: 'x' }] }))).toEqual(['t-old', 't-ski']);
    expect(bondOf(note('a', { bikeId: 'b1' }))).toBe('bike');
    expect(bondOf(note('a', { tripId: 't-old' }))).toBe('trip');
    expect(bondOf(note('a'))).toBe('');
  });
  it('comes back on a tour of the same kind or on the same bike, never on the tour it came from', () => {
    const notes = [note('same-kind', { tripId: 't-old' }), note('ski', { tripId: 't-ski' }), note('bike', { bikeId: 'b2' }), note('loose')];
    expect(nextForTrip(notes, trips[2], trips).map((n) => n.id).sort()).toEqual(['bike', 'same-kind']);
    expect(nextForTrip(notes, trips[0], trips)).toEqual([]); // its own note, another kind, another bike: nothing
    expect(nextForTrip([note('own', { tripId: 't-new' })], trips[2], trips)).toEqual([]);
  });
  it('comes back in the care of the bike it is marked for or its tour was ridden on', () => {
    const notes = [note('a', { bikeId: 'b1' }), note('b', { tripId: 't-old' }), note('c', { tripId: 't-new' }), note('d', { bikeId: 'b2', tripId: 't-old' })];
    expect(nextForBike(notes, { id: 'b1' }, trips).map((n) => n.id).sort()).toEqual(['a', 'b']);
    expect(nextForBike(notes, { id: 'b2' }, trips).map((n) => n.id).sort()).toEqual(['c', 'd']);
  });
  it('shows at most five, newest first', () => {
    const many = Array.from({ length: 8 }, (_, i) => note(`n${i}`, { bikeId: 'b1', editedAt: `2026-10-0${i + 1}T10:00:00Z` }));
    const out = nextForBike(many, { id: 'b1' }, trips);
    expect(out).toHaveLength(5);
    expect(out[0].id).toBe('n7');
  });
});
