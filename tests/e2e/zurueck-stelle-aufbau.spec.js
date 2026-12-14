// Bereich: Heute
// 30.11.2026 (Noah: «beim navigieren zurück und nach vorne springt die seite nicht genau an die gleiche stelle wie vorher»).
// 1. Heute draws its blocks in steps (844 px, then about 3500, then about 6100 at 390 px). The place was put back at the first step, the
//    blocks that came later landed ABOVE it and the browser's scroll anchoring pushed the person far down (from 1500 to 3400): a
//    different place than the one left. Now the place is held until the page has its old height back.
// 2. Pages that rewrite their own address with replaceState(null, …) (a filter, a tab, a cleaned link) lost the mark of their history
//    entry, so a step back to them opened at the top.
// German UI, no network, the play copy (?test: made-up data only).
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1)/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));
const height = (page) => page.evaluate(() => document.documentElement.scrollHeight);
/**
 * The page keeps its place one frame after a scroll (scrollmem.js, `keep` runs in a requestAnimationFrame). A test that leaves
 * the page in the same frame as it scrolled lets the sub page clamp the position first, and Back then lands at 765 instead of 900.
 * A person cannot do that; the test waits two frames (the page's own step) before it leaves.
 */
const placeKept = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
/** The text of the block in the middle of the screen: names the place that is in view. */
const inView = (page) =>
  page.evaluate(() => {
    const e = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
    return (e?.textContent ?? '').trim().slice(0, 40);
  });
/** Waits until a value has stopped changing (the page has finished building up). */
async function settled(page, read, { quietMs = 1200, timeout = 20_000 } = {}) {
  await page.waitForFunction(
    ([quiet]) => {
      const now = performance.now();
      const h = document.documentElement.scrollHeight;
      const y = Math.round(window.scrollY);
      const s = (window.__settle ??= { h, y, at: now });
      if (s.h !== h || s.y !== y) Object.assign(s, { h, y, at: now });
      return now - s.at >= quiet;
    },
    [quietMs],
    { timeout, polling: 100 },
  );
  return read(page);
}

test('Heute baut sich in Schritten auf: Zurück zeigt dieselbe Stelle, nicht eine weiter unten', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./?test#/');
  await ready(page);
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(3000);
  await settled(page, height); // Heute has finished drawing
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => scrollY(page)).toBeGreaterThan(1400);
  const y0 = await scrollY(page);
  const h0 = await height(page);
  const here = await inView(page);
  // a step forward: a link on Heute opens another page at the top
  await placeKept(page);
  await page.evaluate(() => {
    location.hash = '#/week';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  // Heute builds up again; the place must settle where it was and the same block must be in view
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(h0 - 200);
  await settled(page, scrollY);
  const y1 = await scrollY(page);
  expect(Math.abs(y1 - y0), `Zurück landet bei ${y1} statt bei ${y0}`).toBeLessThan(120);
  expect(await inView(page)).toBe(here);
});

test('eine Seite, die ihre Adresse mit replaceState umschreibt, behält ihre Stelle beim Zurück', async ({ page }) => {
  await page.goto('./#/me/look'); // a long page (Darstellung)
  await ready(page);
  await expect(page.locator('#look-ops')).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, 1400));
  await expect.poll(() => scrollY(page)).toBeGreaterThan(1000);
  const before = await scrollY(page);
  await page.evaluate(() => history.replaceState(null, '', location.href)); // what Pack, Bikes, Mail … do
  await placeKept(page);
  await page.evaluate(() => {
    location.hash = '#/week';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL(/#\/me\/look$/);
  await expect.poll(() => scrollY(page), { timeout: 8000 }).toBeGreaterThan(before - 120);
  expect(await scrollY(page)).toBeLessThan(before + 120);
});

test('die App vom Symbol (Adresse ohne #) merkt sich die Stelle von Heute: Zurück zeigt sie wieder', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./?test'); // start_url of the installed app: no hash at all
  await ready(page);
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(3000);
  await settled(page, height);
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => scrollY(page)).toBeGreaterThan(1400);
  const y0 = await scrollY(page);
  await placeKept(page);
  await page.evaluate(() => {
    location.hash = '#/week';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
  await page.goBack();
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(3000);
  await settled(page, scrollY);
  const y1 = await scrollY(page);
  expect(Math.abs(y1 - y0), `Zurück landet bei ${y1} statt bei ${y0}`).toBeLessThan(120);
});

test('der Link «Zurueck» der Pfadzeile oeffnet die Seite an der Stelle, an der man war, nicht oben', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./?test#/me');
  await ready(page);
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(2000);
  await settled(page, height);
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect.poll(() => scrollY(page)).toBeGreaterThan(800);
  const y0 = await scrollY(page);
  // a step forward: a page below Ich (a new entry, opens at the top)
  await placeKept(page);
  await page.evaluate(() => {
    location.hash = '#/me/news';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
  const up = page.locator('[data-pfadzeile] a[href="#/me"]').first();
  await expect(up).toBeVisible();
  await up.click();
  await expect(page).toHaveURL(/#\/me$/);
  await settled(page, scrollY);
  const y1 = await scrollY(page);
  expect(Math.abs(y1 - y0), `der Link nach oben landet bei ${y1} statt bei ${y0}`).toBeLessThan(120);
  // a fresh forward link to the same page still opens at the top
  await page.evaluate(() => {
    location.hash = '#/me/news';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
  await page.evaluate(() => {
    location.hash = '#/me';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
});

test('ein Ort der Leiste kommt an der Stelle zurueck, an der man ihn verlassen hat; der zweite Tipp springt nach oben', async ({ page }) => {
  await page.goto('./?test#/week');
  await ready(page);
  const vh = page.viewportSize().height;
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(vh + 700);
  await settled(page, height);
  const want = Math.min(900, (await height(page)) - vh - 200);
  await page.evaluate((y) => window.scrollTo(0, y), want);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(want - 50);
  const y0 = await scrollY(page);
  const place = (key) => page.locator(`a[data-place="${key}"], li[data-place="${key}"] > a.pa`).locator('visible=true').first();
  await place('today').click();
  await expect(page).toHaveURL(/#\/$/);
  await expect.poll(() => scrollY(page)).toBe(0);
  await place('week').click();
  await expect(page).toHaveURL(/#\/week/);
  await settled(page, scrollY);
  const y1 = await scrollY(page);
  expect(Math.abs(y1 - y0), `der Ort kommt bei ${y1} statt bei ${y0} zurueck`).toBeLessThan(120);
  // the second tap on the open place goes to the top
  await place('week').click();
  await expect.poll(() => scrollY(page), { timeout: 5_000 }).toBeLessThan(5);
});

test('eine tief geoeffnete Seite (Eingang legt Heute darunter) behaelt ihre Stelle beim Zurueck', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./?test#/me');
  await ready(page);
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(2000);
  await settled(page, height);
  await page.keyboard.press('Shift'); // the first tap or key puts Heute under the page (src/lib/nav/eingang.js)
  await expect.poll(() => page.evaluate(() => history.length)).toBeGreaterThan(1);
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect.poll(() => scrollY(page)).toBeGreaterThan(800);
  const y0 = await scrollY(page);
  await placeKept(page);
  await page.evaluate(() => {
    location.hash = '#/me/news';
  });
  await expect.poll(() => scrollY(page)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL(/#\/me$/);
  await settled(page, scrollY);
  await expect.poll(async () => Math.abs((await scrollY(page)) - y0), { message: 'Zurueck landet nicht an der Stelle', timeout: 10_000 }).toBeLessThan(120);
});
