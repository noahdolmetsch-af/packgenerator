// «Weiter zu …» (thread «Navigation ohne Sackgassen»): a page whose only link led back to its place ends with one line with the way on.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { weiterOf, WEITER_ADDRESSES } from '../../src/lib/nav/weiter.js';
import { ohneWeg, verbindungOf } from '../../src/lib/nav/verbindung.js';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const PAGES = WEITER_ADDRESSES.filter((a) => weiterOf(a).length);

test('every page of the list ends with «Weiter zu» and its links lead to the pages named', async ({ page, context }) => {
  test.setTimeout(240_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  expect(PAGES.length).toBeGreaterThan(20);
  for (const hash of PAGES) {
    await page.evaluate((h) => { location.hash = h; }, hash);
    // 24.12.2026 (Noah «1a», Impeccable-Test «Touren»): «Hängt zusammen mit» no longer stands above the title but in the «?» window of a Touren page;
    // the line at the end of the page stays, so every page of the list still ends with the way on
    // addresses and names are read in the same step, so a line still drawing (or the one of the page before) is read again (wobbly 20.12.2026, docs/wackelliste.md)
    const line = page.locator('main nav[data-weiter]');
    await expect(async () => {
      await expect(line, hash).toHaveCount(1);
      await expect(line, hash).toContainText('Weiter zu');
      const links = await line.locator('a').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), name: a.textContent.trim() })));
      expect(links, hash).toEqual(weiterOf(hash).map((w) => ({ href: w.href, name: T(w.label) })));
    }).toPass({ timeout: 15_000 });
    // «Nichts doppelt» (Test «Gesamt-Navigation» 09.12.2026): a link that already stands in the path of the same page is not named again in the help window;
    // the path and the window are drawn together, so the test reads both again until they agree (a page may still be changing from the one before;
    // wobbly 20.12.2026, docs/wackelliste.md)
    const want0 = verbindungOf(hash);
    if (want0.length) {
      await expect(async () => {
        const nav = page.locator('main nav[data-pfadzeile]');
        // a page without a path line has no list in the window (the list belongs to the path line)
        const pathHrefs = (await nav.count()) ? await nav.first().evaluate((n) => [...n.querySelectorAll(':scope > a')].map((a) => a.getAttribute('href'))) : null;
        const want = pathHrefs ? ohneWeg(want0, pathHrefs.map((href) => ({ href }))) : [];
        await page.locator('[data-help-open]:visible').first().click();
        const win = page.locator('[data-help] [data-verbindung]');
        try {
          if (want.length) {
            await expect(win, hash).toContainText('Hängt zusammen mit', { timeout: 3_000 });
            const names = await win.locator('a').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), name: a.textContent.trim() })));
            expect(names, hash).toEqual(want.map((w) => ({ href: w.href, name: T(w.label) })));
          } else {
            await expect(win, hash).toHaveCount(0);
          }
        } finally {
          await page.keyboard.press('Escape');
          await expect(page.locator('[data-help]')).toBeHidden();
          // the window takes its history entry away a moment later: the next address must not meet that Back
          await page.waitForFunction(() => !history.state?.pgDialog);
        }
      }).toPass({ timeout: 20_000 });
    }
  }
});

test('a tap on «Weiter zu» opens that page, and Back returns', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  await page.evaluate(() => { location.hash = '#/stopps'; });
  // the line may move from the page end into the path line while the page loads: wait for the link itself, not for the box
  const link = page.locator('main nav[data-weiter] a').filter({ hasText: 'Weg zum Ziel' });
  await expect(link).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: info.outputPath('weiter-zu.png') });
  await link.click();
  await expect(page).toHaveURL(/#\/trips\/weg$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/stopps$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
