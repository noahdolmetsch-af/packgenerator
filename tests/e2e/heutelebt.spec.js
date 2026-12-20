// Bereich: Heute
// «Das Heutebild weiss es» (Probe 3 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, docs/decisions/heutelebt.md): under the greeting a drawn picture
// stands in place of the date and weather line; the sky is the weather, the light is last night, the numbers come on a tap. A switch brings the line back.
// Fictional data only (home0460-fixture: Friday 9 October 2026, 09:00, Open-Meteo mocked); the sleep values are invented.
import { test, expect } from './clock.js';
import { openHome, day } from './home0460-fixture.js';

async function putHealth(page, rows) {
  await page.evaluate(
    (rows) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('healthDays', 'readwrite');
          for (const row of rows) tx.objectStore('healthDays').put(row);
          tx.oncomplete = () => (r.result.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    rows,
  );
}

test('the picture replaces the date and weather line and shows the numbers on a tap', async ({ page, context }, info) => {
  await openHome(page, context, info);
  const lebt = page.locator('[data-heutelebt]');
  await expect(lebt).toBeVisible();
  await expect(lebt.locator('[data-heutelebt-date]')).toContainText('Okt');
  await expect(lebt.locator('[data-weather]')).toContainText('14°');
  await expect(lebt).toHaveAttribute('data-light', 'none'); // no value of last night: the picture says nothing about the night
  await expect(lebt.locator('[data-lebt-tap="night"]')).toHaveCount(0);
  await expect(page.locator('[data-section="greeting"] p.dl')).toHaveCount(0);
  await lebt.locator('[data-lebt-tap="wx"]').click();
  await expect(lebt.locator('[data-lebt-tap="wx"]')).toHaveAttribute('aria-expanded', 'true');
  await expect(lebt.locator('[data-lebt-more="wx"] [data-weather-range]')).toContainText('↑');
  await expect(lebt.locator('[data-lebt-more="wx"] a[href="#/wetter"]')).toBeVisible();
  await lebt.locator('[data-lebt-tap="wx"]').click();
  await expect(lebt.locator('[data-lebt-more]')).toHaveCount(0);
});

test('a night under the usual range gives the evening light, a usual night a bright sun', async ({ page, context }, info) => {
  await openHome(page, context, info);
  const past = Array.from({ length: 40 }, (_, i) => ({ date: day(-(i + 1)), hrvMs: 50, sleep: { asleepMin: 450 } }));
  await putHealth(page, [...past, { date: day(0), hrvMs: 50, sleep: { asleepMin: 320 } }]);
  await page.reload();
  const lebt = page.locator('[data-heutelebt]');
  await expect(lebt).toHaveAttribute('data-light', 'short');
  await expect(lebt).toHaveAttribute('data-sky', 'evening');
  await expect(lebt.locator('[data-heutelebt-light]')).toHaveText('Kurze Nacht.');
  await lebt.locator('[data-lebt-tap="night"]').click();
  await expect(lebt.locator('[data-lebt-more="night"]')).toContainText('unter deinem üblichen Bereich');
  await expect(lebt.locator('[data-lebt-more="night"] a[href="#/flow/form"]')).toBeVisible();
  await putHealth(page, [{ date: day(0), hrvMs: 50, sleep: { asleepMin: 455 } }]);
  await page.reload(); // a write past Dexie is seen after a reload
  await expect(lebt).toHaveAttribute('data-light', 'good');
  await expect(lebt).toHaveAttribute('data-sky', 'morning');
  await expect(lebt.locator('[data-heutelebt-light]')).toHaveText('Nacht im üblichen Bereich.');
});

test('switched off, Today shows the date and weather line as before', async ({ page, context }, info) => {
  await context.addInitScript(() => localStorage.setItem('ops.heutelebt', '0'));
  await openHome(page, context, info);
  await expect(page.locator('[data-weather]')).toBeVisible();
  await expect(page.locator('[data-section="greeting"] p.dl')).toBeVisible();
  await expect(page.locator('[data-heutelebt]')).toHaveCount(0);
});
