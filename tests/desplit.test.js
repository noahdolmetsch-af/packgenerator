// Bereich: Heute
// «Grösse» (Noah «a» 06.12.2026, thread «App doppelt so schnell machen»): the German texts in two sets, the first screen's («de-core») and the rest
// («de-rest»), see scripts/de-split.mjs. Fictional data only.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import DE from '../src/lib/i18n/de/index.js';
import { coreKeys, splitDe, startFiles, sourceGraph, LATE_FILES } from '../scripts/de-split.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const graph = sourceGraph(ROOT);
const core = coreKeys(DE, ROOT, graph);
const size = (keys) => keys.reduce((n, k) => n + k.length + String(DE[k]).length, 0);

describe('the German texts in two sets', () => {
  const { core: a, rest: b } = splitDe(DE, core);
  it('every text is in exactly one set', () => {
    expect(Object.keys(a).length + Object.keys(b).length).toBe(Object.keys(DE).length);
    for (const k of Object.keys(a)) expect(k in b, k).toBe(false);
    expect({ ...a, ...b }).toEqual(DE);
  });
  it('the first set is about a fifth of the texts, not the whole (it is read before the first screen)', () => {
    const share = size(Object.keys(a)) / size(Object.keys(DE));
    expect(share).toBeGreaterThan(0.05);
    expect(share).toBeLessThan(0.3);
  });
  it('the texts written out in a Heute building block are in the first set', () => {
    const dir = new URL('../src/lib/home/heute/bausteine/', import.meta.url);
    const RE = /\bt\(\s*'((?:\\.|[^'\\\n])*)'/g;
    let n = 0;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.svelte'))) {
      for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(RE)) {
        const key = m[1].replace(/\\'/g, "'");
        if (key in DE) {
          expect(core.has(key), `${f}: ${key}`).toBe(true);
          n++;
        }
      }
    }
    expect(n).toBeGreaterThan(5);
  });
  it('a text that only a late data file holds is in the rest (the how-to texts)', () => {
    const late = readFileSync(new URL('../src/lib/know/howto.js', import.meta.url), 'utf8');
    const lateOnly = Object.keys(DE).filter((k) => k.length > 60 && late.includes(`'${k.replace(/'/g, "\\'")}'`) && !core.has(k));
    expect(lateOnly.length).toBeGreaterThan(20);
  });
  it('the late files exist and are part of the start (else the list is stale)', () => {
    const start = startFiles(graph);
    for (const f of LATE_FILES) expect(start.has(f), f).toBe(true);
  });
  it('the start files include the app and Heute', () => {
    const start = startFiles(graph);
    for (const f of ['src/main.js', 'src/start.js', 'src/pages/Home.svelte']) expect(start.has(f), f).toBe(true);
  });
});
