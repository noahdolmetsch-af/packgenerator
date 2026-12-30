// Which phone tests does a PR need? (Noah 1.11.2026 «4a», Noah 05.11.2026 «3a ja», Noah 22.11.2026 «a»)
// - docs, news files, German text files, unit tests: no phone tests of their own (Noah: «Texte lösen nichts aus»).
// - whole spec files in the PR: these specs.
// - app code and styles: the specs of the pages the changed files end in (scripts/ci-map.mjs, from the app's own
//   imports) plus the Kern. A file that every page loads or that ends nowhere we understand adds nothing of its
//   own (the Kern covers it), no longer everything.
// - Noah 30.11.2026 «Ja» (thread «Wackel-Tests», question a): the map is asked per changed file, so a start file in
//   the PR no longer throws away the specs of the PR's other files (PR 1904: v0490 and trips-0301 did not run); and
//   when the specs of all files together are more than MAX_SPECS, every spec runs (as the comment on MAX_SPECS always
//   said), no longer the Kern alone (PR 1908: 345 specs, only 16 ran).
// - «Schwer» (HEAVY): data, backup, sync, storage, import/export, api/, build and workflow files, and anything we
//   do not understand: everything runs, as before.
// - Noah 24.11.2026 «a» (thread «Tests schneller machen»): a «Schwer» PR no longer runs everything on every push. Until it
//   gets the label «voll» (Claude sets it right before the merge) it runs the quick stage: the Kern, the specs of its own
//   pages, and the data specs (DATA_SPEC_NAME: backup, sync, trash, import …). With «voll» it runs all three parts (five before 29.12.2026).
//   «e2e (phone)» stays red for a Schwer PR until «voll» is on it and its run is green (the gate in deploy.yml), so nothing
//   Schwer is merged without the full check. The reason: one PR ran the full check five times, once per push, 170 runner
//   minutes each, and the 20 GitHub computers were busy for everyone.
// - Noah 05.12.2026 «lass uns das machen» (thread «App doppelt so schnell machen»): after a PR is brought up to the latest main
//   (a real push, github.event.before → after), the phone tests no longer run again for everything the PR touches, but only for
//   the part the update touches (afterUpdate, updateDelta below). Only when the PR's own change is the same as before the update
//   (same patch id), «e2e (phone)» was green on the old head, the PR is not «Schwer» and main brought nothing heavy or not
//   understood. Everything else runs as before. A PR that is first opened or pushed with its own change runs as before.
// - Noah «1a» 07.12.2026 (thread «App doppelt so schnell machen», coordinator question «Kurze Prüfung für kleine PRs»): a PR that is not
//   «Schwer» never runs more than about SMALL_MAX phone specs. Before, a page that shares its address with 200+ specs («Flow», «Ich», the
//   tours) sent 226 specs (5 parts, 25 minutes) and over 250 even every spec (990). Now such a PR runs the Kern, its own specs, the specs that
//   import the changed files, and the nearest others (`nearest` below: names and addresses that share words with the changed files); the rest
//   runs in the night run over everything. Nothing is loosened: a test only runs later. The after-an-update rule is on by default now.
// The «Kern» (CORE_SPECS) runs with every scoped PR, so a broken start or trip loop never slips through.
// The night run (volle-pruefung.yml) runs everything: a mistake the quick check misses shows there the next morning.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { routesOf } from './ci-map.mjs';

