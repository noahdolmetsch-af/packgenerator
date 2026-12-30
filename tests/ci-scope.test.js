import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scope, mappedPerFile, newsScope, NEWEST_LINES, partsFor, quickStage, allSpecFiles, DATA_SPEC_NAME, CORE_SPECS, MAX_SPECS, SMALL_MAX, MIN_NEAR, DIRECT_MAX, wordsOf, nearest, rankNearest, SHARED_PARTS, SHARED_WAECHTER, HELPER_MAX, sharedSpecs, HANDY_WAECHTER, handySpecs, extraSpecs, afterUpdate, updateDelta, phoneGreen } from '../scripts/ci-scope.mjs';

describe('ci-scope: which phone tests a PR needs', () => {
  it('docs and news only: no phone tests', () => {
    expect(scope(['docs/releases/x.md', 'src/lib/news/x.js']).mode).toBe('none');
  });
  it('whole spec files: only these specs', () => {
    const r = scope(['tests/e2e/pruefaelle-packliste.spec.js', 'docs/releases/x.md', 'tests/e2e/gesamttest/scenarios.spec.js']);
    expect(r).toEqual({ mode: 'specs', specs: ['tests/e2e/pruefaelle-packliste.spec.js', 'tests/e2e/gesamttest/scenarios.spec.js'], parts: 1 });
  });
  it('shared helpers or app code without a map: not decided yet (the caller builds the map and asks again)', () => {
    expect(scope(['tests/e2e/clock.js']).mode).toBe('all');
    expect(scope(['tests/e2e/gesamttest/lib.js', 'tests/e2e/pruefaelle-packliste.spec.js']).mode).toBe('all');
    expect(scope(['src/pages/Home.svelte', 'docs/releases/x.md']).mode).toBe('all');
    expect(scope(['.github/workflows/deploy.yml']).mode).toBe('all');
  });
  it('no files known: everything', () => {
    expect(scope([]).mode).toBe('all');
  });
  it('German text files alone: no phone tests; the files that wire them: everything', () => {
    expect(scope(['src/lib/i18n/de/pack.js', 'docs/releases/x.md']).mode).toBe('none');
    expect(scope(['src/lib/i18n/de/index.js']).mode).toBe('all');
    expect(scope(['src/lib/i18n/de/auto.gen.js']).mode).toBe('all');
  });
});

