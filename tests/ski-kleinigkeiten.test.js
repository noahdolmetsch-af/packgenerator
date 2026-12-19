// Bereich: Touren
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

describe('Skitour-Kleinigkeiten: the route page on a computer', () => {
  const src = read('src/lib/skivorschlaege/SkiVorschlaege.svelte');
  it('puts picture, numbers and buttons in the left column and the long cards in the right one', () => {
    const rl = src.indexOf('<div class="rcl">');
    const rr = src.indexOf('<div class="rcr">');
    const next = src.indexOf('<p class="next">');
    expect(rl).toBeGreaterThan(0);
    expect(rr).toBeGreaterThan(rl);
    expect(next).toBeGreaterThan(rr);
    expect(src.slice(rl, rr)).toContain('data-sv-tiles');
    expect(src.slice(rl, rr)).toContain('data-sv-plan');
    expect(src.slice(rr, next)).toContain('data-sv-up');
  });
  it('lets the ski page use the whole width, also on a route', () => {
    expect(read('src/pages/Vorschlaege.svelte')).toContain("class:wide={(skiMode ? true : !open) && !phone.matches}");
  });
});
