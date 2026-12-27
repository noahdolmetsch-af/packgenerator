// Bereich: Neuland, Träume und Abenteuer
// «Seen» (Noah «1a 2b 3a 4b 5a und c» 23.12.2026): the goal card «Ziel: alle Seen» in Neuland, the two stages («Vorbeigefahren», «Am See gewesen»),
// the small ponds on request and the quiet line on Heute. Fictional data only.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const SHOTS = process.env.SHOTS_DIR ?? null;
// the new part gets a frame (Noah 01.12.2026), the picture is the real screen: phone 390, laptop 1440×800, computer 1440×900
const shot = async (page, info, name, box = null) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  if (box) {
    await box.evaluate((e) => (e.style.cssText += 'outline:3px solid #e8590c;outline-offset:3px'));
    await box.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -70));
  }
  const sizes = info.project.name === 'phone' ? [['390', null]] : [['1440x800', { width: 1440, height: 800 }], ['1440x900', { width: 1440, height: 900 }]];
  for (const [label, size] of sizes) {
    if (size) await page.setViewportSize(size);
    if (box) await box.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SHOTS}/${name}-${label}.png` });
  }
};
// a ride along the Zürichsee and past the Türlersee and the Seelisbergsee (made-up ride, real places)
const LINE = [[47.3769, 8.5417], [47.33, 8.55], [47.27, 8.6], [47.273, 8.499], [47.2, 8.5], [47.1, 8.5], [46.9586, 8.5723]];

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

test('Goal all lakes: card, two stages, small ponds on request, one line on Heute', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await expect(page.locator('[data-seen-zeile]')).toHaveCount(0); // no kept count yet

  await put(page, 'trips', [{ id: `${P}seen`, title: `${P}Seenrunde`, domain: 'bikepacking', startDate: today(), days: 1, status: 'done', entries: [], route: { name: `${P}Seen`, km: 60, line: LINE } }]);
  await page.goto('./#/neuland?c=lakes');
  await page.reload();
  await ready(page);
  const card = page.locator('[data-seen-ziel]');
  await expect(card).toBeVisible({ timeout: 30000 });
  await expect(card).toContainText(DE['Goal: all lakes']);
  const total = async () => Number(((await card.locator('[data-sz-count]').innerText()).match(/von\s+(\d+)/) ?? [])[1]);
  const first = await total();
  expect(first).toBeGreaterThan(300);
  expect(first).toBeLessThan(500);
  await expect(card.locator('[data-sz-stages]')).toBeVisible();
  await expect(card.locator('[data-sz-high]')).toBeVisible();
  await expect(card.locator('[data-sz-kt]').first()).toBeVisible();
  await shot(page, info, 'SZ1-karte', card);

  // the two stages: the Seelisbergsee was only passed; one tap makes it «Am See gewesen»
  const row = page.locator('.rows .row', { hasText: 'Seelisbergsee' });
  await page.locator('.nl-list input[type="search"]').fill('Seelisbergsee');
  await expect(row).toContainText(DE['Passed by']);
  await row.locator('.nm').click();
  const dlg = page.locator('dialog.nl-item');
  await expect(dlg).toBeVisible();
  await shot(page, info, 'SZ2-fenster', dlg.locator('[data-nli-there]'));
  await dlg.locator('[data-nli-there]').click();
  await expect(row).toContainText(DE['Been there']);
  await expect(row).not.toContainText(DE['Passed by']);
  await row.locator('.nm').click();
  await expect(dlg.locator('[data-nli-passed]')).toBeVisible();
  await dlg.locator('[data-nli-passed]').click();
  await expect(row).toContainText(DE['Passed by']);
  await page.locator('.nl-list input[type="search"]').fill('');

  // the small ponds on request: the total grows, switched off again it is the same as before
  await card.locator('[data-sz-small]').check();
  await expect.poll(total, { timeout: 30000 }).toBeGreaterThan(first + 300);
  await card.locator('[data-sz-small]').uncheck();
  await expect.poll(total, { timeout: 30000 }).toBe(first);

  // Heute: the line with the kept count; «Ausblenden» takes it away, the checkbox in the card brings it back
  await page.goto('./');
  await ready(page);
  const line = page.locator('[data-seen-zeile]');
  await expect(line).toContainText(String(first), { timeout: 30000 });
  await shot(page, info, 'SZ3-heute', line);
  await line.locator('[data-seen-zeile-hide]').click();
  await expect(line).toHaveCount(0);
  await page.goto('./#/neuland?c=lakes');
  await page.reload();
  await ready(page);
  const box = page.locator('[data-sz-row]');
  await expect(box).not.toBeChecked({ timeout: 30000 });
  await box.check();
  await page.goto('./');
  await ready(page);
  await expect(page.locator('[data-seen-zeile]')).toBeVisible({ timeout: 30000 });
  expect(errors).toEqual([]);
});
