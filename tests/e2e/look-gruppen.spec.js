// Bereich: Aussehen und Bedienung
// «Lange Seiten einklappen» (Noah «4a» 13.12.2026): Ich › Darstellung am Handy: die Schalter der Bedienung stehen in drei Gruppen, jede eine Zeile
// mit «n von m an»; ein Tipp öffnet die Gruppe, die Wahl bleibt nach dem Neuladen. Am Computer sind alle Gruppen offen.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { OPS_GROUPS } from '../../src/lib/bedienung.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
test.use({ cardsOpen: false }); // this spec looks at the closed lines themselves

test('Appearance: three groups of switches, one line each on a phone, all open on a computer', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/me/look');
  await ready(page);
  const phone = info.project.name === 'phone';
  const groups = ['lk:eingabe', 'lk:anzeige', 'lk:ruhe'];
  if (!phone) {
    // a computer: every switch is there, each group with its small title
    await expect(page.locator('[data-op-group]')).toHaveCount(OPS_GROUPS.length);
    await expect(page.locator('[data-op="keys"]')).toBeVisible();
    await expect(page.locator('[data-card-line^="lk:"]')).toHaveCount(0);
    return;
  }
  for (const id of [...groups, 'lk:vorschlaege']) await expect(page.locator(`[data-card-line="${id}"]`)).toBeVisible();
  await expect(page.locator('[data-op="keys"]')).toBeHidden();
  // the line says how many are on: Typing and help has 6 switches, 4 of them on by default
  const line = page.locator('[data-card-line="lk:eingabe"]');
  await expect(line).toContainText(T('Typing and help'));
  await expect(line).toContainText(/\d+ von 6 an/);
  await line.click();
  await expect(page.locator('[data-op="keys"]')).toBeVisible();
  await expect(page.locator('[data-card-line="lk:eingabe"]')).toHaveCount(0);
  // the choice stays after a reload
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-op="keys"]')).toBeVisible();
  expect(errors).toEqual([]);
});
