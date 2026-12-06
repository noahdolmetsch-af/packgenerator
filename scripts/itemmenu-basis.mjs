// «Jedes Ding hat ein ⋯»: shows which files of tests/itemmenu-basis.json have the menu by now (delete their lines), and which new files lack it.
// Run: node scripts/itemmenu-basis.mjs        (prints)   |   node scripts/itemmenu-basis.mjs --shrink   (writes the shorter list; never adds)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEM_PLACES, DRAWS_LIST, DELETES, HAS_MENU } from '../src/lib/itemplaces.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'tests/itemmenu-basis.json');
const walk = (d, out = []) => {
  for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.svelte')) out.push(p);
  }
  return out;
};
const placed = new Set(ITEM_PLACES.map((p) => p.file));
const without = walk('src').filter((f) => !placed.has(f)).filter((f) => { const s = fs.readFileSync(path.join(root, f), 'utf8'); return DRAWS_LIST.test(s) && DELETES.test(s) && !HAS_MENU.test(s); }).sort();
const basis = JSON.parse(fs.readFileSync(file, 'utf8'));
const done = basis.files.filter((f) => !without.includes(f));
const added = without.filter((f) => !basis.files.includes(f));
console.log(`basis ${basis.files.length}, without a menu now ${without.length}, done ${done.length}, new without menu ${added.length}`);
for (const f of added) console.log(`  NEW without menu: ${f}`);
if (process.argv.includes('--shrink')) {
  fs.writeFileSync(file, `${JSON.stringify({ ...basis, files: basis.files.filter((f) => without.includes(f)) }, null, 1)}\n`);
  console.log(`written: ${basis.files.length - done.length} files left`);
}
