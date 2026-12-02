// Version number at merge time (Noah 27.10.2026 «1a»): a pull request no longer picks a version.
// It adds one file src/lib/news/<name>.js with its «What is new» entry (no version, no date). Two open
// PRs never touch the same lines, so merging one never puts the other in conflict, and the long
// browser tests run only once per PR.
//
// The number comes from the order on main: every commit on main's first-parent line after ANCHOR
// (= every merged PR) raises the version: a merge that adds a news file by one minor step (0.233.0),
// any other merge by one patch step (0.233.1). A hand-set package.json version that is higher wins
// (old-style PRs still work). The merge commit of a PR on GitHub (refs/pull/N/merge) is the
// last commit, so a PR's checks already see the number it gets when it merges next.
//
// Nothing is written to main and nothing runs after the merge: vite.config.js and
// playwright.config.js call writeNewsIndex(), which writes src/lib/news/index.gen.js (not in git).
// Without the history (a shallow clone, e.g. a Vercel preview), the numbers are a guess after the
// highest known version and EXACT is false; GitHub's checks and Pages use the full history.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync, rmSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/** The last version numbered by hand: main at the merge of #279 (0.232.0, 27.10.2026). */
export const ANCHOR = 'a15ce2ab20df53986d59c9b9f46b9fb7aeb80c11';
export const ANCHOR_VERSION = '0.232.0';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const NEWS_DIR = 'src/lib/news';
const NAME = /^[a-z0-9][a-z0-9-]*\.js$/; // index.gen.js does not match (no dot inside a name)

export function compare(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  return 0;
}

export function bump(v, part) {
  const [a, b, c] = v.split('.').map(Number);
  return part === 'minor' ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
}

/** The day in Zurich of an ISO time (the app's days are Zurich days). */
export const zurichDay = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(new Date(iso));

