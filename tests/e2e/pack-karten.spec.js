// «Pack-Karten» (Warteliste 4; Noah 22.11.2026 «4a»): Trips begins with the tours being prepared as cards; the main button says the tour's next step («Go on with …», one rule for every place) and opens its page; «New trip» opens its window. Fictional data (home0460 fixture), German.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { mkdirSync } from 'node:fs';

// the closed lines behind the title are what a person sees first (clock.js opens every card for the other specs)
test.use({ cardsOpen: false });

test('Trips: pack cards on top, Continue opens the list in Steps', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { hour: 9 });
  await page.goto('./#/trips');
  const cards = page.locator('[data-pack-card]');
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeLessThanOrEqual(3);
  await expect(page.locator('[data-pack-new]')).toBeVisible();
  // the content is not pushed: the cards stand right behind the title block
  // (relative to the title: the path, the closed help lines and the search of the place stand between them since the day-one layout of Touren)
  const gap = (await page.locator('[data-pack-cards]').boundingBox()).y - (await page.locator('main h1').first().boundingBox()).y;
  // 25.11.2026 (App schöner 2b, Noah «7»): «Tour from komoot» is a quiet link in the head row beside «Races» and «On the way» instead of
  // a chip row under the cards; on a phone that row wraps once more (about +50 px in front of the cards, -46 px behind them), so 500 became 560
  expect(gap).toBeLessThan(560);
  if (process.env.SHOTS) {
    mkdirSync(process.env.SHOTS, { recursive: true });
    await page.screenshot({ path: `${process.env.SHOTS}/karten-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  // Noah 30.11.2026 «1a» (one «Next» per tour): the main button says what the Tour-Pfad and «My tour» on Heute say, the next open row of the tour.
  // This fixture knows no body data, so that row is «Body»; the button carries its key and leads to its page.
  const go = cards.first().locator('[data-pack-continue]');
  await expect(go).toHaveAttribute('data-next-key', 'koerper');
  await expect(go).toHaveText(T('Go on with {title}', { title: T('Body') }));
  await go.click();
  await expect(page).toHaveURL(/#\/flow\/form/);
  expect(errors).toEqual([]);
});

test('Trips: the card New trip opens the window', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { hour: 9 });
  await page.goto('./#/trips');
  await page.locator('[data-pack-new]').click();
  await expect(page.locator('dialog[open], [role="dialog"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});
