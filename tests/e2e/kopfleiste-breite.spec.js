// Bereich: Aussehen und Bedienung
// Wächter «Kopfleiste und Breite» (Wochenlauf 20.12.2026, Reparatur mit Vorrang): auch im Handschuh-Modus ist keine Seite breiter als der Bildschirm.
// Der Handschuh-Modus (src/lib/unterwegs/handschuh.css) macht Tasten gross; er schaltet sich unterwegs (Fahrt, Kälte, Skitour) von selbst ein und bleibt den Tag lang an.
// Im Wochenlauf mit echten Daten wuchsen die runden Knöpfe der Kopfleiste auf 56 px, der «Ich»-Knopf ragte am Handy (390 px) 15 px über den Rand,
// und der Favorit-Stern neben dem Seitentitel ragte am Computer (1440 px) 7 bis 12 px hinaus: die Seite wackelte seitlich, auf 39 (Handy) und 4 (Computer) Seiten.
// Der Test öffnet JEDE Adresse der App mit eingeschaltetem Handschuh-Modus, am Handy (Projekt «phone», 390 px) und am Computer (Projekt «desktop», 1440 px),
// und verlangt: kein seitliches Scrollen, jeder Knopf der Kopfleiste ganz im Bild. Wer einen neuen runden Knopf in die Kopfleiste oder neben einen Titel setzt,
// prüft ihn hier mit (nichts anderes zu tun: der Test liest alle Adressen aus der App, `adressen()` in wege-lib.js).
import { test, expect } from './clock.js';
import { start, sideways } from './gesamttest/lib.js';
import { adressen } from './wege-lib.js';

test.use({ cardsOpen: false });
test.setTimeout(1_200_000);

test('Handschuh-Modus: keine Seite breiter als der Bildschirm, Kopfleiste ganz im Bild', async ({ page, context }, info) => {
  await start(page, context, info);
  // die Einstellung, die der Handschuh-Modus beim Start liest (src/lib/unterwegs/handschuh.js, GLOVE_KEY)
  await page.evaluate(() => localStorage.setItem('ops.glove', 'on'));
  await page.goto('./#/');
  await page.reload();
  await page.locator('main').waitFor();
  await expect(page.locator('html')).toHaveAttribute('data-glove', 'on');

  const bad = [];
  for (const hash of ['#/', ...adressen()]) {
    await page.evaluate((h) => { location.hash = h; }, hash);
    // warten auf den Zustand, nicht auf die Uhr: die Seite hat Text und ist nach zwei Bildern nicht mehr gewachsen
    await page.waitForFunction(() => !!document.querySelector('main') && document.querySelector('main').innerText.trim().length > 20 && !document.querySelector('main [aria-busy="true"]'), null, { timeout: 30_000 }).catch(() => {});
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const sw = await sideways(page);
    const bar = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const top = document.querySelector('header.top');
      if (!top) return [];
      return [...top.querySelectorAll('a, button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > W + 0.5 || r.left < -0.5); }).map((e) => e.getAttribute('aria-label') || e.className);
    });
    if (sw.sw > sw.w + 1 || bar.length) bad.push(`${hash}: Breite ${sw.sw} statt ${sw.w}; ragt hinaus: ${[...sw.wide, ...bar].join(' | ')}`);
  }
  expect(bad, `Seiten, die im Handschuh-Modus seitlich wackeln:\n${bad.join('\n')}`).toEqual([]);
});
