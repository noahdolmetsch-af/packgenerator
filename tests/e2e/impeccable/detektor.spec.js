// Bereich: Tests, Regeln und Doku
// Impeccable-Detektor (Noah «ja einbauen» 01.01.2027, thread «Impeccable-Detektor in die Tests einbauen»): the automatic design checker of
// pbakaus/impeccable (npm «impeccable», Apache-2.0, 63 fixed rules: contrast, cards in cards, gradient text, side stripes, spacing, type sizes,
// tap areas ...) looks at the RENDERED page. It runs on the same pages as sweep.spec.js with the same fictional data (tests/fixtures/gesamttest):
// the page is opened by this test, the detector joins it through the browser's debug port (`--cdp`), it never opens, resizes or closes anything.
// It never fails because of a finding (no red, Noah 01.01.2027: first he sees the findings): it writes test-results/impeccable/detektor-<project>.json
// and scripts/impeccable-bericht.mjs adds a short block to the night report. Only with IMPECCABLE=1 (playwright.config.js opens the debug port then).
// No data leaves the machine: DO_NOT_TRACK=1 and IMPECCABLE_OFFLINE=1 switch off the detector's own network use.
import { test } from '@playwright/test';
import { execFile } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { start } from '../gesamttest/lib.js';
import { routen } from '../../../scripts/impeccable-bericht.mjs';
import { DEBUG_PORT, detektorFunde } from '../../../scripts/impeccable-detektor.mjs';

const run = promisify(execFile);
const OUT = fileURLToPath(new URL('../../../test-results/impeccable/', import.meta.url));
const BIN = fileURLToPath(new URL('../../../node_modules/.bin/impeccable', import.meta.url));
const ROUTES = (process.env.DETEKTOR_ROUTES ? process.env.DETEKTOR_ROUTES.split(',') : routen(readFileSync(new URL('../../../docs/app-stand.md', import.meta.url), 'utf8')));
const SIZES = {
  phone: [{ size: 'phone', width: 390, height: 844 }],
  desktop: [
    { size: 'laptop', width: 1440, height: 800 },
    { size: 'desktop', width: 1440, height: 900 },
  ],
};

test.describe.configure({ mode: 'serial' });
// The night job (90 minutes) also runs sweep.spec.js: the detector stops after its own budget and says so in the file («abgebrochen»).
const BUDGET_MS = 45 * 60_000; // shared by the sizes of a part: phone 45 minutes, laptop and computer 22 each (the phone part took 22 minutes for all 237 addresses)
test.setTimeout(75 * 60_000);

test('Impeccable-Detektor: every address, three sizes, only findings', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  errors.length = 0;
  mkdirSync(OUT, { recursive: true });
  const sizes = [];
  const list = SIZES[info.project.name] ?? [];
  for (const s of list) {
    const t0 = Date.now();
    await page.setViewportSize({ width: s.width, height: s.height });
    const pages = [];
    for (const hash of ROUTES) {
      if (Date.now() - t0 > BUDGET_MS / list.length) {
        pages.push({ hash, error: 'abgebrochen (Zeitgrenze)', findings: [] });
        continue;
      }
      try {
        await page.goto(`./${hash}`);
        await page.locator('main').waitFor({ timeout: 20_000 });
        await page
          .waitForFunction(() => {
            const m = document.querySelector('main');
            return !!m && m.innerText.trim().length > 0 && !m.querySelector('[aria-busy="true"]');
          }, null, { timeout: 20_000 })
          .catch(() => {});
        await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); // two frames: the page has drawn
      } catch (e) {
        pages.push({ hash, error: String(e.message).split('\n')[0], findings: [] });
        continue;
      }
      try {
        const { stdout } = await run(BIN, ['detect', '--cdp', String(DEBUG_PORT), '--target', page.url(), '--json', '--no-config'], {
          env: { ...process.env, DO_NOT_TRACK: '1', IMPECCABLE_OFFLINE: '1', IMPECCABLE_NO_UPDATE_CHECK: '1' },
          timeout: 60_000,
          maxBuffer: 20_000_000,
        }).catch((e) => ({ stdout: e.stdout ?? '' })); // exit 2 = findings
        pages.push({ hash, findings: detektorFunde(stdout) });
      } catch (e) {
        pages.push({ hash, error: String(e.message).split('\n')[0], findings: [] });
      }
    }
    sizes.push({ size: s.size, routes: ROUTES.length, pages });
  }
  writeFileSync(`${OUT}detektor-${info.project.name}.json`, JSON.stringify({ project: info.project.name, sizes }, null, 1));
});