const SPEC = /^tests\/e2e\/(?:[\w-]+\/)*[\w.-]+\.spec\.js$/;
const SAFE = [
  /^docs\//, /^src\/lib\/news\//, /^[^/]+\.md$/, /^tests\/[\w.-]+\.test\.js$/,
  // the German texts (one file per area); index.js and the merged auto.gen.js stay out, they wire the files
  /^src\/lib\/i18n\/de\/(?!index\.js$|auto\.gen\.js$)[\w.-]+\.js$/,
  // the before/after pictures of «Was ist neu» (public/news/<name>/…): a picture only shows in the news and runs no code; the unit tests
  // (news-bild, news-bild-pflicht, whatsnew) and «Ausprobieren» check them. Only picture files: the rest of public/ stays «Schwer»
  /^public\/news\/(?:\w[\w.-]*\/)?\w[\w.-]*\.(?:webp|png|jpe?g|avif)$/,
];
// Noah 22.11.2026 «a»: a small PR (text, view, tests, docs) gets the quick check; a PR that touches data, backup, sync,
// the storage structure or api/ is still checked in full on every PR. Decided by the changed paths, not by hand.
// A name that only looks like data (a word with «async» in it) just runs the full check: the safe side.
export const HEAVY = [
  /^api\//, /^src\/lib\/(?:sync|maintenance|booking)\//,
  /(?:^|\/)db[\w.-]*\.(?:js|svelte)$/, /db\.(?:js|svelte)$/,
  /backup|sync|migrat|snapshot|dexie|persist|storage|import|export/i,
  /^(?:package(?:-lock)?\.json|vite\.config\.js|playwright\.config\.js|svelte\.config\.js|vercel\.json|index\.html)$/,
  /^\.github\//, /^scripts\//, /^public\//,
];
// styles are a view: no page of their own to map, the Kern looks at every page
const VIEW = [/^src\/(?:[\w.-]+\/)*[\w.-]+\.css$/];
const APP_CODE = [/^src\/(?:[\w.-]+\/)*[\w.-]+\.(?:js|svelte)$/, /^tests\/e2e\/(?:[\w-]+\/)*[\w.-]+\.js$/];

/**
 * Always part of a scoped run: the Wächter and the whole trip loop.
 * 21.11.2026 (Noah «d plus b»): the app-wide Wächter run with EVERY PR that changes app code, not only when its pages
 * are touched. tippzahl.spec.js went red on main after #1302 and nobody saw it for days, because a PR ran only the
 * specs of its own pages. These check the whole app: every function at most 3 taps from Heute (tippzahl), every
 * function reachable and its page open without an error (functions), every function visible on its home page
 * (heimat), no dead button (tote-knoepfe). seitengroesse.spec.js is the same kind but runs on the computer; it joins
 * the «e2e (desktop)» job of deploy.yml as soon as main is green on it again (21.11.2026: #/me/abfragen is over its
 * budget). A new Wächter of this kind goes into this list.
 */
export const CORE_SPECS = [
  'tests/e2e/guard.spec.js',
  'tests/e2e/flow.spec.js',
  'tests/e2e/tippzahl.spec.js',
  'tests/e2e/functions.spec.js',
  'tests/e2e/heimat.spec.js',
  'tests/e2e/tote-knoepfe.spec.js',
  'tests/e2e/dichte-waechter.spec.js',
  // Etage 1 des Test-Plans «1-8» (Noah 26.11.2026, «3a»): die Alltagswege laufen in jedem PR mit App-Code, denn ein Umbau
  // auf einer Seite bricht oft den Weg über mehrere Orte, und das zeigte sich sonst erst im Nachtlauf.
  'tests/e2e/alltagsweg-morgen.spec.js',
  'tests/e2e/alltagsweg-tag-planen.spec.js',
  'tests/e2e/alltagsweg-wi-gahts.spec.js',
  'tests/e2e/alltagsweg-auswerten.spec.js',
  'tests/e2e/alltagsweg-suchen.spec.js',
  'tests/e2e/alltagsweg-challenge.spec.js',
  'tests/e2e/alltagsweg-selbst-aendern.spec.js',
];
/** The quick stage of a «Schwer» PR adds no pages when they reach more specs than this (the label «voll» runs everything). */
export const MAX_SPECS = 250;
/**
 * A PR that is not «Schwer» runs at most about this many phone specs (about 3 parts of 20): the Kern, its own specs, the specs that import
 * what it changed, and the nearest others. Noah «1a» 07.12.2026: before, up to 250 specs (5 parts) and above that all 990.
 */
export const SMALL_MAX = 60;
/** A changed file that more specs than this import names no spec in particular (the German index, a helper of all specs). */
export const DIRECT_MAX = 25;
/** The words of the pages that load a changed file count only when there are at most this many such pages (a hub names none). */
export const MAX_PAGE_WORDS = 6;
/** At least this many neighbours join the Kern, the PR's own and the importing specs, whatever they already are. */
export const MIN_NEAR = 12;

