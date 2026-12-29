// Bereich: Training, Woche und Challenge
// Widersprüche-Jagd Runde 5 (Noah 28.12.2026 «jetzt weitere runde»): two sentences of Training and Ziele that disagreed with their own page.
import { describe, it, expect } from 'vitest';
import { overMins } from '../src/lib/training/wochenplan-text.js';
import { geplantWeek, geplantFromSaved } from '../src/lib/training/wochenzahlen.js';
import { formSentence } from '../src/lib/ziele/words.js';

describe('overMins: the sentence uses the same two numbers as «Plan: 13 h 55 of 6 h»', () => {
  const note = { key: 'soll-over', hours: 6, mins: 486 }; // the planner's own estimate: 8.1 h
  it('takes plan minus goal when the plan is above the goal', () => {
    expect(overMins(note, 13 * 60 + 55, 6 * 60)).toBe(475);
  });
  it('falls back to the note when the plan is not above the goal', () => {
    expect(overMins(note, 5 * 60, 6 * 60)).toBe(486);
  });
  it('leaves every other note alone', () => {
    expect(overMins({ key: 'tp-over', mins: 30 }, 900, 360)).toBe(30);
    expect(overMins(undefined, 900, 360)).toBe(0);
  });
});

describe('formSentence: no rest sentence twice', () => {
  it('is empty on a rest day with the line «No offers»', () => {
    expect(formSentence('rest', { rest: true, offers: [] })).toBe('');
  });
  it('keeps the sentence on other days', () => {
    expect(formSentence('easy', { rest: false, offers: [] })).not.toBe('');
    expect(formSentence('rest', { rest: false, offers: [] })).not.toBe('');
  });
});

describe('Geschafft: «Geplant» of the week is the number of Training › Woche', () => {
  const TODAY = '2026-10-09';
  const MON = '2026-10-05';
  const session = { id: 's1', day: '2026-10-06', kind: 'bike', name: 'Easy ride', mins: 60, zone: 2, src: 'tp', time: '07:00' };
  const planner = { weekplan: {}, weeklog: null, plan: { sessions: [session] }, sp: null };
  it('equals geplantWeek for the same saved values', () => {
    const shared = geplantWeek({ planner, sessions: [session] }, MON, TODAY);
    const saved = geplantFromSaved(planner, MON, TODAY);
    expect(saved).not.toBeNull();
    expect(saved.mins).toBe(shared.mins);
    expect(saved.units).toBe(shared.units);
  });
  it('counts more than the saved sessions alone (the units of the weekly plan are in it)', () => {
    expect(geplantFromSaved(planner, MON, TODAY).mins).toBeGreaterThan(60);
  });
  it('is null without a weekly plan', () => {
    expect(geplantFromSaved({ ...planner, weekplan: null }, MON, TODAY)).toBeNull();
  });
});