/** The clock time «14:32» in Zurich of an ISO time (shown behind the day of a news entry, Noah 22.11.2026 «Uhrzeit»). */
export const zurichTime = (iso) => new Intl.DateTimeFormat('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));

/**
 * Pure: numbers main's history. history = [{ date, pkg?, added: [file] }], oldest first, one per
 * first-parent commit after the anchor. Returns { version, files: { file: { version, date } } }.
 */
export function numberHistory(history, start = ANCHOR_VERSION) {
  let version = start;
  const files = {};
  const ohne = [];
  for (const c of history) {
    const next = bump(version, c.added.length ? 'minor' : 'patch');
    const handSet = !!c.pkg && compare(c.pkg, next) > 0;
    version = handSet ? c.pkg : next;
    for (const f of c.added) files[f] = { version, date: c.date, ...(c.time ? { time: c.time } : {}), ...(c.pr ? { pr: c.pr } : {}) };
    // a merge without a news file is a release nobody sees (a test, a rule, a repair): «Nichts zu testen». A hand-set version
    // (0.233.0, 0.234.0) is an entry of the hand-numbered list, not one of these.
    if (!c.added.length && !handSet) ohne.push({ version, date: c.date, ...(c.time ? { time: c.time } : {}), ...(c.pr ? { pr: c.pr } : {}), title: c.title ?? '' });
  }
  return { version, files, ohne };
}

/** The PR number of a merge commit's subject: «Title (#1815)» (squash) or «Merge pull request #12 …» (old merge commit), else null. */
export function prOfSubject(subject = '') {
  const m = /\(#(\d+)\)\s*$/.exec(subject) ?? /^Merge pull request #(\d+)/.exec(subject);
  return m ? Number(m[1]) : null;
}

/** A title for a merge whose subject says nothing («Merge pull request #1259 from …/dependabot/…»): the bot's merges have a fixed one. */
export const botTitle = (subject = '') => (/dependabot/.test(subject) ? 'Bibliotheken aktualisiert (automatisch)' : '');

/** The title of a merge commit's subject without the PR number: «Title (#1815)» → «Title», «Merge pull request #12: Title» → «Title». */
export function titleOfSubject(subject = '') {
  return subject.replace(/\s*\(#\d+\)\s*$/, '').replace(/^Merge pull request #\d+ from \S+$/, '').replace(/^Merge pull request #\d+:?\s*/, '').replace(/\s+/g, ' ').trim();
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }).trim();
}

/** main's first-parent history after the anchor, or null when git or the anchor is missing. */
export function readHistory() {
  try {
    git(['merge-base', '--is-ancestor', ANCHOR, 'HEAD']);
    const range = `${ANCHOR}..HEAD`;
    const commits = git(['log', '--first-parent', '--reverse', '--format=%H\t%cI\t%s', range])
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const [sha, iso, ...subject] = l.split('\t');
        const s = subject.join('\t');
        return { sha, date: zurichDay(iso), time: zurichTime(iso), added: [], pr: prOfSubject(s), title: titleOfSubject(s) || botTitle(s) };
      });
    const bySha = new Map(commits.map((c) => [c.sha, c]));
    let cur = null;
    const added = git(['log', '--first-parent', '--diff-merges=first-parent', '--diff-filter=A', '--name-only', '--format=@%H', range, '--', NEWS_DIR]);
    for (const line of added.split('\n')) {
      if (line.startsWith('@')) cur = bySha.get(line.slice(1));
      else if (cur && line.startsWith(`${NEWS_DIR}/`)) {
        const f = line.slice(NEWS_DIR.length + 1);
        if (NAME.test(f)) cur.added.push(f);
      }
    }
    // a merge whose subject has no title (a branch merged by hand): the heading of the release file it brought
    const noTitle = new Map(commits.filter((c) => !c.title).map((c) => [c.sha, c]));
    if (noTitle.size) {
      let at = null;
      for (const line of git(['log', '--first-parent', '--diff-merges=first-parent', '--diff-filter=A', '--name-only', '--format=@%H', range, '--', 'docs/releases']).split('\n')) {
        if (line.startsWith('@')) at = noTitle.get(line.slice(1));
        else if (at && !at.title && /^docs\/releases\/(?!README)[^/]+\.md$/.test(line)) {
          try {
            const h = /^# (.+)$/m.exec(readFileSync(join(ROOT, line), 'utf8'));
            if (h) at.title = h[1].trim();
          } catch {
            /* the file is gone: no title */
          }
        }
      }
    }
    const pkgShas = git(['log', '--first-parent', '--diff-merges=first-parent', '--format=%H', range, '--', 'package.json']).split('\n').filter(Boolean);
    for (const sha of pkgShas) {
      const c = bySha.get(sha);
      if (c) c.pkg = JSON.parse(git(['show', `${sha}:package.json`])).version;
    }
    return commits;
  } catch {
    return null;
  }
}

/** The pictures of «What is new» (Noah 22.11.2026 «1b»): public/news/<name>.webp (after) and <name>-vorher.webp (before), named like the news file. */
export const IMAGE_DIR = 'public/news';
export function imagesOf(file, dir = join(ROOT, IMAGE_DIR)) {
  const name = file.slice(0, -3);
  const has = (f) => existsSync(join(dir, f));
  return { image: has(`${name}.webp`) ? `news/${name}.webp` : null, imageBefore: has(`${name}-vorher.webp`) ? `news/${name}-vorher.webp` : null };
}

export const newsFiles = (dir = join(ROOT, NEWS_DIR)) => (existsSync(dir) ? readdirSync(dir).filter((f) => NAME.test(f)).sort() : []);

/** The pictures of «What is new» (Noah 23.11.2026): public/news/<name>/<line>-nachher.webp and -vorher.webp (tests/e2e/news-bilder.spec.js). */
export const PICS_DIR = 'public/news';
const PIC = /^(\d+)-(nachher|vorher)\.webp$/;

/** Pure: the file names of one entry's folder as [{ line, vorher }], by line. A «vorher» without a «nachher» does not count. */
export function picsOf(files) {
  const by = new Map();
  for (const f of files) {
    const m = PIC.exec(f);
    if (m) by.set(Number(m[1]), { ...(by.get(Number(m[1])) ?? {}), [m[2]]: true });
  }
  return [...by].filter(([, v]) => v.nachher).sort((a, b) => a[0] - b[0]).map(([line, v]) => ({ line, vorher: !!v.vorher }));
}

/** The pictures of a news file by its name (with «.js»), [] when there are none. */
export function picsFor(file, root = ROOT) {
  const dir = join(root, PICS_DIR, file.slice(0, -3));
  return existsSync(dir) ? picsOf(readdirSync(dir)) : [];
}

