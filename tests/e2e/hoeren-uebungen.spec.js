// Bereich: Kochen und Alltag
// «Hören» › Übungen (Noah 19.12.2026 «4a»): geführte Übungen mit Text, Atemkreis und Zeit; Pause, Beenden; eine fertige Atemübung
// wird als geführte Meditation eingetragen. Die Uhr läuft nachgebildet (page.clock), die Stimme des Geräts wird nicht geprüft.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const sessions = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('flowSessions').objectStore('flowSessions').getAll();
          q.onsuccess = () => (r.result.close(), ok(q.result));
        };
      }),
  );

test.describe('Hoeren Uebungen', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await page.clock.install({ time: new Date('2026-12-16T18:00:00+01:00') });
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 0, results: [] } }));
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Reiter Uebungen, Atemuebung mit Kreis, Pause, fertig, als Meditation eintragen', async () => {
    await page.goto('./#/hoeren');
    await page.locator('a[data-key="uebungen"]').click();
    await expect(page).toHaveURL(/#\/hoeren\?tab=uebungen/);
    await expect(page.locator('[data-uebungen-kind="breath"] [data-uebung]')).toHaveCount(3);
    await expect(page.locator('[data-uebungen-kind="stretch"]')).toContainText('Dehnen nach dem Velo');
    await page.locator('[data-uebung="box"] [data-uebung-start]').click();
    const run = page.locator('[data-uebung-run="box"]');
    await expect(run.locator('[data-uebung-say]')).toContainText('Sitz aufrecht');
    await page.clock.runFor(13_000);
    await expect(run.locator('[data-uebung-say]')).toHaveText('Atme ein');
    await expect(run.locator('.circle')).toHaveAttribute('data-phase', 'in');
    // pause holds the step
    await run.locator('[data-uebung-toggle]').click();
    await expect(run.locator('[data-uebung-toggle]')).toContainText('Weiter');
    await page.clock.runFor(30_000);
    await expect(run.locator('[data-uebung-say]')).toHaveText('Atme ein');
    await run.locator('[data-uebung-toggle]').click();
    await page.clock.runFor(5 * 60_000);
    await expect(run.locator('[data-uebung-done]')).toBeVisible();
    await run.locator('[data-uebung-enter]').click();
    await expect(run.locator('[data-uebung-entered]')).toHaveAttribute('href', '#/flow/act/meditation');
    await expect.poll(async () => (await sessions(page)).map((s) => [s.art, s.actId, s.guided])).toEqual([['guided', 'meditation', 'box']]);
  });

  test('Adresse mit play zeigt die Uebung zuerst, Dehnen zaehlt nicht als Meditation, Beenden schliesst', async () => {
    await page.goto('./#/hoeren?tab=uebungen&play=velo');
    const wanted = page.locator('[data-uebung-wanted="velo"]');
    await expect(wanted).toContainText('Dehnen nach dem Velo');
    await wanted.locator('button').first().click();
    const run = page.locator('[data-uebung-run="velo"]');
    await expect(run.locator('[data-uebung-say]')).toContainText('schüttle die Beine aus');
    await expect(page.locator('[data-uebung-wanted]')).toHaveCount(0);
    await page.clock.runFor(10 * 60_000);
    await expect(run.locator('[data-uebung-done]')).toBeVisible();
    await expect(run.locator('[data-uebung-enter]')).toHaveCount(0);
    await run.locator('[data-uebung-stop]').click();
    await expect(page.locator('[data-uebung-run]')).toHaveCount(0);
  });
});
