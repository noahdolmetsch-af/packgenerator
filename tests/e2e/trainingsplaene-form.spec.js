// Bereich: Training, Woche und Challenge
// «Der Plan kennt deine Form» (Noah 07.12.2026): Trainingspläne › ein Plan «Rückwärts ab Renntag»: die Wochen richten sich nach dem, was du jetzt
// trainierst, und passen in die Wochen, die noch bleiben. Erfundene Fahrten und Rennen; alles ausserhalb des Vorschau-Servers ist gesperrt.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import DE from '../../src/lib/i18n/de/index.js';

const zurichToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${zurichToday()}T12:00:00Z`));
const put = (page, store, rec) =>
  page.evaluate(
    ([s, r]) =>
      new Promise((ok, bad) => {
        const o = indexedDB.open('pack-generator');
        o.onsuccess = () => {
          const tx = o.result.transaction(s, 'readwrite');
          tx.objectStore(s).put(r);
          tx.oncomplete = () => (o.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rec],
  );

test('the weeks follow your form and squeeze into the weeks that are left; «The template» gives the old plan back', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  // four full weeks of rides: about 5 hours a week (two rides of 2.5 hours)
  for (let w = 1; w <= 4; w++) {
    await put(page, 'activities', { id: `f${w}a`, name: 'Beispielrunde A', type: 'Ride', kind: 'bike', day: day(-7 * w - 8), time: '09:00', km: 60, hm: 500, movingS: 9000, hist: null });
    await put(page, 'activities', { id: `f${w}b`, name: 'Beispielrunde B', type: 'Ride', kind: 'bike', day: day(-7 * w - 10), time: '09:00', km: 60, hm: 500, movingS: 9000, hist: null });
  }
  await put(page, 'trips', { id: 'trip-race', title: 'Beispiel-Rennen', startDate: day(40), days: 3, domain: 'bike', status: 'planned', event: true });
  await page.goto('./#/flow/plans/multi');
  await page.reload(); // Dexie keeps its own cache
  await ready(page);
  await expect(page.locator('[data-plan-race]')).toHaveValue('trip-race');

  const form = page.locator('[data-plan-form]');
  await expect(form).toBeVisible(); // the race is 40 days away: fewer weeks than the 12 of the plan
  await expect(form).toContainText(DE['The weeks follow']);
  await expect(form).toContainText(DE['Your form']);
  await expect(form.locator('[data-plan-verdict]')).toHaveCount(1);
  const rows = page.locator('[data-section="plan-weeks"] li');
  const shaped = await rows.count();
  expect(shaped).toBeGreaterThanOrEqual(5);
  expect(shaped).toBeLessThanOrEqual(7); // from this week to the race week
  await expect(page.locator('[data-plan-gone]')).toHaveCount(0);

  await form.getByRole('button', { name: DE['The template'], exact: true }).click();
  await expect(page.locator('[data-plan-gone]')).toHaveCount(1); // the old way: the first weeks fall away
  await expect(form.locator('[data-plan-verdict]')).toHaveCount(0);
  await form.getByRole('button', { name: DE['Your form'], exact: true }).click();
  await expect(rows).toHaveCount(shaped);

  // written into the week plan: sessions from the shape, none on or after the race day
  await page.locator('[data-plan-try]').click();
  await expect(page).toHaveURL(/#\/flow\/training$/);
});

test('a plan without a form and with all its weeks left stays as it was', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', { id: 'trip-race', title: 'Beispiel-Rennen', startDate: day(120), days: 3, domain: 'bike', status: 'planned', event: true });
  await page.goto('./#/flow/plans/multi');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-plan-date]')).toHaveValue(day(120));
  await expect(page.locator('[data-plan-form]')).toHaveCount(0);
  await expect(page.locator('[data-section="plan-weeks"] li')).toHaveCount(12);
});
