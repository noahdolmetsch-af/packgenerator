// Bereich: Erinnerungen und Push
// «Erinnerungen eine Seite» (Noah «2a» 19.12.2026, vorher «Erinnerungen an einem Ort», Navigationstest 13.12.2026, Vorschlag 6): In der App, Aufs Handy and
// Hinweise are rows of ONE page, the row of the address is open; Termine is the fourth row and leads to its own page (a calendar), which keeps the strip
// as the way back. Every old address stays. German UI, fictional (empty) data, nothing leaves the preview.
import { test, expect } from './clock.js';
import { settle } from './settle.js';

const ROWS = [
  { key: 'app', hash: '#/me/reminders' },
  { key: 'phone', hash: '#/me/push' },
  { key: 'alerts', hash: '#/me/hinweise' },
];

test('the three reminder addresses open one page with their own row open; a tap on a row opens it', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const p of ROWS) {
    await page.goto(`./${p.hash}`);
    await settle(page);
    await expect(page.locator('[data-er-hub]'), p.key).toHaveCount(1);
    // the rows are real links (address, middle click, the app's tap count); the row of the address is the only one open
    await expect(page.locator('[data-er-head]')).toHaveCount(4);
    await expect(page.locator(`[data-er-row="${p.key}"]`)).toHaveAttribute('data-open', 'true');
    await expect(page.locator('[data-er-row][data-open="true"]')).toHaveCount(1);
    await expect(page.locator(`[data-er-part="${p.key}"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), p.key).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath(`erinnerungen-${p.key}.png`) });
  }
  // a walk through the rows by tapping: the tap opens the next row and shows its address
  await page.goto('./#/me/reminders');
  for (const p of ROWS.slice(1)) {
    await page.locator(`[data-er-head="${p.key}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${p.hash.replace('/', '\\/')}$`));
    await expect(page.locator(`[data-er-row="${p.key}"]`)).toHaveAttribute('data-open', 'true');
  }
  // a tap on the open row closes it
  await page.locator('[data-er-head="alerts"]').click();
  await expect(page.locator('[data-er-row][data-open="true"]')).toHaveCount(0);
  // «Termine» is the fourth row and a link to the calendar page, which names its way back
  await expect(page.locator('[data-er-head="dates"]')).toHaveAttribute('href', '#/me/agenda');
  await page.goto('./#/me/agenda');
  await settle(page);
  await expect(page.locator('[data-erinnerungen-reiter="dates"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
