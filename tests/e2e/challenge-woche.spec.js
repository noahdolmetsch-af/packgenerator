// Bereich: Training, Woche und Challenge
// «Frühaufsteher» und «Zone-2-Woche» (Noah «15» «13» 09.12.2026): the two week challenges on Challenges, from the start time and the pulse curve of a training.
// German, phone + desktop, fictional data only, the clock fixed (Wednesday 9 Dec 2026, Europe/Zurich). SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS ?? null;
async function put(page, rows) {
  await page.evaluate(
    (list) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction([...new Set(list.map((x) => x[0]))], 'readwrite');
          for (const [s, rec] of list) tx.objectStore(s).put(rec);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    rows,
  );
}
// start times are UTC; Zurich is one hour ahead in winter: 05:30Z is 06:30 there
const act = (id, day, startUtc, hist) => ['activities', { id: `test_data_cw_${id}`, day, kind: 'bike', type: 'Ride', name: 'Test ride', movingS: 3600, km: 25, hm: 100, start: `${day}T${startUtc}:00Z`, hist }];
const EASY = [act(1, '2026-12-07', '05:30', { 120: 3600 }), act(2, '2026-12-08', '05:45', { 120: 1800 }), act(3, '2026-12-08', '16:00', { 120: 600 })]; // two before 8, 100 min in zone 2
const HARD = [act(4, '2026-12-09', '16:30', { 160: 1500 })]; // 25 minutes in zone 4

async function start(page, context, rows) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'));
  await page.goto('./#/flow/milestones'); // the first visit seeds the sports
  await ready(page);
  await expect(page.locator('.hob').first()).toBeVisible({ timeout: 30000 });
  await put(page, rows);
  await page.goto('./#/flow/challenges');
  await page.reload();
  await ready(page);
}

test('Early riser and Zone 2 week count this week from the start times and the pulse curves', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, EASY);
  await page.locator('[data-mehr-wege-toggle]').evaluate((s) => { if (!s.closest('details').open) s.click(); }); // the ideas stand behind «Mehr Wege» (Noah «3a» 01.01.2027)
  const box = page.locator('[data-woche]');
  await expect(box).toBeVisible({ timeout: 30000 });
  await expect(page.locator('[data-woche-card]')).toHaveCount(0); // nothing starts by itself
  if (SHOTS) {
    mkdirSync(SHOTS, { recursive: true });
    await box.evaluate((e) => (e.style.cssText += 'outline:3px solid #e8590c;outline-offset:3px'));
    await box.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${SHOTS}/MZ4-wochen-start-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await box.evaluate((e) => (e.style.cssText = ''));
  }
  await box.locator('[data-woche-idea="early"] input').fill('2');
  await box.locator('[data-woche-start="early"]').click();
  const early = page.locator('[data-woche-card="early"]'); // the running ones stand under «Läuft jetzt»
  await expect(early.locator('[data-woche-now]')).toContainText('2 von 2 Trainings vor 8 Uhr diese Woche', { timeout: 30000 });
  await expect(early).toContainText('Diese Woche ist geschafft.');
  await box.locator('[data-woche-idea="zone2"] input').fill('90');
  await box.locator('[data-woche-start="zone2"]').click();
  const zone = page.locator('[data-woche-card="zone2"]');
  await expect(zone.locator('[data-woche-now]')).toContainText('100 von 90 min in Zone 2 diese Woche', { timeout: 30000 });
  await expect(zone).toContainText('Diese Woche ist geschafft.');
  await expect(zone.locator('[data-woche-weeks]')).toContainText('Geschaffte Wochen: 1 von 1');
  if (SHOTS) {
    mkdirSync(SHOTS, { recursive: true });
    await box.evaluate((e) => (e.style.cssText += 'outline:3px solid #e8590c;outline-offset:3px'));
    await box.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${SHOTS}/MZ4-wochen-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await early.getByRole('button', { name: 'Beenden' }).click();
  await expect(page.locator('[data-woche-card="early"]')).toHaveCount(0);
  await expect(box.locator('[data-woche-idea="early"]')).toHaveCount(1); // back as an idea
  expect(errors).toEqual([]);
});

test('Zone 2 week does not count a week with too many hard minutes and says why', async ({ page, context }) => {
  await start(page, context, [...EASY, ...HARD]);
  await page.locator('[data-mehr-wege-toggle]').evaluate((s) => { if (!s.closest('details').open) s.click(); });
  const box = page.locator('[data-woche]');
  await expect(box).toBeVisible({ timeout: 30000 });
  await box.locator('[data-woche-idea="zone2"] input').fill('90');
  await box.locator('[data-woche-start="zone2"]').click();
  const zone = page.locator('[data-woche-card="zone2"]');
  await expect(zone.locator('[data-woche-blocked]')).toContainText('25 harte Minuten liegen über der Grenze von 20', { timeout: 30000 });
  await expect(zone).not.toContainText('Diese Woche ist geschafft.');
});
