// «Quick Links» Schritt 2 (Noah 28.10.2026 «1a 2a»): which functions a page shows and where their pin sits.
import { describe, it, expect } from 'vitest';
import { HOME, GAPS } from '../src/lib/know/heimat.js';
import { FEATURE } from '../src/lib/features.js';
import { homeMatches, featuresOn, cleanName, textFits, placePin, titleRowPin, rowPin } from '../src/lib/quick/pinmarks.js';

describe('pins on the cards', () => {
  it('matches a home page with its placeholders and queries', () => {
    expect(homeMatches('#/', '#/')).toBe(true);
    expect(homeMatches('#/', '')).toBe(true);
    expect(homeMatches('#/', '#/trips')).toBe(false);
    expect(homeMatches('#/race/:race', '#/race/r-1')).toBe(true);
    expect(homeMatches('#/race/:race', '#/race/r-1/map')).toBe(false);
    expect(homeMatches('#/bikes?tab=care', '#/bikes?tab=care&x=1')).toBe(true);
    expect(homeMatches('#/bikes?tab=care', '#/bikes')).toBe(false);
    expect(homeMatches('#/bikes', '#/bikes?tab=care')).toBe(true);
  });

  it('a page offers the functions whose home it is, never one in GAPS or outside the catalogue', () => {
    const ids = featuresOn('#/');
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => FEATURE[id] && !GAPS[id] && homeMatches(HOME[id], '#/'))).toBe(true);
    expect(featuresOn('#/nowhere-at-all')).toEqual([]);
  });

  it('compares names like the robot test: brackets, «» and stars do not count; whole words only', () => {
    expect(cleanName('«Wetter» (für eine Fahrt) ★')).toBe('wetter');
    expect(textFits('Wetter für eine Fahrt ›', 'Wetter für eine Fahrt')).toBe(true);
    expect(textFits('Kette nach Regen', 'Kette')).toBe(true);
    expect(textFits('Kettenlehre', 'Kette')).toBe(false);
    expect(textFits('Pflege', '')).toBe(false);
  });

  it('a pin sits on the top right corner of its card, else after the title, else nowhere; never off the page', () => {
    const card = { top: 100, right: 380, height: 200 };
    const title = { top: 120, right: 200, height: 24 };
    expect(placePin(card, title, 390)).toEqual({ x: 346, y: 86 });
    const notCorner = (b) => b.y !== 86;
    expect(placePin(card, title, 390, notCorner)).toEqual({ x: 202, y: 110 });
    expect(placePin(card, title, 390, () => false)).toBe(null);
    expect(placePin({ top: 0, right: 400, height: 10 }, title, 390).x).toBe(346);
  });
  it('a pin never covers the text of the title: a long title on a phone moves it above or under the title, or none', () => {
    const card = { top: 100, right: 374, height: 40 };
    const title = { top: 100, right: 374, height: 40 };
    const long = [{ left: 16, right: 372, top: 100, bottom: 140 }]; // the line runs to the right edge
    expect(placePin(card, title, 390, () => true, 44, [])).toEqual({ x: 340, y: 86 });
    expect(placePin(card, title, 390, () => true, 44, long)).toEqual({ x: 330, y: 62 });
    // a bar of links above: under the title, at the right
    expect(placePin(card, title, 390, (b) => b.y >= 86, 44, long)).toEqual({ x: 330, y: 134 });
    // nothing free at all
    expect(placePin(card, title, 390, (b) => b.y === 86, 44, long)).toBe(null);
    const short = [{ left: 16, right: 200, top: 100, bottom: 140 }];
    expect(placePin(card, title, 390, () => true, 44, short)).toEqual({ x: 340, y: 86 });
  });
  it('zoomed to 115 %, the pin is 50.6 screen pixels wide and still stays on the page (no sideways scroll)', () => {
    const at = placePin({ top: 0, right: 400, height: 10 }, { top: 0, right: 200, height: 10 }, 390, () => true, 44 * 1.15);
    expect(at.x + 44 * 1.15).toBeLessThanOrEqual(390);
  });
});

// Test «App aus einem Guss» F11 (Noah «1-5a» 01.12.2026): the star of a page always has a place at the right end of the title row
describe('titleRowPin', () => {
  const title = { top: 100, right: 380, height: 40 };
  it('sits at the right end of the title row when no letter is there', () => {
    expect(titleRowPin(title, 390, 44, [{ left: 16, right: 200, top: 100, bottom: 140 }])).toEqual({ x: 342, y: 98 });
  });
  it('goes above the title when a long title runs under it', () => {
    const at = titleRowPin(title, 390, 44, [{ left: 16, right: 380, top: 100, bottom: 140 }]);
    expect(at.y).toBe(64);
    expect(at.x).toBe(342);
  });
  it('never leaves the page', () => {
    expect(titleRowPin({ top: 10, right: 900, height: 30 }, 390, 44, []).x).toBe(346);
  });
  // Touren on a phone, 27.12.2026: the place beside the title only grazed the tap area of the link under it, the place above lay on the tabs
  it('stays beside the title rather than go onto something to tap above it', () => {
    const lines = [{ left: 102, right: 351, top: 131, bottom: 176 }];
    const strict = () => false; // the 30 px dot touches the link by a pixel or two
    const graze = (b) => b.y > 80; // the smaller dot is free below y = 80: the tabs (something to tap) stand above
    const at = titleRowPin({ top: 100, right: 374, height: 38 }, 390, 44, lines, strict, graze);
    expect(at.y).toBe(97);
  });
  it('keeps the old fallback when nothing is free of taps', () => {
    const lines = [{ left: 16, right: 380, top: 40, bottom: 200 }];
    const at = titleRowPin({ top: 100, right: 380, height: 40 }, 390, 44, lines, () => false);
    expect(at.y).toBe(64); // as before: above the title
  });
});

// Stern in der Titelzeile am Handy (Noah «1a» 01.01.2027): the star of a page stands on the title row, never in the line under the title
describe('rowPin', () => {
  it('sits at the right end of the title row when the title is as wide as the page', () => {
    const at = rowPin({ top: 164, right: 374, height: 35 }, 390, 44, [{ left: 16, right: 110, top: 164, bottom: 199 }]);
    expect(at.x).toBe(336);
    expect(at.y).toBe(159.5); // centred on the row, not lower
  });
  it('sits right behind the words of a short title', () => {
    const at = rowPin({ top: 100, right: 253, height: 39 }, 390, 44, [{ left: 16, right: 253, top: 100, bottom: 139 }]);
    expect(at.x).toBeCloseTo(254 - 7, 0);
    expect(at.y).toBe(97.5);
  });
  it('gives nothing when a tap or a letter lies under the dot, so the old order of places stays', () => {
    expect(rowPin({ top: 164, right: 374, height: 35 }, 390, 44, [], () => false)).toBeNull();
    expect(rowPin({ top: 100, right: 380, height: 40 }, 390, 44, [{ left: 16, right: 380, top: 100, bottom: 140 }])).toBeNull();
  });
});
