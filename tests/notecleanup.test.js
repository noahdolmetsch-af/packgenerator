// Bereich: Notizen, Dokumente und Eingang
import { describe, it, expect } from 'vitest';
import { cleanupRows, cleanupCount, suggestTopic, suggestName, applyCleanup, needsTopic, MIN_CLEANUP } from '../src/lib/notes/cleanup.js';

const note = (id, o = {}) => ({ id, kind: 'note', status: 'kept', at: `2026-10-0${id.slice(-1)}T10:00:00Z`, title: '', text: '', topic: 'general', ...o });

describe('tidy-up help for notes without a topic', () => {
  it('knows which notes wait', () => {
    expect(needsTopic(note('n1'))).toBe(true);
    expect(needsTopic(note('n1', { topic: 'bike' }))).toBe(false);
    expect(needsTopic(note('n1', { status: 'open' }))).toBe(false);
    expect(needsTopic(note('n1', { topic: 'gone-topic' }))).toBe(true);
  });
  it('suggests from the link to a bike or a trip, then a tag, then the words', () => {
    expect(suggestTopic(note('n1', { bikeId: 'b1' }))).toEqual({ topic: 'bike', why: 'bike' });
    expect(suggestTopic(note('n1', { tripId: 't1' }))).toEqual({ topic: 'trips', why: 'trip' });
    expect(suggestTopic(note('n1', { text: 'Idee #training am Sonntag' }))).toEqual({ topic: 'training', why: 'tag' });
    expect(suggestTopic(note('n1', { text: 'Kette ölen nach dem Regen' }))).toEqual({ topic: 'bike', why: 'words' });
    expect(suggestTopic(note('n1', { text: 'Geburtstag Mama anrufen' }))).toBe(null);
  });
  it('names only a note that has no name at all', () => {
    expect(suggestName(note('n1', { checklist: [{ text: 'Akku laden', done: false }] }))).toBe('Akku laden');
    expect(suggestName(note('n1', { title: 'Schon ein Name', checklist: [{ text: 'x' }] }))).toBe('');
  });
  it('lists the notes oldest first and counts only from three', () => {
    const list = [note('n3', { text: 'Zelt kaufen' }), note('n1', { text: 'Kette ölen' }), note('n2')];
    expect(cleanupRows(list).map((r) => r.id)).toEqual(['n1', 'n2', 'n3']);
    expect(cleanupCount(list)).toBe(MIN_CLEANUP);
    expect(cleanupCount(list.slice(0, 2))).toBe(0);
  });
  it('writes only what changes and keeps the old notes for Undo', () => {
    const list = [note('n1', { text: 'Kette ölen', editedAt: 'E' }), note('n2'), note('n3', { topic: 'bike' })];
    const r = applyCleanup(list, { n1: 'bike', n2: '', n3: 'bike' });
    expect(r.after).toHaveLength(1);
    expect(r.after[0]).toMatchObject({ id: 'n1', topic: 'bike', editedAt: 'E' });
    expect(r.before[0].topic).toBe('general');
    expect(applyCleanup(list, { n1: 'no-such-topic' }).after).toEqual([]);
  });
});
