// Bereich: Packen
// «Tour planen vereinfachen» (Noah 30.11.2026 «1a 2a 3a 4a 5a»): route first, one list of routes in the window «Route finden»,
// time and weather together, one bar with five questions, «Reicht, was du dabeihast?» and «Bereit zur Abfahrt?» at the end.
// Fictional data (Gesamttest fixture), German UI.
import { test, expect } from './clock.js';
import { settle } from './settle.js';
import { fixture, prepare, importBackup, view, tr, sideways } from './gesamttest/lib.js';

const T = tr('de');
const { summary } = fixture();
const TRIP = summary.tripIds;
const phone = (info) => info.project.name === 'phone';

let state = null;
test.beforeAll(async ({ browser }, info) => {
  const ctx = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: info.project.use.viewport, timezoneId: 'Europe/Zurich', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await prepare(page, ctx, 'de');
  await page.goto('./');
  await importBackup(page, info, fixture().data, { lang: 'de' });
  state = info.outputPath('state.json');
  await ctx.storageState({ path: state, indexedDB: true });
  await ctx.close();
});

async function open(browser, info, hash, trip) {
  const ctx = await browser.newContext({ baseURL: info.project.use.baseURL, storageState: state, viewport: info.project.use.viewport, isMobile: phone(info), hasTouch: phone(info), timezoneId: 'Europe/Zurich', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = await prepare(page, ctx, 'de');
  await page.goto('./');
  await settle(page);
  if (trip) await page.evaluate((t) => localStorage.setItem('pack.currentTrip', t), trip);
  await view(page, hash);
  return { ctx, page, errors };
}
const top = async (loc) => Math.round(await loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY));

test('Tour page: one bar with five questions and the cards follow them', async ({ browser }, info) => {
  const { ctx, page, errors } = await open(browser, info, '#/pack', TRIP.tent);
  const main = page.locator('main');
  const nav = main.locator('[data-core-line]').getByRole('navigation', { name: T('Jump to') });
  await expect(nav).toBeVisible();
  for (const step of ['Route', 'Zeit und Wetter', 'Packen', 'Essen und Licht', 'Bereit?']) {
    await expect(nav.getByRole('button', { name: new RegExp(`^${step}`) })).toHaveCount(1);
  }
  // the list stands after the route and the time, «Ready to go?» is the last card
  const list = main.locator('.list-head');
  await expect(list).toBeVisible();
  const ampel = main.locator('details.ampel');
  await expect(ampel).toBeVisible();
  expect(await top(ampel)).toBeGreaterThan(await top(list));
  await expect(main.locator('[data-reicht]')).toBeVisible();
  expect(await top(main.locator('[data-reicht]'))).toBeLessThan(await top(ampel));
  expect((await sideways(page)).wide).toEqual([]);
  expect(errors).toEqual([]);
  await ctx.close();
});

test('Route finden: one list of own routes and suggestions, a way without a route', async ({ browser }, info) => {
  const { ctx, page, errors } = await open(browser, info, '#/trips');
  await page.locator('[data-to-routen]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.locator('[data-to-routen]').click();
  const win = page.locator('[data-route-finden]');
  await expect(win).toBeVisible();
  await expect(win.getByRole('heading', { name: T('Find a route') })).toBeVisible();
  // the source chips and the three ways to a new route
  for (const k of ['all', 'own', 'app']) await expect(win.locator(`[data-rf-from="${k}"]`)).toBeVisible();
  await expect(win.locator('[data-rf-new]')).toBeAttached();
  // Klicktest Tour-Reise 1.3: the suggestions of the app come first, «all suggestions with filters» sits in the foot beside «Without a route»
  await expect(win.locator('[data-rf-from="app"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(win.locator('[data-rf-all]')).toBeInViewport({ ratio: 1 });
  // the main button stays fully inside the screen (the window may still slide in, so the check waits)
  await expect(win.locator('[data-rf-without]')).toBeInViewport({ ratio: 1 });
  // «Ohne Route weiter» closes the window
  await win.locator('[data-rf-without]').click();
  await expect(win).toBeHidden();
  expect(errors).toEqual([]);
  await ctx.close();
});