/** Words of a path or name: «src/lib/med/PlaylistCard.svelte» → med, playlist, card; plural s cut, short and generic words dropped. */
const GENERIC = new Set(['src', 'lib', 'pages', 'page', 'svelte', 'js', 'mjs', 'spec', 'index', 'tests', 'test', 'e2e', 'the', 'und', 'ui', 'card', 'sheet', 'row', 'zeile', 'list', 'liste', 'view', 'main']);
export function wordsOf(text) {
  const out = new Set();
  for (const w of String(text).replace(/\.(?:svelte|spec\.js|js|mjs)$/g, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-zäöü]+/)) {
    const t = w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
    if (t.length >= 3 && !GENERIC.has(t)) out.add(t);
  }
  return out;
}

/**
 * The specs among `candidates` that lie nearest to the changed app files, best first. A spec scores for every word that its name or the
 * addresses it opens share with the changed files' paths; a word that nearly all candidates carry («flow») counts little, a rare one
 * («challenges») much (weight = ln(candidates / candidates with the word)). No word in common: score 0, kept in name order.
 */
export function rankNearest(candidates, changed, read = (f) => readFileSync(f, 'utf8'), pages = []) {
  // the changed files' own words weigh more than those of the pages that load them (a library file is about its page less than a page is)
  const want = new Map();
  for (const f of pages.slice(0, MAX_PAGE_WORDS)) for (const w of wordsOf(f)) want.set(w, 1);
  for (const f of changed) for (const w of wordsOf(f)) want.set(w, 2);
  const carry = candidates.map((f) => {
    let text = '';
    try { text = read(f); } catch { /* a spec that is gone has no addresses */ }
    const mine = wordsOf(f.slice(f.lastIndexOf('/') + 1));
    for (const seg of routesOf(text)) for (const w of wordsOf(seg)) mine.add(w);
    return { f, mine };
  });
  const df = new Map();
  for (const c of carry) for (const w of c.mine) df.set(w, (df.get(w) ?? 0) + 1);
  const n = candidates.length || 1;
  const scored = carry.map((c) => {
    let score = 0;
    for (const w of c.mine) if (want.has(w)) score += want.get(w) * Math.log(n / df.get(w));
    return { f: c.f, score };
  });
  return scored.sort((a, b) => b.score - a.score || a.f.localeCompare(b.f));
}

/** The nearest specs, at most `take`: those that share a word with the changed files first; a spec with no word in common only fills up to MIN_NEAR. */
export function nearest(candidates, changed, read, pages, take = MIN_NEAR) {
  const ranked = rankNearest(candidates, changed, read, pages);
  const near = ranked.filter((c) => c.score > 0).slice(0, take);
  return [...near, ...ranked.filter((c) => c.score <= 0).slice(0, Math.max(0, MIN_NEAR - near.length))].map((c) => c.f);
}

/**
 * The specs the changed app files touch, asked one file at a time: a file the map does not know (a start file, a new
 * file, a page without an address: `null`) adds nothing, but no longer cancels the specs of the PR's other files.
 * Returns the sorted, unique specs.
 */
export function mappedPerFile(code, map) {
  const out = new Set();
  for (const f of code) for (const spec of map([f]) ?? []) out.add(spec);
  return [...out].sort();
}
/** One phone part per this many specs (at most 3 parts since 29.12.2026, Noah «Auf drei Teile»): a PR with a few specs does not take 3 computers. */
export const SPECS_PER_PART = 20;

