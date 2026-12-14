// Bereich: Heute
// «Neue Bestwerte» (Noah 13.12.2026): the words of a best (one place for Form und Erholung and Heute) and its place among the hints of Heute. Fictional data.
import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/lib/i18n.svelte.js', () => ({ t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '') : s).replace(/\|\w+$/, ''), locale: () => 'de-CH' }));

const { bestSentence, beforeText, whenOf } = await import('../src/lib/auswerten/bestwert-text.js');
const { bodyHints } = await import('../src/lib/home/bodyhints.js');

const T = '2026-12-13';

describe('bestSentence', () => {
  it('says the length of the wait, and for a record «since your records began»', () => {
    expect(bestSentence({ key: 'rhr', value: 45, day: T, since: 65, record: false }, T)).toBe('Your resting pulse of 45 today is the lowest for 65 days.');
    expect(bestSentence({ key: 'hrv', value: 130.4, day: '2026-12-11', since: 90, record: false }, T)).toMatch(/^Your HRV of 130 ms on 11\D.* is the highest for 90 days\.$/);
    expect(bestSentence({ key: 'rhr', value: 41, day: T, since: null, record: true }, T)).toContain('since your records began');
  });
  it('on Heute (a look of 13 months) «never before» is «for over a year»', () => {
    expect(bestSentence({ key: 'rhr', value: 41, day: T, since: null, record: true }, T, { long: false })).toBe('Your resting pulse of 41 today is the lowest for over a year.');
  });
  it('the mean of the week has its own sentence', () => {
    expect(bestSentence({ key: 'rhr7', value: 47.3, day: T, since: 70, record: false }, T)).toBe('The mean of your resting pulse over the last 7 days (47) is the lowest for 70 days.');
    expect(bestSentence({ key: 'hrv7', value: 101.6, day: T, since: null, record: true }, T)).toContain('highest since your records began');
  });
  it('whenOf: today, yesterday, a day', () => {
    expect(whenOf(T, T)).toBe('today');
    expect(whenOf('2026-12-12', T)).toBe('yesterday');
    expect(whenOf('2026-12-05', T)).toMatch(/^on 5\D/);
  });
});

describe('beforeText', () => {
  const fmt = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
  it('sleep and the day before; nothing when nothing is known', () => {
    expect(beforeText({ sleepMin: 460, prevMove: 0, rest: true }, fmt)).toBe('Before it: 7 h 40 of sleep, a rest day before.');
    expect(beforeText({ sleepMin: null, prevMove: 95, rest: false }, fmt)).toBe('Before it: 95 min of moving the day before.');
    expect(beforeText({ sleepMin: null, prevMove: null, rest: false }, fmt)).toBe('');
  });
});

describe('the hint on Heute', () => {
  const best = { kind: 'best', key: 'rhr', value: 45, day: T, since: 65, record: false };
  const hfv = { kind: 'hfv', v: 109, via: 'top', min: 80, usual: 80, share: 95 };
  it('comes before the high HFV and the load; «Not today» hides it', () => {
    expect(bodyHints({ health: [], today: T, best, hfv }).map((h) => h.kind)).toEqual(['best', 'hfv']);
    expect(bodyHints({ health: [], today: T, best, no: { best: T } })).toEqual([]);
  });
  it('a best HFV leaves the high-HFV line standing; it fills in only where that line does not exist', () => {
    const b = { ...best, key: 'hrv', value: 130 };
    expect(bodyHints({ health: [], today: T, best: b, hfv }).map((h) => h.kind)).toEqual(['hfv']);
    expect(bodyHints({ health: [], today: T, best: b }).map((h) => h.kind)).toEqual(['best']);
    expect(bodyHints({ health: [], today: T, best: b, hfv, no: { hfv: T } })).toEqual([]);
  });
});
