// «Gemeinden abhaken» (Noah 27.11.2026 «1a»): Neuland starts with the goal card «Ziel: alle Gemeinden»; Heute shows one quiet line once Neuland
// has kept the count; «Ausblenden» takes it away and the checkbox in the goal card brings it back. Fictional data only.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};
const inDays = (n) => {
  const d = new Date(`${today()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n); // calendar-day arithmetic
  return d.toISOString().slice(0, 10);
};
const LINE = [[47.3769, 8.5417], [47.35, 8.56], [47.32, 8.58], [47.29, 8.6], [47.26, 8.63]];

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

test('Goal all municipalities: card on Neuland, one line on Heute, switch off and on', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  // no kept count yet: no line on Heute
  await expect(page.locator('[data-gemeinden-zeile]')).toHaveCount(0);

  // a tour is planned: the line «Gemeinden» stands as before (without one the card «Vorschlag des Tages» takes it, Noah «1-5a» 02.01.2027)
  await put(page, 'trips', [{ id: `${P}naechste`, title: `${P}Naechste`, domain: 'bikepacking', startDate: inDays(3), days: 1, status: 'planned', entries: [] }, { id: `${P}see`, title: `${P}Seerunde`, domain: 'bikepacking', startDate: today(), days: 1, status: 'done', entries: [], route: { name: `${P}See`, km: 30, line: LINE } }]);
  await page.goto('./#/neuland');
  await page.reload();
  await ready(page);
  const card = page.locator('[data-gemeinden-ziel]');
  await expect(card).toBeVisible({ timeout: 20000 });
  await expect(card).toContainText(DE['Goal: all municipalities']);
  await expect(card.locator('[data-gz-count]')).toContainText('2134'); // 2134 municipalities (2024)
  await expect(card.locator('[data-gz-kt]').first()).toBeVisible();
  await shot(page, info, 'GZ1-neuland');

  // Heute: the line with the kept count
  await page.goto('./');
  await ready(page);
  const line = page.locator('[data-gemeinden-zeile]');
  await expect(line).toContainText('2134', { timeout: 20000 });
  await shot(page, info, 'GZ2-heute');
  await line.locator('a').click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/trips/gemeinden');

  // «Ausblenden» takes it away, the checkbox on Neuland brings it back
  await page.goBack();
  await ready(page);
  await line.locator('[data-gemeinden-zeile-hide]').click();
  await expect(line).toHaveCount(0);
  await page.goto('./#/neuland');
  await page.reload();
  await ready(page);
  const box = page.locator('[data-gz-row]');
  await expect(box).not.toBeChecked({ timeout: 20000 });
  await box.check();
  await page.goto('./');
  await ready(page);
  await expect(page.locator('[data-gemeinden-zeile]')).toBeVisible({ timeout: 20000 });
  expect(errors).toEqual([]);
});