/** `map(changedAppFiles)` → the specs they touch, or null (= unknown). Without it app code is not decided yet ('all'). */
export function scope(files, map = null, everySpec = allSpecFiles, max = SMALL_MAX, read = undefined) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  if (!list.length) return { mode: 'all', specs: [], parts: 3 };
  // data, backup, sync, storage, api, build: the full check on every PR (Noah 22.11.2026 «a»); docs, news, German texts
  // and specs are judged by their own rules, whatever their names say
  const specs = list.filter((f) => SPEC.test(f));
  const rest = list.filter((f) => !SPEC.test(f) && !SAFE.some((re) => re.test(f)));
  if (rest.some((f) => HEAVY.some((re) => re.test(f)))) return { mode: 'all', specs: [], parts: 3 };
  if (!rest.length) return { mode: specs.length ? 'specs' : 'none', specs, parts: partsFor(specs) };
  const code = rest.filter((f) => APP_CODE.some((re) => re.test(f)));
  // something that is neither app code, a style, docs nor a spec: not understood, run everything
  if (rest.some((f) => !APP_CODE.some((re) => re.test(f)) && !VIEW.some((re) => re.test(f)))) return { mode: 'all', specs: [], parts: 3 };
  if (!map) return { mode: 'all', specs: [], parts: 3 }; // the caller builds the map and asks again
  // a start file or a file that ends nowhere adds nothing of its own (the Kern covers it); the other files of the PR still count
  const mapped = code.length ? mappedPerFile(code, map).filter((f) => !NOT_IN_PR.test(f)) : []; // what a PR never runs is not a neighbour
  const all = [...new Set([...CORE_SPECS, ...specs, ...mapped])].sort();
  if (all.length <= max) return { mode: 'specs', specs: all, parts: partsFor(all) };
  // too many (Noah «1a» 07.12.2026): the Kern, the PR's own specs and the specs that import what it changed always run, then the nearest
  // others up to `max` (at least MIN_NEAR); the night run covers the rest
  // a file nearly every spec imports (the German index, a helper of all specs) names no particular spec: it counts only when it is narrow
  const direct = map.direct ? code.flatMap((f) => { const d = map.direct([f]) ?? []; return d.length <= DIRECT_MAX ? d : []; }) : [];
  const must = new Set([...CORE_SPECS, ...specs, ...direct]);
  const others = mapped.filter((f) => !must.has(f));
  const take = Math.max(MIN_NEAR, max - must.size);
  const chosen = [...new Set([...must, ...nearest(others, code, read, map.pages ? map.pages(code) : [], take)])].sort();
  return { mode: 'specs', specs: chosen, parts: partsFor(chosen) };
}

/** Specs about data, backup, sync, the trash and import/export (by file name): the quick stage of a «Schwer» PR runs them. */
export const DATA_SPEC_NAME = /backup|sync|abgleich|import|export|storage|migrat|dexie|persist|snapshot|papierkorb|restore|daten|offline|(?:^|[-.])wartung|speicher|trash|geloescht/i;
/** Folders of tests/e2e that never run in a PR (playwright.config.js testIgnore). */
const NOT_IN_PR = /(?:^|\/)(?:gesamttest|nachtrundgang|live|tmp-durchklick|impeccable)(?:\/|$)/;

/** Every spec file of a PR run, as a path from the repository root (reads tests/e2e). */
export function allSpecFiles(dir = 'tests/e2e', read = (d) => readdirSync(d, { withFileTypes: true })) {
  const out = [];
  for (const e of read(dir)) {
    const path = `${dir}/${e.name}`;
    if (NOT_IN_PR.test(path)) continue;
    if (e.isDirectory()) out.push(...allSpecFiles(path, read));
    else if (SPEC.test(path)) out.push(path);
  }
  return out.sort();
}

/**
 * The quick stage of a «Schwer» PR: the Kern, the PR's own specs, the specs of the pages it changed (when the map knows
 * them) and the data specs by name. `map(changedAppFiles)` as in `scope`; `all` = the list of spec files to pick from.
 */
export function quickStage(files, map = null, all = allSpecFiles(), max = SMALL_MAX, read = undefined) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  const own = list.filter((f) => SPEC.test(f));
  const code = list.filter((f) => APP_CODE.some((re) => re.test(f)) && !SPEC.test(f));
  let mapped = map && code.length ? mappedPerFile(code, map) : [];
  if (mapped.length > MAX_SPECS) mapped = []; // the quick stage stays quick; the label «voll» runs everything
  const data = all.filter((f) => DATA_SPEC_NAME.test(f.slice(f.lastIndexOf('/') + 1)));
  const specs = [...new Set([...CORE_SPECS, ...own, ...mapped, ...data])].sort();
  if (specs.length <= max) return { mode: 'specs', specs, parts: partsFor(specs) };
  // Noah «1a» 07.12.2026: the quick stage of a «Schwer» PR is capped as well, the label «voll» runs everything at the end
  const direct = map?.direct ? code.flatMap((f) => { const d = map.direct([f]) ?? []; return d.length <= DIRECT_MAX ? d : []; }) : [];
  const must = new Set([...CORE_SPECS, ...own, ...data, ...direct]);
  const others = mapped.filter((f) => !must.has(f));
  const chosen = [...new Set([...must, ...nearest(others, code, read, map?.pages ? map.pages(code) : [], Math.max(MIN_NEAR, max - must.size))])].sort();
  return { mode: 'specs', specs: chosen, parts: partsFor(chosen) };
}

