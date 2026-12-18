// Bereich: Touren
// «Anstiege» bei jeder vorgeschlagenen Tour (Noah «1a und b» 17.12.2026): die Karte «Anstiege» unter «Höhe und Untergrund» listet die Anstiege
// der Tour; am Handy ist sie eine Zeile, am Computer offen; ein Tipp auf einen Anstieg zeigt ihn auf der Karte und zoomt das Profil.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const TOUR = FIRST200.find((x) => x.id === 'sm-332');
test.use({ cardsOpen: false });

test('Tour page: the climbs of the tour are listed and a tap lights one', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);

  const expected = { length: 2 }; // Davos Platz, Route 332: a long climb (733 m) and a short one (50 m); the numbers are tested in tests/vorschlaege-anstiege.test.js
  if (info.project.name === 'phone') {
    await expect(page.locator('[data-vs-climbs-sum]')).toBeHidden();
    await page.locator('[data-card-line="vs:anstiege"]').click();
  }
  await expect(page.locator('[data-vs-climbs-sum]')).toBeVisible();
  await expect(page.locator('[data-vs-climbs-sum]')).toContainText(`${expected.length} Anstiege`);
  await expect(page.locator('[data-vs-climb]')).toHaveCount(Math.min(5, expected.length));

  const first = page.locator('[data-vs-climb="1"]');
  await expect(first).toHaveAttribute('aria-pressed', 'false');
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});
