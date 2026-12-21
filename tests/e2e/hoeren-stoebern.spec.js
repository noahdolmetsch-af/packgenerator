// Bereich: Kochen und Alltag
// «Hören» › «Stöbern» (Noah 19.12.2026 «1b 2a 3b 4a 5a»): Links zu grossen Podcast-Sammlungen, eigene Links, Ausblenden mit Rückgängig.
// Apples Verzeichnis wird nachgebildet (keine Folgen), nichts geht ins Netz; die Links selbst werden nicht geöffnet, nur ihre Adressen geprüft.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

for (const vp of [{ name: 'Handy', width: 390, height: 844 }, { name: 'Computer', width: 1440, height: 800 }]) {
  test.describe(`Hoeren Stoebern ${vp.name}`, () => {
    let page;
    let context;
    test.beforeEach(async ({ browser }, info) => {
      context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
      page = await context.newPage();
      await start(page, context, info, { lang: 'de' });
      await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 0, results: [] } }));
      await settle(page);
    });
    test.afterEach(async () => {
      await context.close();
    });

    test('Stoebern ist zugeklappt unter den Themen und zeigt vier Gruppen mit Links', async () => {
      await page.goto('./#/hoeren');
      const part = page.locator('[data-hoeren-stoebern]');
      await expect(part).toBeVisible();
      await expect(part.locator('[data-stoebern-group]')).toHaveCount(0);
      // unter den Themen
      const shelves = await page.locator('[data-hoeren-shelves]').boundingBox();
      const box = await part.boundingBox();
      expect(box.y).toBeGreaterThan(shelves.y);
      await part.locator('summary').click();
      await expect(part.locator('[data-stoebern-group]')).toHaveCount(6);
      const sport = part.locator('[data-stoebern-link="genre-1545"]');
      await expect(sport).toHaveText(/Sport/);
      await expect(sport).toHaveAttribute('href', 'https://podcasts.apple.com/ch/genre/1545');
      await expect(sport).toHaveAttribute('target', '_blank');
      await expect(part.locator('[data-stoebern-link="charts-ch"]')).toHaveAttribute('href', 'https://podcasts.apple.com/ch/charts');
      await expect(part.locator('[data-stoebern-link="srf"]')).toContainText('SRF Audio');
      await expect(part.locator('[data-stoebern-link="fyyd"]')).toHaveAttribute('href', 'https://fyyd.de/');
    });

    test('Eigenen Link hinzufuegen, umbenennen, loeschen; einen Link ausblenden und zurueckholen', async () => {
      await page.goto('./#/hoeren');
      const part = page.locator('[data-hoeren-stoebern]');
      await part.locator('summary').click();
      await part.locator('[data-stoebern-add]').click();
      const dlg = page.locator('dialog[open]').last();
      await dlg.locator('input').fill('beispiel-sammlung.example');
      await dlg.getByRole('button', { name: 'Speichern' }).click();
      const own = part.locator('[data-stoebern-own]');
      await expect(own).toHaveCount(1);
      await expect(own.locator('a')).toHaveAttribute('href', 'https://beispiel-sammlung.example/');
      await expect(own).toContainText('beispiel-sammlung.example');
      // gleiche Adresse nochmals: der Hinweis, nichts doppelt
      await part.locator('[data-stoebern-add]').click();
      await page.locator('dialog[open]').last().locator('input').fill('https://beispiel-sammlung.example/');
      await page.locator('dialog[open]').last().getByRole('button', { name: 'Speichern' }).click();
      await expect(page.locator('dialog[open]').last()).toContainText('Diesen Link gibt es hier schon.');
      await page.locator('dialog[open]').last().getByRole('button', { name: 'Verwerfen' }).click();
      await expect(own).toHaveCount(1);
      // umbenennen
      await own.locator('button.dots').click();
      await page.locator('[data-menu="rename"]:visible').click();
      const rn = page.locator('dialog[open]').last();
      await rn.locator('input').fill('Meine Sammlung');
      await rn.getByRole('button', { name: 'Speichern' }).click();
      await expect(own).toContainText('Meine Sammlung');
      // löschen, mit Rückgängig
      await own.locator('button.dots').click();
      await page.locator('[data-menu="remove"]:visible').click();
      await expect(own).toHaveCount(0);
      await page.getByRole('button', { name: 'Rückgängig' }).first().click();
      await expect(own).toHaveCount(1);
      // einen Sender ausblenden und zurückholen
      const srf = part.locator('li', { has: page.locator('[data-stoebern-link="srf"]') });
      await srf.locator('button.dots').click();
      await page.locator('[data-menu="hide"]:visible').click();
      await expect(part.locator('[data-stoebern-link="srf"]')).toHaveCount(0);
      await expect(part.locator('[data-stoebern-unhide]')).toContainText('1');
      await part.locator('[data-stoebern-unhide]').click();
      await expect(part.locator('[data-stoebern-link="srf"]')).toHaveCount(1);
    });
  });
}
