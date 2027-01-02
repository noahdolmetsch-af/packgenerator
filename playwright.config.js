// v0.21.0 (Noah's decision 7a): a browser test of the whole trip loop on every pull request,
// so a broken flow (like "New → Packing list" doing nothing on 5 Oct) can never be merged again.
// Run with `npm run e2e`. It builds the app and serves it like GitHub Pages does (/packgenerator/).
import { defineConfig } from '@playwright/test';
import { writeNewsIndex } from './scripts/news.mjs';

// Specs import whatsnew.js and the German texts, which read src/lib/news/index.gen.js (version at merge time).
writeNewsIndex();

// v0.24.1: E2E_PORT lets several checkouts run the tests at the same time.
const PORT = Number(process.env.E2E_PORT) || 4191;

// v0.45.1: the Gesamttest (tests/e2e/gesamttest, 700 fictional items, ~166 checks) runs in CI as its own
// sharded job; the regular e2e job leaves it out with E2E_SKIP_GESAMTTEST=1. Locally both run.
const skipGesamttest = !!process.env.E2E_SKIP_GESAMTTEST;
// Noah 20.10.2026 «1a 2a»: the nightly walk through every page (tests/e2e/nachtrundgang, RUNDGANG=1) and the
// check of the live app (tests/e2e/live, LIVE=1) run only in their own workflows, never in a pull request.
const ignore = [
  ...(skipGesamttest ? ['**/gesamttest/**'] : []),
  // 24.11.2026 (thread «Tests schneller machen»): the night run cuts «Ausprobieren» (85 slow tests that lie in one block) out of its
  // 7 parts and runs them as their own parts (volle-pruefung.yml, job «ausprobieren»); otherwise part 1 had an hour of work for 45 minutes.
  ...(process.env.E2E_SKIP_AUSPROBIEREN ? ['**/ausprobieren.spec.js'] : []),
  ...(process.env.RUNDGANG ? [] : ['**/nachtrundgang/**']),
  // 26.11.2026 (Noah «1-8», Schritt 7 des Test-Plans): the nightly report of every address at three sizes (tests/e2e/impeccable) runs only in
  // .github/workflows/impeccable-nacht.yml (IMPECCABLE=1), never in a pull request.
  ...(process.env.IMPECCABLE ? [] : ['**/impeccable/**']),
  ...(process.env.LIVE ? [] : ['**/live/**']),
  // 06.11.2026: tests/e2e/tmp-durchklick are the Etappe-5 probes (click-through, fuzz, repro, shots; 30 to 60 minute
  // timeouts, they write to /tmp, nothing asserts). They came onto main with #990 by mistake and slowed every phone
  // part (part 4 hit the 35 minute limit). They run only by hand: TMP_DURCHKLICK=1 npx playwright test tests/e2e/tmp-durchklick
  ...(process.env.TMP_DURCHKLICK ? [] : ['**/tmp-durchklick/**']),
];

// 27.10.2026 (thread «Weg von gebaut zu online»): the tests never reach the real server packgen. On GitHub
// every page load of Heute asked it for the lake (well over 1000 calls per PR check), so the server's free daily
// cap was used up by the evening and the real app could not sync any more. A test that needs the server
// answers with its own route (page.route / context.route); everything else gets «no network», as locally.
// Only the check of the live app (LIVE=1) talks to the real server.
// 28.10.2026: the same for GitHub's public API (Ich asks it which merges are not online yet, versionline.js);
// without an account it answers 60 questions an hour, and that belongs to the real app too.
// 07.11.2026: the same for the Overpass servers (New ground asks them once a week for towers, bridges and waterfalls, osm.js).
export const NO_REAL_SERVER = '--host-resolver-rules=MAP packgen-three.vercel.app ~NOTFOUND, MAP api.github.com ~NOTFOUND, MAP overpass-api.de ~NOTFOUND, MAP overpass.osm.ch ~NOTFOUND, MAP overpass.kumi.systems ~NOTFOUND, MAP overpass.private.coffee ~NOTFOUND';
// 01.01.2027 (Noah «ja einbauen»): the impeccable detector (tests/e2e/impeccable/detektor.spec.js) joins the browser through this debug port.
const browserArgs = [...(process.env.LIVE ? [] : [NO_REAL_SERVER]), ...(process.env.IMPECCABLE ? ['--remote-debugging-port=9333'] : [])];