describe('ci-scope: app code with the map (Noah 05.11.2026 «3a ja»)', () => {
  it('the mapped specs, the PR\'s own specs and the Kern, sorted and once', () => {
    const r = scope(['src/pages/Lend.svelte', 'tests/e2e/own.spec.js', 'src/lib/i18n/de/lend.js'], () => ['tests/e2e/paket-h.spec.js', 'tests/e2e/guard.spec.js']);
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...new Set([...CORE_SPECS, 'tests/e2e/own.spec.js', 'tests/e2e/paket-h.spec.js'])].sort());
  });
  it('the map says unknown (null), e.g. a start file: the quick check, the Kern alone (Noah 22.11.2026 «a»)', () => {
    const r = scope(['src/lib/home/rows.js'], () => null);
    expect(r).toEqual({ mode: 'specs', specs: [...CORE_SPECS].sort(), parts: 1 });
  });
  it('a style is a view: the Kern alone, the map is not asked about it', () => {
    let asked = false;
    const r = scope(['src/app.css'], () => { asked = true; return []; });
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...CORE_SPECS].sort());
    expect(asked).toBe(false);
  });
  it('a config, build or workflow file, an asset or something not understood: everything, the map is not asked', () => {
    let asked = false;
    const map = () => { asked = true; return []; };
    for (const f of ['package.json', 'vite.config.js', '.github/workflows/deploy.yml', 'public/x.png', 'index.html', 'scripts/news.mjs', 'tools/x.py']) expect(scope([f], map).mode, f).toBe('all');
    expect(scope(['src/pages/Lend.svelte', 'vite.config.js'], map).mode).toBe('all');
    expect(asked).toBe(false);
  });
  it('a picture of «Was ist neu» (public/news/…) is safe like the news file; everything else in public/ stays «Schwer»', () => {
    const map = () => { throw new Error('the map is not asked'); };
    expect(scope(['public/news/dein-stand/1-vorher.webp', 'public/news/dein-stand/1-nachher.webp', 'src/lib/news/dein-stand.js', 'docs/releases/dein-stand.md'], map).mode).toBe('none');
    expect(scope(['public/news/draussen-abhaken-vorher.webp'], map).mode).toBe('none');
    for (const f of ['public/news/x/run.js', 'public/news/x/sw.js', 'public/offline-map-sw.js', 'public/icons/a.png', 'public/fonts/a.woff2', 'public/news/../x.png']) expect(scope([f], () => []).mode, f).toBe('all');
    expect(scope(['public/news/x/1.webp', 'public/push-sw.js'], () => []).mode).toBe('all');
  });
  it('a shared test helper is app code for the map (it reaches the specs that import it)', () => {
    expect(scope(['tests/e2e/clock.js'], () => ['tests/e2e/a.spec.js']).mode).toBe('specs');
  });
  it('up to SMALL_MAX specs (the Kern included) run as they are: the map decides, nothing is cut (Noah «1a» 07.12.2026)', () => {
    const few = Array.from({ length: SMALL_MAX - CORE_SPECS.length }, (_, i) => `tests/e2e/s${i}.spec.js`);
    const r = scope(['src/pages/Lend.svelte'], () => few, () => { throw new Error('not asked'); });
    expect(r.specs).toEqual([...new Set([...few, ...CORE_SPECS])].sort());
    expect(r.specs.length).toBe(SMALL_MAX);
  });
  it('more than SMALL_MAX: no longer every spec; the Kern, the PR\'s own specs, the specs that import the file and the nearest others run, the rest waits for the night run', () => {
    const many = Array.from({ length: 400 }, (_, i) => `tests/e2e/s${i}.spec.js`);
    const map = () => many;
    map.direct = () => ['tests/e2e/s7.spec.js'];
    const r = scope(['src/pages/Lend.svelte', 'tests/e2e/own.spec.js'], map, () => { throw new Error('everything is not run any more'); }, SMALL_MAX, () => '');
    expect(r.mode).toBe('specs');
    for (const f of [...CORE_SPECS, 'tests/e2e/own.spec.js', 'tests/e2e/s7.spec.js']) expect(r.specs, f).toContain(f);
    expect(r.specs.length).toBeLessThanOrEqual(SMALL_MAX);
    expect(r.specs.length).toBeGreaterThan(CORE_SPECS.length + 2);
    expect(r.parts).toBeLessThanOrEqual(3);
    expect(r.specs).toEqual([...r.specs].sort());
  });
  it('a file that very many specs import names no spec in particular: it does not fill the run (the German index, a helper of all specs)', () => {
    const many = Array.from({ length: 400 }, (_, i) => `tests/e2e/s${i}.spec.js`);
    const map = () => many;
    map.direct = () => many.slice(0, DIRECT_MAX + 1);
    const r = scope(['src/lib/i18n/de/index.js'], map, undefined, SMALL_MAX, () => '');
    expect(r.specs.length).toBeLessThanOrEqual(CORE_SPECS.length + MIN_NEAR);
  });
  it('the Kern and a PR\'s own specs always stay, even when they alone fill the budget', () => {
    const own = Array.from({ length: 70 }, (_, i) => `tests/e2e/own${i}.spec.js`);
    const many = Array.from({ length: 300 }, (_, i) => `tests/e2e/s${i}.spec.js`);
    const r = scope(['src/pages/Lend.svelte', ...own], () => many, undefined, SMALL_MAX, () => '');
    for (const f of [...CORE_SPECS, ...own]) expect(r.specs).toContain(f);
  });
  it('a spec that a PR never runs (gesamttest, night walk, impeccable, probes) is not a neighbour', () => {
    const r = scope(['src/pages/Lend.svelte'], () => [...Array.from({ length: 100 }, (_, i) => `tests/e2e/s${i}.spec.js`), 'tests/e2e/tmp-durchklick/a.spec.js', 'tests/e2e/impeccable/b.spec.js'], undefined, SMALL_MAX, () => '');
    expect(r.specs.some((f) => /tmp-durchklick|impeccable/.test(f))).toBe(false);
  });
  it('a start file (the map says null for it) no longer cancels the specs of the PR\'s other files (PR 1904, Noah 30.11.2026)', () => {
    const map = (changed) => (changed[0] === 'src/pages/Home.svelte' ? null : ['tests/e2e/v0490.spec.js', 'tests/e2e/trips-0301.spec.js']);
    const r = scope(['src/pages/Home.svelte', 'src/lib/trips/PastTrips.svelte'], map);
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...new Set([...CORE_SPECS, 'tests/e2e/trips-0301.spec.js', 'tests/e2e/v0490.spec.js'])].sort());
  });
  it('mappedPerFile asks one file at a time, skips null and returns each spec once, sorted', () => {
    const asked = [];
    const map = (changed) => { asked.push(changed); return changed[0] === 'a.js' ? ['y.spec.js', 'x.spec.js'] : changed[0] === 'b.js' ? null : ['x.spec.js']; };
    expect(mappedPerFile(['a.js', 'b.js', 'c.js'], map)).toEqual(['x.spec.js', 'y.spec.js']);
    expect(asked).toEqual([['a.js'], ['b.js'], ['c.js']]);
  });
  it('parts: one per 20 specs, 1 to 3', () => {
    expect(partsFor(['a'])).toBe(1);
    expect(partsFor(Array(21).fill('a'))).toBe(2);
    expect(partsFor(Array(60).fill('a'))).toBe(3);
    expect(partsFor(Array(250).fill('a'))).toBe(3);
  });
});

