// Bereich: Training, Woche und Challenge
// «Meditation hakt die Gewohnheit selbst ab» (Noah «1a» 04.12.2026): a meditation made in the app ticks «Meditation» of that day in
// «Meine Woche»; a tick taken away by hand stays away. German, phone + desktop, fictional data only, clock Tuesday 1 Dec 2026 (the standard week has «Meditation» on Tuesday, Thursday and Saturday).
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';

const ticked = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('settings').objectStore('settings').get('training.weeklog');
          q.onsuccess = () => (r.result.close(), res(Object.values(q.result?.value?.weeks ?? {}).some((w) => w.done?.['med@1'])));
        };
      }),
  );

test('Meditation aus der App hakt «Meditation» in der Woche ab, ein weggenommener Haken bleibt weg', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2026-12-01T07:00:00+01:00') });
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 Std');

  // before: the habit of Tuesday is open
  await page.goto('./#/flow/training');
  await ready(page);
  const tick = page.locator('[data-wp-tick="med@1"]');
  await expect(tick).not.toBeChecked();

  // a meditation of one minute from «Heute abhaken»
  await page.goto('./#/flow');
  await ready(page);
  await page.locator('[data-act="meditation"]').click();
  const sheet = page.locator('dialog[data-med-sheet][open]');
  await sheet.locator('[data-min-own]').fill('1');
  await sheet.locator('[data-start="sheet"]').click();
  await expect(page.locator('dialog.sess[open]')).toBeVisible();
  await page.clock.runFor(61_000);
  await expect(page.locator('dialog.sess[open]')).toHaveCount(0);
  await expect(page.locator('.ftoast')).toContainText('1 Min');

  // after: «Meine Woche» has the habit ticked
  await expect(async () => {
    await page.goto('./#/flow/training'); // a phone may still be on its way back to «Heute abhaken» from the session
    await expect(tick).toBeChecked({ timeout: 4000 });
  }).toPass({ timeout: 30_000 });

  // the tick can be taken away, and it stays away
  await tick.uncheck();
  await expect(tick).not.toBeChecked();
  await expect.poll(() => ticked(page)).toBe(false); // written to the database before the page reloads
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-wp-tick="med@1"]')).not.toBeChecked();
  expect(errors).toEqual([]);
});
