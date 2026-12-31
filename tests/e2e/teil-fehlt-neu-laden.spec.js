// Bereich: Ich, Daten und Sicherung
// Ein Teil der App fehlt nach einer neuen Version (31.12.2026, Noahs Handy: «Failed to fetch dynamically imported module»):
// die App lädt einmal frisch von selbst, statt «Hier ist etwas schiefgelaufen» zu zeigen, und schleift nicht.
import { test, expect } from './clock.js';

const GONE = 'Failed to fetch dynamically imported module: https://example.org/packgenerator/assets/PlanSheet-DmPPAQd-.js';
// true when the app took the event (it calls preventDefault): the listener is set up a moment after the first load
const fire = (page) =>
  page.evaluate((msg) => {
    const ev = new Event('vite:preloadError', { cancelable: true });
    ev.payload = new TypeError(msg);
    return !window.dispatchEvent(ev);
  }, GONE);

test('Teil fehlt: the page loads fresh once by itself and does not loop', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1[:/])/, (route) => route.abort());
  await page.goto('./#/');
  await page.waitForLoadState('load');
  let loads = 0;
  page.on('load', () => loads++);
  await expect.poll(async () => (await page.evaluate(() => !!document.querySelector('nav, [data-tab-bar], main'))), { timeout: 15_000 }).toBe(true);
  const first = page.waitForEvent('load');
  await expect.poll(() => fire(page), { timeout: 15_000 }).toBe(true);
  await first;
  await page.waitForLoadState('load');
  expect(await page.evaluate(() => sessionStorage.getItem('lazy.reloadedAt'))).toBeTruthy(); // the minute's lock is set
  // the second time within a minute: nothing loads again (sessionStorage keeps the time), the error page may show
  await page.waitForLoadState('domcontentloaded');
  await page.waitForFunction(() => false, null, { timeout: 2500 }).catch(() => {}); // the app sets up its listener a moment after the load
  const before = loads;
  expect(await fire(page), 'within the minute the app does not take it').toBe(false); // within the minute: the app leaves it to the error page
  await page.waitForFunction(() => false, null, { timeout: 3000 }).catch(() => {}); // give a wrong second loading time to happen
  expect(loads).toBe(before);
});
