// B15 «Gleitende Umschalter» (Noah 27.10.2026 «ich möchte b13 bis b24 alle umsetzen»): the white pill of every
// segmented toggle is one shape that moves to the new choice (here: Auswerten › Sportjahr › Zeitraum «Woche · Monat · Jahr · Alles · Eigener»; the Zeitraum on Fahrten became a drop-down in PR 2695, so the toggle moved).
import { test, expect } from './clock.js';
import { MOTION_FULL } from './settle.js';
// the pill glides: this test looks at the movement itself (playwright.config.js starts every context with «Bewegung: Aus»)
test.use({ storageState: MOTION_FULL });

test('the pill moves to the chosen button', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/auswerten/sportjahr');
  const seg = page.locator('.seg.glide:has(button[data-key="all"]):has(button[data-key="week"])').first();
  await expect(seg).toBeVisible();
  const pill = seg.locator('.seg-pill');
  const box = async (l) => {
    const b = await l.boundingBox();
    return Math.round(b.x);
  };
  const chosen = seg.locator('button[aria-pressed="true"]');
  await expect.poll(async () => (await box(pill)) - (await box(chosen))).toBe(0);
  const all = seg.locator('button[data-key="all"]');
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await box(pill)) - (await box(all))).toBe(0);
});
