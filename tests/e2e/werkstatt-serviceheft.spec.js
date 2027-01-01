// Bereich: Velos und Pflege
// «Serviceheft» (Noah «1 a b c» 01.01.2027, Idee c): the sheet «Garantie und Belege» lists all visits and receipts of a bike by year with the
// km, the small receipt photo, an open refund and the sum of the year; the page Workshop links to it. Fictional data only (test_data_gtp_).
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, day } from './home0460-fixture.js';

const T = tr('de');
const BIKE = 'bike-test';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function data() {
  const d = homeFixture();
  const v = (id, date, extra = {}) => ({ id, bikeId: BIKE, date, shop: 'test_data_gtp_ Velo Nord', invoice: null, km: null, totalChf: 100, parts: [], photos: [], source: 'Today', ...extra });
  d.tables.visits = [v('test_data_gtp_v1', day(-30), { km: 2100, photos: [PNG], parts: [{ part: 'chain', action: 'replace', what: 'Kette', chf: 100 }] }), v('test_data_gtp_v2', day(-60), { totalChf: 80, refund: { chf: 30, from: 'Garantie', got: false } })];
  return d;
}

test('Serviceheft: visits of the bike in the sheet, with km, photo, open refund; linked from Workshop', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop&bike=' + BIKE);
  await page.locator('[data-service-book-link]').click();
  const book = page.locator('[data-service-book]');
  await expect(book).toBeVisible();
  await expect(book).toContainText(T('Service book'));
  await expect(book.locator('.recs li')).toHaveCount(2);
  await expect(book.locator('.recs li').first()).toContainText('2’100 km');
  await expect(book.locator('img.rcimg')).toHaveCount(1);
  await expect(book).toContainText(T('refund open'));
  await expect(book.locator('.byear').first()).toContainText(/CHF\s*180/);
});