describe('ci-scope: the nearest specs of a big page (Noah «1a» 07.12.2026)', () => {
  it('wordsOf: paths and names in words, camel case split, plural cut, short and generic words dropped', () => {
    expect([...wordsOf('src/lib/med/PlaylistCard.svelte')].sort()).toEqual(['med', 'playlist']);
    expect([...wordsOf('meditation-challenge-auto.spec.js')].sort()).toEqual(['auto', 'challenge', 'meditation']);
    expect([...wordsOf('src/pages/flow/Challenges.svelte')].sort()).toEqual(['challenge', 'flow']);
    expect(wordsOf('src/lib/ui/x.js').size).toBe(0);
  });
  const texts = {
    'tests/e2e/challenges.spec.js': "await page.goto('/#/flow/challenges');",
    'tests/e2e/alltag.spec.js': "await page.goto('/#/flow/aktiv');",
    'tests/e2e/ziele.spec.js': "await page.goto('/#/flow/ziele');",
    'tests/e2e/meditation-challenge.spec.js': "await page.goto('/#/flow/meditation');",
    'tests/e2e/zeit.spec.js': "await page.goto('/#/flow/aktiv');",
  };
  const read = (f) => texts[f] ?? '';
  const candidates = Object.keys(texts);
  it('a spec that shares a word with the changed file comes first; a word all of them carry («flow») counts little', () => {
    const r = rankNearest(candidates, ['src/pages/flow/Challenges.svelte'], read);
    expect(r.map((c) => c.f).slice(0, 2)).toEqual(['tests/e2e/challenges.spec.js', 'tests/e2e/meditation-challenge.spec.js']);
    expect(r[0].score).toBeGreaterThanOrEqual(r[1].score);
    expect(r[1].score).toBeGreaterThan(0);
    expect(r.at(-1).score).toBe(0);
  });
  it('the words of the pages that load a library file help when the file itself names no spec', () => {
    const r = nearest(candidates, ['src/lib/outdoor.js'], read, ['src/pages/flow/Ziele.svelte'], 1);
    expect(r[0]).toBe('tests/e2e/ziele.spec.js');
  });
  it('only specs with a word in common are taken up to `take`; with none the fill stays at MIN_NEAR, in name order', () => {
    const many = Array.from({ length: 80 }, (_, i) => `tests/e2e/z${String(i).padStart(2, '0')}.spec.js`);
    const r = nearest(many, ['src/lib/outdoor.js'], () => '', [], 40);
    expect(r).toEqual(many.slice(0, MIN_NEAR));
  });
  it('is deterministic: the same files give the same specs, whatever the order of the candidates', () => {
    const a = nearest(candidates, ['src/pages/flow/Challenges.svelte'], read, [], 3);
    const b = nearest([...candidates].reverse(), ['src/pages/flow/Challenges.svelte'], read, [], 3);
    expect(a).toEqual(b);
  });
});

describe('ci-scope: data, backup, sync, storage and api are checked in full on every PR (Noah 22.11.2026 «a»)', () => {
  const map = () => ['tests/e2e/a.spec.js'];
  it('the full check, the map is not used', () => {
    for (const f of ['api/booking.js', 'api/_lib/push.js', 'src/lib/db.js', 'src/lib/alltagdb.js', 'src/lib/backup.js', 'src/lib/backupcrypt.js',
      'src/lib/folderBackup.js', 'src/lib/stravasync.js', 'src/lib/sync/engine.js', 'src/lib/maintenance/snapshots.js', 'src/lib/importstep2.js',
      'src/lib/fitbitexport.js', 'src/lib/booking/client.js', 'src/pages/Backup.svelte'])
      expect(scope([f], map).mode, f).toBe('all');
    expect(scope(['src/pages/Lend.svelte', 'src/lib/db.js'], map).mode).toBe('all');
  });
  it('a word with db or sync only inside it, in a view: the full check, the safe side', () => {
    expect(scope(['src/lib/async-menu.js'], map).mode).toBe('all');
  });
  it('docs, news and German texts with such a word in the name are still light', () => {
    expect(scope(['docs/releases/backup-hinweis.md', 'src/lib/news/sync-x.js', 'src/lib/i18n/de/backup.js']).mode).toBe('none');
  });
  it('a spec about backup alone runs only that spec', () => {
    expect(scope(['tests/e2e/backup.spec.js']).specs).toEqual(['tests/e2e/backup.spec.js']);
  });
  it('a small view PR is the quick check: the Kern, the mapped specs and its own specs', () => {
    const r = scope(['src/pages/Lend.svelte', 'src/lib/i18n/de/lend.js'], () => ['tests/e2e/lend.spec.js']);
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...new Set([...CORE_SPECS, 'tests/e2e/lend.spec.js'])].sort());
    expect(r.parts).toBe(1);
  });
});

