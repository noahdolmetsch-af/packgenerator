// Bereich: Auswerten und Analyse
// «Stand» der Daten (Noah 30.11.2026 «1-5a», Datenanalyse T-B): the line under an answer reaches as far as the source was last fetched,
// not only as far as the last day with a value. Fictional data only; days by calendar arithmetic.
import { describe, it, expect } from 'vitest';
import { standDay, standKind, SOURCES } from '../src/lib/datenstand.js';
import { addDays } from '../src/lib/flow.js';

const TODAY = '2026-11-30';

describe('standDay', () => {
  it('takes the day of the last fetch when it is later than the last value (a week without a ride)', () => {
    expect(standDay({ lastSync: '2026-11-27T07:12:00.000Z', lastValueDay: '2026-11-16' })).toBe('2026-11-27');
  });
  it('takes the last value when a file import is newer than the last fetch', () => {
    expect(standDay({ lastSync: '2026-11-20T07:00:00.000Z', lastValueDay: '2026-11-25' })).toBe('2026-11-25');
  });
  it('works with only one of them and says nothing without both', () => {
    expect(standDay({ lastSync: '2026-11-27T07:12:00.000Z' })).toBe('2026-11-27');
    expect(standDay({ lastValueDay: '2026-11-16' })).toBe('2026-11-16');
    expect(standDay({})).toBe(null);
    expect(standDay()).toBe(null);
  });
  it('ignores texts that are no day', () => {
    expect(standDay({ lastSync: 'gestern', lastValueDay: '16.11.' })).toBe(null);
  });
  it('knows its sources', () => {
    expect(SOURCES).toEqual(['fitbit', 'strava']);
  });
});

describe('standKind', () => {
  it('says today, yesterday or the day', () => {
    expect(standKind('2026-11-30', TODAY, addDays)).toEqual({ kind: 'today', day: TODAY });
    expect(standKind('2026-12-01', TODAY, addDays)).toEqual({ kind: 'today', day: TODAY }); // never later than today
    expect(standKind('2026-11-29', TODAY, addDays)).toEqual({ kind: 'yesterday', day: '2026-11-29' });
    expect(standKind('2026-11-16', TODAY, addDays)).toEqual({ kind: 'day', day: '2026-11-16' });
  });
  it('says none when nothing is known', () => {
    expect(standKind(null, TODAY, addDays)).toEqual({ kind: 'none', day: null });
    expect(standKind('x', TODAY, addDays)).toEqual({ kind: 'none', day: null });
  });
});
