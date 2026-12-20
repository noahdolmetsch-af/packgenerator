// Bereich: Gipfelbuch und Rückblick
// Gipfelbuch Vorschläge 08.12.2026 (Noah «weitere vorschläge … und andere verbesserungen?», Bild vom Gipfelbuch):
// (1) a link of a sport without places («?sport=ski») leaves no invisible filter: the key figures say the same as the chips;
// (2) the floating button «Verbessern» never covers the main button of the bottom bar on a computer. Fictional data only.
import { test, expect } from '@playwright/test';
import { TODAY, D0, addDays, put } from './aktiv-fixture.js';

const book = {
  places: [
    { id: 'gbp_z1', name: 'Testpass Nord', sport: 'bike', ele: 2050, lat: null, lon: null, label: '', note: '', createdAt: `${TODAY}T08:00:00.000Z` },
    { id: 'gbp_z2', name: 'Testgipfel Süd', sport: 'hike', ele: 2300, lat: null, lon: null, label: '', note: '', createdAt: `${TODAY}T08:00:00.000Z` },
  ],
  visits: [
    { id: 'gbv_z1', placeId: 'gbp_z1', day: addDays(TODAY, -5), hm: 900 },
    { id: 'gbv_z2', placeId: 'gbp_z2', day: addDays(TODAY, -4), hm: 600 },
  ],
  dismissed: [],
};

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
    localStorage.setItem('ops.improve', '1');
  });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  await put(page, { settings: [{ key: 'gipfelbuch', value: book }] });
  await page.goto(`./${hash}`);
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
}

test('Gipfelbuch: a sport link without places leaves no hidden filter, the tiles match the chips', async ({ page, context }) => {
  await open(page, context, '#/flow/gipfelbuch?sport=ski');
  const main = page.locator('main');
  await expect(main.locator('[data-gb-chip="bike"]')).toBeVisible();
  const tile = main.locator('.num').first();
  await expect(tile).toHaveText('2'); // 2 places, like «Alle · 2» in the chips
  await expect(main.getByRole('button', { name: /^Alle · 2$/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('[data-gb-card]').first()).toBeVisible(); // the album is the first view (Noah «1b» 19.12.2026)
});

test('Gipfelbuch: a real sport filter still narrows the key figures', async ({ page, context }) => {
  await open(page, context, '#/flow/gipfelbuch?sport=bike');
  const main = page.locator('main');
  await expect(main.locator('[data-gb-chip="bike"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('.num').first()).toHaveText('1');
});

test('Gipfelbuch: the button Verbessern does not cover the main button on a computer', async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await open(page, context, '#/flow/gipfelbuch');
  const fab = page.locator('[data-improve]');
  const main = page.locator('.mainbar .btn.hi');
  await expect(fab).toBeVisible();
  await expect(main).toBeVisible();
  const [f, b] = await Promise.all([fab.boundingBox(), main.boundingBox()]);
  const apart = f.x >= b.x + b.width || f.x + f.width <= b.x || f.y >= b.y + b.height || f.y + f.height <= b.y;
  expect(apart, `fab ${JSON.stringify(f)} vs button ${JSON.stringify(b)}`).toBe(true);
});
