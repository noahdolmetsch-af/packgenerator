// Wächter «Dateigrösse» and «Seiten später laden» (Tempo, 19.10.2026): see scripts/size-guard.mjs, src/lib/nav/lazy.js.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { oversize, heavyStatic, startBytes, startWarning, MAX_START_JS_BYTES, MAX_JS_BYTES, HEAVY } from '../scripts/size-guard.mjs';
import { loadPage, loadedOf } from '../src/lib/nav/lazy.js';

const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

const HASH_B = 1000003;
const hashOf = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(h, HASH_B) + str.charCodeAt(i)) | 0;
  return h;
};
/** Which of the needles stand somewhere in hay (the same answer as hay.includes(needle) for each, in one pass per length). */
export function foundIn(hay, needles) {
  const hit = new Set();
  const byLen = new Map();
  for (const n of new Set(needles)) {
    if (!n.length) {
      hit.add(n);
      continue;
    }
    if (!byLen.has(n.length)) byLen.set(n.length, new Map());
    const m = byLen.get(n.length);
    const h = hashOf(n);
    if (!m.has(h)) m.set(h, []);
    m.get(h).push(n);
  }
  for (const [L, m] of byLen) {
    if (hay.length < L) continue;
    const quick = new Uint8Array(65536);
    for (const h of m.keys()) quick[h & 0xffff] = 1;
    let P = 1;
    for (let i = 1; i < L; i++) P = Math.imul(P, HASH_B);
    let h = hashOf(hay.slice(0, L));
    for (let i = 0; ; i++) {
      if (quick[h & 0xffff]) {
        const cand = m.get(h);
        if (cand) for (const n of cand) if (hay.startsWith(n, i)) hit.add(n);
      }
      if (i + L >= hay.length) break;
      h = (Math.imul(h - Math.imul(hay.charCodeAt(i), P), HASH_B) + hay.charCodeAt(i + L)) | 0;
    }
  }
  return hit;
}

