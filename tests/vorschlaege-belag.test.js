// Bereich: Touren
// «Belag und Aufstiegsstufe» bei Technik (Noah 22.12.2026 «a»): the surface comes only from the tag `surface` of the ways, never guessed;
// an older kept answer (without version 2) is asked again.
import { describe, it, expect } from 'vitest';
import { technikOf, uphillOf, loadTechnik } from '../src/lib/vorschlaege/technik.js';
import { surfaceLetter } from '../src/lib/vorschlaege/osmtour.js';

const line2 = [[47.0, 8.0], [47.0, 8.0147]]; // about 1.1 km east
const way = (tags, id = 1) => ({ type: 'way', id, tags: { highway: 'track', ...tags }, geometry: [{ lat: 47.0, lon: 8.0 }, { lat: 47.0, lon: 8.0147 }] });

describe('surfaceLetter', () => {
  it('names the groups and ignores what is not entered', () => {
    expect(surfaceLetter({ surface: 'asphalt' })).toBe('a');
    expect(surfaceLetter({ surface: 'fine_gravel' })).toBe('g');
    expect(surfaceLetter({ surface: 'grass' })).toBe('e');
    expect(surfaceLetter({ surface: 'rock' })).toBe('r');
    expect(surfaceLetter({ surface: 'sett' })).toBe('c');
    expect(surfaceLetter({ surface: 'gravel;ground' })).toBe('g');
    expect(surfaceLetter({ highway: 'track', tracktype: 'grade1' })).toBe('-');
    expect(surfaceLetter({})).toBe('-');
  });
});

describe('uphillOf', () => {
  it('reads the level of the climb', () => {
    expect(uphillOf({ 'mtb:scale:uphill': '2' })).toBe(2);
    expect(uphillOf({ 'mtb:scale:uphill': '1+' })).toBe(1);
    expect(uphillOf({})).toBe(null);
  });
});

describe('technikOf: surface', () => {
  it('counts the shares of the cuts where the surface is entered', () => {
    const r = technikOf({ elements: [way({ surface: 'gravel', 'mtb:scale': '2', 'mtb:scale:uphill': '3' })] }, line2);
    expect(r.v).toBe(3);
    expect(r.surfEntered).toBe(100);
    expect(r.surfShares.g).toBe(100);
    expect(r.surfShares.a).toBe(0);
    expect(r.upMax).toBe(3);
    expect(r.scaleMax).toBe(2);
  });
  it('says nothing about a way without the tag', () => {
    const r = technikOf({ elements: [way({})] }, line2);
    expect(r.surfEntered).toBe(0);
    expect(Object.values(r.surfShares).every((v) => v === 0)).toBe(true);
    expect(r.upMax).toBe(null);
  });
});

describe('loadTechnik: an older kept answer is asked again', () => {
  it('uses the kept answer of version 3 and asks again for one of version 2 or without a version', async () => {
    const tour = { id: 'sm-1', km: 1.1, line: line2 };
    const { lineHash } = await import('../src/lib/route/pois.js');
    const hash = lineHash(line2, 1.1);
    const mk = (rec) => ({ meta: { get: async () => ({ value: { hash, at: Date.now(), rec } }), put: async () => {} } });
    const calls = [];
    const fetcher = async (url) => (calls.push(url), { ok: true, json: async () => ({ elements: [way({ surface: 'asphalt' })] }) });
    const fresh = await loadTechnik(mk({ v: 3, str: '0'.repeat(12) }), tour, { fetcher });
    expect(fresh.rec.v).toBe(3);
    expect(calls.length).toBe(0);
    const v2 = await loadTechnik(mk({ v: 2, str: '0'.repeat(12) }), tour, { fetcher });
    expect(calls.length).toBe(1);
    expect(v2.rec.v).toBe(3);
    const old = await loadTechnik(mk({ str: '0'.repeat(12) }), tour, { fetcher });
    expect(calls.length).toBe(2);
    expect(old.rec.surfShares.a).toBe(100);
  });
});
