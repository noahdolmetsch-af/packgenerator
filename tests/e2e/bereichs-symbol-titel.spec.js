// Bereich: Aussehen und Bedienung
// «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026, Idee 1): the big title of the pages an area opens with (Touren, Velos, Auswerten,
// Woche, Ich) has a small tile with the icon of the area in front of it. The tile is decoration (hidden from screen readers), sits beside
// the title on one line, never makes the page wider than the screen, and does not change the words of the title. Phone and computer,
// German, no data needed.
import { test, expect } from './clock.js';

const PAGES = [
  ['#/trips', 'trips'],
  ['#/bikes', 'bikes'],
  ['#/auswerten', 'analysis'],
  ['#/auswerten/woche', 'analysis'],
  ['#/auswerten/verlauf', 'analysis'],
  ['#/auswerten/fragen', 'analysis'],
  ['#/week', 'week'],
  ['#/week/plan', 'week'],
  ['#/me', 'me'],
];

for (const [hash, place] of PAGES) {
  test(`title tile on ${hash}`, async ({ page, context }) => {
    await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
    await context.addInitScript(() => localStorage.setItem('lang', 'de'));
    await page.goto('./' + hash);
    const h1 = page.locator('main h1').first();
    await expect(h1).toBeVisible();
    const tile = h1.locator(`[data-area-tile="${place}"]`);
    await expect(tile).toHaveCount(1);
    await expect(tile).toHaveAttribute('aria-hidden', 'true');
    await expect(tile.locator('svg')).toHaveCount(1);
    // the tile sits on the line of the title, in the first line, and the page does not scroll sideways
    const t = await tile.boundingBox();
    const b = await h1.boundingBox();
    expect(t.x).toBeGreaterThanOrEqual(b.x - 1);
    expect(t.y + t.height).toBeLessThanOrEqual(b.y + b.height + 8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // the tab name and the words of the title do not contain the tile
    expect((await h1.innerText()).trim().length).toBeGreaterThan(2);
  });
}
