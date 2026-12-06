// Bereich: Rennen
// «Kommende Rennen» (Noah 29.11.2026 «1b 2a 3a 4a 5a»): the races of the race atlas (registered, favourites) stand in
// Touren › Rennen › Kommende, big for «mine», quiet for favourites; «Vorbereiten» makes a race of the app (with Undo).
// Fictional races, made up here. The test clock stands on 9 October 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const FILE = {
  format: 'rennatlas',
  asOf: '2026-10-09',
  races: [
    { name: 'Wintertest Beispiel', date: '2027-01-16', days: '1', km: 160, hm: 2400, land: 'Italien', surface: 'Strasse', status: 'Anmeldung offen', registered: true },
    { name: 'Jura Nonstop Beispiel', date: '2027-05-08', days: '3', km: 350, land: 'Frankreich', surface: 'Gravel / Mischbelag', status: 'Anmeldung offen', closes: '2027-03-01', fav: true },
    { name: 'Alpenbogen Test', date: '2027-06-12', days: '4', km: 1100, hm: 21000, land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen', registered: true },
    { name: 'Seenrunde Beispiel', date: '2027-06-13', days: '2', km: 420, land: 'Österreich', surface: 'Gravel / Mischbelag', status: 'Anmeldung offen', fav: true },
    { name: 'Nur in der Liste', date: '2027-08-01', days: '1', km: 200, land: 'Italien', surface: 'Strasse', status: 'Anmeldung offen' },
  ],
};
const BUF = { name: 'meine-rennen.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FILE)) };

// the same list, the first race with one long word in its name (a phone 320 px wide is narrower than the word)
const LONG_BUF = { ...BUF, buffer: Buffer.from(JSON.stringify({ ...FILE, races: FILE.races.map((r, i) => (i === 0 ? { ...r, name: 'Wintertestlangstreckenrennen Beispiel' } : r)) })) };

const noSideways = async (page) => {
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
};

test('Coming races: list races show up, mine big, favourites quiet, filter, overlap, Prepare with Undo', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  // the sample race and the atlas file
  await page.locator('[data-race-to-list]').first().click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(5);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();

  // the four races of mine and favourites are there, the one that is neither is not
  const items = page.locator('[data-coming-item]');
  await expect(items).toHaveCount(4);
  await expect(page.locator('[data-coming-item]', { hasText: 'Nur in der Liste' })).toHaveCount(0);

  // the next race stands on top, with its six ticks and the main button
  const hero = page.locator('[data-coming-hero]');
  await expect(hero).toContainText('Wintertest Beispiel');
  await expect(page.locator('[data-coming-ticks] li')).toHaveCount(6);
  await expect(page.locator('[data-coming-prepare]')).toBeVisible();
  await noSideways(page);

  // the dates that wait: registration closes and opens
  await expect(page.locator('[data-coming-due]')).toBeVisible();
  await expect(page.locator('[data-coming-event]').first()).toBeVisible();

  // two races that touch are in a frame with a line
  await expect(page.locator('[data-coming-clash]')).toHaveCount(1);
  const frame = page.locator('li.cm-row.frame');
  await expect(frame).toHaveCount(1);
  await expect(frame).toContainText('Alpenbogen Test');
  await expect(frame).toContainText('Seenrunde Beispiel');

  // filter: only mine, only favourites, all
  const year = page.locator('[data-coming-year]');
  await year.getByRole('button', { name: T('Registered|race'), exact: true }).click();
  await expect(items).toHaveCount(2);
  await year.getByRole('button', { name: T('Favourites|race'), exact: true }).click();
  await expect(items).toHaveCount(2);
  await year.getByRole('button', { name: T('All|race'), exact: true }).click();
  await expect(items).toHaveCount(4);

  // «Vorbereiten» on a favourite makes a race of the app, the race opens, Undo takes it back
  await page.locator('[data-coming-item]', { hasText: 'Jura Nonstop Beispiel' }).locator('[data-coming-prepare-item]').click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await page.goto('./#/race');
  await expect(page.locator('a[data-race-row]', { hasText: 'Jura Nonstop Beispiel' })).toHaveCount(0);
});

test('Coming races: a prepared race is one card of the app and keeps its place', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').first().click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(5);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  // the main button of the race on top makes the race of the app
  await page.locator('[data-coming-prepare]').click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  await expect(page.locator('[data-coming-item]', { hasText: 'Wintertest Beispiel' })).toHaveCount(1);
  await expect(page.locator('a[data-race-row]', { hasText: 'Wintertest Beispiel' })).toHaveCount(1);
  await noSideways(page);
});

test('Coming races: at 320 px wide nothing pushes the page sideways', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').first().click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(LONG_BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(5);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  await expect(page.locator('[data-coming-due]')).toBeVisible();
  await expect(page.locator('[data-coming-item]').first()).toBeVisible();
  await noSideways(page);
  // the card of the dates that wait stays inside the page
  const box = await page.locator('[data-coming-due] .cm-card').boundingBox();
  expect(box.x + box.width).toBeLessThanOrEqual(320 + 0.5);
  // a race of the app in the year (with its packing line and the days to the start) stays inside as well (05.12.2026: 6 px too wide)
  await page.locator('[data-coming-prepare]').click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  await expect(page.locator('[data-coming-item]').first()).toBeVisible();
  await noSideways(page);
  const card = await page.locator('[data-coming-item] .cm-foot').first().boundingBox();
  expect(card.x + card.width).toBeLessThanOrEqual(320 + 0.5);
});

test('Coming races: supply check of the next race with your own limit', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').first().click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  const tick = page.locator('[data-coming-tick="supply"]');
  await expect(tick).toBeVisible();
  await expect(tick).toContainText(T('Supply'));
  // the sample has a route and stops: the limit is 80 km until you set another one
  await expect(tick.locator('[data-coming-supply-edit]')).toContainText('80');
  const sizes = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sizes).toBeLessThanOrEqual(1);
  // a very high limit: nothing is too long; a very low one: a stretch is too long and leads to the route
  await tick.locator('[data-coming-supply-edit]').click();
  await tick.locator('[data-coming-supply-limit]').fill('2000');
  await tick.locator('[data-coming-supply-limit]').blur();
  await expect(tick).toContainText('2’000');
  await expect(tick.locator('[data-coming-supply-route]')).toHaveCount(0);
  await tick.locator('[data-coming-supply-limit]').fill('10');
  await tick.locator('[data-coming-supply-limit]').blur();
  await expect(tick.locator('[data-coming-supply-route]')).toBeVisible();
  await expect(tick.locator('.cm-tick.warn')).toBeVisible();
  await tick.locator('[data-coming-supply-route]').click();
  await expect(page).toHaveURL(/#\/race\/.+\/route/);
});
