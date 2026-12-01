// Bereich: Heute
// «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden): the one line with the body state. Fictional data only.
import { describe, it, expect } from 'vitest';
import { zeileOf, noOf, isAway, sendAway, standOf, SAYS, WHERES } from '../src/lib/koerper/koerper.js';

const DAY = '2026-12-02';

describe('Koerper-Zeile: the sentence of the day', () => {
  it('has no line without an answer of the day', () => {
    expect(zeileOf({ level: null, day: DAY })).toBeNull();
    expect(zeileOf({ day: DAY })).toBeNull();
    expect(zeileOf({ level: 'unknown', day: DAY })).toBeNull();
  });

  it('says the sentence of the level', () => {
    for (const level of ['rest', 'easy', 'normal', 'hard']) {
      expect(zeileOf({ level, day: DAY })).toMatchObject({ level, text: SAYS[level] });
    }
  });

  it('follows the slider of «Warum?» like the card «Fuer heute»', () => {
    expect(zeileOf({ level: 'normal', mut: 'careful', day: DAY }).level).toBe('easy');
    expect(zeileOf({ level: 'normal', mut: 'bold', day: DAY }).level).toBe('hard');
    expect(zeileOf({ level: 'rest', mut: 'careful', day: DAY }).level).toBe('rest');
  });

  it('follows what «Passt nicht» taught the card in the last week', () => {
    const passt = [
      { day: '2026-11-30', reason: 'hard' },
      { day: '2026-12-01', reason: 'hard' },
    ];
    expect(zeileOf({ level: 'normal', passt, day: DAY }).level).toBe('easy');
  });
});

describe('Koerper-Zeile: Stand', () => {
  const table = new Map([['2026-12-02', { at: '2026-12-02T06:40:00.000Z' }]]);
  it('names when the values came, today', () => {
    const f = standOf(table, DAY);
    expect(f.day).toBe('today');
    expect(f.hm).toMatch(/^\d\d:\d\d$/);
  });
  it('looks back for the last delivery and gives null when there is none', () => {
    const older = new Map([['2026-12-01', { at: '2026-12-01T20:00:00.000Z' }]]);
    expect(standOf(older, DAY)).not.toBeNull();
    expect(standOf(new Map(), DAY)).toBeNull();
    expect(standOf(null, DAY)).toBeNull();
  });
});

describe('Koerper-Zeile: Heute nicht', () => {
  it('keeps each place on its own and only for the day', () => {
    const no = sendAway({}, 'week', DAY);
    expect(isAway(no, 'week', DAY)).toBe(true);
    expect(isAway(no, 'tour', DAY)).toBe(false);
    expect(isAway(no, 'week', '2026-12-03')).toBe(false);
    expect(isAway(sendAway(no, 'tour', DAY), 'week', DAY)).toBe(true);
  });
  it('reads stored text and drops what is not a place with a day', () => {
    expect(noOf('{"week":"2026-12-02","tour":5,"x":"2026-12-02"}')).toEqual({ week: DAY });
    expect(noOf('kaputt')).toEqual({});
    expect(noOf(null)).toEqual({});
    expect(WHERES).toEqual(['week', 'tour', 'race', 'weather']);
  });
});
