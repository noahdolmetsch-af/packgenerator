// Bereich: Suche und Finden
// «Menü klarer machen, Handy und Computer gleich» (Noah «1-5a» 07.12.2026, docs/decisions/menue-blatt-handy.md): on a phone the button «Menu» in
// the top bar opens a window with the same list as the sidebar of a computer: every place in the same order, the pages of the place you are in,
// «Wetter», «Ich» and «Mehr» (Noah «1a 2a 3a 4a»). A tap on a row goes there and closes the window. Fictional data only (home0460-fixture.js).
import { test, expect } from './clock.js';
import { openHome, tr } from './home0460-fixture.js';
import { menuSide } from '../../src/lib/nav.js';
import { MENU_MORE } from '../../src/lib/nav/menumore.js';

const T = tr('de');
const sheet = (page) => page.locator('[data-menu-sheet]');

test('Menu window: same places in the same order as the sidebar, Wetter, Ich and Mehr; a tap goes there and closes it', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the button is the phone\'s; the computer has the sidebar');
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/week');
  await expect(page.locator('main h1:visible').first()).toBeVisible();
  const btn = page.locator('[data-menu-button]');
  await expect(sheet(page)).toHaveCount(0); // nothing is open on arrival
  await btn.click();
  await expect(sheet(page)).toBeVisible();
  // the places of the sidebar (nav.js menuSide), in its order, with its names; «Ich» last of them
  const keys = await sheet(page).locator('[data-menu-place]').evaluateAll((els) => els.map((e) => e.getAttribute('data-menu-place')));
  expect(keys).toEqual([...menuSide().map((p) => p.key), 'me']);
  await expect(sheet(page).locator('[data-menu-place="weather"]')).toHaveText(T('Weather|place'));
  // the place you are in is lit and shows its tabs (Woche: Woche, Training, Notizen, Alltag)
  await expect(sheet(page).locator('[data-menu-place="week"] .ms-pa')).toHaveAttribute('aria-current', 'page');
  expect(await sheet(page).locator('[data-menu-place="week"] [data-menu-tab]').count()).toBeGreaterThanOrEqual(4);
  // «Mehr»: the five fixed places
  const more = await sheet(page).locator('[data-menu-more]').evaluateAll((els) => els.map((e) => [e.getAttribute('data-menu-more'), e.getAttribute('href')]));
  expect(more).toEqual(MENU_MORE.map((m) => [m.key, m.href]));
  // the main button is fully on the screen, no button is cut off at an edge
  await expect(sheet(page).locator('.ms-close')).toBeInViewport({ ratio: 1 });
  const vp = page.viewportSize();
  for (const b of await sheet(page).locator('button').all()) {
    const box = await b.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
  }
  // a tap on «Wetter» goes there and closes the window
  await sheet(page).locator('[data-menu-place="weather"] a').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/wetter');
  // a row of «Mehr»
  await btn.click();
  await sheet(page).locator('[data-menu-more="kurse"]').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => location.hash)).toMatch(/^#\/kurse/);
  // «Close» closes without leaving the page
  await btn.click();
  await sheet(page).locator('.ms-close').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => location.hash)).toMatch(/^#\/kurse/);
  expect(errors).toEqual([]);
});
