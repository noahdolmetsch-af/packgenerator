// Bereich: Touren
// «Bei dir» (Idee, Geplant, Gefahren) und gespeicherte Suchen der Tourenvorschläge (Noah «fortfahren» 18.12.2026): a kept tour is an idea and the filter
// finds it, a saved search keeps the filters under a name, one tap brings them back, rename and delete work, nothing breaks.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Tour suggestions: the stand of a tour and saved searches', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(0, 4).join(' / ')));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());

  // keep one tour: it is an idea
  await page.goto('./#/trips/vorschlaege/sm-332');
  await ready(page);
  await page.locator('[data-vs-save]').click();
  await expect(page.locator('[data-vs-save]')).toHaveAttribute('aria-pressed', 'true');

  // the list: open the filters on a phone, show all fitness levels, choose «With you» › «Idea»
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  const openFilters = page.locator('[data-vs-filters-open]');
  if (await openFilters.isVisible()) await openFilters.click();
  const hard = page.locator('[data-vs-only-hard-off]');
  if (await hard.count()) await hard.click();
  const group = page.locator('[data-vs-stand-group]');
  await expect(group).toBeVisible();
  await expect(group.locator('[data-vs-stand-mode="idea"]')).toContainText('(1)');
  await expect(group.locator('[data-vs-stand-mode="ridden"]')).toHaveCount(0); // a stand without tours does not show
  const many = await page.locator('[data-vs-tour]').count();
  expect(many).toBeGreaterThan(1);
  await group.locator('[data-vs-stand-mode="idea"]').click();
  await expect(page.locator('[data-vs-tour]')).toHaveCount(1);
  await expect(page.locator('[data-vs-tour="sm-332"]')).toBeVisible();

  // keep this search under a name
  await expect(page.locator('[data-vs-suche-keep]')).toHaveAttribute('title', /.+/); // the hint is the chip's own title (one row, Impeccable 24.12.2026)
  await page.locator('[data-vs-suche-keep]').click();
  const field = page.getByRole('textbox').last();
  await field.fill('Meine Ideen');
  await field.press('Enter');
  const chip = page.locator('[data-vs-suche]', { hasText: 'Meine Ideen' });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute('aria-pressed', 'true'); // it is what is set now

  // reset: the search is not on any more; one tap on its chip brings the filters back
  await page.locator('[data-vs-reset]').click();
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-vs-tour]').nth(1)).toBeVisible();
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-tour]')).toHaveCount(1);

  // the same name is not taken twice
  await page.locator('[data-vs-suche-keep]').click();
  await page.getByRole('textbox').last().fill('meine ideen');
  await page.getByRole('textbox').last().press('Enter');
  await expect(page.getByText('gibt es schon')).toBeVisible();
  await page.getByRole('button', { name: 'Verwerfen' }).click();

  // delete with the menu (a right click): it is gone at once
  await chip.click({ button: 'right' });
  await page.locator('[role="menuitem"][data-menu="remove"]').click();
  await expect(page.locator('[data-vs-suche]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
