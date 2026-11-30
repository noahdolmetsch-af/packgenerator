// Bereich: Heute
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { warmUp, WARM_UP_MS } from '../src/lib/nav/lazy.js';

describe('warmUp (pages load quietly in the background)', () => {
  it('loads the pages one after the other, each when the browser is idle', async () => {
    const order = [];
    const idleFns = [];
    const idle = (f) => idleFns.push(f);
    const mk = (name) => async () => (order.push(name), { default: name });
    warmUp([mk('a'), mk('b'), mk('c')], idle);
    expect(order).toEqual([]); // nothing before the first idle moment
    for (let i = 0; i < 6 && idleFns.length; i++) {
      idleFns.shift()();
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(order).toEqual(['a', 'b', 'c']);
  });
});

describe('the start does not load seven big pages in the same seconds as Heute (Tempo 29.11.2026)', () => {
  it('waits a while, and App.svelte starts the warm-up only after that wait', () => {
    expect(WARM_UP_MS).toBeGreaterThanOrEqual(8000);
    const app = fs.readFileSync(new URL('../src/App.svelte', import.meta.url), 'utf8');
    expect(app).toMatch(/setTimeout\(\(\) => warmUp\(\[[^\]]*\]\), WARM_UP_MS\)/);
    expect(app).not.toMatch(/\$effect\(\(\) => warmUp\(/);
  });
});
