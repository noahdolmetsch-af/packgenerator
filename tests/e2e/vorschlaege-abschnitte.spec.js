// Bereich: Touren
// «Lange Seiten einklappen» (Noah «3a» 13.12.2026): auf der Tourseite sind «Wo schlafen», «Höhe und Untergrund», «Anreise mit dem Zug» und «Neuland»
// am Handy je eine Zeile mit einem Satz Inhalt; ein Tipp öffnet sie, «Springe zu» öffnet einen zugeklappten Teil von selbst. Overpass bleibt zu.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
// «Wo schlafen» shows only on a tour of 2+ days or more than 8 hours (Klicktest 2.6, 21.12.2026), so the tour here is a long day tour
const TOUR = FIRST200.find((x) => !x.days && x.line.length > 40 && x.km / 16 + x.up / 600 > 8.5);
const SHORT = FIRST200.find((x) => x.km >= 25 && x.km <= 60 && x.line.length > 40 && !x.days && x.et > 0 && x.km / 16 + x.up / 600 < 6);
test.use({ cardsOpen: false }); // this spec looks at the closed lines themselves

test('Tour page on a phone: five parts are one line each, a tap opens one, the jump row opens a folded part', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the parts fold only on a phone');
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);

  for (const id of ['vs:schlafen', 'vs:hoehe', 'vs:anstiege', 'vs:anreise', 'vs:neuland']) await expect(page.locator(`[data-card-line="${id}"]`)).toBeVisible();
  // the line of the height part says what is in it, the part itself is not shown
  await expect(page.locator('[data-card-line="vs:hoehe"] .cf-hint')).toContainText(/km · \+.* m · höchster Punkt/);
  await expect(page.locator('#vs-prof')).toBeHidden();
  // a tap opens it (the choice is kept, so a second visit finds it open)
  await page.locator('[data-card-line="vs:hoehe"]').click();
  await expect(page.locator('#vs-prof')).toBeVisible();
  await expect(page.locator('[data-card-line="vs:hoehe"]')).toHaveCount(0);

  // the jump row opens the folded part first, then goes there
  await expect(page.locator('[data-vs-stay]')).toBeHidden();
  await page.locator('[data-vs-jump-stay]').click();
  await expect(page.locator('[data-vs-stay]')).toBeVisible();
  await expect(page.locator('[data-card-line="vs:schlafen"]')).toHaveCount(0);
  await expect.poll(() => page.locator('[data-vs-stay]').evaluate((el) => el.getBoundingClientRect().top), { timeout: 5000 }).toBeLessThan(300);
  // a short day tour has no «Wo schlafen» part at all
  await page.goto(`./#/trips/vorschlaege/${SHORT.id}`);
  await ready(page);
  await expect(page.locator('#vs-prof')).toBeVisible(); // the height part was opened above, the choice is kept
  await expect(page.locator('[data-card-line="vs:schlafen"]')).toHaveCount(0);
  await expect(page.locator('[data-vs-stay]')).toHaveCount(0);
  await expect(page.locator('[data-vs-jump-stay]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
