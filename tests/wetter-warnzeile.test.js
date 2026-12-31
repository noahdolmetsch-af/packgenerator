// Bereich: Wetter
// «Warnungen auf Jetzt» (Noah «5a» 29.12.2026): die ruhige Zeile im Wetter nennt die stärkste Warnung der Region ab Stufe 2 und im Winter die Lawinenstufe.
import { describe, it, expect } from 'vitest';
import { weatherLineOf, ALERTS_DEFAULT } from '../src/lib/clear/news.js';

const NOW = new Date('2026-12-30T10:00:00');
const W = (event, area, level, expires = '2026-12-31T10:00:00') => ({ event, area, level, onset: '2026-12-30T06:00:00', expires });
const prefs = (extra = {}) => ({ ...ALERTS_DEFAULT, region: 'Aargau', ...extra });

describe('weatherLineOf', () => {
  it('names the strongest warning of the region from level 2 and the avalanche level in winter', () => {
    const r = weatherLineOf({ warnings: [W('Wind', 'Aargau', 2), W('Gewitter', 'Aargau', 3), W('Frost', 'Wallis', 4)], avalanche: { level: 3 }, prefs: prefs(), now: NOW });
    expect(r).toEqual([
      { text: 'Weather warning: {event} ({area})', vars: { event: 'Gewitter', area: 'Aargau' } },
      { text: 'Avalanche danger up to level {n} in Switzerland', vars: { n: 3 } },
    ]);
  });
  it('shows nothing without a region, below level 2, for an ended warning or when switched off', () => {
    const base = { warnings: [W('Wind', 'Aargau', 1), W('Regen', 'Aargau', 3, '2026-12-29T10:00:00')], avalanche: null, now: NOW };
    expect(weatherLineOf({ ...base, prefs: prefs() })).toEqual([]);
    expect(weatherLineOf({ warnings: [W('Wind', 'Aargau', 3)], avalanche: null, prefs: { ...ALERTS_DEFAULT }, now: NOW })).toEqual([]);
    expect(weatherLineOf({ warnings: [W('Wind', 'Aargau', 3)], avalanche: null, prefs: prefs({ weather: false }), now: NOW })).toEqual([]);
  });
  it('names the avalanche level only in the winter months and when switched on', () => {
    const av = { level: 2 };
    expect(weatherLineOf({ avalanche: av, prefs: prefs(), now: NOW })).toHaveLength(1);
    expect(weatherLineOf({ avalanche: av, prefs: prefs(), now: new Date('2026-07-15T10:00:00') })).toEqual([]);
    expect(weatherLineOf({ avalanche: av, prefs: prefs({ avalanche: false }), now: NOW })).toEqual([]);
    expect(weatherLineOf({ avalanche: { level: null }, prefs: prefs(), now: NOW })).toEqual([]);
  });
});