/** The highest version numbered by hand in whatsnew.js (for the guess without history). */
function highestNumbered() {
  const src = readFileSync(join(ROOT, 'src/lib/whatsnew.js'), 'utf8');
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
  return [...src.matchAll(/version: '(\d+\.\d+\.\d+)'/g)].map((m) => m[1]).reduce((a, b) => (compare(a, b) >= 0 ? a : b), pkg);
}

/**
 * The app version and each news file's version and date, newest first.
 * { version, exact, news: [{ file, version, date, pr? }], ohne: [{ version, date, time?, pr?, title }] }
 * ohne: the merges without a news file (releases nobody sees), newest first.
 */
export function computeNews({ history = readHistory(), files = newsFiles(), today = zurichDay(new Date().toISOString()) } = {}) {
  const exact = history != null;
  const known = exact ? numberHistory(history) : { version: highestNumbered(), files: {}, ohne: [] };
  let version = known.version;
  const news = [];
  // files present here but not (yet) added by a commit on the line: an uncommitted file while
  // working, or no history. They follow in name order.
  for (const file of files) {
    const k = known.files[file];
    if (k) news.push({ file, ...k });
    else {
      version = bump(version, 'minor');
      news.push({ file, version, date: today });
    }
  }
  news.sort((a, b) => compare(b.version, a.version));
  const ohne = [...known.ohne].sort((a, b) => compare(b.version, a.version));
  return { version, exact: exact && news.every((n) => known.files[n.file]), news, ohne };
}

/** The app version (tests and workflows that used package.json's version). */
export const appVersion = () => computeNews().version;

/** « , bilder: [...]» for an entry that has pictures (the app shows them), else nothing. */
const picsField = (file) => {
  const p = picsFor(file);
  return p.length ? `, bilder: ${JSON.stringify(p)}` : '';
};

const ident = (file) => `n_${file.slice(0, -3).replace(/-/g, '_')}`;

/** One entry of the generated lists: the file's content plus id, version, day, time and the pictures it has. */
function entryLine(n) {
  const img = imagesOf(n.file);
  const extra = [n.time ? `time: ${JSON.stringify(n.time)}` : '', n.pr ? `pr: ${n.pr}` : '', img.image ? `image: ${JSON.stringify(img.image)}` : '', img.imageBefore ? `imageBefore: ${JSON.stringify(img.imageBefore)}` : ''].filter(Boolean).join(', ');
  return `  { ...${ident(n.file)}, id: ${JSON.stringify(n.file.slice(0, -3))}, version: ${JSON.stringify(n.version)}, date: ${JSON.stringify(n.date)}${extra ? `, ${extra}` : ''}${picsField(n.file)} },`;
}

const DE_DIR = 'src/lib/i18n/de';

/**
 * Writes src/lib/i18n/de/auto.gen.js: every German text file that de/index.js does not import by name, so a new
 * part of the app only adds its own file in de/ and nobody edits index.js (no merge clashes). Not in git.
 */
export function writeDeAuto() {
  const dir = join(ROOT, DE_DIR);
  const files = readdirSync(dir).filter((f) => /^[\w-]+\.js$/.test(f));
  // imported by index.js or by another file in de/ (a sub-file) = already loaded
  const listed = new Set(files.flatMap((f) => [...readFileSync(join(dir, f), 'utf8').matchAll(/from '\.\/([\w-]+)\.js'/g)].map((m) => m[1])));
  const extra = files
    .filter((f) => f !== 'index.js' && !listed.has(f.slice(0, -3)))
    // the «Good to know» tips load with their card, not at the start (src/lib/wissen/texte-de.js)
    .filter((f) => !/^wissen-/.test(f))
    .sort();
  const id = (f) => `d_${f.slice(0, -3).replace(/-/g, '_')}`;
  const text = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    ...extra.map((f) => `import ${id(f)} from './${f}';`),
    `export default Object.assign({}, ${extra.map(id).join(', ') || '{}'});`,
    '',
  ].join('\n');
  const out = join(dir, 'auto.gen.js');
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) writeFileSync(out, text);
}

