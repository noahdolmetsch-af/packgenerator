// Bereich: Training, Woche und Challenge
// «Vorschlag und Challenge» (D1b/D5): the pure rules (fictional data).
import { describe, it, expect } from 'vitest';
import { suggestOf, pickOption, addOption, toggleTick, tickedToday, monthEnd, challengesOf, newChallenge, countOf, activeFor, stepChallenges, freshDone, TODAY_OPTIONS } from '../src/lib/challenge.js';

describe('the suggestion with alternatives', () => {
  it('starts with the alternatives of Heute and the first chosen', () => {
    expect(suggestOf(null)).toEqual({ options: TODAY_OPTIONS, pick: TODAY_OPTIONS[0], ticks: {} });
  });
  it('chooses, adds an own one, ticks and takes back', () => {
    let s = suggestOf(null);
    s = pickOption(s, 'Sauna');
    expect(s.pick).toBe('Sauna');
    expect(pickOption(s, 'nope').pick).toBe('Sauna');
    s = addOption(s, '  Cold shower ');
    expect(s.options.at(-1)).toBe('Cold shower');
    expect(s.pick).toBe('Cold shower');
    s = toggleTick(s, 'Swim', '2026-10-12');
    expect(tickedToday(s, 'Swim', '2026-10-12')).toBe(true);
    s = toggleTick(s, 'Swim', '2026-10-12');
    expect(tickedToday(s, 'Swim', '2026-10-12')).toBe(false);
  });
  it('makes a stored record safe', () => {
    expect(suggestOf({ options: ['A', 'A', ''], pick: 'X', ticks: { A: ['2026-10-01', 'bad', '2026-10-01'] } })).toEqual({ options: ['A'], pick: 'A', ticks: { A: ['2026-10-01'] } });
  });
});

describe('a challenge', () => {
  it('ends with the month by default and counts the ticks in its window', () => {
    expect(monthEnd('2026-10-12')).toBe('2026-10-31');
    expect(monthEnd('2028-02-03')).toBe('2028-02-29');
    const c = newChallenge({ what: 'Swim', times: 3, today: '2026-10-12', id: 'c1' });
    expect(c).toEqual({ id: 'c1', area: 'today', what: 'Swim', times: 3, from: '2026-10-12', until: '2026-10-31', doneOn: null, stopped: false });
    const s = { ticks: { Swim: ['2026-10-11', '2026-10-12', '2026-10-14', '2026-11-01'] } };
    expect(countOf(c, s)).toBe(2);
  });
  it('becomes a milestone once reached, and is celebrated for two days', () => {
    const list = challengesOf([newChallenge({ what: 'Swim', times: 2, today: '2026-10-12', id: 'c1' }), { id: 'bad' }]);
    expect(list).toHaveLength(1);
    const s = { today: { ticks: { Swim: ['2026-10-12', '2026-10-13'] } } };
    const r = stepChallenges(list, s, '2026-10-13');
    expect(r.reached.map((c) => c.id)).toEqual(['c1']);
    expect(r.list[0].doneOn).toBe('2026-10-13');
    expect(stepChallenges(r.list, s, '2026-10-14').reached).toEqual([]);
    expect(freshDone(r.list, '2026-10-14')).toHaveLength(1);
    expect(freshDone(r.list, '2026-10-15')).toHaveLength(0);
  });
  it('finds the running one for a name; a stopped or past one is not running', () => {
    const list = challengesOf([newChallenge({ what: 'Swim', today: '2026-10-01', until: '2026-10-05', id: 'old' }), { ...newChallenge({ what: 'Swim', today: '2026-10-10', id: 'new' }), stopped: false }, { ...newChallenge({ what: 'Sauna', today: '2026-10-10', id: 's' }), stopped: true }]);
    expect(activeFor(list, 'Swim', '2026-10-12')?.id).toBe('new');
    expect(activeFor(list, 'Sauna', '2026-10-12')).toBeNull();
  });
});

// «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): change, replace and delete a word; 12 words; the Standard words are the person's.
import { MAX_OPTIONS, replaceOption, renameInChallenges, removeOption, restoreStandard, missingStandard, hasHistory, isFull } from '../src/lib/challenge.js';

