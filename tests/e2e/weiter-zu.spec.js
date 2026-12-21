// «Weiter zu …» (thread «Navigation ohne Sackgassen»): a page whose only link led back to its place ends with one line with the way on.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { weiterOf, WEITER_ADDRESSES } from '../../src/lib/nav/weiter.js';
import { ohneWeg } from '../../src/lib/nav/verbindung.js';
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
    // «Menü klarer machen» (Noah «1-5a» 07.12.2026): on a Touren page with a path line the way on stands in that line («Hängt zusammen mit: …»), not at the page end
    const line = page.locator('main nav[data-weiter], main [data-verbindung]');
    await expect(line, hash).toHaveCount(1, { timeout: 15_000 });
    await expect(line, hash).toContainText(/Weiter zu|Hängt zusammen mit/);
    // «Nichts doppelt» (Test «Gesamt-Navigation» 09.12.2026): a link that already stands in the path of the same line is not named again;
    // the path and the line are drawn together, so the test reads both again until they agree (a page may still be changing from the one before);
    // addresses and names are read in the same step, so a line still drawing is read again (wobbly 20.12.2026, docs/wackelliste.md)
    await expect(async () => {
      const pathHrefs = await line.evaluate((el) => { const nav = el.closest('nav[data-pfadzeile]'); return nav ? [...nav.querySelectorAll(':scope > a')].map((a) => a.getAttribute('href')) : []; });
      const want = ohneWeg(weiterOf(hash), pathHrefs.map((href) => ({ href })));
      const links = await line.locator('a').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), name: a.textContent.trim() })));
      expect(links, hash).toEqual(want.map((w) => ({ href: w.href, name: T(w.label) })));
    }).toPass({ timeout: 10_000 });
  }
});

test('a tap on «Weiter zu» opens that page, and Back returns', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  await page.evaluate(() => { location.hash = '#/stopps'; });
  // the line may move from the page end into the path line while the page loads: wait for the link itself, not for the box
  const link = page.locator('main nav[data-weiter] a, main [data-verbindung] a').filter({ hasText: 'Weg zum Ziel' });
  await expect(link).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: info.outputPath('weiter-zu.png') });
  await link.click();
  await expect(page).toHaveURL(/#\/trips\/weg$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/stopps$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