describe('ci-scope: which news lines «Ausprobieren» taps in a PR', () => {
  const has = () => true;
  it('only the lines of the PR\'s own news files', () => {
    expect(newsScope(['src/lib/news/a-b.js', 'src/pages/Bikes.svelte', 'src/lib/news/c.js'], has)).toBe('a-b.js c.js');
  });
  it('no news file: none', () => {
    expect(newsScope(['src/pages/Bikes.svelte', 'docs/releases/x.md'], has)).toBe('');
  });
  it('a deleted news file is left out', () => {
    expect(newsScope(['src/lib/news/gone.js'], () => false)).toBe('');
  });
  it('the update list, the go-map, the Ausprobieren code and the helpers: the newest 200 lines plus the own ones (Noah «a» 25.11.2026)', () => {
    expect(NEWEST_LINES).toBe(200);
    for (const f of ['src/lib/whatsnew.js', 'src/lib/know/newsgo-map.js', 'src/lib/know/spot.js', 'src/lib/news/README.md', 'src/pages/WasNeu.svelte', 'tests/e2e/ausprobieren.spec.js', 'tests/e2e/clock.js', 'tests/e2e/gesamttest/lib.js'])
      expect(newsScope(['src/lib/news/x.js', f], has), f).toBe('newest:200 x.js');
    // without an own news file only the newest lines
    expect(newsScope(['src/lib/know/heimat.js'], has)).toBe('newest:200');
  });
  it('no files known: all lines', () => {
    expect(newsScope([], has)).toBe('all');
  });
});

describe('ci-scope: the app-wide Wächter run with every PR that changes app code (Noah 21.11.2026 «d plus b»)', () => {
  it('the Kern holds the guards that check the whole app, and each file exists', () => {
    for (const f of ['guard', 'flow', 'tippzahl', 'functions', 'heimat', 'tote-knoepfe']) expect(CORE_SPECS).toContain(`tests/e2e/${f}.spec.js`);
    for (const f of CORE_SPECS) expect(existsSync(new URL(`../${f}`, import.meta.url)), f).toBe(true);
  });
  it('the Kern holds every «alltagsweg-» spec of the app (Etage 1, Test-Plan Schritt 5)', () => {
    const ways = readdirSync(new URL('./e2e/', import.meta.url)).filter((n) => /^alltagsweg-.+\.spec\.js$/.test(n)).map((n) => `tests/e2e/${n}`);
    expect(ways.length).toBeGreaterThanOrEqual(7);
    for (const f of ways) expect(CORE_SPECS, f).toContain(f);
  });
  it('a PR that touches one small page still runs them', () => {
    const r = scope(['src/pages/Lend.svelte'], () => ['tests/e2e/paket-h.spec.js']);
    expect(r.mode).toBe('specs');
    for (const f of CORE_SPECS) expect(r.specs).toContain(f);
  });
});

