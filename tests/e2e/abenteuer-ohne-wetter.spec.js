// Bereich: Neuland, Träume und Abenteuer
// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 5): «Als Nächstes» without any weather says so in one honest line
// instead of seven dashes and «No day of this week fits a round yet». Fictional data only (a home place, no forecast, no network).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

test('Up next without weather: one line says the weather is missing, no empty week, no «no day fits»', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await page.evaluate(
    () =>
      new Promise((ok, fail) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => fail(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'homePlace', value: { name: 'test_data_gtp_Zürich', lat: 47.3769, lon: 8.5417 } });
          tx.oncomplete = () => ok();
          tx.onerror = () => fail(tx.error);
        };
      }),
  );
  await page.goto('./#/trips/abenteuer/naechstes');
  await page.reload();
  await ready(page);
  const line = page.locator('[data-woche-ohne-wetter]');
  await expect(line).toBeVisible({ timeout: 30000 });
  await expect(line).toHaveText(T('The weather is missing. The week needs the internet once.'));
  await expect(page.locator('[data-woche-streifen]')).toHaveCount(0);
  await expect(page.getByText(T('No day of this week fits a round yet. Dry weather and about three free hours make one.'))).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
