// Gesamttest 20.10.2026 (Noah «3a 4a», all B/C findings) for Touren, Rennen and Reise-Spur, fictional data
// (home0460-fixture.js, test_data_gtp_), phone 390 and desktop:
// a) B3: Touren › Fahrten is its own tab (bar and sidebar), the old address #/trips still opens Übersicht;
// b) C9: the races are cards like the app's other lists (name not underlined, the whole card opens the race);
// c) C4: a very long trip name without spaces wraps on the Reise-Spur, the page never moves sideways.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { toAnalysis, tapTab } from './placetab.js';

const NAPF = 'test_data_gtp_Napf';
const LONG = `test_data_gtp_${'Sehrlangertournameohneleerzeichen'.repeat(3)}`;
// Test names stay ASCII (their output folder holds the imported file).
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const wideOnes = (page) =>
  page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1).slice(0, 8).map((e) => `${e.tagName}.${e.className}`);
  });

test('a) Rides is its own tab, under Auswerten since N1; Touren keeps the trips', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/trips');
  await expect(page.getByRole('heading', { level: 1, name: T('Trips|place') })).toBeVisible();
  await expect(page.locator('section[data-planned]')).toBeVisible();
  await expect(page.locator('section[data-activities]')).toHaveCount(0);
  // N1 «Neue Leiste» (Noah 20.10.2026 «2a»): the tabs of Touren no longer have «Fahrten»
  await expect(page.locator(`nav.ptabs a[href="#/trips/rides"], .side .tabs a[href="#/trips/rides"]`).filter({ visible: true })).toHaveCount(0);
  // Auswerten (it shares Aktiv's place) has the chip «Fahrten» under the tab «Woche», same address as before
  await page.goto('./#/flow'); // V4a (Noah 21.11.2026): Aktiv is part of Woche
  await expect(page).toHaveURL(/#\/flow/);
  // «Aktiv neu» (Noah 22.10.2026): Auswerten shares Aktiv's place; the switch (phone) or its row (computer) leads there
  await toAnalysis(page);
  await tapTab(page, T('Week in review')); // «Auswerten neu» (Noah 24.11.2026): «Fahrten» is a chip under the tab «Woche»
  await tapTab(page, T('Weekly rides|tab'));
  await expect(page).toHaveURL(/#\/trips\/rides$/);
  await expect(page.getByRole('heading', { level: 1, name: T('Weekly rides|tab') })).toBeVisible();
  await expect(page.locator(`a[href="#/trips/rides"][aria-current="page"]`).filter({ visible: true }).first()).toBeVisible();
  // on a phone the slot of Aktiv is lit, on a computer the own row of Auswerten
  await expect(page.locator('nav.bottom a[data-place="analysis"][aria-current="page"], .side li[data-place="analysis"].on').filter({ visible: true }).first()).toBeVisible();
  await expect(page.locator('section[data-activities]')).toBeVisible();
  await expect(page.locator('section[data-planned], section[data-packmode]')).toHaveCount(0);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});

test('b) Races: cards, name not underlined, the whole card opens', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.goto('./#/race');
  // «Kommende Rennen» (Noah 29.11.2026): the race of the app is a card; its name is a link, not underlined,
  // and a tap anywhere on the card, also at its right end, opens the race
  const row = page.locator('a[data-race-row="race-sample"]');
  await expect(row).toBeVisible();
  await expect(row).toContainText(T('Sample race 1000'));
  const card = page.locator('[data-coming-item="race-sample"]');
  const look = await row.evaluate((a) => ({ deco: getComputedStyle(a).textDecorationLine, h: a.closest('[data-coming-item]').getBoundingClientRect().height }));
  expect(look.deco).toBe('none');
  expect(look.h).toBeGreaterThanOrEqual(44);
  await card.scrollIntoViewIfNeeded();
  await card.evaluate((c) => c.scrollIntoView({ block: 'center' }));
  const b = await card.boundingBox();
  await page.mouse.click(b.x + b.width - 12, b.y + b.height / 2);
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});

test('c) Travel track: a very long trip name wraps, no sideways scroll', async ({ page, context }, info) => {
  const d = homeFixture();
  const napf = d.tables.trips.find((x) => x.id === NAPF);
  napf.title = LONG;
  await openHome(page, context, info, { data: d });
  await page.goto(`./#/spur/${NAPF}`);
  await expect(page.getByRole('heading', { level: 1, name: LONG })).toBeVisible();
  expect(await sideways(page), (await wideOnes(page)).join(' | ')).toBeLessThanOrEqual(0);
  // the title settles once the page is drawn (fonts, the head): read its right edge until it stands still instead of once
  const title = page.getByRole('heading', { level: 1, name: LONG });
  await expect.poll(async () => { const b = await title.boundingBox(); return b.x + b.width; }).toBeLessThanOrEqual(page.viewportSize().width);
});