describe('ci-scope: the quick stage of a «Schwer» PR (Noah 24.11.2026 «a»)', () => {
  const all = ['tests/e2e/backupzeile.spec.js', 'tests/e2e/sync-hinweis.spec.js', 'tests/e2e/erwartung.spec.js', 'tests/e2e/pruefaelle-packliste.spec.js', 'tests/e2e/zuletzt-geloescht.spec.js'];
  it('the Kern, the data specs by name, sorted and once; a spec about «Erwartung» is no data spec', () => {
    const r = quickStage(['src/lib/db.js'], null, all);
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...new Set([...CORE_SPECS, 'tests/e2e/backupzeile.spec.js', 'tests/e2e/sync-hinweis.spec.js', 'tests/e2e/zuletzt-geloescht.spec.js'])].sort());
    expect(DATA_SPEC_NAME.test('erwartung.spec.js')).toBe(false);
    expect(DATA_SPEC_NAME.test('app-wartung.spec.js')).toBe(true);
  });
  it('adds the PR\'s own specs and the specs of the changed pages when the map knows them', () => {
    const r = quickStage(['src/lib/db.js', 'src/pages/Lend.svelte', 'tests/e2e/own.spec.js'], (changed) => (changed.includes('src/pages/Lend.svelte') ? ['tests/e2e/lend.spec.js'] : []), all);
    for (const f of ['tests/e2e/own.spec.js', 'tests/e2e/lend.spec.js', ...CORE_SPECS]) expect(r.specs).toContain(f);
  });
  it('a file every spec reaches (more than MAX_SPECS) adds nothing', () => {
    const many = Array.from({ length: MAX_SPECS + 1 }, (_, i) => `tests/e2e/s${i}.spec.js`);
    expect(quickStage(['src/lib/db.js'], () => many, []).specs).toEqual([...CORE_SPECS].sort());
  });
  it('is capped like a small PR: the Kern, its own, the data and the importing specs stay, the nearest others fill up to SMALL_MAX (Noah «1a» 07.12.2026)', () => {
    const data = Array.from({ length: 20 }, (_, i) => `tests/e2e/backup-${i}.spec.js`);
    const pages = Array.from({ length: 200 }, (_, i) => `tests/e2e/lend-${i}.spec.js`);
    const map = () => pages;
    map.direct = () => [];
    const r = quickStage(['src/lib/db.js', 'src/pages/Lend.svelte', 'tests/e2e/own.spec.js'], map, [...data, ...pages], SMALL_MAX, () => '');
    for (const f of [...CORE_SPECS, ...data, 'tests/e2e/own.spec.js']) expect(r.specs).toContain(f);
    expect(r.specs.length).toBeLessThanOrEqual(CORE_SPECS.length + data.length + 1 + MIN_NEAR);
    expect(r.specs.length).toBeGreaterThan(CORE_SPECS.length + data.length);
  });
  it('is smaller than everything, and every file of it exists', () => {
    const real = allSpecFiles();
    expect(real.length).toBeGreaterThan(300);
    const r = quickStage(['package.json'], null, real);
    expect(r.specs.length).toBeLessThan(60);
    for (const f of r.specs) expect(existsSync(new URL(`../${f}`, import.meta.url)), f).toBe(true);
  });
  it('allSpecFiles leaves out what a PR never runs (Gesamttest, night walk, live, probes)', () => {
    for (const f of allSpecFiles()) expect(f).not.toMatch(/gesamttest|nachtrundgang|\/live\/|tmp-durchklick/);
  });
});

describe('ci-scope: shared parts run the Wächter and the specs that hang on them (Noah «1-8» 26.11.2026, step 5)', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const src = walk('src');
  it('every pattern still matches a file of the app (a renamed part must be fixed here), and every Wächter exists', () => {
    for (const part of SHARED_PARTS) for (const re of part.files) expect(src.some((f) => re.test(f)), `${part.name}: ${re}`).toBe(true);
    for (const f of SHARED_WAECHTER) expect(existsSync(f), f).toBe(true);
  });
  it('an ordinary file adds nothing', () => {
    expect(sharedSpecs(['src/lib/ui/Fold.svelte', 'src/pages/Lend.svelte'], ['tests/e2e/a11y.spec.js'], () => '', [])).toEqual({ parts: [], specs: [] });
  });
  it('a shared part adds the Wächter and the specs whose text, or whose narrow helper, names what it draws', () => {
    const files = {
      'tests/e2e/a11y.spec.js': '', 'tests/e2e/daumen.spec.js': '', 'tests/e2e/own-tabs.spec.js': "page.locator('nav.ptabs')",
      'tests/e2e/via-helper.spec.js': "import { TABS } from './placetab.js';", 'tests/e2e/via-wide.spec.js': "import { ready } from './settle.js';",
      'tests/e2e/unrelated.spec.js': "page.goto('#/pack')", 'tests/e2e/placetab.js': 'nav.ptabs:visible', 'tests/e2e/settle.js': '.side .tabs',
    };
    const all = Object.keys(files).filter((f) => f.endsWith('.spec.js'));
    // settle.js is imported by more specs than HELPER_MAX: not a narrow link
    const wide = Object.fromEntries(Array.from({ length: HELPER_MAX + 1 }, (_, i) => [`tests/e2e/w${i}.spec.js`, "import './settle.js'"]));
    const read = (f) => files[f] ?? wide[f];
    const r = sharedSpecs(['src/lib/nav/SideBar.svelte'], [...all, ...Object.keys(wide)], read, ['tests/e2e/placetab.js', 'tests/e2e/settle.js']);
    expect(r.parts).toEqual(['nav']);
    expect(r.specs).toContain('tests/e2e/own-tabs.spec.js');
    expect(r.specs).toContain('tests/e2e/via-helper.spec.js');
    expect(r.specs).toContain('tests/e2e/a11y.spec.js');
    expect(r.specs).not.toContain('tests/e2e/unrelated.spec.js');
    expect(r.specs).not.toContain('tests/e2e/via-wide.spec.js');
  });
  it('the global styles run the Wächter only', () => {
    const r = sharedSpecs(['src/app.css'], ['tests/e2e/a11y.spec.js', 'tests/e2e/x.spec.js'], () => '.side', []);
    expect(r).toEqual({ parts: ['stil'], specs: ['tests/e2e/a11y.spec.js'] });
  });
  it('the PRs of the red night of 26.11. would have run their dependents (side bar: 1759; window foot: 1762)', () => {
    const nav = sharedSpecs(['src/lib/nav/SideBar.svelte']).specs;
    for (const n of ['ausstattung', 'taschen-setups', 'setup-rig', 'velos-material-bereich', 'kopfleiste-hell', 'bedienregeln']) expect(nav, n).toContain(`tests/e2e/${n}.spec.js`);
    const win = sharedSpecs(['src/lib/ui/Form.svelte']).specs;
    for (const n of ['daumen', 'fenster-nie-abgeschnitten']) expect(win, n).toContain(`tests/e2e/${n}.spec.js`);
    expect(nav.length).toBeLessThan(120); // narrow enough: not the whole suite
  });
});

