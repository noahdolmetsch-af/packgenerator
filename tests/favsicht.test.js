// Bereich: Heute
// «Favoriten besser sichtbar» (Noah «1-5a» 13.12.2026): «Oft gebraucht» nach Nutzung, Chips nach Bereich (lib/quick/sicht.js).
import { describe, it, expect } from 'vitest';
import { FEATURE } from '../src/lib/features.js';
import { addPin, addView, starter } from '../src/lib/quick/quicklinks.js';
import { cleanUsage, recordVisit, usePin, pinPath } from '../src/lib/quick/usage.js';
import { areaOf, areaChips, pinsInArea, topPins, iconPlace, TOP_N } from '../src/lib/quick/sicht.js';
import DE from '../src/lib/i18n/de/index.js';

const empty = { groups: [], pins: [] };
const withPages = () => {
  let s = empty;
  s = addView(s, '#/trips', 'Touren', '', '2026-12-01');
  s = addView(s, '#/week', 'Woche', '', '2026-12-01');
  s = addView(s, '#/bikes', 'Velos', '', '2026-12-01');
  s = addView(s, '#/analysis', 'Auswerten', '', '2026-12-01');
  return s;
};

describe('Favoriten: Oft gebraucht', () => {
  it('six tiles, no more', () => {
    expect(TOP_N).toBe(6);
    const s = starter();
    expect(topPins(s, cleanUsage(null), '2026-12-13').top.length).toBeLessThanOrEqual(6);
  });
  it('nothing counted yet: «Lately pinned», the list order (a new favourite first)', () => {
    const s = withPages();
    const r = topPins(s, cleanUsage(null), '2026-12-13');
    expect(r.byUse).toBe(false);
    expect(r.top.map((x) => x.pin.href)).toEqual(s.pins.map((p) => p.href));
  });
  it('the page opened on most days leads; a pin only tapped comes after the counted ones', () => {
    const s = withPages();
    let u = cleanUsage(null);
    for (const d of ['2026-12-10', '2026-12-11', '2026-12-12']) u = recordVisit(u, '#/bikes', 'Velos', d);
    for (const d of ['2026-12-11', '2026-12-12']) u = recordVisit(u, '#/week', 'Woche', d);
    u = recordVisit(u, '#/trips', 'Touren', '2026-12-12');
    const r = topPins(s, u, '2026-12-13');
    expect(r.byUse).toBe(true);
    expect(r.top.map((x) => x.pin.href)).toEqual(['#/bikes', '#/week', '#/trips']); // Auswerten: never opened, not listed
  });
  it('days older than 14 do not count', () => {
    const s = withPages();
    let u = cleanUsage(null);
    for (const d of ['2026-11-01', '2026-11-02', '2026-11-03']) u = recordVisit(u, '#/bikes', 'Velos', d);
    expect(topPins(s, u, '2026-12-13').byUse).toBe(false);
  });
  it('a tap on a pin counts for a pin without a page of its own', () => {
    let s = addPin(empty, 'f.sos', '', '2026-12-01');
    s = addPin(s, 'f.live', '', '2026-12-01');
    s = addPin(s, 'f.heatmap', '', '2026-12-01');
    let u = cleanUsage(null);
    for (const p of s.pins) u = usePin(u, p.id, '2026-12-12');
    const r = topPins(s, u, '2026-12-13');
    expect(r.byUse).toBe(true);
    expect(r.top).toHaveLength(3);
  });
  it('fewer favourites than the minimum: used ones still count', () => {
    const s = addView(empty, '#/bikes', 'Velos', '', '2026-12-01');
    const u = recordVisit(cleanUsage(null), '#/bikes', 'Velos', '2026-12-12');
    expect(topPins(s, u, '2026-12-13').byUse).toBe(true);
  });
});

describe('Favoriten: Bereich', () => {
  it('a page wears the place it lives in, an action without a page the area of the catalogue', () => {
    expect(areaOf({ href: '#/trips' }).key).toBe('trips');
    expect(areaOf({ href: '#/week' }).icon).toBe('week');
    const noPage = Object.values(FEATURE).find((f) => f.group && !pinPath({ feature: f.id }));
    if (noPage) expect(areaOf({ feature: noPage.id }).key).toMatch(/^f:|^[a-z]/);
    expect(areaOf({ feature: 'f.gone' }).key).toBe('other');
  });
  it('the icon falls back to the pin for a place without an icon', () => {
    expect(iconPlace('me')).toBe('quick');
    expect(iconPlace('bikes')).toBe('bikes');
  });
  it('chips: the most favourites first, with counts, and the filter by area', () => {
    let s = withPages();
    s = addView(s, '#/trips?tab=plan', 'Touren Plan', '', '2026-12-01');
    const chips = areaChips(s);
    expect(chips[0].key).toBe('trips');
    expect(chips[0].count).toBe(2);
    expect(chips.reduce((n, c) => n + c.count, 0)).toBe(s.pins.length);
    expect(pinsInArea(s, 'trips')).toHaveLength(2);
    expect(pinsInArea(s, null)).toHaveLength(s.pins.length);
  });
  it('every new text has a German one', () => {
    for (const k of ['Often used|fav', 'Lately pinned', 'Show favourites of an area', 'Groups|fav', 'Other|fav', 'The ones you open most.', 'The ones you pinned last.', 'No favourites yet. A tap on the star of a page puts it here.', 'View|fav']) expect(DE[k], k).toBeTruthy();
  });
});