describe('the words of the tile belong to the person', () => {
  const rec = (over = {}) => ({ options: ['Swim', 'Sauna', 'Yoga'], pick: 'Sauna', ticks: { Sauna: ['2026-10-07', '2026-10-08'], Yoga: ['2026-10-08'] }, ...over });
  it('holds 12 words and says so when it is full', () => {
    expect(MAX_OPTIONS).toBe(12);
    let s = { options: [], pick: null, ticks: {} };
    for (let i = 1; i <= 14; i++) s = addOption(s, `W${i}`);
    expect(s.options).toHaveLength(12);
    expect(isFull(s)).toBe(true);
    expect(s.pick).toBe('W12'); // a refused word is not chosen
    expect(addOption(s, 'W13')).toBe(s);
    expect(suggestOf({ options: Array.from({ length: 20 }, (_, i) => `W${i}`) }).options).toHaveLength(12);
  });
  it('keeps a record of 8 words from before, and an empty list after deleting every word', () => {
    expect(suggestOf({ options: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] }).options).toHaveLength(8);
    expect(suggestOf({ options: [], ticks: { A: ['2026-10-01'] } })).toEqual({ options: [], pick: null, ticks: { A: ['2026-10-01'] } });
    expect(suggestOf({}).options).toEqual(TODAY_OPTIONS);
  });
  it('replaces a word and takes its ticks and its choice along', () => {
    const s = replaceOption(rec(), 'Sauna', 'Tennis');
    expect(s.options).toEqual(['Swim', 'Tennis', 'Yoga']);
    expect(s.pick).toBe('Tennis');
    expect(s.ticks).toEqual({ Tennis: ['2026-10-07', '2026-10-08'], Yoga: ['2026-10-08'] });
  });
  it('lets a Standard word be changed like an own one', () => {
    const s = replaceOption(rec(), 'Swim', '  Schwimmen ');
    expect(s.options[0]).toBe('Schwimmen');
    expect(missingStandard(s)).toEqual(['Swim', 'Walk by the lake']);
  });
  it('joins the ticks when the new word is already there, and the old word goes', () => {
    const s = replaceOption(rec(), 'Sauna', 'Yoga');
    expect(s.options).toEqual(['Swim', 'Yoga']);
    expect(s.ticks.Yoga).toEqual(['2026-10-07', '2026-10-08']);
    expect(s.ticks.Sauna).toBeUndefined();
  });
  it('changes nothing for an empty word, the same word or a word that is not there', () => {
    const s = rec();
    expect(replaceOption(s, 'Sauna', '  ')).toBe(s);
    expect(replaceOption(s, 'Sauna', 'Sauna')).toBe(s);
    expect(replaceOption(s, 'Nope', 'X')).toBe(s);
  });
  it('lets the running challenge follow its word, in its own area only', () => {
    const list = [{ id: '1', area: 'today', what: 'Sauna' }, { id: '2', area: 'aktiv', what: 'Sauna' }, { id: '3', area: 'today', what: 'Yoga' }];
    expect(renameInChallenges(list, 'today', 'Sauna', 'Tennis').map((c) => c.what)).toEqual(['Tennis', 'Sauna', 'Yoga']);
    expect(renameInChallenges(list, 'today', 'Sauna', ' ')).toBe(list);
  });
  it('deletes a word, keeps its ticks for Undo, and moves the choice on', () => {
    const s = removeOption(rec(), 'Sauna');
    expect(s.options).toEqual(['Swim', 'Yoga']);
    expect(s.pick).toBe('Swim');
    expect(s.ticks.Sauna).toEqual(['2026-10-07', '2026-10-08']);
    expect(removeOption(rec(), 'Nope').options).toHaveLength(3);
    expect(removeOption({ options: ['A'], pick: 'A', ticks: {} }, 'A').pick).toBeNull();
  });
  it('knows a word with a history (it asks before it deletes)', () => {
    const list = [{ id: '1', area: 'today', what: 'Yoga', stopped: false }];
    expect(hasHistory(rec(), [], 'today', 'Sauna')).toBe(true);
    expect(hasHistory(rec({ ticks: {} }), list, 'today', 'Yoga')).toBe(true);
    expect(hasHistory(rec({ ticks: {} }), [], 'today', 'Yoga')).toBe(false);
  });
  it('brings the missing Standard words back at the end, as far as there is room', () => {
    let s = { options: ['Yoga'], pick: 'Yoga', ticks: {} };
    s = restoreStandard(s);
    expect(s.options).toEqual(['Yoga', ...TODAY_OPTIONS]);
    expect(restoreStandard(s)).toBe(s);
    const full = { options: Array.from({ length: 12 }, (_, i) => `W${i}`), pick: 'W0', ticks: {} };
    expect(restoreStandard(full)).toBe(full);
    expect(restoreStandard({ options: [], pick: null, ticks: {} }).pick).toBe('Swim');
  });
});
