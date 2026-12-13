// Bereich: Rennen
// «Stern am Ort» (Noah 13.12.2026 «1a 2a 3a 4a 5a»): stars with three kinds, suggestions at gaps, the export for the bike computer. Invented places only.
import { describe, it, expect } from 'vitest';
import { DEVICE_SETTINGS, syncLocal } from '../src/lib/db.js';
import { starsOf, STARS_KEY, starOf, isStarred, starCount, toggleStar, patchStar, addStars, removeStars, starredAmong, gapSuggestions, waypointOf, exportOf, starsGpx, bedsWithoutPhone, TIER_MARK } from '../src/lib/orte/sterne.js';

const place = (id, extra = {}) => ({ id, kind: 'sleep', sub: 'hotel', name: `Hotel ${id}`, lat: 46.5, lon: 8.1, km: 10, phone: '+41 55 000 00 01', ...extra });

describe('stars', () => {
  it('a tap stars a place with a copy of its facts, a second tap takes it back', () => {
    let v = toggleStar(null, place('a'), { day: '2026-12-13' });
    expect(isStarred(v, place('a'))).toBe(true);
    expect(starOf(v, place('a'))).toMatchObject({ id: 'a', name: 'Hotel a', kind: 'sleep', lat: 46.5, phone: '+41 55 000 00 01', tier: 'must', at: '2026-12-13' });
    v = toggleStar(v, place('a'));
    expect(starCount(v)).toBe(0);
  });
  it('a place without a position gets no star', () => {
    expect(starCount(toggleStar(null, { id: 'x', name: 'x' }))).toBe(0);
  });
  it('changes the kind and the note; the note is cut at 140 characters', () => {
    let v = toggleStar(null, place('a'));
    v = patchStar(v, place('a'), { tier: 'tired', note: 'x'.repeat(200) });
    expect(starOf(v, place('a')).tier).toBe('tired');
    expect(starOf(v, place('a')).note).toHaveLength(140);
    expect(starCount(patchStar(null, place('zz'), { tier: 'maybe' }))).toBe(0);
  });
  it('an unknown kind of star counts as «must», broken entries are dropped', () => {
    const v = { stars: { a: { id: 'a', lat: 1, lon: 2, tier: 'weird' }, b: { lat: 'x' }, c: 5 } };
    expect(Object.keys(starsOf(v))).toEqual(['a']);
    expect(starsOf(v).a.tier).toBe('must');
  });
  it('stars many places at once and keeps the ones that have a star', () => {
    let v = toggleStar(null, place('a'), { tier: 'must' });
    v = addStars(v, [place('a'), place('b'), place('c')], { tier: 'tired' });
    expect(starOf(v, place('a')).tier).toBe('must');
    expect(starOf(v, place('b')).tier).toBe('tired');
    expect(starCount(v)).toBe(3);
    expect(starCount(removeStars(v, ['a', 'b']))).toBe(1);
    expect(starredAmong(v, [place('a'), place('q')]).map((p) => p.id)).toEqual(['a']);
  });
});

describe('suggestions at gaps', () => {
  const stop = (km, id) => ({ km, lead: place(id, { km, kind: 'food' }) });
  it('suggests the last stop before a stretch of 40 km or more, with the length', () => {
    const food = [stop(10, 'f1'), stop(20, 'f2'), stop(80, 'f3')];
    const s = gapSuggestions({ food, water: [] }, 100, null, 40);
    expect(s.map((x) => [x.place.id, x.gapKm])).toEqual([['f2', 60]]);
  });
  it('the stretch to the end counts, a starred place is left out', () => {
    const food = [stop(10, 'f1'), stop(30, 'f2')];
    expect(gapSuggestions({ food }, 100).map((x) => x.place.id)).toEqual(['f2']);
    const v = toggleStar(null, place('f2'));
    expect(gapSuggestions({ food }, 100, v)).toEqual([]);
  });
});

describe('export for the device', () => {
  it('writes the mark of the kind before the name and the phone and note under it', () => {
    let v = toggleStar(null, place('a'), { tier: 'tired' });
    v = patchStar(v, place('a'), { note: 'Spa, Küche bis 21 Uhr' });
    const w = waypointOf(starOf(v, place('a')), { tired: 'Wenn ich zu müde bin' });
    expect(w.name).toBe(`${TIER_MARK.tired} Hotel a`);
    expect(w.note).toBe('Wenn ich zu müde bin · +41 55 000 00 01 · Spa, Küche bis 21 Uhr');
    expect(w.kind).toBe('sleep');
  });
  it('lists «must» before «tired» before «maybe» and counts what is missing', () => {
    let v = toggleStar(null, place('m', { name: 'M' }), { tier: 'maybe' });
    v = toggleStar(v, place('t', { name: 'T', phone: '' }), { tier: 'tired' });
    v = toggleStar(v, place('u', { name: 'U', kind: 'water', sub: '', phone: '' }), { tier: 'must' });
    const e = exportOf(v);
    expect(e.stops.map((s) => s.name)).toEqual(['! U', 'Z T', '? M']);
    expect(e.count).toBe(3);
    expect(e.withPhone).toBe(1);
    expect(e.byTier).toEqual({ must: 1, tired: 1, maybe: 1 });
    expect(exportOf(v, { tiers: ['must'] }).count).toBe(1);
    expect(bedsWithoutPhone(v).map((s) => s.id)).toEqual(['t']);
  });
  it('names that read the same after cutting get a number; at most 250 waypoints', () => {
    let v = null;
    for (let i = 0; i < 3; i++) v = toggleStar(v, place(`n${i}`, { name: 'Gasthaus Zum Goldenen Adler im Oberen Dorf' }));
    const names = exportOf(v).stops.map((s) => s.name);
    expect(new Set(names).size).toBe(3);
    let many = null;
    for (let i = 0; i < 260; i++) many = toggleStar(many, place(`p${i}`, { name: `Ort ${i}` }));
    const e = exportOf(many);
    expect(e.stops).toHaveLength(250);
    expect(e.cut).toBe(10);
  });
  it('the GPX holds a waypoint with a symbol for each star', () => {
    const v = toggleStar(toggleStar(null, place('a')), place('w', { kind: 'water', sub: '', name: 'Brunnen' }));
    const g = starsGpx(v);
    expect(g).toContain('<wpt lat="46.5" lon="8.1">');
    expect(g).toContain('<sym>Lodging</sym>');
    expect(g).toContain('<sym>Drinking Water</sym>');
  });
});

describe('keeping', () => {
  it('the stars are no device-only setting: they go into the backup and to the other devices', () => {
    expect(DEVICE_SETTINGS).not.toContain(STARS_KEY);
    expect(syncLocal('settings', STARS_KEY)).toBe(false);
  });
});