describe('size guard', () => {
  it('flags a JavaScript file over 3 MB, nothing else', () => {
    expect(MAX_JS_BYTES).toBe(3_000_000);
    const files = [
      { name: 'assets/start-a.js', bytes: 2_900_000 },
      { name: 'assets/big-b.js', bytes: 3_100_000 },
      { name: 'assets/style.css', bytes: 4_000_000 },
    ];
    expect(oversize(files).map((f) => f.name)).toEqual(['assets/big-b.js']);
  });
  it('counts only the start files for the start budget', () => {
    const files = [
      { name: 'assets/main-a.js', bytes: 10 },
      { name: 'assets/start-b.js', bytes: 600 },
      { name: 'assets/de-core-c.js', bytes: 700 },
      { name: 'assets/de-rest-e.js', bytes: 90_000 }, // read after the first screen: not the start
      { name: 'assets/Pack-d.js', bytes: 450 },
      { name: 'assets/style.css', bytes: 999 },
    ];
    expect(startBytes(files)).toBe(1310);
    expect(MAX_START_JS_BYTES).toBe(6_000_000); // Noah 02.01.2027 «grenze gleich auf 6MB anheben» (Grösse der App)
  });
  it('warns from 90 % of the start budget, never fails, says nothing below or above', () => {
    // the budget is 6 MB since 02.01.2027 (Noah «grenze gleich auf 6MB anheben», before: 5.1 MB since 19.12.2026)
    expect(startWarning(5_400_000)).toBeNull(); // exactly 90 %
    expect(startWarning(5_400_001)).toMatch(/90 %/);
    expect(startWarning(5_880_000)).toMatch(/98 %.*6\.0 MB/);
    expect(startWarning(3_000_000)).toBeNull();
    expect(startWarning(6_000_001)).toBeNull(); // over the limit the build fails (the error, not the warning)
  });
  it('tells a static import of a big tool from a dynamic one', () => {
    expect(heavyStatic("import { PDFDocument } from 'pdf-lib';")).toEqual(['pdf-lib']);
    expect(heavyStatic("const { PDFDocument } = await import('pdf-lib');")).toEqual([]);
    expect(heavyStatic("import 'tesseract.js';")).toEqual(['tesseract.js']);
  });
  it('no file under src/ imports a big tool at the start', () => {
    const hits = walk('src')
      .filter((f) => /\.(js|svelte)$/.test(f))
      .map((f) => [f, heavyStatic(readFileSync(f, 'utf8'))])
      .filter(([, h]) => h.length);
    expect(hits, `load these with await import(): ${HEAVY.join(', ')}`).toEqual([]);
  });
  it('the handbook (English and German) is not part of the start: only its pages and load.js import it', () => {
    const allowed = ['src/lib/handbook/load.js', 'src/lib/handbook/late-de.js', 'src/pages/Handbook.svelte', 'src/pages/MiniApps.svelte'];
    const hits = walk('src')
      .filter((f) => /\.(js|svelte)$/.test(f))
      .map((f) => f.replace(/\\/g, '/'))
      .filter((f) => {
        const text = readFileSync(f, 'utf8');
        const own = f.startsWith('src/lib/handbook/') ? /['"]\.\/texte-de\.js['"]/.test(text) : false;
        return own || /['"][^'"]*(\/handbook\.js|handbook\/texte-de\.js)['"]/.test(text);
      });
    expect(hits.sort()).toEqual(allowed.sort());
  });
  it('the handbook-only German is not used by any other place (it is not loaded there)', async () => {
    // a text that is also used outside the handbook must stay in src/lib/i18n/de/handbuch.js (loaded at the start)
    const LATE = (await import('../src/lib/handbook/texte-de.js')).default;
    const others = walk('src')
      .filter((f) => /\.(js|svelte)$/.test(f) && !f.replace(/\\/g, '/').startsWith('src/lib/i18n/de/') && !/src[\\/]lib[\\/](handbook\.js|handbook[\\/]texte-de\.js)$/.test(f))
      .map((f) => readFileSync(f, 'utf8').replace(/\\/g, ''))
      .join('\n');
    // one pass over the source with a rolling hash instead of one includes() per text (1241 texts x 28 MB took 27 s, the limit was 30 s)
    const hit = foundIn(others, Object.keys(LATE).map((k) => k.replace(/\\/g, '').slice(0, 24)));
    const used = Object.keys(LATE).filter((k) => hit.has(k.replace(/\\/g, '').slice(0, 24)));
    expect(used, 'move these texts from handbook/texte-de.js to i18n/de/handbuch.js').toEqual([]);
  }, 30000);
  it('foundIn answers like includes for each text, also for short ones and repeats', () => {
    const hay = 'abc def abc\nGeneric text for the test, abcabcabc. Zeitraum »x« ending';
    const needles = ['abc def', 'abcabc', 'Zeitraum »x«', 'ending', 'nope', 'Generic text for the te', 'x', '', 'Generic text for the tesT', 'abc def abc\nGeneric text', 'ing'];
    const hit = foundIn(hay, needles);
    for (const n of needles) expect(hit.has(n), n).toBe(hay.includes(n));
    expect(foundIn('ab', ['abc']).size).toBe(0);
    expect(foundIn('', ['']).has('')).toBe(true);
  });
  it('App.svelte loads only Heute at the start; every other page through PAGES', () => {
    const app = readFileSync('src/App.svelte', 'utf8');
    const eager = [...app.matchAll(/^\s*import (\w+) from '\.\/pages\/(\w+)\.svelte';/gm)].map((m) => m[2]);
    expect(eager, 'add a new page to PAGES in App.svelte: Name: () => import(\'./pages/Name.svelte\')').toEqual(['Home']);
    const lazy = [...app.matchAll(/import\('\.\/pages\/(\w+)\.svelte'\)/g)].map((m) => m[1]);
    const pages = readdirSync('src/pages').filter((f) => f.endsWith('.svelte')).map((f) => f.replace('.svelte', ''));
    for (const p of lazy) expect(pages).toContain(p);
    expect(lazy.length).toBeGreaterThan(40);
  });
});

describe('loadPage', () => {
  const store = () => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  };
  it('loads once and keeps the page', async () => {
    let n = 0;
    const load = async () => ((n += 1), { default: 'Page' });
    expect(loadedOf(load)).toBe(null);
    expect(await loadPage(load)).toBe('Page');
    expect(await loadPage(load)).toBe('Page');
    expect(loadedOf(load)).toBe('Page');
    expect(n).toBe(1);
  });
  it('a missing part after a new version reloads once, then shows the error', async () => {
    const s = store();
    let reloads = 0;
    const load = async () => {
      throw new Error('Failed to fetch dynamically imported module');
    };
    const first = loadPage(load, { reload: () => (reloads += 1), store: s, now: 1_000_000 });
    await new Promise((r) => setTimeout(r, 10));
    expect(reloads).toBe(1);
    void first;
    await expect(loadPage(load, { reload: () => (reloads += 1), store: s, now: 1_030_000 })).rejects.toThrow(/dynamically imported/);
    expect(reloads).toBe(1);
  });
});

describe('loadPage default reload', () => {
  it('loads fresh (old offline copy removed), not a plain reload', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('../src/lib/nav/lazy.js', import.meta.url), 'utf8');
    expect(src).toMatch(/reload = \(\) => freshReload\(\)/);
    expect(src).not.toMatch(/location\.reload\(\)/);
  });
});
