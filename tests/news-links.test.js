// Bereich: Sprache, Wissen und Neuigkeiten
// «Link-Wächter» (Noah «1a 2a» 30.11.2026; Teil 4 der Release-Liste, 27.11.2026): every link that «Zeig mir», «Ausprobieren» and the
// test steps of «What is new» can show leads to a place that exists. tests/links.test.js already stops an address written out in the code
// that opens Heute without a word; this file adds what it leaves open for the news: the links of ALL news lines (not only the newest),
// the older ones of newsgo-map.js and the function addresses of features.js are read as the person taps them, and the parts after «?»
// (tab=, view=, open=, a flag) must be named by the app itself, so a typo like «?view=wearr» fails here and not as a quiet Heute.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { NEWS } from '../src/lib/news/index.gen.js';
import { GO } from '../src/lib/know/newsgo-map.js';
import { FEATURE } from '../src/lib/features.js';
import { pageOf, redirectOf } from '../src/lib/nav.js';

const ROOT = new URL('../src', import.meta.url).pathname;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The code of the app without the places that only repeat the links (the news files, the map of the older ones, the German texts). */
const walk = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      if (/[\\/](i18n|news)$/.test(p)) continue;
      walk(p, out);
    } else if (/\.(svelte|js)$/.test(f) && !/newsgo-map\.js$|index\.gen\.js$/.test(f)) out.push(p);
  }
  return out;
};
const CODE = walk(ROOT).map((f) => readFileSync(f, 'utf8')).join('\n');

/** The problems of one address (an empty list when it is fine): the page behind it exists, and the app names each part after «?». */
function problems(href, code = CODE) {
  const bad = [];
  if (!/^#\//.test(href)) return [`${href} is no address of the app`];
  const [path, query] = href.split('?');
  if (path !== '#/' && pageOf(href) === 'home' && !redirectOf(href)) bad.push(`${path} opens Heute without a word`);
  for (const [k, v] of new URLSearchParams(query ?? '')) {
    const key = esc(k);
    if (!new RegExp(`['"\`]${key}['"\`]|[?&]${key}\\b|\\b${key}=`).test(code)) bad.push(`the app does not name «${k}» (${href})`);
    else if (v && !new RegExp(`['"\`]${esc(v)}['"\`]|=${esc(v)}\\b`).test(code)) bad.push(`the app does not name the value «${v}» of «${k}» (${href})`);
  }
  return bad;
}

/** Every address a news line can lead to, with where it comes from. */
function links() {
  const out = new Map();
  const add = (h, from) => {
    if (typeof h !== 'string') return;
    if (!out.has(h)) out.set(h, new Set());
    out.get(h).add(from);
  };
  for (const e of NEWS) {
    for (const p of [...e.points, ...(e.small ?? [])]) {
      const g = p.go;
      if (g && typeof g === 'object') add(g.href, `news/${e.id}.js`);
      else if (g === undefined) add(p.href, `news/${e.id}.js`);
    }
  }
  for (const [text, g] of Object.entries(GO)) if (g && typeof g === 'object') add(g.href, `newsgo-map.js «${text.slice(0, 40)}»`);
  for (const [id, f] of Object.entries(FEATURE)) add(f.href, `features.js ${id}`);
  return out;
}

describe('every link of «What is new» leads to a place that exists', () => {
  const all = links();

  it('reads the links it should (a guard that reads nothing is no guard)', () => {
    expect(all.size).toBeGreaterThan(150);
    expect([...all.keys()].some((h) => h.includes('?'))).toBe(true);
    expect(all.has('#/me/news')).toBe(true);
  });

  it('has no link to a page that is gone, and no part after «?» that the app does not name', () => {
    const bad = [...all].flatMap(([h, from]) => problems(h).map((p) => `${p}  [${[...from].slice(0, 2).join(', ')}]`));
    expect(bad, 'write the real address in the news line (src/lib/news/<name>.js, go.href)').toEqual([]);
  });

  it('knows a wrong link when it sees one', () => {
    expect(problems('#/velos').length).toBe(1);
    expect(problems('#/bikes?tab=carr').length).toBe(1);
    expect(problems('#/bikes?tab=care&view=wearr').length).toBe(1);
    expect(problems('#/bikes?tab=care&view=wear')).toEqual([]);
    expect(problems('#/me/news')).toEqual([]);
    expect(problems('#/')).toEqual([]);
    expect(problems('https://example.com')).toHaveLength(1);
  });
});