describe('ci-scope: after an update only what main brought is run again (Noah 05.12.2026)', () => {
  const pr = { mode: 'specs', specs: [...CORE_SPECS, 'tests/e2e/lend.spec.js', 'tests/e2e/packen.spec.js'].sort(), parts: 1 };
  const map = (files) => (files[0] === 'src/pages/Lend.svelte' ? ['tests/e2e/lend.spec.js'] : files[0] === 'src/lib/home/rows.js' ? null : []);
  it('docs, news, German texts and unit tests from main run nothing', () => {
    const r = afterUpdate(pr, ['docs/releases/x.md', 'src/lib/news/x.js', 'src/lib/i18n/de/pack.js', 'tests/a.test.js'], map);
    expect(r).toMatchObject({ mode: 'none', specs: [], update: 'yes' });
  });
  it('main brought nothing: nothing runs', () => {
    expect(afterUpdate(pr, [], map)).toMatchObject({ mode: 'none', update: 'yes' });
  });
  it('a page main changed: only the PR\'s specs of that page, plus the Kern (a normal PR brings the Kern too)', () => {
    const r = afterUpdate(pr, ['src/pages/Lend.svelte'], map);
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...CORE_SPECS, 'tests/e2e/lend.spec.js'].sort());
    expect(r.specs).not.toContain('tests/e2e/packen.spec.js');
    expect(r.update).toBe('yes');
  });
  it('a spec of main that the PR does not run stays out (it ran in main\'s own PR)', () => {
    const r = afterUpdate(pr, ['src/pages/Lend.svelte'], () => ['tests/e2e/other.spec.js', 'tests/e2e/lend.spec.js']);
    expect(r.specs).not.toContain('tests/e2e/other.spec.js');
    expect(r.specs).toContain('tests/e2e/lend.spec.js');
  });
  it('a start file or a style from main: the Kern alone, not the PR\'s pages', () => {
    expect(afterUpdate(pr, ['src/lib/home/rows.js'], map).specs).toEqual([...CORE_SPECS].sort());
    expect(afterUpdate(pr, ['src/pages/x.css'], map).specs).toEqual([...CORE_SPECS].sort());
  });
  it('a spec file that main changed runs when the PR runs it too', () => {
    const r = afterUpdate(pr, ['tests/e2e/packen.spec.js', 'tests/e2e/fremd.spec.js'], map);
    expect(r.specs).toEqual(['tests/e2e/packen.spec.js']);
  });
  it('heavy or not understood files from main: the normal run, as before', () => {
    for (const f of ['package.json', '.github/workflows/deploy.yml', 'src/lib/db.js', 'api/x.js', 'src/lib/sync/a.js', 'scripts/news.mjs', 'public/sw.js', 'index.html', 'vite.config.js', 'Dockerfile']) {
      const r = afterUpdate(pr, [f, 'docs/x.md'], map);
      expect(r, f).toMatchObject({ mode: 'specs', specs: pr.specs, update: 'no' });
    }
  });
  it('a PR that is not scoped (docs only, everything) stays as it is', () => {
    expect(afterUpdate({ mode: 'none', specs: [], parts: 1 }, ['src/pages/Lend.svelte'], map)).toMatchObject({ mode: 'none', update: 'no' });
    expect(afterUpdate({ mode: 'all', specs: [], parts: 3 }, ['docs/x.md'], map)).toMatchObject({ mode: 'all', update: 'no' });
  });
  it('the shared specs of a shared part of main count, cut to the PR\'s specs', () => {
    const r = afterUpdate(pr, ['src/app.css'], map, () => ({ specs: ['tests/e2e/packen.spec.js', 'tests/e2e/a11y.spec.js'] }));
    expect(r.specs).toContain('tests/e2e/packen.spec.js');
    expect(r.specs).not.toContain('tests/e2e/a11y.spec.js');
  });
  it('the parts follow the number of specs', () => {
    const many = { mode: 'specs', specs: Array.from({ length: 70 }, (_, i) => `tests/e2e/s${i}.spec.js`), parts: 4 };
    expect(afterUpdate(many, many.specs.slice(0, 3), () => [], () => ({ specs: [] }))).toMatchObject({ mode: 'specs', parts: 1 });
  });
});