/**
 * Shared parts (Noah «1-8» 26.11.2026, step 5 of the test plan, thread «Tests schneller machen»): the side bar, the tabs, the page
 * head, the window system (sheet form, delete/rename/move sheets, the fixed foot) and the global styles are loaded by every
 * page. The map (scripts/ci-map.mjs) cannot narrow them, so until now such a PR ran the Kern alone, and the tests of OTHER
 * areas that hang on them went red only in the night run (the 20 red tests of 26.11.: PR 1759 side bar, PR 1762 fixed foot,
 * PR 1783 «Mehr dazu»). Now a change to one of these parts also runs the Wächter that look at every page and every window, and every
 * spec whose own text names what the part draws (`probe`, read from the spec files, no hand-kept list of specs).
 * A part that is renamed must be fixed here: tests/ci-scope.test.js checks that every pattern still matches a file.
 */
export const SHARED_PARTS = [
  {
    // «Zugeklappte Zeilen mit Pfeil» (Noah «Freigeben» 07.12.2026, B-01): the one folded row of the app; a change runs the Klappzeilen-Wächter
    name: 'klappzeile',
    files: [/^src\/lib\/ui\/KlappZeile\.svelte$/],
    probe: /klappzeilen/i,
  },
  {
    name: 'nav',
    files: [
      /^src\/lib\/nav\/(?:SideBar|PlaceTabs|PlaceBar|PlaceIcon|MiniBar|TabTitle|SkipLink|MeButton|HelpButton)\.svelte$/,
      /^src\/lib\/nav\/(?:seiten|tabtitle|tabinfo|zurueck|wege)(?:\.svelte)?\.js$/,
      /^src\/lib\/ui\/(?:PageHead|PathHead|Crumbs|Pfad)\.svelte$/,
    ],
    probe: /ptabs|\.side\b|minibar|crumbs|breadcrumb|PlaceTabs|SideBar|tabs:visible/i,
  },
  {
    name: 'fenster',
    files: [
      /^src\/lib\/ui\/(?:Form|DeleteSheet|GroupDeleteSheet|MoveSheet|PlanSheet|RenameSheet|ShiftSheet|ChallengeSheet|MainBar)\.svelte$/,
      /^src\/lib\/ui\/(?:daumen|fe-seiten|touch)\.css$/,
      /^src\/lib\/ui\/(?:backdrop|backclose)\.js$/,
      /^src\/lib\/flow\/\w+Sheet\.svelte$/,
    ],
    probe: /\.sheet\b|sheet-|daumen|form-foot/,
  },
  { name: 'stil', files: [/^src\/app\.css$/, /^src\/lib\/unterwegs\/handschuh\.css$/], probe: null },
];
/** The Wächter that look at every page and window: they run with every shared part. */
export const SHARED_WAECHTER = [
  'tests/e2e/fenster-nie-abgeschnitten.spec.js', 'tests/e2e/wege-waechter.spec.js', 'tests/e2e/a11y.spec.js',
  'tests/e2e/daumen.spec.js', 'tests/e2e/seitengroesse.spec.js', 'tests/e2e/bedienregeln.spec.js', 'tests/e2e/dichte-waechter.spec.js', 'tests/e2e/kopfleiste-breite.spec.js',
];

/**
 * The Handy-Wächter (Noah «Wächter 1a» 13.12.2026 15:00, `docs/decisions/buendeln-waechter-handy.md`): the width of the phone (live.spec.js with the
 * zoom to 130 %, look.spec.js), the density of the first screen (handy-dichte-waechter.spec.js) and the shared building blocks of every address
 * (bausteine-waechter.spec.js). Until 13.12. they ran only in the night run, and three PRs of that day turned `main` red because of it. Now
 * they run with EVERY PR that changes something visible, also a small one (an exception to «small PRs run few specs»); about 5 minutes more.
 */
