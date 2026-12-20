// Bereich: Kochen und Alltag
// «Hören» › Favoriten (Noah 20.12.2026 «zudem müssen wir einen Ort schaffen, an dem die Favoriten landen»): alles mit Stern an einem Ort.
// Prüft: leerer Reiter erklärt den Stern, Stern bei Übung und Sender landet im Reiter Favoriten (mit Zahl), Start öffnet die Übung, Entfernen mit Rückgängig.
// Apples Verzeichnis und das Radio-Verzeichnis werden nachgebildet, nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const cors = { 'access-control-allow-origin': '*' };

test.describe('Hoeren Favoriten', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/radio-browser\.info/, (route) => route.fulfill({ headers: cors, json: [] }));
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Stern bei Uebung und Sender landet im Reiter Favoriten, Start und Entfernen mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren?tab=favoriten');
    const tab = page.locator('a[data-key="favoriten"]');
    await expect(tab).toHaveAttribute('aria-current', 'page');
    await expect(tab).toHaveText('Favoriten');
    // leer: der Reiter sagt, wie etwas hierher kommt
    await expect(page.getByText('Hier landen deine Favoriten')).toBeVisible();
    // Stern bei einer Übung
    await page.locator('a[data-key="uebungen"]').click();
    await page.locator('[data-uebung="box"] [data-uebung-star]').click();
    await expect(page.locator('[data-uebung="box"] [data-uebung-star]')).toHaveAttribute('aria-pressed', 'true');
    // Stern bei einem Sender
    await page.locator('a[data-key="radio"]').click();
    const station = page.locator('[data-radio-start] [data-station]').first();
    await station.locator('[data-station-star]').click();
    await expect(station.locator('[data-station-star]')).toHaveAttribute('aria-pressed', 'true');
    // beides steht im Reiter Favoriten, die Zahl im Reiter stimmt
    await page.locator('a[data-key="favoriten"]').click();
    await expect(tab).toHaveText('Favoriten (2)');
    await expect(page.locator('[data-favs-group="exercises"] [data-fav-exercise="box"]')).toBeVisible();
    await expect(page.locator('[data-favs-group="stations"] [data-station]')).toHaveCount(1);
    // ⋯ › Löschen nimmt den Sender heraus, Rückgängig holt ihn zurück
    await page.locator('[data-favs-group="stations"] button.dots').click();
    await page.locator('[data-menu="remove"]:visible').click();
    await expect(page.locator('[data-favs-group="stations"]')).toHaveCount(0);
    await expect(tab).toHaveText('Favoriten (1)');
    await page.getByRole('button', { name: 'Rückgängig' }).first().click();
    await expect(page.locator('[data-favs-group="stations"] [data-station]')).toHaveCount(1);
    // Start öffnet die Übung im Reiter Übungen
    await page.locator('[data-fav-exercise="box"] a.btn').click();
    await expect(page).toHaveURL(/tab=uebungen&play=box/);
    await expect(page.locator('[data-uebung-wanted="box"]')).toBeVisible();
    // nach einem Neuladen ist alles noch da
    await page.goto('./#/hoeren?tab=favoriten');
    await page.reload();
    await expect(tab).toHaveText('Favoriten (2)');
  });
});
