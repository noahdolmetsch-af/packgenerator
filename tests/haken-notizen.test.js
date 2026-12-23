// Bereich: Training, Woche und Challenge
// «Notiz zu jedem Haken» (Noah 23.12.2026 «1d 2d 3a»): the text on a tick, where it lives, where it shows. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { tick } from '../src/lib/flowdb.js';
import { newEntry } from '../src/lib/flow.js';
import { MAX_NOTE, cleanNote, noteOf, withNote, tickNote, stravaNotesOf, saveTickNote } from '../src/lib/flow/notiz.js';
import { listOf, rangeOfSpan } from '../src/lib/flow/hakenliste.js';
import { exKey, mapOf, noteOfEx, withNoteEx, withAnswer, withFix, withJoy } from '../src/lib/flow/healthfeel.js';
import { abgeschlossen } from '../src/lib/flow/abgeschlossen.js';
import { planTicks, tickEntry } from '../src/lib/stravaticks.js';
import { moreGroups } from '../src/lib/suche/mehr.js';

const TODAY = '2026-12-23';
const FRIENDS = { id: 'freunde', name: 'Freunde', ring: 'mind', icon: 'heart', order: 0, goals: [] };
const GYM = { id: 'gym', name: 'Gym', ring: 'move', icon: 'heart', order: 1, goals: [] };

describe('the text of a note', () => {
  it('trims, keeps line breaks and cuts at the longest note', () => {
    expect(cleanNote('  Mit Anna und Ben \r\n im Park  ')).toBe('Mit Anna und Ben \n im Park');
    expect(cleanNote(null)).toBe('');
    expect(cleanNote('x'.repeat(MAX_NOTE + 50))).toHaveLength(MAX_NOTE);
  });
  it('withNote sets, changes and takes away the note and never changes the object given', () => {
    const e = { id: 'a', actId: 'freunde', day: TODAY, note: 'alt', feel: 'good' };
    expect(withNote(e, 'neu')).toEqual({ ...e, note: 'neu' });
    expect(withNote(e, '   ')).toEqual({ id: 'a', actId: 'freunde', day: TODAY, feel: 'good' });
    expect(e.note).toBe('alt');
  });
  it('a new entry carries the note written with the tick', () => {
    expect(newEntry(FRIENDS, { day: TODAY, note: ' Kaffee im Park ' }).note).toBe('Kaffee im Park');
    expect('note' in newEntry(FRIENDS, { day: TODAY })).toBe(false);
    expect('note' in newEntry(FRIENDS, { day: TODAY, note: '  ' })).toBe(false);
  });
  it('a tick of a Strava activity reads the note of the activity first, then its own', () => {
    const notes = stravaNotesOf([{ id: 77, note: ' Gegenwind ' }, { id: 78, note: '' }, { id: 79 }]);
    expect([...notes]).toEqual([['77', 'Gegenwind']]);
    expect(tickNote({ stravaId: '77', note: 'alt' }, notes)).toBe('Gegenwind');
    expect(tickNote({ stravaId: '78', note: 'eigene' }, notes)).toBe('eigene');
    expect(tickNote({ note: 'von Hand' }, notes)).toBe('von Hand');
    expect(noteOf({})).toBe('');
  });
});

describe('saving the note where it lives', () => {
  it('a tick by hand keeps it on its entry, with the text it had before', async () => {
    const db = createDb('notiz-hand');
    await db.flowActs.bulkPut([FRIENDS]);
    const e = await tick(db, FRIENDS, { day: TODAY, note: 'Mit der Familie' });
    expect((await db.flowLog.get(e.id)).note).toBe('Mit der Familie');
    expect(await saveTickNote(db, e, 'Mit der Familie und den Nachbarn')).toEqual({ before: 'Mit der Familie' });
    expect((await db.flowLog.get(e.id)).note).toBe('Mit der Familie und den Nachbarn');
    const again = await db.flowLog.get(e.id);
    await saveTickNote(db, again, '');
    expect('note' in (await db.flowLog.get(e.id))).toBe(false);
    expect((await db.flowLog.get(e.id)).actId).toBe('freunde'); // the rest of the tick stays
  });
  it('a tick that is gone saves nothing', async () => {
    const db = createDb('notiz-weg');
    expect(await saveTickNote(db, { id: 'fl-weg' }, 'x')).toBe(null);
    expect(await db.flowLog.get('fl-weg')).toBeUndefined();
  });
  it('a tick of a Strava activity writes the note of the activity, the same as on its page, and clears its own', async () => {
    const db = createDb('notiz-strava');
    await db.activities.put({ id: '77', day: TODAY, name: 'Morgenrunde', note: '' });
    const e = { id: 'fl-strava-77', actId: 'gym', day: TODAY, at: `${TODAY}T06:00:00.000Z`, n: 1, via: 'strava', stravaId: '77', note: 'eigene' };
    await db.flowLog.put(e);
    expect(await saveTickNote(db, e, 'Kalt, aber schön')).toEqual({ before: 'eigene' });
    expect((await db.activities.get('77')).note).toBe('Kalt, aber schön');
    expect('note' in (await db.flowLog.get(e.id))).toBe(false);
  });
});

