// The names beside the dots of the Gipfel-Karte: inside the map, not over another dot or name. Fictional dots.
import { describe, it, expect } from 'vitest';
import { placeLabels, clusterDots } from '../src/lib/dotlabels.js';

const B = { x0: 0, y0: 0, x1: 300, y1: 200 };
describe('placeLabels', () => {
  it('puts a name to the right of its dot when there is room', () => {
    const [l] = placeLabels([{ id: 'a', x: 50, y: 50, r: 8, name: 'Testhorn' }], 14, B);
    expect(l.anchor).toBe('start');
    expect(l.x).toBeGreaterThan(58);
  });
  it('moves a name to the left at the right edge and gives a dot without a name no label', () => {
    const out = placeLabels([{ id: 'a', x: 290, y: 50, r: 8, name: 'Testhorn' }, { id: 'b', x: 100, y: 100, r: 4 }], 14, B);
    expect(out).toHaveLength(1);
    expect(out[0].anchor).not.toBe('start');
    expect(out[0].b.x1).toBeLessThanOrEqual(300);
  });
  it('keeps two names apart', () => {
    const out = placeLabels([{ id: 'a', x: 100, y: 100, r: 8, name: 'Testhorn' }, { id: 'b', x: 110, y: 104, r: 8, name: 'Testspitze' }], 14, B);
    const [a, b] = out;
    const overlap = a.b.x0 < b.b.x1 && a.b.x1 > b.b.x0 && a.b.y0 < b.b.y1 && a.b.y1 > b.b.y0;
    expect(overlap).toBe(false);
  });
  it('leaves a name away when no free place is left, and keeps the chosen one', () => {
    const dots = [
      { id: 'a', x: 100, y: 100, r: 8, name: 'Oberer Hauenstein' },
      { id: 'b', x: 108, y: 100, r: 8, name: 'Unterer Hauenstein' },
      { id: 'c', x: 116, y: 100, r: 8, name: 'Staffelegg' },
      { id: 'd', x: 100, y: 108, r: 8, name: 'Benkerjoch' },
    ];
    const tight = { x0: 80, y0: 84, x1: 190, y1: 124 };
    const out = placeLabels(dots, 14, tight);
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      const [a, b] = [out[i].b, out[j].b];
      expect(a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, `${out[i].id} ${out[j].id}`).toBe(false);
    }
    expect(out.length).toBeLessThan(dots.length);
    const forced = placeLabels(dots.map((d) => (d.id === 'd' ? { ...d, force: true } : d)), 14, tight);
    expect(forced.some((l) => l.id === 'd')).toBe(true);
  });
});

// F-11 (Noah 17.12.2026): rings that touch are one dot with a number
describe('clusterDots', () => {
  it('puts dots whose rings touch into one group led by the first one', () => {
    const g = clusterDots([
      { id: 'a', x: 100, y: 100, r: 5, name: 'Testhorn' },
      { id: 'b', x: 104, y: 102, r: 5, name: 'Testspitze' },
      { id: 'c', x: 200, y: 100, r: 5, name: 'Testgrat' },
    ]);
    expect(g).toHaveLength(2);
    expect(g[0].id).toBe('a');
    expect(g[0].ids).toEqual(['a', 'b']);
    expect(g[0].n).toBe(2);
    expect(g[0].r).toBeGreaterThanOrEqual(10);
    expect(g[1].ids).toEqual(['c']);
    expect(g[1].r).toBe(5);
  });
  it('keeps dots apart that only lie near each other and carries force to the group', () => {
    expect(clusterDots([{ id: 'a', x: 100, y: 100, r: 10 }, { id: 'b', x: 121, y: 100, r: 10 }])).toHaveLength(2);
    const [g] = clusterDots([{ id: 'a', x: 100, y: 100, r: 10 }, { id: 'b', x: 105, y: 100, r: 10, force: true }]);
    expect(g.force).toBe(true);
  });
});
