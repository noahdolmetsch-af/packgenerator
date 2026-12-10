// Bereich: Aussehen und Bedienung
// «Menü-Symbol markiert die Seite» (Noah «2a» 09.12.2026, Navigations-Test): am Handy leuchtet der Menü-Knopf, wenn die offene Seite nur über das
// Menü-Blatt erreichbar ist (Wetter, Favoriten, Kursblick, Hören, Hilfe); Seiten der Leiste lassen ihn dunkel. Erfundene Daten, nichts verlässt die Vorschau.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const AUS_DEM_MENUE = ['#/wetter', '#/quick', '#/kurse', '#/hoeren', '#/features'];
const AUS_DER_LEISTE = ['#/', '#/week', '#/trips', '#/bikes', '#/auswerten'];

test('the menu button is lit on pages that only the menu leads to', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the menu button lives on the phone');
  await openHome(page, context, info);
  const knopf = page.locator('[data-menu-button]');
  for (const h of AUS_DEM_MENUE) {
    await page.evaluate((x) => { location.hash = x; }, h);
    await expect(knopf, h).toHaveAttribute('data-menu-here', '');
  }
  for (const h of AUS_DER_LEISTE) {
    await page.evaluate((x) => { location.hash = x; }, h);
    await expect(knopf, h).not.toHaveAttribute('data-menu-here', '');
  }
});
