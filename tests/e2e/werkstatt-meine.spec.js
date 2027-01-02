// Bereich: Velos und Pflege
// «Meine Werkstatt» (Noah «1a» 01.01.2027): the list of the bike shops at the end of the page Workshop; a shop gets phone, mail and address;
// renaming writes the new name on its visits; deleting asks, the visits keep the name, Undo brings the details back; the order window
// offers «Call» and sends the order as a mail to the shop. Fictional data only (test_data_gtp_), the clock on Friday 9 October 2026.
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, day } from './home0460-fixture.js';

const T = tr('de');
const BIKE = 'bike-test';
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
const rows = (page, name) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);
const SHOP = 'test_data_gtp_ Velo Nord';

function data() {
  const d = homeFixture();
  const t = d.tables;
  const v = (id, date, shop, extra = {}) => ({ id, bikeId: BIKE, date, shop, invoice: null, km: null, totalChf: 120, parts: [], photos: [], source: 'Today', ...extra });
  t.visits = [v('test_data_gtp_v1', day(-30), SHOP), v('test_data_gtp_v2', day(-60), SHOP.toLowerCase(), { totalChf: 80 }), v('test_data_gtp_v3', day(-90), 'test_data_gtp_ Bike Süd')];
  t.maintenance = [{ id: 1, area: 'Bike', bikeId: BIKE, subject: 'test_data_gtp_ Scale', task: 'test_data_gtp_ Schaltung springt', category: 'Repair', source: 'Problem', logDate: day(-3), priority: 'medium', status: 'open', note: '', fix: 'shop', beforeRide: false, done: false }];
  return d;
}

test('Meine Werkstatt: the shops of the visits, details, rename, delete with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop');
  const box = page.locator('[data-shops]');
  await expect(box).toBeVisible();
  expect(await box.evaluate((d) => d.open)).toBe(false); // one closed line
  await tap(box.locator('summary'), info);
  // the two spellings of one shop are one row with two visits; the second shop has one
  await expect(box.locator('[data-shop-row]')).toHaveCount(2);
  await expect(box.locator('[data-shop-row]').first()).toContainText(SHOP);
  await expect(box.locator('[data-shop-row]').first()).toContainText(T('{n} visits', { n: 2 }));

  // details: phone and mail
  await tap(box.locator('[data-shop-row]').first().locator('.lrow'), info);
  const dlg = page.locator('[data-shop-dialog]');
  await expect(dlg).toBeVisible();
  await dlg.locator('[data-shop-phone]').fill('062 111 22 33');
  await dlg.locator('[data-shop-mail]').fill('werkstatt@example.test');
  await dlg.locator('[data-shop-address]').fill('Bahnhofstrasse 1, Aarau');
  await expect(dlg.locator('[data-shop-call]')).toHaveAttribute('href', 'tel:0621112233');
  await tap(dlg.getByRole('button', { name: T('Save') }), info);
  await expect(dlg).toBeHidden();
  await expect.poll(async () => ((await rows(page, 'settings')).find((s) => s.key === 'shops')?.value ?? [])[0]?.email).toBe('werkstatt@example.test');
  await expect(box.locator('[data-shop-row]').first()).toContainText('062 111 22 33');

  // the order window: «Call» and the mail to the shop
  await tap(page.locator('[aria-labelledby="forshop-h"] .lrow').first(), info);
  const order = page.getByRole('dialog').filter({ has: page.locator('[data-order-shop]') });
  await expect(order.locator('[data-order-call]')).toHaveAttribute('href', 'tel:0621112233');
  await expect(order.locator('[data-order-shop]')).toContainText('werkstatt@example.test');
  await page.keyboard.press('Escape');

  // rename: the visits carry the new name; Undo brings the old one back
  await tap(box.locator('[data-shop-row]').first().locator('.lrow'), info);
  await dlg.locator('[data-shop-name]').fill('test_data_gtp_ Velo Ost');
  await tap(dlg.getByRole('button', { name: T('Save') }), info);
  await expect.poll(async () => (await rows(page, 'visits')).filter((x) => x.shop === 'test_data_gtp_ Velo Ost').length).toBe(2);
  await page.locator('.rtoast').getByRole('button', { name: /Rückgängig|Undo/ }).click();
  await expect.poll(async () => (await rows(page, 'visits')).filter((x) => x.shop === SHOP).length).toBe(1);
  await expect.poll(async () => ((await rows(page, 'settings')).find((s) => s.key === 'shops')?.value ?? []).length).toBe(1);

  // delete the saved details: asks, the visits keep the name, Undo brings the details back
  await box.locator('[data-shop-row]').first().locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: T('Delete|item') }).click();
  await page.getByRole('dialog').getByRole('button', { name: T('Take off') }).click();
  await expect.poll(async () => ((await rows(page, 'settings')).find((s) => s.key === 'shops')?.value ?? []).length).toBe(0);
  expect((await rows(page, 'visits')).filter((x) => x.shop === SHOP).length).toBe(1);
  await page.locator('.rtoast').getByRole('button', { name: /Rückgängig|Undo/ }).click();
  await expect.poll(async () => ((await rows(page, 'settings')).find((s) => s.key === 'shops')?.value ?? []).length).toBe(1);
  expect(errors).toEqual([]);
});

test('Meine Werkstatt: a new shop can be added', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop');
  const box = page.locator('[data-shops]');
  await tap(box.locator('summary'), info);
  await tap(box.locator('[data-shop-add]'), info);
  const dlg = page.locator('[data-shop-dialog]');
  await dlg.locator('[data-shop-name]').fill('test_data_gtp_ Neue Werkstatt');
  await tap(dlg.getByRole('button', { name: T('Save') }), info);
  await expect(box.locator('[data-shop-row]')).toHaveCount(3);
});