export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: ignore,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github'], ['json', { outputFile: 'pw-report.json' }]] : 'list', // the json file feeds scripts/test-summary.mjs
  use: {
    baseURL: `http://localhost:${PORT}/packgenerator/`,
    serviceWorkers: 'block', // the PWA worker would cache old builds between runs
    timezoneId: 'Europe/Zurich',
    // Heute's windows open by the clock (Wochenrückblick Sunday from 18:00, the evening before a trip from 17:00,
    // src/lib/home/HomeWindow.svelte): a test that does not test them must not depend on the hour it runs at.
    // 'pg.packmore' = 'open': the five groups of «More about this trip» on Packen (PackMore.svelte) are closed for a real user; the
    // specs that look into a fold of a group find it open. tests/e2e/packen-mehr.spec.js tests the closed default without it.
    // 'pg.homeMoreOpen' = '1': the closed line «More» of Heute (Wall.svelte) is open for the specs that look at a tile under it;
    // tests/e2e/heute-mehr.spec.js tests the closed default without it.
    // The window specs switch them on again with test.use({ storageState: WINDOWS_ON }) from ./tests/e2e/settle.js.
    // 'theme.motion' = 'off' (the app's own «Bewegung: Aus», src/lib/theme.svelte.js): no animation or transition runs, so a tap never meets a
    // window that is still sliding or a row that is still folding (v0520 Live-Karte 01.12.2026, wochenplan-fokus «stable» loop under CI load).
    // The specs that test the movement itself switch it on again with test.use({ storageState: MOTION_FULL }) from ./tests/e2e/settle.js.
    storageState: { cookies: [], origins: [{ origin: `http://localhost:${PORT}`, localStorage: [{ name: 'pg.windows', value: 'quiet' }, { name: 'pg.packmore', value: 'open' }, { name: 'pg.homeMoreOpen', value: '1' }, { name: 'theme.motion', value: 'off' }] }] },
    // 24.11.2026 (Noah «5», thread «Tests schneller machen»): in CI a trace is recorded only on the retry of a failed test, not for
    // every test. Recording every test cost about 13 % of the run time (35 phone tests: 431 s with, 374 s without); a failed
    // test still leaves its trace, because CI retries it once. Locally nothing changes.
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Locally a preinstalled Chromium can be used (PW_CHROMIUM=/path/to/chrome); CI installs its own.
    launchOptions: { args: browserArgs, ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}) },
  },
  projects: [
    { name: 'phone', use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
  ],
  // LIVE=1 (tests/e2e/live): the live app on GitHub Pages and two builds the test serves itself; no server here.
  webServer: process.env.LIVE
    ? undefined
    : {
        // E2E_PREBUILT=1: the night run builds the app once in its own job and the part only starts the server (21.12.2026, Noah «b ja»)
        command: process.env.E2E_PREBUILT
          ? `npx vite preview --port ${PORT} --strictPort`
          : `npm run build && npx vite preview --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}/packgenerator/`,
        reuseExistingServer: false, // always test a fresh build
        // The build runs inside this time: 110 s on a good GitHub runner (the server is ready after 156 s), 170 s on a slow one
        // (30.11.2026: PR 1899, 1914, 1915 red with «Timed out waiting 180000ms from config.webServer», no test ran). Noah 30.11.2026 «a»: 300 s.
        // 20.12./21.12.2026: two parts of two nights in three never ran («Timed out waiting 300000ms from config.webServer»); Noah «A» 21.12.2026: 480 s.
        timeout: 480_000,
      },
});
