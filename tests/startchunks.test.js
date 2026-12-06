// Bereich: Heute
// «Grösse» (Noah «a» 06.12.2026): the modules the start imports statically go into two chunks (scripts/start-chunks.mjs, vite.config.js), the logic («lib») and what
// leans on the components («ui»). The one rule that keeps the app starting: lib imports nothing from ui (else the two chunks wait for each other and a function is
// not there yet when it is called). Fictional data only.
import { describe, it, expect } from 'vitest';
import { startChunks } from '../scripts/start-chunks.mjs';
import { sourceGraph } from '../scripts/de-split.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const graph = sourceGraph(ROOT);
const { lib, ui } = startChunks(graph);

describe('the two start chunks', () => {
  it('every module is in exactly one, main.js and start.js in none', () => {
    for (const f of lib) expect(ui.has(f), f).toBe(false);
    for (const f of ['src/main.js', 'src/start.js']) expect(lib.has(f) || ui.has(f), f).toBe(false);
    expect(lib.size).toBeGreaterThan(300);
    expect(ui.size).toBeGreaterThan(100);
  });
  it('lib imports nothing from ui, and no component sits in lib', () => {
    for (const f of lib) {
      expect(f.endsWith('.svelte'), f).toBe(false);
      for (const e of graph.edges.get(f) ?? []) if (!e.lazy && (ui.has(e.to) || e.to === 'src/start.js' || e.to === 'src/main.js')) throw new Error(`${f} imports ${e.to}`);
    }
  });
  it('the Heute blocks that the page loads with import.meta.glob are in the start chunks', () => {
    const all = new Set([...lib, ...ui]);
    for (const f of ['src/lib/home/heute/Bausteine.svelte', 'src/lib/home/heute/jetzt/kurzcheck.svelte.js', 'src/pages/Home.svelte']) expect(all.has(f), f).toBe(true);
  });
});