export const HANDY_WAECHTER = [
  'tests/e2e/live.spec.js', 'tests/e2e/look.spec.js', 'tests/e2e/handy-dichte-waechter.spec.js', 'tests/e2e/bausteine-waechter.spec.js',
];
/** «Visible» = a file the person sees through: a page, a part, a style or a German text under src/. News lines, docs, tests and pictures of the news show nothing. */
const VISIBLE = [/^src\/(?:[\w.-]+\/)*[\w.-]+\.(?:svelte|css|js)$/];
const NOT_VISIBLE = [/^src\/lib\/news\//, /^src\/lib\/i18n\/de\/(?:index|auto\.gen)\.js$/, /\.(?:test|spec)\.js$/];
/** The Handy-Wächter a PR asks for: all four when one changed file is visible, else none (`all` = the spec files a PR run can pick from). */
export function handySpecs(files, all = allSpecFiles()) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  const visible = list.some((f) => VISIBLE.some((re) => re.test(f)) && !NOT_VISIBLE.some((re) => re.test(f)));
  return { specs: visible ? HANDY_WAECHTER.filter((f) => all.includes(f)) : [] };
}
/** Shared parts and Handy-Wächter together (what a PR adds after the normal selection, and what the update check looks at). */
export function extraSpecs(files, all = allSpecFiles(), read, helpers) {
  const shared = sharedSpecs(files, all, read, helpers);
  return { ...shared, specs: [...new Set([...shared.specs, ...handySpecs(files, all).specs])].sort() };
}

/** A helper imported by more specs than this is not a narrow link (settle.js, clock.js are in nearly every spec). */
export const HELPER_MAX = 60;

/** The helper files of tests/e2e (a locator kept in one place, like placetab.js), not specs. */
function helperFiles(dir = 'tests/e2e') {
  return readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && /\.js$/.test(e.name) && !SPEC.test(`${dir}/${e.name}`)).map((e) => `${dir}/${e.name}`);
}

/**
 * The shared parts a PR changes, and the extra specs they ask for (`all` = the spec files a PR run can pick from).
 * A spec counts when its own text matches the probe, or when it imports a helper (`./placetab.js`) whose text does: the
 * tabs of the side bar are looked up in one helper, and the five red tests of PR 1759 reached them only through it.
 */
export function sharedSpecs(files, all = allSpecFiles(), read = (f) => readFileSync(f, 'utf8'), helpers = helperFiles()) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  const hit = SHARED_PARTS.filter((p) => list.some((f) => p.files.some((re) => re.test(f))));
  if (!hit.length) return { parts: [], specs: [] };
  const specs = new Set(SHARED_WAECHTER.filter((f) => all.includes(f)));
  for (const p of hit) {
    if (!p.probe) continue;
    const names = helpers.filter((h) => p.probe.test(read(h))).map((h) => h.slice(h.lastIndexOf('/') + 1));
    const texts = new Map(all.map((f) => [f, read(f)]));
    const uses = (text, h) => text.includes(`'./${h}'`) || text.includes(`"./${h}"`);
    // a helper that most specs import (settle.js) cannot narrow anything: it is left out
    const viaHelper = names.filter((h) => [...texts.values()].filter((t) => uses(t, h)).length <= HELPER_MAX);
    for (const [f, text] of texts) if (p.probe.test(text) || viaHelper.some((h) => uses(text, h))) specs.add(f);
  }
  return { parts: hit.map((p) => p.name), specs: [...specs].sort() };
}

/**
 * After an update (Noah 05.12.2026): the specs a scoped PR must run again. `r` = the normal result of `scope` for the PR
 * (mode specs, its specs including the shared ones), `delta` = the files main changed since the head that was green,
 * `map` as in `scope`, `shared(files)` = `sharedSpecs`. A spec of the PR can only change its result when a file it loads
 * changed in main, so the PR's specs are cut to those the delta touches; the Kern stays when the delta has app code or styles
 * (same trust as for a normal PR: a start file brings the Kern). Docs, news, German texts and unit tests in the delta
 * run nothing. Heavy or not understood files in the delta, and a PR that is not scoped: the normal run (`update: 'no'`).
 */
