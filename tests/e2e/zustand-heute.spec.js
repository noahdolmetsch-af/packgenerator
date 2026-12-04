// «Ist alles in Ordnung?» auf Heute (Noah 02.11.2026): only when something is not right. Fictional data only.
// The browser's answers are made up with an init script. SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { put } from './aktiv-fixture.js';

const T = (en, v) => (DE[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => v?.[k] ?? m);
async function shot(page, info, name, loc) {
  if (!process.env.SHOTS) return;
  await page.waitForTimeout(300);
  await (loc ?? page).screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
}
const open = async (page, context, full) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((full) => {
    localStorage.setItem('lang', 'de');
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: { estimate: async () => ({ usage: full ? 90 : 10, quota: 100 }), persisted: async () => !full, persist: async () => true },
    });
  }, full);
  await page.goto('./#/');
  await ready(page);
  // «Only one device» is answered (since 21.11.2026 a device with data and the sync off says so on Today; abgleich-punkt.spec.js)
  await put(page, { items: [{ id: 'test_i1', name: 'test_data_gtp_ Cap', nameDe: 'test_data_gtp_ Kappe', ownership: 'owned' }], meta: [{ key: 'syncNudge', off: true, at: '2026-10-09T07:00:00.000Z' }] });
  await page.reload();
  await ready(page);
};

test('Today says nothing when all is well', async ({ page, context }) => {
  await open(page, context, false);
  await expect(page.locator('[data-row="z"]')).toHaveCount(0);
});

// Heute entdoppeln (Noah 30.11.2026 «3a», changed on purpose): the app's own state (space, «keep my data») is not on Today any more,
// it waits under Ich, «Waiting for you»
test('Space is low and the browser does not keep the data: not on Today, it waits under Ich with its button', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, true);
  await expect(page.locator('[data-row="z"]')).toHaveCount(0);
  await page.goto('./#/me');
  const waits = page.locator('[data-section="waiting"]');
  const space = waits.locator('[data-wait="space"]');
  // Impeccable 04.12.2026 (Noah «1a», changed on purpose): «Backup: none yet» and «Data not kept yet» are one line; «Keep my data» is its second button
  const keep = waits.locator('[data-wait="backup"]');
  await expect(space).toContainText(T('Space is running low').slice(0, 5));
  await expect(keep).toBeVisible();
  await shot(page, info, 'ich-zustand', waits);
  // the button asks the browser to keep the data: the line goes away
  await keep.getByRole('button', { name: T('Keep my data') }).click();
  await expect(keep.getByRole('button', { name: T('Keep my data') })).toHaveCount(0);
  await expect(waits.locator('[data-wait="keep"]')).toHaveCount(0);
  await expect(space).toBeVisible();
  expect(errors).toEqual([]);
});
