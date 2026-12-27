// Bereich: Neuland, Träume und Abenteuer
// «Seen» Schritt 3 (Noah «4b» 23.12.2026): under the goal card of the lakes the list «Unknown lakes nearby» (nearest to home first) and the button
// «Lake round», which asks the (faked) bike router once for a round past two or three of them. Fictional home place and ride; no real network.
import { test, expect } from './clock.js';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z ]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const BIKE = base.tables.bikes[0];
const SHOTS = process.env.SHOTS_DIR ?? null;
// the new part gets a frame (Noah 01.12.2026), the picture is the real screen: phone 390, laptop 1440×800, computer 1440×900
const shot = async (page, info, name, box) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await box.evaluate((e) => (e.style.cssText += 'outline:3px solid #e8590c;outline-offset:3px'));
  const sizes = info.project.name === 'phone' ? [['390', null]] : [['1440x800', { width: 1440, height: 800 }], ['1440x900', { width: 1440, height: 900 }]];
  for (const [label, size] of sizes) {
    if (size) await page.setViewportSize(size);
    await box.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -80));
    await page.screenshot({ path: `${SHOTS}/${name}-${label}.png` });
  }
};
// a fictional round as the bike router would answer it
const ROUND = {
  type: 'FeatureCollection',
  features: [{ type: 'Feature', properties: { 'track-length': '48300', 'filtered ascend': '420', 'total-time': '9800' }, geometry: { type: 'LineString', coordinates: [[8.7, 47.2, 410], [8.74, 47.22, 430], [8.8, 47.25, 450], [8.7, 47.2, 410]] } }],
};

async function put(page, store, rows) {
  await page.evaluate(
    ([name, list]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          for (const row of list) tx.objectStore(name).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rows],
  );
}

test('Unknown lakes nearby and the lake round: list, one router request, plan as a trip', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const asked = [];
  await context.route(/brouter\.de/, (r) => (asked.push(r.request().url()), r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ROUND) })));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)(?!brouter\.de)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/neuland?c=lakes');
  await ready(page);
  // without a home place: one button sets it
  const box = page.locator('[data-seen-nah]');
  await expect(box).toBeVisible({ timeout: 30000 });
  await expect(box.locator('[data-sn-home]')).toBeVisible();
  await expect(box.locator('[data-sn-list]')).toHaveCount(0);

  // with a home place (Zug area, lakes all around): the nearest unknown lakes, nearest first
  await put(page, 'settings', [{ key: 'homePlace', value: { name: `${P}Zug`, lat: 47.1724, lon: 8.5174 } }]);
  await put(page, 'bikes', [BIKE]);
  await page.reload();
  await ready(page);
  const list = box.locator('[data-sn-list]');
  await expect(list).toBeVisible({ timeout: 30000 });
  const rows = list.locator('[data-sn-lake]');
  expect(await rows.count()).toBeGreaterThan(0);
  expect(await rows.count()).toBeLessThanOrEqual(5);
  const km = async (i) => Number((await rows.nth(i).locator('small').innerText()).match(/([\d.]+) km/)[1]);
  if ((await rows.count()) > 1) expect(await km(0)).toBeLessThanOrEqual(await km(1));
  await shot(page, info, 'SN1-liste', box);

  // the round: one request, km and time, plan as a trip
  await box.locator('[data-sn-round]').click();
  const dlg = page.locator('dialog[data-spot-round][open]');
  await expect(dlg.locator('[data-sp-result]')).toContainText('48 km');
  expect(asked.length).toBe(1);
  await expect(dlg).toContainText(T('A round from home past lakes you have never been to.'));
  await shot(page, info, 'SN2-runde', dlg.locator('[data-sp-result]'));
  await dlg.locator('[data-sp-plan]').click();
  await expect(page).toHaveURL(/#\/pack/);
  expect(errors).toEqual([]);
});
