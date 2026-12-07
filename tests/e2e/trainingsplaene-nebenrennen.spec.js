// Bereich: Training, Woche und Challenge
// «Mehrere Rennen» (Noah 07.12.2026): Trainingspläne › ein Plan: ein weiteres Rennen vor dem Renntag lässt sich als B- oder C-Rennen merken,
// und die Wochen rundherum werden ruhiger. Erfundene Daten; alles ausserhalb des Vorschau-Servers ist gesperrt.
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

test('another race is marked B: the weeks around it get calmer, a race too close to the A race stays as it is', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  const trip = (id, title, n) => ({ id, title, startDate: day(n), days: 1, domain: 'bike', status: 'planned', event: true });
  await put(page, 'trips', trip('trip-a', 'Grosses Beispielrennen', 90));
  await put(page, 'trips', trip('trip-b', 'Frühjahrsrennen', 40));
  await put(page, 'trips', trip('trip-near', 'Zu nah', 80));
  await page.goto('./#/flow/plans/multi');
  await page.reload(); // Dexie keeps its own cache
  await ready(page);
  await page.locator('[data-plan-race]').selectOption('trip-a');
  await expect(page.locator('[data-plan-date]')).toHaveValue(day(90));

  const side = page.locator('[data-plan-side]');
  await expect(side).toContainText(DE['Other races before your race day']);
  await expect(side.locator('[data-plan-side-close]')).toContainText('Zu nah'); // the last two weeks: the taper wins, nothing to choose
  await expect(page.locator('[data-week-side]')).toHaveCount(0); // not marked: the plan is as before
  const hoursOf = async () => (await page.locator('[data-section="plan-weeks"] .wh').allTextContents()).join('|');
  const before = await hoursOf();

  const group = side.getByRole('group', { name: /Frühjahrsrennen/ });
  await group.getByRole('button', { name: DE['B race'], exact: true }).click();
  await expect(group.getByRole('button', { name: DE['B race'], exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-week-side]').first()).toContainText('Frühjahrsrennen');
  await expect(page.locator('[data-week-side]')).toHaveCount(3); // the week before, the race week, the week after (some may be easy anyway: still noted)
  expect(await hoursOf()).not.toBe(before);

  // the mark stays after a reload, and «Not counted» takes it back
  await page.reload();
  await ready(page);
  await page.locator('[data-plan-race]').selectOption('trip-a');
  await expect(side.getByRole('group', { name: /Frühjahrsrennen/ }).getByRole('button', { name: DE['B race'], exact: true })).toHaveAttribute('aria-pressed', 'true');
  await side.getByRole('group', { name: /Frühjahrsrennen/ }).getByRole('button', { name: DE['Not counted'], exact: true }).click();
  await expect(page.locator('[data-week-side]')).toHaveCount(0);
  expect(await hoursOf()).toBe(before);
});
