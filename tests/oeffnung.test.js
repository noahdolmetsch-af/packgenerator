// Bereich: Packen
// «Ist es offen, wenn du kommst?» (Noah 06.12.2026): die Öffnungszeiten von OpenStreetMap für einen Zeitpunkt. Erfundene Zeiten.
import { describe, it, expect } from 'vitest';
import { openAt, zurichMs, localParts } from '../src/lib/vorschlaege/oeffnung.js';

// 2026-12-05 is a Saturday, 2026-12-06 a Sunday, 2026-12-07 a Monday; 2026-07-04 a Saturday (summer time)
const at = (date, h, m = 0) => zurichMs(date, h, m);

describe('local time', () => {
  it('reads the Swiss day, month and minute, in winter and in summer', () => {
    expect(localParts(at('2026-12-06', 12, 30))).toMatchObject({ day: 6, month: 11, min: 750, date: '2026-12-06' });
    expect(localParts(at('2026-07-04', 7, 5))).toMatchObject({ day: 5, month: 6, min: 425, date: '2026-07-04' });
  });
});

describe('openAt', () => {
  it('a plain week', () => {
    expect(openAt('Mo-Su 09:00-18:00', at('2026-12-06', 12)).state).toBe('open');
    expect(openAt('Mo-Su 09:00-18:00', at('2026-12-06', 18)).state).toBe('closed'); // the end is closed
    expect(openAt('Mo-Su 09:00-18:00', at('2026-12-06', 8, 59)).state).toBe('closed');
  });
  it('days and spans', () => {
    const spec = 'Mo-Fr 08:00-12:00,13:30-17:00; Sa 09:00-12:00';
    expect(openAt(spec, at('2026-12-07', 12, 30)).state).toBe('closed'); // lunch break on Monday
    expect(openAt(spec, at('2026-12-07', 14)).state).toBe('open');
    expect(openAt(spec, at('2026-12-05', 10)).state).toBe('open');
    expect(openAt(spec, at('2026-12-06', 10)).state).toBe('closed'); // Sunday is not named
    expect(openAt(spec, at('2026-12-07', 14)).today).toBe('08:00-12:00, 13:30-17:00');
  });
  it('months: a mountain restaurant in summer only', () => {
    const spec = 'Jun-Oct Mo-Su 09:00-17:00';
    expect(openAt(spec, at('2026-07-04', 12)).state).toBe('open');
    expect(openAt(spec, at('2026-12-06', 12)).state).toBe('closed');
  });
  it('a later rule replaces the earlier one for its days; off closes', () => {
    expect(openAt('Mo-Su 09:00-18:00; Su off', at('2026-12-06', 12)).state).toBe('closed');
    expect(openAt('Mo-Su 09:00-18:00; Su off', at('2026-12-05', 12)).state).toBe('open');
    expect(openAt('Mo-Su 09:00-18:00; Sa 10:00-14:00', at('2026-12-05', 16)).state).toBe('closed');
  });
  it('a comma before a day adds a second rule', () => {
    const spec = 'Mo-Fr 08:00-12:00, Sa 09:00-11:00';
    expect(openAt(spec, at('2026-12-05', 10)).state).toBe('open');
    expect(openAt(spec, at('2026-12-07', 10)).state).toBe('open');
  });
  it('24/7 and public holidays', () => {
    expect(openAt('24/7', at('2026-12-06', 3)).state).toBe('open');
    expect(openAt('Mo-Su 09:00-18:00; PH off', at('2026-12-06', 12)).state).toBe('open'); // holidays are not known, never guessed
  });
  it('what it cannot read stays unknown, never a guess', () => {
    for (const spec of ['', 'sunrise-sunset', 'Mo-Su 09:00-sunset', 'by appointment', 'Mo[1] 09:00-12:00', 'week 1-53 Mo 09:00-12:00', 'Dec 25 off', '"nach Vereinbarung"']) {
      expect(openAt(spec, at('2026-12-06', 12)).state).toBe('unknown');
    }
  });
});
