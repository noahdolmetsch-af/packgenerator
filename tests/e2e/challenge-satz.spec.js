// Bereich: Training, Woche und Challenge
// «Eigene Challenge in einem Satz» (Noah «17» 09.12.2026): «5 × Gym im Dezember» becomes a counter challenge of the sport after one tap on «Anlegen».
// German, phone + desktop, fictional data only (the seeded sports), the clock fixed (Wednesday 9 Dec 2026, Europe/Zurich). SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS ?? null;

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'));
  await page.goto('./#/flow/milestones'); // the first visit seeds the sports
  await ready(page);
  await expect(page.locator('[data-ms-all], .hob').first()).toBeVisible({ timeout: 30000 });
  await page.goto('./#/flow/challenges');
  await page.reload();
  await ready(page);
}
const stored = (page) =>
  page.evaluate(
    () =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const g = r.result.transaction(['settings']).objectStore('settings').get('challenges');
          g.onsuccess = () => (r.result.close(), ok(g.result?.value ?? []));
          g.onerror = () => bad(g.error);
        };
      }),
  );

test('A sentence like «5 × Gym im Dezember» shows what the app understood and starts the counter challenge only after «Anlegen»', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  const box = page.locator('[data-satz]');
  await expect(box).toBeVisible({ timeout: 30000 });
  await box.locator('[data-mehr-wege-toggle]').evaluate((s) => { if (!s.closest('details').open) s.click(); }); // the sentence stands behind «Mehr Wege» (Noah «3a» 01.01.2027)
  await box.locator('[data-satz-input]').fill('5 × Gym im Dezember');
  const pv = box.locator('[data-satz-preview]');
  await expect(pv).toContainText('5 × Gym');
  await expect(pv).toContainText('bis 31. Dezember');
  expect(await stored(page)).toEqual([]); // a suggestion only
  if (SHOTS) {
    mkdirSync(SHOTS, { recursive: true });
    await box.evaluate((e) => (e.style.cssText += 'outline:3px solid #e8590c;outline-offset:3px'));
    await box.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${SHOTS}/MZ3-satz-vorschau-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await pv.locator('[data-satz-create]').click();
  const row = page.locator('[data-satz-running]'); // it runs under «Läuft jetzt», outside the card
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('5 × Gym');
  await expect(row).toContainText('0 von 5 bis 31. Dezember');
  const list = await stored(page);
  expect(list).toHaveLength(1);
  expect(list[0]).toMatchObject({ actId: 'gym', times: 5, from: '2026-12-09', until: '2026-12-31' });
  await expect(box.locator('[data-satz-input]')).toHaveValue('');
  await row.getByRole('button', { name: 'Beenden' }).click();
  await expect(page.locator('[data-satz-running]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('An unknown sport asks which one; a sentence without a number says what is missing', async ({ page, context }) => {
  await start(page, context);
  const box = page.locator('[data-satz]');
  await expect(box).toBeVisible({ timeout: 30000 });
  await box.locator('[data-mehr-wege-toggle]').evaluate((s) => { if (!s.closest('details').open) s.click(); });
  await box.locator('[data-satz-input]').fill('3 × Tauchen im Januar');
  await expect(box.locator('[data-satz-preview]')).toContainText('Ich kenne keine Sportart «tauchen»');
  await expect(box.locator('[data-satz-create]')).toBeDisabled();
  await box.locator('[data-satz-preview]').getByRole('button', { name: 'Yoga' }).click();
  await expect(box.locator('[data-satz-create]')).toBeEnabled();
  await expect(box.locator('[data-satz-preview]')).toContainText('3 × Yoga');
  await expect(box.locator('[data-satz-preview]')).toContainText('vom 1. Januar bis 31. Januar');
  await box.locator('[data-satz-input]').fill('Gym im Dezember');
  await expect(box.locator('[data-satz-none]')).toContainText('Ich brauche eine Zahl');
});