/** Writes src/lib/featreg/index.gen.js: every file of src/lib/featreg/ (one per new function). Not in git. */
export function writeFeatReg() {
  const dir = join(ROOT, 'src/lib/featreg');
  const files = readdirSync(dir).filter((f) => NAME.test(f) && f !== 'index.js').sort();
  const id = (f) => `p_${f.slice(0, -3).replace(/-/g, '_')}`;
  const text = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    ...files.map((f) => `import ${id(f)} from './${f}';`),
    `export const PARTS = [${files.map(id).join(', ')}];`,
    '',
  ].join('\n');
  const out = join(dir, 'index.gen.js');
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) writeFileSync(out, text);
}

/** Writes src/lib/news/index.gen.js; returns what computeNews() found. */
export function writeNewsIndex() {
  writeDeAuto();
  writeFeatReg();
  const r = computeNews();
  const lines = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    ...r.news.map((n) => `import ${ident(n.file)} from './${n.file}';`),
    `export const APP_VERSION = ${JSON.stringify(r.version)};`,
    `export const EXACT = ${r.exact};`,
    '/** The news entries of the PRs since 0.232.0, newest first, with the version and day they got. */',
    'export const NEWS = [',
    ...r.news.map(entryLine),
    '];',
    '/** Their German texts (each file\'s `de`). */',
    `export const NEWS_DE = Object.assign({}, ${r.news.map((n) => `${ident(n.file)}.de`).join(', ') || '{}'});`,
    '',
  ];
  const out = join(ROOT, NEWS_DIR, 'index.gen.js');
  const text = lines.join('\n');
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) writeFileSync(out, text);
  writeNewsSplit(r);
  return r;
}

// Tempo «Was ist neu später laden» (Noah 05.11.2026 «a», thread «Erklären und beheben: Start-Grenze bei 98 %»): the whole list
// with all its texts was about 1 MB of the start. The app now reads two files instead of index.gen.js (which stays whole for
// tests and tools): neu.gen.js (the newest NEW_COUNT entries in full, a short line for every entry: version, day, number of
// points, «since») and archiv.gen.js (the older entries in full, loaded with the page «What is new» and its like, see
// src/lib/whatsnew-all.js).
export const NEW_COUNT = 10;
// Dateigrösse (01.12.2026, Bündler «DRINGEND»): the older entries in full came to 3.00 MB in one file and stopped every PR at the size guard
// (scripts/size-guard.mjs). They now sit in parts of at most ARCHIV_PART entries, counted from the OLDEST (a full part never changes, so its file
// name stays the same and the offline store keeps it); the newest part is the only one that grows, and a new part starts by itself.
export const ARCHIV_PART = 250;

/** Pure: the older entries split into parts, the oldest part first, each part newest first. */
export function archivParts(old, size = ARCHIV_PART) {
  const oldest = [...old].reverse();
  const parts = [];
  for (let i = 0; i < oldest.length; i += size) parts.push(oldest.slice(i, i + size).reverse());
  return parts;
}
export const archivPartName = (k) => `archiv-teil-${String(k + 1).padStart(2, '0')}.gen.js`;

/** One news file's content (the file is plain data: `export default { … }`, constants above it allowed). */
export function readNewsFile(file, dir = join(ROOT, NEWS_DIR)) {
  const m = { exports: null };
  runInNewContext(readFileSync(join(dir, file), 'utf8').replace(/^export default /m, 'module.exports = '), { module: m }, { filename: file });
  if (!m.exports || !Array.isArray(m.exports.points)) throw new Error(`${file}: a news file needs «export default { points: [...] }»`);
  return m.exports;
}

const SRC_SKIP = /^src[\\/]lib[\\/](news|i18n[\\/]de|handbook)([\\/]|$)|^src[\\/]lib[\\/]whatsnew/;
/** All program text of src/ (without the news, the German files and the late handbook), without backslashes. */
export function uiText(dir = 'src') {
  const out = [];
  const walk = (d) => {
    for (const n of readdirSync(join(ROOT, d))) {
      const rel = `${d}/${n}`;
      if (statSync(join(ROOT, rel)).isDirectory()) {
        if (!SRC_SKIP.test(rel)) walk(rel);
      } else if (/\.(js|svelte)$/.test(n) && !SRC_SKIP.test(rel)) out.push(readFileSync(join(ROOT, rel), 'utf8'));
    }
  };
  walk(dir);
  return out.join('\n').replace(/\\/g, '');
}

