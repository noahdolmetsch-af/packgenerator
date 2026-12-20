// Bereich: Kochen und Alltag
// «Video-Vorschläge» an der Tour und bei der Velopflege (Noah 20.12.2026 «3a»): nur allgemeine Suchwörter gehen hinaus.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { TOUR_TERMS, tourTerm, CARE_TERMS, careTerm, careDue, videosHref, termFromHash } from '../src/lib/hoeren/ytthemen.js';
import { SHELF_FOR_KIND } from '../src/lib/hoeren/tour.js';
import { keptWith, asVideo, YT_KEEP, hash36, thumbSrc, lengthText } from '../src/lib/hoeren/yt-api.js';
import { videosOf } from '../src/lib/hoeren/videos.js';

describe('Suchwort zur Tour', () => {
  it('has a word for every kind of tour Hoeren knows, and a fallback', () => {
    for (const k of Object.keys(SHELF_FOR_KIND)) expect(TOUR_TERMS[k]?.term, k).toBeTruthy();
    expect(tourTerm('unbekannt').term).toBe('Velotour Tipps');
  });
  it('the names are in German', () => {
    for (const x of Object.values(TOUR_TERMS)) expect(DE[x.name], x.name).toBeTruthy();
  });
});

describe('Suchwort zur Velopflege', () => {
  it('takes the first due part that has a word', () => {
    expect(careDue([{ d: { kind: 'check' } }, { r: { part: { key: 'frame' } } }, { r: { part: { key: 'chain' } } }])).toBe('chain');
    expect(careDue([{ r: { part: { key: 'battery' } } }])).toBe('');
    expect(careDue([{ row: { key: 'check' } }, { row: { key: 'tyres' } }])).toBe('tyres');
    expect(careDue(null)).toBe('');
    // the overview's real rows: «kind:key» in key, the part key in part; front and rear share one word
    expect(careDue([{ row: { key: 'repair:t1', part: null } }, { row: { key: 'part:padsF', part: 'padsF' } }])).toBe('padsF');
    expect(careDue([{ row: { key: 'time:tyres', part: 'tyres' } }])).toBe('tyres');
    expect(careTerm('padsR')).toBe(careTerm('padsF'));
    expect(careTerm('wheelF')).toBe(CARE_TERMS.wheels);
    expect(careTerm('chain')).toMatch(/Kette/);
    expect(careTerm('frame')).toBe('');
  });
  it('only general words, short enough for the server', () => {
    for (const v of [...Object.values(CARE_TERMS), ...Object.values(TOUR_TERMS).map((x) => x.term)]) {
      expect(v.length).toBeGreaterThanOrEqual(2);
      expect(v.length).toBeLessThanOrEqual(80);
      expect(v).not.toMatch(/\d/);
    }
  });
});

describe('Adresse in den Reiter Videos', () => {
  it('goes there and back', () => {
    const h = videosHref('Velo Kette reinigen ölen');
    expect(h).toMatch(/^#\/hoeren\?tab=videos&yt=/);
    expect(termFromHash(h)).toBe('Velo Kette reinigen ölen');
    expect(termFromHash('#/hoeren?tab=videos')).toBe('');
    expect(termFromHash('#/hoeren?tab=videos&yt=%E0%A4%A')).toBe('');
    expect(termFromHash(`#/hoeren?yt=${'x'.repeat(90)}`)).toBe('');
  });
});

describe('Vorschlaege auf dem Geraet', () => {
  it('keeps the newest answers only', () => {
    let c = null;
    for (let i = 0; i < YT_KEEP + 5; i++) c = keptWith(c, `w${i}`, [], i);
    expect(Object.keys(c).length).toBe(YT_KEEP);
    expect(c[`w${YT_KEEP + 4}`]).toBeTruthy();
    expect(c.w0).toBeUndefined();
  });
  it('a suggestion becomes a YouTube video of the stage', () => {
    expect(asVideo({ id: 'abcdefghijk', title: 'T' })).toEqual({ id: `v-y${hash36('abcdefghijk')}`, title: 'T', video: 'abcdefghijk', list: '' });
    // a kept suggestion stays under «My videos» after a new start (videosOf checks the id)
    expect(videosOf({ videos: [asVideo({ id: 'Ab_-0123456', title: 'T' })] }).videos).toHaveLength(1);
    expect(asVideo({ id: 'abcdefghijk' }).id).toBe(asVideo({ id: 'abcdefghijk' }).id);
    expect(asVideo({ id: 'abcdefghijk' }).id).not.toBe(asVideo({ id: 'abcdefghijl' }).id);
  });
  it('Bild direkt von YouTube, Laenge als Uhrzeit', () => {
    expect(thumbSrc('abcdefghijk')).toBe('https://i.ytimg.com/vi/abcdefghijk/mqdefault.jpg');
    expect(thumbSrc('../x')).toBe('');
    expect(lengthText(842)).toBe('14:02');
    expect(lengthText(3723)).toBe('1:02:03');
    expect(lengthText(0)).toBe('');
  });
});

describe('German', () => {
  it('has the new texts', () => {
    for (const k of ['Videos: {what}', 'Video: how to, {part}', 'More in Hören ›', 'YouTube has no video for this right now.']) expect(DE[k], k).toBeTruthy();
  });
});
