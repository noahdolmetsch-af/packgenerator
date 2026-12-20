// Bereich: Touren
// «Weitere Stimmen» on the tour page (Noah 17.12.2026, Baustein E): a folded line on a phone, open on a computer; three links in new tabs
// that carry only the rounded start of the tour.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const TOUR = FIRST200.find((x) => x.id === 'sm-332');
test.use({ cardsOpen: false });

test('Tour page: more voices are three links with a rounded start', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);

  if (info.project.name === 'phone') {
    await expect(page.locator('[data-vs-stimmen]')).toBeHidden();
    await page.locator('[data-card-line="vs:stimmen"]').click();
  }
  const box = page.locator('[data-vs-stimmen]');
  await expect(box).toBeVisible();
  const links = box.locator('a[data-vs-stimme]');
  await expect(links).toHaveCount(3);
  for (const a of await links.all()) {
    expect(await a.getAttribute('target')).toBe('_blank');
    expect(await a.getAttribute('rel')).toContain('noopener');
    const href = await a.getAttribute('href');
    expect(href).toMatch(/^https:\/\//);
    expect(href).not.toMatch(/\d\.\d{3,}/);
  }
  await expect(box.locator('[data-vs-stimme="komoot"]')).toHaveAttribute('href', /sport=mtb/);
  await expect(box.locator('[data-vs-stimme="waymarked"]')).toContainText('Waymarked Trails');
  expect(errors).toEqual([]);
});
