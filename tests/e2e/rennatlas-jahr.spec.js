// Bereich: Rennen
// «Rennatlas: Jahr und kurze Liste» (Noah 29.11.2026 «1a 2a 3a 4a»): a long list starts short, the rest opens by
// month, the tab «Jahr» shows every race on the year, a month tap shows it in the list. Fictional races only.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const pad = (n) => String(n).padStart(2, '0');
const MANY = Array.from({ length: 40 }, (_, i) => ({
  name: `Lauf ${pad(i)} Test`,
  date: `2027-${pad(1 + (i % 12))}-${pad(1 + (i % 27))}`,
  days: '1',
  km: 100 + i * 10,
  land: 'Schweiz',
  surface: 'Strasse',
  status: 'Anmeldung offen',
  lat: 47 + (i % 5) * 0.1,
  lon: 8 + (i % 7) * 0.1,
}));
const FILE = {
  format: 'rennatlas',
  asOf: '2026-10-09',
  races: [
    { name: 'Eigenes Eins', date: '2027-05-01', days: '2', km: 300, land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen', registered: true, lat: 47.05, lon: 8.3 },
    { name: 'Eigenes Zwei', date: '2027-05-02', days: '2', km: 280, land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen', fav: true, lat: 47.1, lon: 8.4 },
    { name: 'Ohne Tag Test', days: '2', land: 'Frankreich', surface: 'Gravel / Mischbelag' },
    ...MANY,
  ],
};
const BUF = { name: 'meine-rennen.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FILE)) };

const noSideways = async (page) => {
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
};

test('Race atlas year: short list, rest by month, whole year, month tap, races without a day', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-count]')).toBeVisible();

  // the short list: yours (2) and the next 20; the other 21 stay behind the button
  await expect(page.locator('[data-atlas-row]')).toHaveCount(22);
  await expect(page.locator('[data-atlas-row]').filter({ hasText: 'Eigenes' })).toHaveCount(2);
  await expect(page.locator('[data-atlas-showall]')).toContainText(T('Show {n} more races by month', { n: 21 }));
  await page.screenshot({ path: info.outputPath('rennatlas-jahr-liste.png'), fullPage: false });
  await noSideways(page);

  // the rest by month, closed; one month opens; fewer closes all
  await page.locator('[data-atlas-showall]').click();
  await expect(page.locator('[data-atlas-month]').first()).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('[data-atlas-row]')).toHaveCount(22);
  await page.locator('[data-atlas-month]').first().click();
  expect(await page.locator('[data-atlas-row]').count()).toBeGreaterThan(22);
  await page.screenshot({ path: info.outputPath('rennatlas-jahr-monate.png'), fullPage: false });
  await page.locator('[data-atlas-fewer]').click();
  await expect(page.locator('[data-atlas-month]')).toHaveCount(0);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(22);

  // the whole year: every race of the year, the ones without a day in their own line
  await page.locator('[data-race-atlas] [data-key="year"]').click();
  await expect(page.locator('[data-atlas-year]')).toBeVisible();
  await expect(page.locator('[data-atlas-year-sum]')).toContainText('42');
  const phone = (await page.locator('[data-atlas-year-months]').count()) > 0;
  if (!phone) await expect(page.locator('[data-atlas-year-bar]')).toHaveCount(42);
  await expect(page.locator('[data-atlas-year-undated]')).toContainText(T('{n} race without a day', { n: 1 }));
  await page.locator('[data-atlas-year]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('rennatlas-jahr-jahr.png'), fullPage: false });
  await noSideways(page);

  // a month tap leads to the list of that month, its pill takes it off again
  await page.locator('[data-atlas-year-month="2027-05"]').first().click();
  await expect(page.locator('[data-atlas-list]')).toBeVisible();
  await expect(page.locator('[data-atlas-pills]')).toContainText('2027');
  await expect(page.locator('[data-atlas-showall]')).toHaveCount(0);
  expect(await page.locator('[data-atlas-row]').count()).toBeLessThan(10);
  await expect(page.locator('[data-atlas-row]').filter({ hasText: 'Eigenes Eins' })).toHaveCount(1);
  await page.locator('[data-atlas-pills] button').first().click();
  await expect(page.locator('[data-atlas-row]')).toHaveCount(22);

  // the undated line leads to the one race without a day
  await page.locator('[data-race-atlas] [data-key="year"]').click();
  await page.locator('[data-atlas-year-undated]').click();
  await expect(page.locator('[data-atlas-row]')).toHaveCount(1);
  await expect(page.locator('[data-atlas-row]')).toContainText('Ohne Tag Test');
});
