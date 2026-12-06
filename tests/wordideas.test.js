// Bereich: Heute
// «Jedes Ding hat ein ⋯» (Noah 06.12.2026): the ideas «Replace with …» offers.
import { describe, it, expect } from 'vitest';
import { wordIdeas } from '../src/lib/ui/wordideas.js';
import { replaceOwn, removeOwn } from '../src/lib/challenge.js';

describe('the ideas for «Replace with …»', () => {
  const acts = [{ id: 'a', name: 'Yoga', nameDe: 'Yoga' }, { id: 'b', name: 'Climbing', nameDe: 'Klettern' }, { id: 'c', name: 'Gone', deleted: true }];
  it('start with the own activities, then the ideas for rest and fun, in the shown language', () => {
    const en = wordIdeas({ acts });
    expect(en.slice(0, 2)).toEqual(['Yoga', 'Climbing']);
    expect(en).not.toContain('Gone');
    expect(wordIdeas({ acts, german: true }).slice(0, 2)).toEqual(['Yoga', 'Klettern']);
  });
  it('leave out the words already on the tile and double words, and offer at most 14', () => {
    expect(wordIdeas({ acts, taken: ['yoga'] })[0]).toBe('Climbing');
    expect(new Set(wordIdeas({ acts })).size).toBe(wordIdeas({ acts }).length);
    expect(wordIdeas({ acts }).length).toBeLessThanOrEqual(14);
  });
});

describe('own words of Aktiv and Meditation', () => {
  const r = { pick: 'Run', own: ['Run', 'Row'], ticks: { Run: ['2026-10-01'], Row: ['2026-10-02'] } };
  it('are changed with their ticks and their choice', () => {
    const n = replaceOwn(r, 'Run', 'Jog');
    expect(n.own).toEqual(['Jog', 'Row']);
    expect(n.pick).toBe('Jog');
    expect(n.ticks).toEqual({ Jog: ['2026-10-01'], Row: ['2026-10-02'] });
  });
  it('are joined with a word that is already there', () => {
    const n = replaceOwn(r, 'Run', 'Row');
    expect(n.own).toEqual(['Row']);
    expect(n.ticks.Row).toEqual(['2026-10-01', '2026-10-02']);
  });
  it('are left alone when they are not own words', () => {
    expect(replaceOwn(r, 'Suggested', 'X')).toBe(r);
    expect(removeOwn(r, 'Suggested')).toBe(r);
  });
  it('are deleted with their ticks kept for Undo', () => {
    const n = removeOwn(r, 'Run');
    expect(n.own).toEqual(['Row']);
    expect(n.pick).toBeNull();
    expect(n.ticks.Run).toEqual(['2026-10-01']);
  });
});
