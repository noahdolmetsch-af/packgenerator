// Bereich: Training, Woche und Challenge
// «Sanduhr genauer» (Noah «5a» 13.12.2026): the sand follows the volume of the glass, the funnel dips, the cone stands.
import { describe, it, expect } from 'vitest';
import { GLASS_IDS, NECK_Y, CH, FILL, sandLevels, sandPaths, glassOutline } from '../src/lib/medglass.js';

describe('hourglass sand', () => {
  for (const id of GLASS_IDS) {
    it(`${id}: the sand never changes its volume, the top falls and the bottom rises`, () => {
      let lastTop = NECK_Y - CH;
      let lastBottom = NECK_Y + CH + 1;
      for (let i = 0; i <= 20; i++) {
        const s = sandLevels(id, i / 20);
        expect(s.volTop + s.volBottom).toBeCloseTo(s.total, 6);
        expect(s.top.y).toBeGreaterThanOrEqual(lastTop - 1e-6);
        expect(s.bottom.y).toBeLessThanOrEqual(lastBottom + 1e-6);
        lastTop = s.top.y;
        lastBottom = s.bottom.y;
      }
    });
    it(`${id}: the flat level of the bottom sand holds exactly the volume that ran down`, () => {
      for (const f of [0.1, 0.5, 0.9]) {
        const s = sandLevels(id, f);
        // the volume of the bottom chamber between the flat level and the floor
        const held = s.volume(s.flatBottom, CH);
        expect(held / s.total).toBeCloseTo(f, 2);
        const topHeld = s.volume(0, s.flatTop);
        expect(topHeld / s.total).toBeCloseTo(1 - f, 2);
      }
    });
    it(`${id}: nothing at the start below, nothing at the end above; the funnel dips and fades`, () => {
      const a = sandLevels(id, 0);
      expect(a.volBottom).toBe(0);
      expect(a.top.dip).toBe(0);
      const b = sandLevels(id, 1);
      expect(b.volTop).toBe(0);
      expect(sandLevels(id, 0.5).top.dip).toBeGreaterThan(2);
      expect(sandLevels(id, 0.5).bottom.peak).toBeGreaterThan(2);
      expect(sandPaths(id, 0).bottom).toBe('');
      expect(sandPaths(id, 1).top).toBe('');
    });
    it(`${id}: the outline is one closed path inside the drawing`, () => {
      const p = glassOutline(id);
      expect(p.startsWith('M')).toBe(true);
      expect(p.endsWith('Z')).toBe(true);
      const nums = [...p.matchAll(/(-?\d+\.\d) (-?\d+\.\d)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      for (const [x, y] of nums) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(124);
        expect(y).toBeGreaterThanOrEqual(NECK_Y - CH - 0.1);
        expect(y).toBeLessThanOrEqual(NECK_Y + CH + 0.1);
      }
    });
  }
  it('starts nearly full: the sand fills FILL of the top chamber', () => {
    expect(FILL).toBeGreaterThan(0.8);
    expect(FILL).toBeLessThan(1);
    expect(sandLevels('classic', 0).top.y).toBeLessThan(NECK_Y - CH * 0.7);
  });
});
