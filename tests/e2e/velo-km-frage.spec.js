// Bereich: Heute
// «Welches Velo, wie viele Kilometer?» (Noah 10.12.2026 «1-7 alle umsetzen»): after a ride ticked by hand the page «Geschafft» asks, freely,
// for the bike and the km; the answer is one entry in the ride ledger and goes with «Zurücknehmen». Fictional data only.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';
const BIKE = { id: 'vk-b1', name: 'test_data_gtp_ Gravel', km: 1000, kmDate: '2026-10-01' };
const OPEN = { id: 'km-open-vk-b1', bikeId: 'vk-b1', date: '2026-10-01', km: 1000, kind: 'start', source: 'hand', state: 'counted', by: 'user', sure: 'user', at: '2026-10-01T08:00:00Z' };

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, { bikes: [BIKE], kmBook: [OPEN] });
  await page.reload();
  await ready(page);
}
const kmRows = (page) =>
  page.evaluate(async () => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const all = await new Promise((res) => {
      const q = db.transaction('kmBook').objectStore('kmBook').getAll();
      q.onsuccess = () => res(q.result);
    });
    const bike = await new Promise((res) => {
      const q = db.transaction('bikes').objectStore('bikes').get('vk-b1');
      q.onsuccess = () => res(q.result);
    });
    db.close();
    return { rides: all.filter((e) => e.kind === 'ride' && e.date === '2026-10-09'), km: bike.km };
  });

test('VK-1 a ride ticked by hand asks for bike and km, the km land in the ledger and can be taken back', async ({ page, context }, info) => {
  await open(page, context);
  const tile = page.locator('main [data-act="bike"]').first();
  await expect(tile).toBeVisible();
  await press(tile, info);
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  const row = page.locator('[data-geschafft-km]');
  await expect(row).toBeVisible();
  await expect(row).toContainText(T('Which bike, how many km? (optional)'));
  // one bike: it is preselected
  await expect(page.locator('[data-km-bike="vk-b1"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-km-set]')).toBeEnabled();
  await page.locator('[data-km-input]').fill('abc');
  await press(page.locator('[data-km-set]'), info);
  await expect(page.locator('[data-km-hint]')).toContainText('0.1');
  await page.locator('[data-km-input]').fill('32,5');
  if (SHOTS) await page.locator('[data-geschafft-km]').evaluate((el) => el.style.setProperty('outline', '3px solid #e8590c', 'important')); // the new part gets its frame
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/velo-km-frage-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  await press(page.locator('[data-km-set]'), info);
  await expect(page.locator('[data-geschafft-km-done]')).toContainText('32.5');
  await expect(page.locator('[data-geschafft-km-done]')).toContainText('Gravel');
  const s = await kmRows(page);
  expect(s.rides).toHaveLength(1);
  expect(s.rides[0]).toMatchObject({ bikeId: 'vk-b1', km: 32.5, source: 'hand' });
  expect(s.km).toBe(1033);
  if (process.env.SHOTS) await page.screenshot({ path: `${SHOTS}/velo-km-erledigt-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  await press(page.locator('[data-geschafft-km-undo]'), info);
  await expect(page.locator('[data-km-input]')).toBeVisible();
  const t = await kmRows(page);
  expect(t.rides).toHaveLength(0);
  expect(t.km).toBe(1000);
});

test('VK-2 taking the whole tick back takes the km back too', async ({ page, context }, info) => {
  await open(page, context);
  await press(page.locator('main [data-act="bike"]').first(), info);
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  await page.locator('[data-km-input]').fill('20');
  await press(page.locator('[data-km-set]'), info);
  await expect(page.locator('[data-geschafft-km-done]')).toBeVisible();
  await press(page.locator('[data-geschafft-undo]'), info);
  await expect(page).toHaveURL(/#\/flow$/);
  const s = await kmRows(page);
  expect(s.rides).toHaveLength(0);
  expect(s.km).toBe(1000);
});
