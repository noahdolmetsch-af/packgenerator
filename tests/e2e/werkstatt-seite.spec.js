// Bereich: Velos und Pflege
// Werkstatt-Seite (Noah «1a 2a 3a 4a 5a» 01.01.2027, Impeccable-Test): a retired bike makes no order and is no choice for a new
// visit; a visit that looks like a double says so and can be merged; the page starts with the order and the visits, the work on
// gear is one closed line under them; no «Belege» section; the visit window keeps its two long parts behind closed lines and
// «Besuch entfernen» is the ⋯ menu. Fictional data only (test_data_gtp_), the clock on Friday 9 October 2026 (home0460-fixture.js).
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, day } from './home0460-fixture.js';

const T = tr('de');
const BIKE = 'bike-test';
const OLD = 'test_data_gtp_lux';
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

function data() {
  const d = homeFixture();
  const t = d.tables;
  const lux = t.bikes.find((b) => b.id === OLD);
  lux.archived = true;
  lux.retired = { at: day(-40), reason: 'broken', note: '' };
  const v = (id, bikeId, date, extra = {}) => ({ id, bikeId, date, shop: 'test_data_gtp_ Werkstatt', invoice: null, km: null, totalChf: 240, parts: [], photos: [], source: 'Today', ...extra });
  t.visits = [
    v('test_data_gtp_old', OLD, day(-80), { parts: [{ part: 'chain', action: 'replace', chf: 240 }] }),
    v('test_data_gtp_a', BIKE, day(-20), { invoice: 'GTP-1', parts: [{ part: 'chain', action: 'replace', chf: 240 }] }),
    v('test_data_gtp_b', BIKE, day(-16), { refund: { chf: 90, from: 'test_data_gtp_ Versicherung', got: false } }), // same bike, same amount, four days later, nothing else: a double
    v('test_data_gtp_noamount', BIKE, day(-60), { totalChf: null }),
  ];
  const job = (id, task, extra = {}) => ({ id, area: 'Bike', bikeId: BIKE, subject: 'test_data_gtp_ Scale', task, category: 'Repair', source: 'Problem', logDate: day(-3), priority: 'medium', status: 'open', note: '', fix: 'shop', beforeRide: false, done: false, ...extra });
  t.maintenance = [
    job(1, 'test_data_gtp_ Schaltung springt'),
    job(2, 'test_data_gtp_ Bremse quietscht', { bikeId: OLD, subject: 'test_data_gtp_ Lux' }), // retired bike: no order
    job(3, 'test_data_gtp_ Adjust cleats further back', { fix: 'self' }),
    job(4, 'test_data_gtp_ Cleat linker Schuh', { fix: 'self' }),
    job(5, 'test_data_gtp_ Cleat rechter Schuh', { fix: 'self' }),
  ];
  return d;
}

test('Werkstatt-Seite: retired bike, double visit, page order, no Belege, closed gear line', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop');
  const main = page.locator('main');
  await expect(main.locator('[data-visit-id]').first()).toBeVisible();

  // a retired bike: no order, no chip (it has an old visit, so it stays as a filter), no choice for a new visit
  await expect(main.locator('[aria-labelledby="forshop-h"]')).not.toContainText('Lux');
  await expect(main.locator('[aria-labelledby="forshop-h"]')).toContainText('Scale');
  await expect(main.locator('[data-bike-chip]', { hasText: 'Lux' })).toHaveCount(1);

  // the double visit says so in the list; a visit without amount says so
  await expect(main.locator('[data-visit-id="test_data_gtp_b"]')).toContainText(T('looks like a double'));
  await expect(main.locator('[data-visit-id="test_data_gtp_noamount"]')).toContainText(T('amount missing'));
  await expect(main.locator('[data-visit-id="test_data_gtp_a"]')).not.toContainText(T('looks like a double'));
  // «ohne Beleg» is said once above the list (3a), not on every row
  await expect(main.locator('[data-visit-id="test_data_gtp_a"]')).not.toContainText(T('no receipt'));
  await expect(main.locator('[data-receipts-missing]')).toContainText(T('No receipt photo for {n} of {all} visits.', { n: 4, all: 4 }));

  // the page starts with the order and the visits; the gear work is one closed line under them; no Belege section, no jump chips
  const order = main.locator('[aria-labelledby="forshop-h"]');
  const visits = main.locator('[data-visit-id]').first();
  const gear = main.locator('[data-gear-work]');
  const yOf = async (l) => (await l.boundingBox()).y;
  expect(await yOf(order)).toBeLessThan(await yOf(visits));
  expect(await yOf(visits)).toBeLessThan(await yOf(gear));
  await expect(gear).toHaveCount(1);
  expect(await gear.evaluate((d) => d.tagName === 'DETAILS' && !d.open)).toBe(true);
  await expect(main.locator('.rc-h')).toHaveCount(0);
  await expect(main.getByText(T('Receipts with a photo'))).toHaveCount(0);
  await expect(main.getByText(T('On this page'))).toHaveCount(0);

  // the three cleat jobs are one row that acts on all of them
  await tap(gear.locator('summary'), info);
  await expect(gear.locator('[data-gear-work-row]')).toHaveCount(1);
  await expect(gear).toContainText(T('Cleats'));
  await tap(gear.locator('[data-gear-work-done]'), info);
  await expect.poll(async () => (await rows(page, 'maintenance')).filter((m) => [3, 4, 5].includes(m.id) && m.status === 'done').length).toBe(3);

  // a new visit cannot be for the retired bike
  await tap(main.getByRole('button', { name: T('Log a workshop visit') }).first(), info);
  const dlg = page.getByRole('dialog').last();
  await expect(dlg.locator('select').first()).toBeVisible();
  expect(await dlg.locator('select').first().locator('option').allTextContents()).not.toContain('test_data_gtp_ Lux');
  await page.keyboard.press('Escape');

  expect(errors).toEqual([]);
});