/**
 * Pure: the German texts of the older entries that other places of the app use too (the key stands as a whole text in the
 * program). They stay at the start, the rest of the older German loads with the archive.
 */
export function sharedDe(oldDe, text) {
  const out = {};
  for (const [k, v] of Object.entries(oldDe)) if (text.includes(k.replace(/\\/g, ''))) out[k] = v;
  return out;
}

/** A line of markdown as plain text: no bold marks, backticks, link syntax; one line, one space. */
const plain = (s) => String(s).replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
/** Cuts a text at the last word (or sentence) end within `max` characters, with «…» when something was cut. */
function cut(s, max) {
  if (s.length <= max) return s;
  const head = s.slice(0, max);
  const stop = Math.max(head.lastIndexOf('. '), head.lastIndexOf('; '));
  const at = stop > max * 0.5 ? stop + 1 : head.lastIndexOf(' ');
  return `${head.slice(0, at > 0 ? at : max).replace(/[,;:.\s]+$/, '')}…`;
}

/**
 * «Warum» of an update (Noah «1a 2a 3a 4a 5a» 30.11.2026, question 2a): why it was built and what Noah decided, read from the update's
 * own files of the same name: `docs/decisions/<name>.md` (the first point of the decision) and `docs/releases/<name>.md` (its line
 * «<date> · Auftrag: Noah «…» (Thread «…»)»). Pure: the texts are handed in. Returns { d?, a?, t? } (day, order, why) or null when
 * the files say nothing of it.
 *   d – the day of the order («27.11.2026»)   a – the order as written after «Auftrag:»   t – the first point of the decision
 */
export function parseWarum(releaseText = '', decisionText = '') {
  const order = (text) => {
    const line = String(text).split('\n').slice(0, 8).find((l) => /Auftrag:/.test(l));
    if (!line) return null;
    const one = plain(line);
    return { d: one.match(/\d{1,2}\.\d{1,2}\.\d{4}/)?.[0] ?? '', a: cut(one.slice(one.indexOf('Auftrag:') + 8).trim(), 260) };
  };
  const why = (text) => {
    const point = String(text).split('\n').find((l) => /^- /.test(l));
    return point ? cut(plain(point.slice(2)), 260) : '';
  };
  const o = order(decisionText) ?? order(releaseText);
  const t = why(decisionText);
  if (!o && !t) return null;
  return { ...(o?.d ? { d: o.d } : {}), ...(o?.a ? { a: o.a } : {}), ...(t ? { t } : {}) };
}

/** The «Warum» of every news file, by its name without «.js»: { name: { d, a, t } }, only where there is something to say. */
export function warumOfAll(files, dirs = { releases: join(ROOT, 'docs/releases'), decisions: join(ROOT, 'docs/decisions') }) {
  const read = (dir, name) => {
    const f = join(dir, `${name}.md`);
    return existsSync(f) ? readFileSync(f, 'utf8') : '';
  };
  const out = {};
  for (const file of files) {
    const name = file.replace(/\.js$/, '');
    const w = parseWarum(read(dirs.releases, name), read(dirs.decisions, name));
    if (w) out[name] = w;
  }
  return out;
}

