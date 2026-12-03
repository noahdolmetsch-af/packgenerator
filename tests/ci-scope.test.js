import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { scope, mappedPerFile, newsScope, NEWEST_LINES, partsFor, quickStage, allSpecFiles, DATA_SPEC_NAME, CORE_SPECS, MAX_SPECS, SHARED_PARTS, SHARED_WAECHTER, HELPER_MAX, sharedSpecs } from '../scripts/ci-scope.mjs';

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
  it('too many specs (the files together reach more than MAX_SPECS): every spec runs, no label «voll» needed (Noah 30.11.2026)', () => {
    const many = Array.from({ length: MAX_SPECS + 1 }, (_, i) => `tests/e2e/s${i}.spec.js`);
    const r = scope(['src/pages/Lend.svelte', 'tests/e2e/own.spec.js'], () => many, () => [...many, ...CORE_SPECS]);
    expect(r.mode).toBe('specs');
    expect(r.specs).toEqual([...new Set([...many, ...CORE_SPECS, 'tests/e2e/own.spec.js'])].sort());
    expect(r.parts).toBe(5);
  });
  it('exactly MAX_SPECS specs still run only the mapped ones and the Kern', () => {
    const few = Array.from({ length: MAX_SPECS }, (_, i) => `tests/e2e/s${i}.spec.js`);
    const r = scope(['src/pages/Lend.svelte'], () => few, () => { throw new Error('not asked'); });
    expect(r.specs).toEqual([...new Set([...few, ...CORE_SPECS])].sort());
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
  it('parts: one per 20 specs, 1 to 5', () => {
    expect(partsFor(['a'])).toBe(1);
    expect(partsFor(Array(21).fill('a'))).toBe(2);
    expect(partsFor(Array(250).fill('a'))).toBe(5);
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