// the baselines of the guard tests (tests/dichte-basis.json …) are read by the Wächter of the Kern: main changing one brings the Kern
const KERN_FILES = [/^tests\/[\w.-]+\.json$/];
export function afterUpdate(r, delta, map, shared = () => ({ specs: [] })) {
  if (r.mode !== 'specs') return { ...r, update: 'no', why: 'the PR is not scoped (docs only or everything runs)' };
  const all = delta.map((f) => f.trim()).filter(Boolean);
  if (!all.length) return { mode: 'none', specs: [], parts: 1, update: 'yes', why: 'main brought nothing new' };
  const kern = all.some((f) => KERN_FILES.some((re) => re.test(f)));
  const list = all.filter((f) => !KERN_FILES.some((re) => re.test(f)));
  // no cap on the number of specs: cut to the PR's own specs below, «everything» would be no gain here
  const d = scope(list, map, undefined, Infinity);
  if (d.mode === 'all') return { ...r, update: 'no', why: 'main brought heavy or not understood files' };
  const touched = new Set([...d.specs, ...shared(list).specs, ...(kern ? CORE_SPECS : [])]);
  const specs = r.specs.filter((f) => touched.has(f));
  return { mode: specs.length ? 'specs' : 'none', specs, parts: partsFor(specs), update: 'yes', why: `${specs.length} of ${r.specs.length} specs touched by main` };
}

/**
 * The files main changed since the PR head that was green, or why this is no pure update (then the normal run).
 * `git(args, input?)` → stdout; `green(sha)` → true when «e2e (phone)» ran green on that commit.
 * A pure update = the PR's own change (diff against its fork point, patch id) is the same before and after the push.
 */
export async function updateDelta({ base, before, after, git, green }) {
  if (!before || !after || /^0+$/.test(before)) return { why: 'no earlier head (first push)' };
  const has = (sha) => { try { git(['cat-file', '-e', `${sha}^{commit}`]); return true; } catch { return false; } };
  if (!has(before)) { try { git(['fetch', '--no-tags', 'origin', before]); } catch { /* handled below */ } }
  if (!has(before) || !has(after)) return { why: 'the earlier head is not available' };
  const origin = `origin/${base}`;
  const oldBase = git(['merge-base', before, origin]).trim();
  const newBase = git(['merge-base', after, origin]).trim();
  const own = (from, to) => git(['patch-id', '--stable'], git(['diff', '--binary', '-U0', from, to])).split(/\s/)[0];
  if (own(oldBase, before) !== own(newBase, after)) return { why: 'the PR itself changed with this push' };
  if (!(await green(before))) return { why: 'e2e (phone) was not green on the earlier head' };
  return { delta: git(['diff', '--name-only', '--no-renames', oldBase, origin]).split('\n').map((f) => f.trim()).filter(Boolean) };
}

/** True when «e2e (phone)» has a finished green run on the commit (GitHub check runs; needs `checks: read`). */
export async function phoneGreen(sha, { repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN, fetchJson } = {}) {
  if (!repo || !token) return false;
  const get = fetchJson ?? (async (url) => (await fetch(url, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } })).json());
  const res = await get(`https://api.github.com/repos/${repo}/commits/${sha}/check-runs?per_page=100`);
  const runs = (res.check_runs ?? []).filter((c) => c.name === 'e2e (phone)');
  runs.sort((a, b) => String(b.started_at).localeCompare(String(a.started_at))); // the newest run counts
  return runs[0]?.status === 'completed' && runs[0]?.conclusion === 'success';
}

export const partsFor = (specs) => Math.min(3, Math.max(1, Math.ceil(specs.length / SPECS_PER_PART)));

// «Ausprobieren» (tests/e2e/ausprobieren.spec.js) taps every line of «Was ist neu»; that grows with every PR
// (555 lines took 10 minutes). Noah 03.11.2026 «1a»: a PR taps only the lines of its own news files, the night
// run (volle-pruefung.yml) taps them all. Changes to what the lines run on (the update list, the go-map, the
// Ausprobieren code, the test helpers, the news pages) tap the newest 200 lines and their own (since 25.11.2026, see below).
const NEWS_FILE = /^src\/lib\/news\/([a-z0-9][a-z0-9-]*\.js)$/;
const NEWS_MACHINERY = [
  /^src\/lib\/whatsnew\.js$/, /^src\/lib\/know\//, /^src\/lib\/news\/(?!(?:[a-z0-9][a-z0-9-]*\.js)$)/,
  /^src\/pages\/WasNeu\.svelte$/, /^src\/lib\/home\/NewsTile\.svelte$/,
  /^tests\/e2e\/(?:ausprobieren\.spec|clock|settle)\.js$/, /^tests\/e2e\/gesamttest\/lib\.js$/,
];

