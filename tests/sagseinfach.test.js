// Bereich: Suche und Finden
// «Sag's einfach» (Noah «1-5a» 19.12.2026, docs/decisions/sagseinfach.md): one sentence in the search becomes a trip to check.
import { describe, it, expect } from 'vitest';
import { sagOf, sayPlan, kmIn, nightsIn, bikeIn, placeOf } from '../src/lib/suche/sagseinfach.js';

const today = '2026-12-20'; // a Sunday
const bikes = [
  { id: 'b1', name: 'Graues Gravel' },
  { id: 'b2', name: 'Rennvelo Blau' },
];

describe('Sag es einfach: a sentence becomes a trip', () => {
  it('reads day, kind, km, place and bike from a loose sentence', () => {
    expect(sagOf('morgen 80 km gravel albis mit dem grauen', { today, bikes })).toEqual({ kind: 'say', area: 'bikepacking', start: '2026-12-21', days: 1, km: 80, place: 'Albis', bikeId: 'b1' });
  });

  it('takes two words in capitals as one place and a weekday as the start', () => {
    expect(sagOf('Samstag Skitour Piz Beverin', { today, bikes })).toMatchObject({ area: 'ski', start: '2026-12-26', days: 1, place: 'Piz Beverin' });
  });

  it('turns nights into days and knows the tent', () => {
    expect(sagOf('wandern am Sonntag rigi mit Übernachtung', { today, bikes })).toMatchObject({ area: 'hiking', start: '2026-12-27', days: 2, night: 'hotel', place: 'Rigi' });
    const tent = sagOf('Velotour zwei Nächte im Zelt ab Freitag', { today, bikes });
    expect(tent).toMatchObject({ days: 3, night: 'tent', start: '2026-12-25' });
    expect(tent.place).toBeUndefined();
  });

  it('keeps the rain and the length of the old sentence rules', () => {
    expect(sagOf('3 Tage Bikepacking im Engadin, Regen angesagt', { today, bikes })).toMatchObject({ days: 3, place: 'Engadin', rain: 'rain', start: null });
  });

  it('stays quiet for a search word, a bike job and a reminder', () => {
    for (const s of ['gravel', 'Skitour', 'velo putzen', 'Velo morgen in den Service', 'morgen velo', 'Kette geölt', 'erinnere mich morgen ans Velo']) expect(sagOf(s, { today, bikes }), s).toBeNull();
  });

  it('finds the bike by its name, a kind word only when it is the whole word of the name', () => {
    expect(bikeIn('mit dem grauen', bikes)?.id).toBe('b1');
    expect(bikeIn('rennvelo 120km', bikes)?.id).toBe('b2');
    expect(bikeIn('rennvelo 120km', bikes, { kind: false })).toBeNull();
    expect(bikeIn('mit dem roten', bikes)).toBeNull();
  });

  it('reads km and nights', () => {
    expect(kmIn('80km')).toBe(80);
    expect(kmIn('120 Kilometer')).toBe(120);
    expect(kmIn('in 80 Minuten')).toBeNull();
    expect(nightsIn('1 Nacht')).toEqual({ nights: 1, night: 'hotel' });
    expect(nightsIn('drei Nächte biwak')).toEqual({ nights: 3, night: 'tent' });
    expect(nightsIn('Tagestour')).toBeNull();
  });

  it('takes no bike word and no weekday for the place', () => {
    expect(placeOf('gravel samstag albis', null)).toBe('Albis');
    expect(placeOf('gravel mit dem grauen', bikes[0])).toBe('');
  });

  it('builds the prefill of New trip: title from place and km, next Saturday when no day was said', () => {
    expect(sayPlan({ area: 'bikepacking', start: null, days: 1, km: 80, place: 'Albis', bikeId: 'b1' }, { today, nextSat: '2026-12-26' })).toEqual({ startDate: '2026-12-26', days: 1, area: 'bikepacking', night: 'none', bikeId: 'b1', title: 'Albis, 80 km' });
    expect(sayPlan({ area: 'hiking', start: '2026-12-27', days: 2, night: 'tent', rain: 'rain' }, { today, nextSat: '2026-12-26' })).toEqual({ startDate: '2026-12-27', days: 2, area: 'hiking', night: 'tent', rain: 'rain' });
  });
});
