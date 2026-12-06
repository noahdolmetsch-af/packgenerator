// Bereich: Heute
// «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): the guard of the one menu every thing has (docs/regeln.md, src/lib/itemplaces.js).
// 1. Each place of ITEM_PLACES really offers its verbs; Delete goes through the app's own question or Undo, never confirm().
// 2. The ratchet: a file that draws a list and deletes things but has no menu may stand only in tests/itemmenu-basis.json, which only gets shorter.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ITEM_PLACES, DRAWS_LIST, DELETES, HAS_MENU } from '../src/lib/itemplaces.js';
import { VERBS } from '../src/lib/ui/itemverbs.js';

const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const BASIS = 'tests/itemmenu-basis.json';

function svelteFiles(dir, out = []) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) svelteFiles(p, out);
    else if (e.name.endsWith('.svelte')) out.push(p);
  }
  return out;
}

describe('the places that have the menu of the app', () => {
  for (const place of ITEM_PLACES) {
    it(`${place.name}: ${place.file} offers ${place.verbs.join(', ')}`, () => {
      expect(fs.existsSync(path.join(root, place.file)), 'the file exists').toBe(true);
      const src = read(place.file);
      expect(src.includes(place.marker), `«${place.marker}» is in the file`).toBe(true);
      for (const v of place.verbs) {
        expect(VERBS, `${v} is a verb of ui/itemverbs.js`).toContain(v);
        expect(new RegExp(`\\b${v}\\s*:`).test(src), `${v} is wired`).toBe(true);
      }
      if (place.verbs.includes('remove')) expect(/askDelete|offerDone|deleteWithUndo/.test(src), 'Delete asks or offers Undo').toBe(true);
      expect(/[^\w.]confirm\(/.test(src), 'no confirm()').toBe(false);
    });
  }
  it('lists a file only once and only verbs that exist', () => {
    expect(new Set(ITEM_PLACES.map((p) => p.file)).size).toBe(ITEM_PLACES.length);
    for (const p of ITEM_PLACES) for (const v of p.verbs) expect(VERBS).toContain(v);
  });
});

describe('the ratchet: no new list that deletes without the menu', () => {
  const basis = JSON.parse(read(BASIS)).files;
  const placed = new Set(ITEM_PLACES.map((p) => p.file));
  const nowWithout = svelteFiles('src')
    .filter((f) => !placed.has(f))
    .filter((f) => {
      const s = read(f);
      return DRAWS_LIST.test(s) && DELETES.test(s) && !HAS_MENU.test(s);
    })
    .sort();

  it('has no file without the menu that is not in the basis file', () => {
    // Red here: your file draws a list and deletes things. Give each thing the menu (<ItemMenu name verbs>…</ItemMenu>, ui/ItemMenu.svelte)
    // and add the file to ITEM_PLACES (src/lib/itemplaces.js). Do not add it to the basis file.
    expect(nowWithout.filter((f) => !basis.includes(f))).toEqual([]);
  });
  it('has no file in the basis file that has the menu now (delete its line: the list only gets shorter)', () => {
    expect(basis.filter((f) => !nowWithout.includes(f))).toEqual([]);
  });
  it('keeps the basis file sorted and free of doubles', () => {
    expect([...new Set(basis)].sort()).toEqual(basis);
  });
});