// 24.11.2026 (Noah «a» on the card of 25.11.2026 01:03, thread «Tests schneller machen»): when a PR changes the machinery, it
// no longer taps ALL ~1400 lines (85 tests, an hour of work: PR 1640 ran into the time limit of part 1 three times) but the
// newest NEWEST_LINES lines plus the lines of its own news files; the night run still taps every line (it is the safety net).
// This changes Noah's rule of 03.11.2026 («when the machinery changes, all lines»).
export const NEWEST_LINES = 200;

/** 'all' (nothing known), or the words «Ausprobieren» works from in a PR: the news files whose lines it taps, and
 *  `newest:N` (the newest N lines) when the machinery changed; '' = none. */
export function newsScope(files, exists = () => true) {
  const list = files.map((f) => f.trim()).filter(Boolean);
  if (!list.length) return 'all';
  const own = list.map((f) => NEWS_FILE.exec(f)?.[1]).filter((n) => n && exists(`src/lib/news/${n}`));
  if (list.some((f) => NEWS_MACHINERY.some((re) => re.test(f)))) return [`newest:${NEWEST_LINES}`, ...own].join(' ');
  return own.join(' ');
}

if (process.argv[1] && process.argv[1].endsWith('ci-scope.mjs')) {
  const base = process.argv[2];
  const voll = process.argv.includes('--voll'); // the label «voll» is on the PR: a Schwer PR runs everything
  const out = execFileSync('git', ['diff', '--name-only', `origin/${base}...HEAD`], { encoding: 'utf8' });
  // the graph is built only when app code changed (about a second)
  const lines = out.split('\n');
  let r = scope(lines);
  let graph = null;
  const map = async () => {
    if (!graph) {
      const { buildGraph, specsFor, directSpecs, pagesReaching } = await import('./ci-map.mjs');
      const g = buildGraph('.');
      graph = (changed) => specsFor(changed, g);
      graph.direct = (changed) => directSpecs(changed, g); // the specs that import the changed files (the nearest ones)
      graph.pages = (changed) => pagesReaching(changed, g); // the pages that load them (their names tell what the file is about)
    }
    return graph;
  };
  if (r.mode === 'all' && lines.some((f) => f.trim())) r = scope(lines, await map());
  // «Schwer»: still everything after the map had its say (data, backup, sync, api/, build files, not understood)
  const schwer = r.mode === 'all';
  if (schwer && !voll) r = quickStage(lines, await map());
  // a shared part (side bar, window system, styles) also runs the Wächter and the specs that name what it draws (not when everything runs)
  // The Handy-Wächter (Noah «Wächter 1a» 13.12.2026) join in the same way, also a PR that would run nothing and a small one.
  const shared = r.mode === 'specs' || r.mode === 'none' ? extraSpecs(lines) : { parts: [], specs: [] };
  if (shared.specs.length) {
    const merged = [...new Set([...r.specs, ...shared.specs])].sort();
    r = { ...r, mode: 'specs', specs: merged, parts: partsFor(merged) };
  }
  // after an update (push with --before/--after): only what main's news touches (Noah 05.12.2026)
  const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  let update = { update: 'no', why: 'not an update push' };
  if (arg('before') && !schwer && r.mode === 'specs') {
    const git = (args, input) => execFileSync('git', args, { encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024 });
    const u = await updateDelta({ base, before: arg('before'), after: arg('after'), git, green: phoneGreen }).catch((e) => ({ why: `check failed: ${String(e.message).split('\n')[0]}` }));
    if (u.delta) {
      const a = afterUpdate(r, u.delta, await map(), extraSpecs);
      r = { mode: a.mode, specs: a.specs, parts: a.parts };
      update = { update: a.update, why: a.why };
    } else update = { update: 'no', why: u.why };
  }
  const specs = r.specs.filter((f) => existsSync(f)); // a spec deleted in the PR is not run
  console.log(`mode=${r.mode === 'specs' && !specs.length ? 'none' : r.mode}`);
  console.log(`specs=${specs.join(' ')}`);
  console.log(`parts=${r.parts}`);
  console.log(`news=${newsScope(lines, existsSync)}`);
  console.log(`shared=${shared.parts.join(',')}`);
  console.log(`update=${update.update}`); // yes: only the part main's news touches (see afterUpdate)
  console.log(`update_why=${update.why.replace(/[\r\n]+/g, ' ')}`);
  console.log(`schwer=${schwer ? 'yes' : 'no'}`); // yes: «e2e (phone)» is green only with the label «voll» and its full run
}
