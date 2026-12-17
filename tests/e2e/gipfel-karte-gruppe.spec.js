// Bereich: Gipfelbuch und Rückblick
// F-11 (Noah 17.12.2026 «einverstanden»): on the Gipfel-Karte «Um dich» two places that lie on top of each other are one dot with a
// number, a tap opens both places, and names without room are counted under the map. Fictional places, tiles answered with a pixel.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

test('Gipfel-Karte: two places on one dot show a number and both open on a tap', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.route(/^https:\/\/[^/]*(geo\.admin\.ch|openstreetmap\.org)\//, (route) => route.fulfill({ contentType: 'image/png', body: PX }));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  const places = [
    { id: 'tg1', name: 'Testhorn Eins', ele: 2100, lat: 52.0, lon: 10.0 },
    { id: 'tg2', name: 'Testhorn Zwei', ele: 2110, lat: 52.0002, lon: 10.0003 },
    { id: 'tg3', name: 'Testgrat', ele: 2050, lat: 52.3, lon: 10.0 },
  ];
  await put(page, { settings: [{ key: 'homePlace', value: { name: 'Testort', lat: 52.02, lon: 10.05 } }, { key: 'gipfelbuch', value: { places, visits: [], dismissed: [] } }] });
  await page.goto('./#/flow/gipfelbuch/karte');
  const main = page.locator('main');
  await page.reload();
  const tiles = main.locator('[data-gk-tiles]');
  await expect(tiles).toBeVisible();
  // the two close places are one dot with the number 2, the name carries «+1»
  const count = tiles.locator('[data-gk-count]');
  await expect(count).toHaveCount(1);
  await expect(count).toHaveText('2');
  await expect(tiles.locator('text.dn', { hasText: '+1' })).toHaveCount(1);
  // a tap opens both places above the list
  await tiles.locator('circle.dot.year').first().dispatchEvent('click');
  const picked = main.locator('[data-gk-picked]');
  await expect(picked).toBeVisible();
  await expect(picked.locator('[data-gk-row]')).toHaveCount(2);
  await expect(picked).toContainText('Testhorn Eins');
  await expect(picked).toContainText('Testhorn Zwei');
  await expect(main.locator('[data-gk-hidden]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