describe('ci-scope: updateDelta finds the files main changed, only for a pure update (Noah 05.12.2026)', () => {
  // a real little repository: main, a PR branch of two commits, main moves on, the PR is rebased on it
  const dir = mkdtempSync(join(tmpdir(), 'ciscope-'));
  const run = (args, input) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', input });
  const put = (f, text) => { mkdirSync(join(dir, f, '..'), { recursive: true }); writeFileSync(join(dir, f), text); };
  const commit = (msg) => { run(['add', '-A']); run(['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', msg]); return run(['rev-parse', 'HEAD']).trim(); };
  run(['init', '-q', '-b', 'main']);
  put('src/a.js', 'a\n'); put('docs/x.md', 'x\n'); put('src/b.js', '1\n2\n3\n4\n5\n6\n7\n8\n9\n');
  const m0 = commit('m0');
  run(['checkout', '-qb', 'pr']);
  put('src/pages/Lend.svelte', 'lend\n'); put('src/b.js', '1\n2\n3\n4\n5\n6\n7\n8\n9\nend\n');
  const before = commit('pr');
  run(['checkout', '-q', 'main']);
  put('docs/y.md', 'y\n'); put('src/b.js', 'top\n1\n2\n3\n4\n5\n6\n7\n8\n9\n'); // main touches the same file elsewhere: a clean rebase
  const m1 = commit('m1');
  run(['update-ref', 'refs/remotes/origin/main', m1]);
  run(['checkout', '-q', 'pr']);
  run(['-c', 'user.name=t', '-c', 'user.email=t@t', 'rebase', '-q', 'main']);
  const after = run(['rev-parse', 'HEAD']).trim();
  const git = (args, input) => run(args, input);
  it('a rebase onto a newer main is a pure update: the delta is what main changed since the old fork point', async () => {
    const r = await updateDelta({ base: 'main', before, after, git, green: async () => true });
    expect(r.delta).toEqual(['docs/y.md', 'src/b.js']);
  });
  it('main merged into the PR (a merge commit, the owner\'s push or «Update branch») is a pure update as well', async () => {
    run(['checkout', '-q', '-B', 'pr2', before]);
    run(['-c', 'user.name=t', '-c', 'user.email=t@t', 'merge', '-q', '--no-edit', 'main']);
    const merged = run(['rev-parse', 'HEAD']).trim();
    const r = await updateDelta({ base: 'main', before, after: merged, git, green: async () => true });
    expect(r.delta).toEqual(['docs/y.md', 'src/b.js']);
    run(['checkout', '-q', 'pr']);
  });
  it('the PR\'s own change is no longer the same (a new push): no reduction', async () => {
    put('src/c.js', 'new\n');
    const changed = commit('more');
    const r = await updateDelta({ base: 'main', before, after: changed, git, green: async () => true });
    expect(r.delta).toBeUndefined();
    expect(r.why).toMatch(/PR itself changed/);
  });
  it('the earlier head was not green: no reduction', async () => {
    const r = await updateDelta({ base: 'main', before, after, git, green: async () => false });
    expect(r.delta).toBeUndefined();
    expect(r.why).toMatch(/not green/);
  });
  it('no earlier head, or one that cannot be fetched: no reduction', async () => {
    expect((await updateDelta({ base: 'main', before: undefined, after, git, green: async () => true })).delta).toBeUndefined();
    expect((await updateDelta({ base: 'main', before: '0'.repeat(40), after, git, green: async () => true })).delta).toBeUndefined();
    const gone = 'f'.repeat(40);
    const r = await updateDelta({ base: 'main', before: gone, after, git: (a, i) => (a[0] === 'fetch' ? '' : git(a, i)), green: async () => true });
    expect(r.why).toMatch(/not available/);
  });
  it('a push that only brings main in (the PR files identical) with no change from main is an empty delta', async () => {
    const same = await updateDelta({ base: 'main', before: after, after, git, green: async () => true });
    expect(same.delta).toEqual([]);
  });
});

