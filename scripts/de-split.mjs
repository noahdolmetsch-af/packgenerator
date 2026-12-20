// «Grösse» (Noah «a» 06.12.2026, thread «App doppelt so schnell machen»): the German texts are about 3 MB, but the first screen needs
// only a small part of them. They are split in two sets that the build writes as the modules `virtual:de-core` (read before the
// first screen) and `virtual:de-rest` (read right after it, and before any other page opens): see i18n.svelte.js loadDe / loadDeRest.
// «Core» is found from the source, never from a hand-kept list of texts: every text (key of the German dictionary) that is written
// out as a string in a file the start loads (the static imports of src/main.js and src/start.js, src/lib/ci-map.mjs buildGraph/coreOf)
// or in a Heute building block, minus the texts that stand only in a DATA file of the pages that open later (LATE_FILES: the function
// catalogue, the how-to texts, the guides …). A text that is wrongly «rest» shows English for a moment and turns German by itself when
// the rest arrives (t() reads `lang.rev`); the browser test tests/e2e/de-start.spec.js finds such a text, so a new Heute text without
// core cannot slip through. The dictionary itself (src/lib/i18n/de/index.js) stays whole for tests and tools.
import { pathToFileURL } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { buildGraph, coreOf } from './ci-map.mjs';

/**
 * Data files in the start that only a later page shows (their texts stay out of the core unless another core file has them too). Short on purpose: a
 * catalogue that Heute also reads from (features.js, the question variants) belongs in the core; tests/e2e/de-start.spec.js finds a miss.
 */
export const LATE_FILES = [
  // (src/lib/know/howto.js left the start on 19.12.2026: the search loads its help answers on first use, thread «App kleiner und schlanker machen»)
  'src/lib/guides.js', // the guide line of a page
  'src/lib/pageinfo.js', // the «?» window of a page
  'src/lib/inspect/items.js', // the bike check list
  'src/lib/whatsnew-alt.js', // the old news
];
// the Heute building blocks load lazily, but with the first screen
export const HEUTE = /^src\/(lib\/home\/heute\/|pages\/home\/|pages\/Home\.svelte)/;

// a string that starts at every quote sign (a lookahead, so one stray apostrophe in a comment or in a «don't» cannot shift the pairing of the rest of the line);
// too many matches are harmless (a text more in the core), a missed one is not
const STRING = /(?=(['"`])((?:\\.|(?!\1)[^\\\n])*)\1)/g;
const plain = (s) => s.replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
const stripSuffix = (k) => k.replace(/\|[a-z]+$/, '');

/**
 * The import graph of the source with the full-line comments taken out (a comment that shows an example import, like the one in whatsnew.js,
 * must not count as an import: it would put the whole archive of old news into the start).
 */
export const sourceGraph = (root = '.') =>
  buildGraph(root, (f) =>
    readFileSync(join(root, f), 'utf8')
      .replace(/^[ \t]*\/\/.*$/gm, '')
      // `from './x.svelte'` also means the file x.svelte.js (a module with runes), which the plain graph does not find
      .replace(/(['"])(\.{1,2}\/[^'"\n]*\.svelte)\1/g, (m, q, spec) => (!existsSync(join(root, dirname(f), spec)) && existsSync(join(root, dirname(f), `${spec}.js`)) ? `${q}${spec}.js${q}` : m)),
  );

/** The files the first screen reads: the start's static imports plus the Heute blocks with their imports. */
export function startFiles(graph) {
  const files = coreOf(graph);
  const roots = graph.files.filter((f) => HEUTE.test(f));
  const stack = [...roots];
  while (stack.length) {
    const f = stack.pop();
    if (files.has(f) && !roots.includes(f)) continue;
    files.add(f);
    for (const e of graph.edges.get(f) ?? []) if (!files.has(e.to)) stack.push(e.to);
  }
  return files;
}

/** The set of dictionary keys that the first screen needs (see the head of this file). */
export function coreKeys(DE, root = '.', graph = sourceGraph(root)) {
  const late = new Set(LATE_FILES);
  const seen = new Set();
  for (const f of startFiles(graph)) {
    if (f.includes('/i18n/') || late.has(f)) continue;
    for (const m of graph.text(f).matchAll(STRING)) seen.add(plain(m[2]));
  }
  const out = new Set();
  for (const k of Object.keys(DE)) if (seen.has(k) || seen.has(stripSuffix(k))) out.add(k);
  return out;
}

/** The dictionary in two: { core, rest } (every key in exactly one). */
export function splitDe(DE, core) {
  const a = {};
  const b = {};
  for (const [k, v] of Object.entries(DE)) (core.has(k) ? a : b)[k] = v;
  return { core: a, rest: b };
}

const asModule = (obj) => `export default JSON.parse(${JSON.stringify(JSON.stringify(obj))});\n`;
const CORE = 'virtual:de-core';
const REST = 'virtual:de-rest';

/** The Vite plugin: writes the two modules from the whole dictionary. */
export function deSplit(root = process.cwd()) {
  let parts = null;
  const build = async () => {
    const full = (await import(`${pathToFileURL(resolve(root, 'src/lib/i18n/de/index.js')).href}?t=${Date.now()}`)).default;
    parts = splitDe(full, coreKeys(full, root));
    return parts;
  };
  return {
    name: 'de-split',
    resolveId: (id) => (id === CORE || id === REST ? `\0${id}` : null),
    async load(id) {
      if (id !== `\0${CORE}` && id !== `\0${REST}`) return null;
      parts ??= await build();
      return asModule(id === `\0${CORE}` ? parts.core : parts.rest);
    },
    buildStart() {
      parts = null;
    },
  };
}
