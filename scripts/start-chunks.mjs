// «Grösse» (06.12.2026): the modules the start imports statically go into TWO chunks instead of 330 small ones (main.js loads start.js with import(),
// so every module that a page also uses became a chunk of its own, and every one of them was a request before the first screen).
//   lib: the modules whose static imports lead to no .svelte file (the logic), closed under their imports;
//   ui:  the rest (the components and what leans on them); it imports from lib, and lib imports nothing from it, so the two chunks can
//        never wait for each other (a split by size or by folder made chunks that imported each other and ran in the wrong order).
// Each is under the 3 MB file limit (scripts/size-guard.mjs); tests/startchunks.test.js checks that lib is closed.
import { coreOf } from './ci-map.mjs';
import { sourceGraph, HEUTE } from './de-split.mjs';
import { relative } from 'node:path';

/** { lib: Set<file>, ui: Set<file> } from the source graph (files as 'src/…'). */
export function startChunks(graph) {
  // main.js and start.js stay out: main.js waits for start.js with import(), and a start.js in the chunk that main.js is part of would wait for itself
  // the static start, plus the Heute blocks (the page loads them with import.meta.glob, which the graph counts as lazy) with their static imports
  const start = coreOf(graph);
  const stack = graph.files.filter((f) => HEUTE.test(f) && !start.has(f));
  while (stack.length) {
    const f = stack.pop();
    if (start.has(f)) continue;
    start.add(f);
    for (const e of graph.edges.get(f) ?? []) if (!e.lazy) stack.push(e.to);
  }
  const all = new Set([...start].filter((f) => f !== 'src/main.js' && f !== 'src/start.js'));
  const memo = new Map();
  const pure = (f, stack = new Set()) => {
    if (memo.has(f)) return memo.get(f);
    if (f.endsWith('.svelte')) return memo.set(f, false).get(f);
    if (stack.has(f)) return true; // a cycle inside the logic: decided by the rest of the cycle
    stack.add(f);
    let ok = true;
    for (const e of graph.edges.get(f) ?? []) {
      if (e.lazy || !all.has(e.to)) continue;
      if (!pure(e.to, stack)) {
        ok = false;
        break;
      }
    }
    stack.delete(f);
    memo.set(f, ok);
    return ok;
  };
  const lib = new Set();
  const ui = new Set();
  for (const f of all) (pure(f) ? lib : ui).add(f);
  // a module of a cycle that was judged while its partner was still open: take it out of lib when something in it leans on the ui
  let changed = true;
  while (changed) {
    changed = false;
    for (const f of [...lib]) {
      if ((graph.edges.get(f) ?? []).some((e) => !e.lazy && all.has(e.to) && !lib.has(e.to))) {
        lib.delete(f);
        ui.add(f);
        changed = true;
      }
    }
  }
  return { lib, ui };
}

/** Test functions for codeSplitting groups. */
export function startGroupTests(root = process.cwd()) {
  const { lib, ui } = startChunks(sourceGraph(root));
  const rel = (id) => relative(root, id.split('?')[0]).replace(/\\/g, '/');
  return { lib: (id) => lib.has(rel(id)), ui: (id) => ui.has(rel(id)) };
}