describe('ci-scope: phoneGreen reads the check «e2e (phone)» of a commit', () => {
  const runs = (list) => async () => ({ check_runs: list });
  const ok = { name: 'e2e (phone)', status: 'completed', conclusion: 'success', started_at: '2026-12-05T10:00:00Z' };
  it('green, red, running, missing, no token', async () => {
    const o = { repo: 'a/b', token: 't' };
    expect(await phoneGreen('x', { ...o, fetchJson: runs([ok]) })).toBe(true);
    expect(await phoneGreen('x', { ...o, fetchJson: runs([{ ...ok, conclusion: 'failure' }]) })).toBe(false);
    expect(await phoneGreen('x', { ...o, fetchJson: runs([{ ...ok, status: 'in_progress', conclusion: null }]) })).toBe(false);
    expect(await phoneGreen('x', { ...o, fetchJson: runs([{ name: 'build', status: 'completed', conclusion: 'success' }]) })).toBe(false);
    expect(await phoneGreen('x', { repo: 'a/b', token: '', fetchJson: runs([ok]) })).toBe(false);
  });
  it('the newest run of the check counts (a re-run after a red one)', async () => {
    const o = { repo: 'a/b', token: 't' };
    const red = { ...ok, conclusion: 'failure', started_at: '2026-12-05T09:00:00Z' };
    expect(await phoneGreen('x', { ...o, fetchJson: runs([red, ok]) })).toBe(true);
    expect(await phoneGreen('x', { ...o, fetchJson: runs([ok, { ...red, started_at: '2026-12-05T11:00:00Z' }]) })).toBe(false);
  });
});

describe('ci-scope: the Handy-Wächter run with every PR that changes something visible (Noah «Wächter 1a» 13.12.2026)', () => {
  it('the four guards exist and are specs a PR run can pick', () => {
    expect(HANDY_WAECHTER.length).toBe(4);
    for (const f of HANDY_WAECHTER) {
      expect(existsSync(new URL(`../${f}`, import.meta.url)), f).toBe(true);
      expect(allSpecFiles(), f).toContain(f);
    }
    for (const f of ['live', 'look', 'handy-dichte-waechter', 'bausteine-waechter']) expect(HANDY_WAECHTER).toContain(`tests/e2e/${f}.spec.js`);
  });
  it('a page, a part, a style or a German text brings all four, also a small PR', () => {
    for (const f of ['src/pages/Lend.svelte', 'src/lib/ui/Chip.svelte', 'src/app.css', 'src/lib/home/rows.js', 'src/lib/i18n/de/pack.js']) {
      expect([...handySpecs([f]).specs].sort(), f).toEqual([...HANDY_WAECHTER].sort());
    }
  });
  it('docs, news lines, pictures of the news and tests show nothing: no Handy-Wächter', () => {
    for (const f of ['docs/releases/x.md', 'src/lib/news/x.js', 'public/news/x/a.webp', 'tests/zahlen-stellen.test.js', 'tests/e2e/packen.spec.js', 'src/lib/i18n/de/index.js', 'CLAUDE.md']) {
      expect(handySpecs([f]).specs, f).toEqual([]);
    }
  });
  it('only the guards a PR run can pick are named (a deleted file is not run)', () => {
    expect(handySpecs(['src/pages/Lend.svelte'], ['tests/e2e/look.spec.js', 'tests/e2e/other.spec.js']).specs).toEqual(['tests/e2e/look.spec.js']);
  });
  it('they come on top of the shared parts, once', () => {
    const r = extraSpecs(['src/lib/nav/SideBar.svelte', 'src/pages/Lend.svelte']);
    for (const f of [...HANDY_WAECHTER, ...SHARED_WAECHTER]) expect(r.specs, f).toContain(f);
    expect(new Set(r.specs).size).toBe(r.specs.length);
    expect(r.parts).toContain('nav');
  });
  it('after an update they stay only when main brought something visible', () => {
    const pr = { mode: 'specs', specs: [...new Set([...CORE_SPECS, ...HANDY_WAECHTER, 'tests/e2e/lend.spec.js'])].sort(), parts: 2 };
    const map = () => ['tests/e2e/lend.spec.js'];
    const visible = afterUpdate(pr, ['src/pages/Lend.svelte'], map, extraSpecs);
    for (const f of HANDY_WAECHTER) expect(visible.specs, f).toContain(f);
    const quiet = afterUpdate(pr, ['docs/x.md', 'src/lib/news/x.js'], map, extraSpecs);
    expect(quiet.mode).toBe('none');
  });
});
