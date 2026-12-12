// Bereich: Training, Woche und Challenge
// «Eigene Challenge in einem Satz» (Noah «17» 09.12.2026): the sentence becomes count, sport and period.
import { describe, it, expect } from 'vitest';
import { parseSatz, findAct } from '../src/lib/challenges/satz.js';

const TODAY = '2026-12-09'; // a Wednesday

describe('parseSatz', () => {
  it('«5 × Gym im Dezember»: the rest of this month', () => {
    expect(parseSatz('5 × Gym im Dezember', TODAY)).toEqual({ times: 5, what: 'gym', from: TODAY, until: '2026-12-31', assumed: false });
  });
  it('a future month starts on its first day, a month already past means next year', () => {
    expect(parseSatz('8 mal Yoga im Januar', TODAY)).toMatchObject({ times: 8, what: 'yoga', from: '2027-01-01', until: '2027-01-31' });
    expect(parseSatz('4x Tennis im November', TODAY)).toMatchObject({ from: '2027-11-01', until: '2027-11-30' });
  });
  it('knows the end of the year, this month, this week and «in n weeks»', () => {
    expect(parseSatz('20 mal Laufen bis Ende Jahr', TODAY)).toMatchObject({ times: 20, what: 'laufen', until: '2026-12-31' });
    expect(parseSatz('3 mal Gym diese Woche', TODAY)).toMatchObject({ until: '2026-12-13' });
    expect(parseSatz('3 mal Gym diesen Monat', TODAY)).toMatchObject({ until: '2026-12-31', assumed: false });
    expect(parseSatz('12 mal Meditation in 6 Wochen', TODAY)).toMatchObject({ what: 'meditation', until: '2027-01-19' });
  });
  it('knows a date', () => {
    expect(parseSatz('10 x Yoga bis 24.12.', TODAY)).toMatchObject({ times: 10, what: 'yoga', until: '2026-12-24' });
    expect(parseSatz('10 x Yoga bis 05.01.', TODAY)).toMatchObject({ until: '2027-01-05' });
  });
  it('English works too', () => {
    expect(parseSatz('5 times gym in December', TODAY)).toMatchObject({ times: 5, what: 'gym', until: '2026-12-31' });
  });
  it('says «assumed» when no period is named, and gives nothing without a count', () => {
    expect(parseSatz('5 × Gym', TODAY)).toMatchObject({ times: 5, until: '2026-12-31', assumed: true });
    expect(parseSatz('Gym im Dezember', TODAY)).toBeNull();
    expect(parseSatz('', TODAY)).toBeNull();
    expect(parseSatz('5000 mal Gym', TODAY)).toBeNull();
  });
});

describe('findAct', () => {
  const acts = [{ id: 'gym', name: 'Gym' }, { id: 'yoga', name: 'Yoga' }, { id: 'ride', name: 'Velo draussen' }, { id: 'ride2', name: 'Velo drinnen' }, { id: 'old', name: 'Alt', paused: true }];
  const nameOf = (a) => a.name;
  it('finds one sport by its name or a part of it', () => {
    expect(findAct('gym', acts, nameOf).act.id).toBe('gym');
    expect(findAct('yog', acts, nameOf).act.id).toBe('yoga');
  });
  it('gives the options when the words fit several, and nothing for an unknown sport or a paused one', () => {
    expect(findAct('velo', acts, nameOf).options.map((a) => a.id)).toEqual(['ride', 'ride2']);
    expect(findAct('tauchen', acts, nameOf)).toEqual({});
    expect(findAct('alt', acts, nameOf)).toEqual({});
  });
});
