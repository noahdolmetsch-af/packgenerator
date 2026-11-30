// Bereich: Neuland, Träume und Abenteuer
// «Abenteuer» › «Als Nächstes»: the week strip and the triggers of dreams. Fictional data only.
import { describe, it, expect } from 'vitest';
import { tagKind, strip, bestDay, ausloeserOk, traumPasst, traumState, activeParts } from '../src/lib/abenteuer/passt.js';

const wx = (dry = true) => ({ dry, rainMm: dry ? 0 : 5, rainPct: dry ? 5 : 90, tmin: 0, tmax: 8 });
const win = (minutes, from = '09:00') => ({ from, to: '16:00', minutes });
const lage = (day, f = {}) => ({ day, level: null, wx: wx(), window: win(300), fog: null, light: null, ...f });

describe('a day of the strip', () => {
  it('fog sea: dry, a fog deck with sun above and two hours free', () => {
    expect(tagKind(lage('d', { fog: { top: 900, sun: true }, window: win(150) })).kind).toBe('nebel');
  });
  it('a fog deck without sun is just a round', () => {
    expect(tagKind(lage('d', { fog: { top: 900, sun: false } })).kind).toBe('runde');
  });
  it('round, short, wet, rest, nothing', () => {
    expect(tagKind(lage('d')).kind).toBe('runde');
    expect(tagKind(lage('d', { window: win(90) })).kind).toBe('kurz');
    expect(tagKind(lage('d', { window: win(40) })).kind).toBeNull();
    expect(tagKind(lage('d', { wx: wx(false) })).kind).toBe('nass');
    expect(tagKind(lage('d', { level: 'rest' })).kind).toBe('erholen');
  });
  it('weather not known yet is neither good nor bad', () => {
    expect(tagKind(lage('d', { wx: null }))).toEqual({ kind: null, score: 0 });
    expect(tagKind(null)).toEqual({ kind: null, score: 0 });
  });
});

describe('the best day', () => {
  it('the highest score from a round up, the earliest wins a tie', () => {
    const l = [lage('a', { window: win(90) }), lage('b'), lage('c', { fog: { top: 800, sun: true } }), lage('d', { fog: { top: 800, sun: true } })];
    expect(bestDay(l).day).toBe('c');
    expect(strip(l).filter((x) => x.best)).toHaveLength(1);
  });
  it('none when no day reaches a round', () => {
    expect(bestDay([lage('a', { window: win(90) }), lage('b', { wx: wx(false) })])).toBeNull();
    expect(bestDay([])).toBeNull();
  });
});

describe('triggers', () => {
  const nebel = { nebel: true, nebelUnter: 1000 };
  it('which switches are on', () => {
    expect(activeParts(null)).toEqual([]);
    expect(activeParts({ nebel: true, stunden: 3, vor: '10:00', form: true })).toEqual(['nebel', 'zeit', 'licht', 'form']);
    expect(activeParts({ stunden: 0, vor: '' })).toEqual([]);
  });
  it('fog under the line on a dry day fits', () => {
    expect(ausloeserOk(nebel, lage('d', { fog: { top: 900, sun: true } })).state).toBe('passt');
  });
  it('fog above the line, or none, does not fit', () => {
    expect(ausloeserOk(nebel, lage('d', { fog: { top: 1400, sun: true } })).state).toBe('nein');
    expect(ausloeserOk(nebel, lage('d', { fog: { top: null } })).state).toBe('nein');
  });
  it('fog not known yet (beyond the forecast of the air layers) is possible, not no', () => {
    expect(ausloeserOk(nebel, lage('d', { fog: null })).state).toBe('moeglich');
  });
  it('a wet day never fits', () => {
    expect(ausloeserOk({ stunden: 2 }, lage('d', { wx: wx(false) })).state).toBe('nein');
  });
  it('hours and start before', () => {
    expect(ausloeserOk({ stunden: 4 }, lage('d', { window: win(300) })).state).toBe('passt');
    expect(ausloeserOk({ stunden: 6 }, lage('d', { window: win(300) })).state).toBe('nein');
    expect(ausloeserOk({ vor: '10:00' }, lage('d', { window: win(300, '09:00') })).state).toBe('passt');
    expect(ausloeserOk({ vor: '10:00' }, lage('d', { window: win(300, '11:00') })).state).toBe('nein');
    expect(ausloeserOk({ stunden: 1 }, lage('d', { window: null })).state).toBe('nein');
  });
  it('form: a rest day does not fit, unknown is possible', () => {
    expect(ausloeserOk({ form: true }, lage('d', { level: 'rest' })).state).toBe('nein');
    expect(ausloeserOk({ form: true }, lage('d', { level: 'normal' })).state).toBe('passt');
    expect(ausloeserOk({ form: true }, lage('d', { level: null })).state).toBe('moeglich');
  });
  it('a dream without a switch on never reports', () => {
    expect(ausloeserOk({ nebel: false }, lage('d')).state).toBe('nein');
    expect(ausloeserOk(null, lage('d')).parts).toEqual([]);
  });
});

describe('dreams that fit', () => {
  const lagen = [lage('mo', { fog: { top: 1500, sun: true } }), lage('di', { fog: { top: 800, sun: true } }), lage('mi', { fog: { top: 700, sun: true } })];
  const dreams = [
    { id: 'd1', title: 'test_data_gtp_ Nebelmeer', ausloeser: { nebel: true, nebelUnter: 1000 } },
    { id: 'd2', title: 'test_data_gtp_ ohne', ausloeser: null },
    { id: 'd3', title: 'test_data_gtp_ geplant', tripId: 't1', ausloeser: { nebel: true, nebelUnter: 1000 } },
    { id: 'd4', title: 'test_data_gtp_ lang', ausloeser: { stunden: 9 } },
  ];
  it('the earliest fitting day, only dreams with a trigger that are no trip yet', () => {
    const r = traumPasst(dreams, lagen);
    expect(r.map((x) => [x.dream.id, x.day])).toEqual([['d1', 'di']]);
  });
  it('the state of a dream over the days', () => {
    expect(traumState(dreams[0], lagen)).toBe('passt');
    expect(traumState(dreams[1], lagen)).toBeNull();
    expect(traumState(dreams[3], lagen)).toBe('nein');
    expect(traumState(dreams[0], [lage('x', { fog: null })])).toBe('moeglich');
  });
});
