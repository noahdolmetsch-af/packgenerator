// Bereich: Touren
// «Sammlungen» und Notizen der Merkliste (Noah «1a und b» 17.12.2026, «3a»): the stored row keeps every field it does not touch, an old row
// ({ saved } only) reads as «no collection, no note», a collection exists as long as a kept tour is in it, deleting never drops a kept tour.
import { describe, it, expect } from 'vitest';
import { savedOf, groupsOf, notesOf, collectionsOf, idsIn, withToggled, withGroup, withRenamed, withoutCollection, withNote, NAME_MAX, NOTE_MAX } from '../src/lib/vorschlaege/merkliste.js';

const old = { saved: ['sm-1', 'sm-2', 'sk-12'] }; // a row as every version before collections wrote it

describe('an old row', () => {
  it('reads as no collection and no note, and nothing is lost', () => {
    expect(savedOf(old)).toEqual(['sm-1', 'sm-2', 'sk-12']);
    expect(groupsOf(old)).toEqual({});
    expect(notesOf(old)).toEqual({});
    expect(collectionsOf(old)).toEqual([]);
    expect(idsIn(old, '')).toEqual(['sm-1', 'sm-2', 'sk-12']);
    expect(idsIn(old, null)).toEqual(['sm-1', 'sm-2', 'sk-12']);
  });
  it('garbage in the row is ignored', () => {
    expect(groupsOf({ saved: ['a'], groups: 'x' })).toEqual({});
    expect(groupsOf({ saved: ['a'], groups: { a: 5, b: 'Weekend' } })).toEqual({ a: '5' });
    expect(notesOf({ notes: [1, 2] })).toEqual({});
    expect(notesOf(null)).toEqual({});
  });
});

describe('collections', () => {
  it('a tour goes into one collection; the new name makes the collection', () => {
    const v = withGroup(old, 'sm-1', 'Weekend');
    expect(v.saved).toEqual(old.saved);
    expect(collectionsOf(v)).toEqual(['Weekend']);
    expect(idsIn(v, 'Weekend')).toEqual(['sm-1']);
    expect(idsIn(v, '')).toEqual(['sm-2', 'sk-12']);
    const moved = withGroup(v, 'sm-1', 'Lake');
    expect(collectionsOf(moved)).toEqual(['Lake']);
    expect(groupsOf(withGroup(moved, 'sm-1', ''))).toEqual({});
  });
  it('a ski route fits as well as a MTB tour', () => {
    const v = withGroup(old, 'sk-12', 'Winter');
    expect(idsIn(v, 'Winter')).toEqual(['sk-12']);
  });
  it('putting a tour that is not kept in a collection keeps it too', () => {
    const v = withGroup(old, 'sm-9', 'Weekend');
    expect(v.saved).toEqual([...old.saved, 'sm-9']);
    expect(idsIn(v, 'Weekend')).toEqual(['sm-9']);
  });
  it('names are trimmed, squeezed and cut', () => {
    expect(groupsOf(withGroup(old, 'sm-1', '  a   b  '))).toEqual({ 'sm-1': 'a b' });
    expect(groupsOf(withGroup(old, 'sm-1', 'x'.repeat(100)))['sm-1']).toHaveLength(NAME_MAX);
  });
  it('taking a tour off the list takes it out of its collection and keeps its note', () => {
    let v = withNote(withGroup(old, 'sm-1', 'Weekend'), 'sm-1', 'only in May');
    v = withToggled(v, 'sm-1');
    expect(v.saved).toEqual(['sm-2', 'sk-12']);
    expect(groupsOf(v)).toEqual({});
    expect(notesOf(v)).toEqual({ 'sm-1': 'only in May' });
    v = withToggled(v, 'sm-1'); // back on the list: no collection, the note is still there
    expect(idsIn(v, '')).toContain('sm-1');
    expect(notesOf(v)['sm-1']).toBe('only in May');
  });
  it('rename moves every tour of the collection; the same or an empty name changes nothing', () => {
    let v = withGroup(withGroup(old, 'sm-1', 'Weekend'), 'sm-2', 'Weekend');
    v = withRenamed(v, 'Weekend', 'Saturday');
    expect(collectionsOf(v)).toEqual(['Saturday']);
    expect(idsIn(v, 'Saturday')).toEqual(['sm-1', 'sm-2']);
    expect(groupsOf(withRenamed(v, 'Saturday', ''))).toEqual(groupsOf(v));
    expect(groupsOf(withRenamed(v, 'Saturday', 'Saturday'))).toEqual(groupsOf(v));
  });
  it('delete sends the tours to none or to another collection and never drops a kept tour', () => {
    const v = withGroup(withGroup(withGroup(old, 'sm-1', 'A'), 'sm-2', 'A'), 'sk-12', 'B');
    const none = withoutCollection(v, 'A');
    expect(none.saved).toEqual(old.saved);
    expect(collectionsOf(none)).toEqual(['B']);
    expect(idsIn(none, '')).toEqual(['sm-1', 'sm-2']);
    const to = withoutCollection(v, 'A', 'B');
    expect(collectionsOf(to)).toEqual(['B']);
    expect(idsIn(to, 'B')).toEqual(['sm-1', 'sm-2', 'sk-12']);
    expect(withoutCollection(v, 'A', 'A').saved).toEqual(old.saved);
  });
  it('the order of the collections is the order the kept tours first use them', () => {
    const v = withGroup(withGroup(old, 'sm-2', 'Second'), 'sm-1', 'First');
    expect(collectionsOf(v)).toEqual(['First', 'Second']);
  });
});

describe('notes', () => {
  it('a note is set, cut and removed with an empty text', () => {
    let v = withNote(old, 'sm-1', '  hut closed in winter  ');
    expect(notesOf(v)).toEqual({ 'sm-1': 'hut closed in winter' });
    expect(notesOf(withNote(v, 'sm-1', 'y'.repeat(900)))['sm-1']).toHaveLength(NOTE_MAX);
    v = withNote(v, 'sm-1', '   ');
    expect(notesOf(v)).toEqual({});
  });
});

describe('every write keeps what it does not touch', () => {
  it('fields of a later version stay', () => {
    const v = { saved: ['a'], groups: { a: 'X' }, notes: { a: 'n' }, future: { k: 1 } };
    for (const w of [withToggled(v, 'b'), withGroup(v, 'a', 'Y'), withRenamed(v, 'X', 'Z'), withoutCollection(v, 'X'), withNote(v, 'a', 'm')]) expect(w.future).toEqual({ k: 1 });
    expect(withNote(v, 'a', 'm').groups).toEqual({ a: 'X' });
    expect(withGroup(v, 'a', 'Y').notes).toEqual({ a: 'n' });
  });
});