describe('the list and the cards', () => {
  it('«Haken-Verlauf › Liste» carries the note of every line, a Strava tick the note of its activity', () => {
    const acts = [FRIENDS, GYM];
    const log = [
      { id: '1', actId: 'freunde', day: TODAY, at: `${TODAY}T10:00:00.000Z`, n: 1, note: 'Zmittag bei Anna' },
      { id: '2', actId: 'gym', day: TODAY, at: `${TODAY}T07:00:00.000Z`, n: 1, via: 'strava', stravaId: '77', min: 50 },
      { id: '3', actId: 'gym', day: TODAY, at: `${TODAY}T06:00:00.000Z`, n: 1 },
    ];
    const items = listOf({ log, acts, stravaNotes: new Map([['77', 'Gegenwind']]), ...rangeOfSpan(TODAY, 7) })[0].items;
    expect(items.map((i) => [i.id, i.note])).toEqual([['1', 'Zmittag bei Anna'], ['2', 'Gegenwind'], ['3', '']]);
  });
  it('«Letzte Aktivität» gets the note of a tick, of a Strava activity and of a workout of the watch', () => {
    const acts = [{ ...GYM, id: 'gym', perTap: 1 }];
    const log = [{ id: 'fl-1', actId: 'gym', day: TODAY, at: `${TODAY}T12:00:00.000Z`, n: 1, min: 30, via: 'timer', note: 'Beine schwer' }];
    const strava = [{ id: '77', day: TODAY, time: '06:00', name: 'Runde', type: 'Run', kind: 'run', movingS: 1800, note: 'Gegenwind' }];
    const rows = abgeschlossen({ activities: strava, acts, log });
    expect(rows.find((r) => r.id === 'fl-1')?.note).toBe('Beine schwer');
    expect(rows.find((r) => r.id === '77')?.note).toBe('Gegenwind');
    const health = [{ date: TODAY, exercises: [{ start: '18:00', type: 'WEIGHTS', name: 'Gym', min: 40, hr: 120 }] }];
    const value = withNoteEx(null, exKey(TODAY, health[0].exercises[0]), 'Neues Programm');
    const watch = abgeschlossen({ acts: [], log: [], health, set: { 'training.healthfeel': value } }).find((r) => r.fromWatch);
    expect(watch?.note).toBe('Neues Programm');
  });
});

describe('the note of a workout that only the watch knows', () => {
  const key = exKey(TODAY, { start: '18:00', type: 'WEIGHTS' });
  it('is kept next to the answers and never takes them away', () => {
    let v = withAnswer(null, key, 'hard');
    v = withNoteEx(v, key, ' Mit Ben ');
    expect(mapOf(v)[key]).toEqual({ w: 'hard', n: 'Mit Ben' });
    v = withAnswer(v, key, 'good'); // another word: the note stays
    expect(mapOf(v)[key]).toEqual({ w: 'good', n: 'Mit Ben' });
    v = withAnswer(v, key, 'good'); // the same word again takes the word back: the note stays
    expect(mapOf(v)[key]).toEqual({ n: 'Mit Ben' });
    v = withFix(v, key, 90);
    v = withJoy(v, key, 2);
    expect(mapOf(v)[key]).toMatchObject({ n: 'Mit Ben', fix: 90, joy: 2 });
    expect(noteOfEx(v, TODAY, { start: '18:00', type: 'WEIGHTS' })).toBe('Mit Ben');
  });
  it('an empty text takes it away and leaves no empty row', () => {
    const v = withNoteEx(withNoteEx(null, key, 'x'), key, '');
    expect(mapOf(v)).toEqual({});
  });
});

describe('nothing is lost when ticks are joined', () => {
  it('a Strava tick that replaces the tick of the watch takes its note along', () => {
    const watch = { id: 'fl-fb-e-1', actId: 'gym', day: TODAY, at: `${TODAY}T05:00:00.000Z`, n: 1, via: 'fitbit', min: 50, note: 'Mit Anna', feel: 'good' };
    const a = { id: 77, day: TODAY, start: `${TODAY}T05:02:00.000Z`, movingS: 3000, type: 'WeightTraining', name: 'Gym' };
    const res = planTicks({ activities: [a], acts: [GYM], log: [watch], prefs: { mode: 'auto', map: { WeightTraining: 'gym' } }, today: TODAY });
    const rep = res.replace.find((r) => r.from === 'fl-fb-e-1');
    expect(rep).toBeTruthy();
    expect(rep.entry).toMatchObject({ id: 'fl-strava-77', note: 'Mit Anna', feel: 'good' });
    expect(tickEntry(GYM, a).note).toBeUndefined();
  });
});

describe('the search', () => {
  const hit = (...fields) => fields.some((f) => String(f ?? '').toLowerCase().includes('anna'));
  it('finds a tick by the words of its note and opens its page «Geschafft»', () => {
    const g = moreGroups(hit, { ticks: [{ id: 'fl-1', name: 'Freunde', day: TODAY, note: 'Zmittag bei Anna' }, { id: 'fl-2', name: 'Freunde', day: TODAY, note: '' }] });
    expect(g.tick).toHaveLength(1);
    expect(g.tick[0]).toMatchObject({ id: 'fl-1', title: 'Freunde', href: '#/flow/geschafft?e=fl-1' });
  });
  it('finds a ride by the note on its activity', () => {
    const g = moreGroups(hit, { rides: [{ id: 'a-1', name: 'Runde', day: TODAY, note: 'mit Anna' }, { id: 'a-2', name: 'Runde', day: TODAY }] });
    expect(g.ride.map((r) => r.id)).toEqual(['a-1']);
  });
});