test('Werkstatt-Seite: the visit window is short, shows a readable date and a double can be kept', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop&bike=' + BIKE);
  await tap(page.locator('.lrow[data-visit-id="test_data_gtp_a"]'), info);
  const visit = page.getByRole('dialog').filter({ has: page.locator('[data-visit-fold]') });
  // no ISO date in the title, the two long parts are closed lines, «Besuch entfernen» is the ⋯ menu
  await expect(visit.locator('h2').first()).not.toContainText(/\d{4}-\d{2}-\d{2}/);
  await expect(visit.locator('[data-visit-double]')).toHaveCount(0); // the fuller visit is not the doubtful one
  for (const k of ['split', 'text']) expect(await visit.locator(`[data-visit-fold="${k}"]`).evaluate((d) => d.open)).toBe(false);
  await expect(visit.locator('[data-item-menu], [data-itemmenu]').first()).toBeVisible();
  await page.keyboard.press('Escape');

  // the doubtful one: «Ist richtig» first (it stays), then merge
  await tap(page.locator('.lrow[data-visit-id="test_data_gtp_b"]'), info);
  const dbl = page.getByRole('dialog').filter({ has: page.locator('[data-visit-double]') });
  await expect(dbl.locator('[data-visit-double]')).toBeVisible();
  await tap(dbl.locator('[data-visit-notdouble]'), info);
  await expect(dbl.locator('[data-visit-double]')).toHaveCount(0);
  await expect.poll(async () => (await rows(page, 'visits')).find((x) => x.id === 'test_data_gtp_b')?.notDouble).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('.lrow[data-visit-id="test_data_gtp_b"]')).not.toContainText(T('looks like a double'));
});

test('Werkstatt-Seite: a double is merged with one tap', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop&bike=' + BIKE);
  await tap(page.locator('.lrow[data-visit-id="test_data_gtp_b"]'), info);
  const dbl = page.getByRole('dialog').filter({ has: page.locator('[data-visit-double]') });
  await tap(dbl.locator('[data-visit-merge]'), info);
  await expect.poll(async () => (await rows(page, 'visits')).some((x) => x.id === 'test_data_gtp_b')).toBe(false);
  expect((await rows(page, 'visits')).some((x) => x.id === 'test_data_gtp_a')).toBe(true);
});

test('Werkstatt-Seite: one order with the sheet and the pick-up check as small links; costs and open refunds in the right column', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/bikes?tab=shop&bike=' + BIKE);
  const main = page.locator('main');
  // one order card; «Auftrag als Blatt» and «Pick-up check» are small links under it, not two more cards
  await expect(main.locator('[aria-labelledby="forshop-h"] .lrow')).toHaveCount(1);
  await expect(main.locator('.linkrow.sheets a')).toHaveCount(3); // the sheet, the pick-up check and the service book
  await expect(main.locator('.linkrow.sheets')).toContainText(T('Order as a sheet'));
  // the open refund is said on its visit (phone and computer)
  await expect(main.locator('[data-visit-id="test_data_gtp_b"]')).toContainText(T('refund open'));
  if (!phone(info)) {
    await expect(main.locator('[data-shop-costs]')).toBeVisible();
    await expect(main.locator('[data-shop-refunds]')).toContainText('test_data_gtp_ Versicherung');
    await tap(main.locator('[data-shop-refunds] .lrow').first(), info);
    await expect(page.getByRole('dialog').filter({ has: page.locator('[data-visit-fold]') })).toBeVisible();
  } else {
    await expect(main.locator('[data-shop-costs]')).toBeHidden();
  }
});
