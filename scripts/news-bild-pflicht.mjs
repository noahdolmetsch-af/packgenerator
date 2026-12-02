// «Vorher/Nachher-Bild bei jedem sichtbaren Update» (Noah 30.11.2026 «3a», Thread «Alle Releases mit Testanleitung auflisten»):
// a PR that adds a news file brings the pictures of its lines (public/news/<name>/, made by `npm run news:bilder`) or says in the
// file why there can be none (`ohneBild: '…'`). Pure parts here; tests/news-bild-pflicht.test.js reads the PR's files from git.
import { execFileSync } from 'node:child_process';
import { readNewsFile, picsFor } from './news.mjs';

/** A line has «an exact place» when it opens a place that can light up (go.steps, no go.where): only such a line can get a picture. */
export function lineHasPlace(p) {
  const g = p?.go;
  return !!g && typeof g === 'object' && Array.isArray(g.steps) && g.steps.length > 0 && !g.where;
}

/** Can the news file have a picture at all? (a file whose lines have no exact place, or only «where», needs none) */
export function canHavePicture(entry) {
  return [...(entry?.points ?? []), ...(entry?.small ?? [])].some(lineHasPlace);
}

/**
 * What is missing for the news files a PR adds. `files`: the names without «.js»; `entryOf(name)`: the news file's content;
 * `picsOf(name)`: its pictures (`[{ line, vorher }]`). A file is fine with a picture, with `ohneBild: '<reason>'` (at least a few
 * words), or when none of its lines has an exact place.
 */
export function bildProblems(files, entryOf, picsOf) {
  const out = [];
  for (const name of files) {
    const e = entryOf(name);
    if (!canHavePicture(e)) continue;
    if (picsOf(name).length) continue;
    const why = e.ohneBild;
    if (typeof why === 'string' && why.trim().length >= 12) continue;
    out.push(`${name}: no picture in public/news/${name}/ (run «npm run news:bilder»), or say why in the news file: ohneBild: '<reason>'`);
  }
  return out;
}

/** The news files the checked-out branch adds against main (names without «.js»); null when git has no main to compare with. */
export function addedNewsFiles(run = (args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) {
  for (const base of ['origin/main', 'main']) {
    try {
      run(['rev-parse', '--verify', '--quiet', base]);
      const mb = run(['merge-base', base, 'HEAD']).trim();
      const diff = run(['diff', '--name-only', '--diff-filter=A', `${mb}`, 'HEAD', '--', 'src/lib/news']);
      return diff
        .split('\n')
        .filter((f) => /^src\/lib\/news\/[a-z0-9][a-z0-9-]*\.js$/.test(f) && !f.endsWith('.gen.js'))
        .map((f) => f.slice('src/lib/news/'.length, -3));
    } catch {
      /* try the next name */
    }
  }
  return null;
}

export const entryOfFile = (name) => readNewsFile(`${name}.js`);
export const picsOfName = (name) => picsFor(`${name}.js`);
