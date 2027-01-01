// Bereich: Velos und Pflege
// «Was kommt als Nächstes und was kostet es» (Noah «1 a b c» 01.01.2027): under the order one closed line «Demnächst» with what falls due
// soon and about what it costs (from the own receipts); a row opens the care page of the bike. Fictional data only (test_data_gtp_).
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, day } from './home0460-fixture.js';

const T = tr('de');
const BIKE = 'bike-test';
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());

function data({ priced = true } = {}) {
  const d = homeFixture();
  const t = d.tables;
  t.bikes = t.bikes.map((b) => (b.id === BIKE ? { ...b, parts: [...(b.parts ?? []), { key: 'tyres', model: '', history: [{ date: day(-70), action: 'service', by: 'shop', result: 'done' }] }] } : b));
  t.visits = [{ id: 'test_data_gtp_v1', bikeId: BIKE, date: day(-70), shop: 'test_data_gtp_ Velo Nord', invoice: null, km: null, totalChf: 25, parts: priced ? [{ part: 'tyres', action: 'service', what: 'Dichtmilch nachfüllen', chf: 25 }] : [], photos: [], source: 'Today' }];
  return d;
}

test('Demnaechst: a closed line with what is coming and the price from the last receipt', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop&bike=' + BIKE);
  const box = page.locator('[data-shop-next]');
  await expect(box).toBeVisible();
  expect(await box.evaluate((d) => d.open)).toBe(false);
  await expect(box.locator('[data-shop-next-sum]')).toContainText(T('Coming up'));
  await expect(box.locator('[data-shop-next-sum]')).toContainText(/CHF\s*25/);
  await tap(box.locator('[data-shop-next-sum]'), info);
  const row = box.locator('[data-next-row="tyres"]');
  await expect(row).toBeVisible();
  await expect(row).toContainText(/CHF\s*25/);
  await tap(row, info);
  await expect(page).toHaveURL(/tab=care/);
});

test('Demnaechst: without a price from the receipts the row says so', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data({ priced: false }) });
  await page.goto('./#/bikes?tab=shop&bike=' + BIKE);
  const box = page.locator('[data-shop-next]');
  await tap(box.locator('[data-shop-next-sum]'), info);
  await expect(box.locator('[data-next-row="tyres"]')).toContainText(T('no price yet'));
});