function writeNewsSplit(r) {
  const neu = r.news.slice(0, NEW_COUNT);
  const old = r.news.slice(NEW_COUNT);
  const index = r.news.map((n) => {
    const e = readNewsFile(n.file);
    const pics = picsFor(n.file); // the card «N Neuheiten seit …» on Today shows these (id: the folder under public/news/)
    return { version: n.version, date: n.date, np: e.points.length, ns: (e.small ?? []).length, ...(e.since?.length ? { since: e.since } : {}), ...(pics.length ? { id: n.file.slice(0, -3), bilder: pics } : {}) };
  });
  const oldDe = {};
  for (const n of old) Object.assign(oldDe, readNewsFile(n.file).de ?? {});
  const shared = sharedDe(oldDe, uiText());
  const entry = entryLine;
  const files = {
    'neu.gen.js': [
      '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
      ...neu.map((n) => `import ${ident(n.file)} from './${n.file}';`),
      '/** The newest entries in full (they are read at the start: the tile «New», the banner after an update). */',
      'export const NEWS_NEU = [',
      ...neu.map(entry),
      '];',
      `export const NEWS_NEU_DE = Object.assign({}, ${neu.map((n) => `${ident(n.file)}.de`).join(', ') || '{}'});`,
      '/** A short line for every entry, newest first: version, day, number of main points (np) and small things (ns), since. */',
      `export const NEWS_INDEX = ${JSON.stringify(index)};`,
      '/** German texts of older entries that other places of the app use too. */',
      `export const NEWS_SHARED_DE = ${JSON.stringify(shared)};`,
      '',
    ],
  };
  // The older entries in parts (see ARCHIV_PART). archiv.gen.js joins them for Node tests and tools (whatsnew-full.js); the app loads the
  // parts one by one with the page «What is new» (archiv-teile.gen.js, src/lib/whatsnew-all.js), so no file passes the size limit.
  const parts = archivParts(old);
  parts.forEach((part, k) => {
    files[archivPartName(k)] = [
      '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
      ...part.map((n) => `import ${ident(n.file)} from './${n.file}';`),
      `/** Older entries in full, part ${k + 1} of ${parts.length} (newest first inside the part). */`,
      'export const NEWS_ARCHIV = [',
      ...part.map(entry),
      '];',
      `export const NEWS_ARCHIV_DE = Object.assign({}, ${part.map((n) => `${ident(n.file)}.de`).join(', ') || '{}'});`,
      '',
    ];
  });
  const newestFirst = parts.map((_, k) => k).reverse();
  files['archiv.gen.js'] = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    ...newestFirst.map((k) => `import * as part${k + 1} from './${archivPartName(k)}';`),
    '/** The older entries in full, newest first (all parts at once; Node tests and tools, see src/lib/whatsnew-full.js). */',
    `export const NEWS_ARCHIV = [${newestFirst.map((k) => `...part${k + 1}.NEWS_ARCHIV`).join(', ')}];`,
    `export const NEWS_ARCHIV_DE = Object.assign({}, ${newestFirst.map((k) => `part${k + 1}.NEWS_ARCHIV_DE`).join(', ') || '{}'});`,
    '',
  ];
  files['archiv-teile.gen.js'] = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    '/** The parts of the older entries as loaders, newest part first: the app loads them with the page «What is new» (src/lib/whatsnew-all.js). */',
    `export const ARCHIV_TEILE = [${newestFirst.map((k) => `() => import('./${archivPartName(k)}')`).join(', ')}];`,
    '',
  ];
  // The releases nobody sees (a merge without a news file): version, day, time, PR number and the title of the merge. They load with the
  // whole list (src/lib/whatsnew-full.js), never with the start, and they are no entries of WHATS_NEW (nothing visible to try).
  files['ohne.gen.js'] = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    '/** The releases without a visible change («Nothing to test»), newest first: { version, date, time?, pr?, title }. */',
    `export const NEWS_OHNE = ${JSON.stringify(r.ohne ?? [])};`,
    '',
  ];
  // «Warum» (Noah 30.11.2026 «2a»): why each update was built and what Noah decided; loads with the whole list, never with the start.
  files['warum.gen.js'] = [
    '// Written by scripts/news.mjs (vite.config.js, playwright.config.js). Not in git, do not edit.',
    '/** Why an update was built and what Noah decided, by the name of its news file: { d: day, a: the order, t: the first point of the decision }. */',
    `export const NEWS_WARUM = ${JSON.stringify(warumOfAll(r.news.map((n) => n.file)))};`,
    '',
  ];
  for (const f of readdirSync(join(ROOT, NEWS_DIR))) if (/^archiv-teil-\d+\.gen\.js$/.test(f) && !files[f]) rmSync(join(ROOT, NEWS_DIR, f));
  for (const [name, lines] of Object.entries(files)) {
    const out = join(ROOT, NEWS_DIR, name);
    const text = lines.join('\n');
    if (!existsSync(out) || readFileSync(out, 'utf8') !== text) writeFileSync(out, text);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const r = writeNewsIndex();
  console.log(process.argv.includes('--version') ? r.version : JSON.stringify(r, null, 2));
}
