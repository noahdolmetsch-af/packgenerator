// Bereich: Training, Woche und Challenge
// «Lange Seiten einklappen» (Noah «4a» 13.12.2026): «Noch ohne Tag» zeigt fünf Einträge und «weitere zeigen»; auf den Träumen sind am Handy drei Karten eine Zeile.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
test.use({ cardsOpen: false });

test('Plan the week: «Still without a day» shows five, the rest on a tap', async ({ page, context }, info) => {
  const data = homeFixture();
  data.tables.settings.push({ key: 'week.items', value: Array.from({ length: 7 }, (_, i) => ({ id: `test_data_gtp_t${i}`, kind: 'todo', title: `test_data_gtp_ Aufgabe ${i + 1}`, day: null })) });
  await openHome(page, context, info, { data });
  await page.goto('./#/week/plan');
  const box = page.locator('[data-plan-open]');
  const rows = box.locator('[data-sugg]');
  await expect(rows.first()).toBeVisible();
  await expect(rows).toHaveCount(5);
  const more = box.locator('[data-plan-open-more]');
  // the fixture also brings bike service without a day, so the number of the rest is read from the line
  const rest = Number(/(\d+)/.exec(await more.innerText())[1]);
  expect(rest).toBeGreaterThanOrEqual(2);
  await expect(more).toContainText(T('Show {n} more').replace('{n}', String(rest)));
  await more.click();
  await expect(rows).toHaveCount(5 + rest);
  await expect(more).toHaveCount(0);
});

test('Dreams: three cards are one line each on a phone, a tap opens and keeps it', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the lines are for the phone');
  await page.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/dreams');
  for (const id of ['dr:biwak', 'dr:tipps', 'dr:flecken']) await expect(page.locator(`[data-card-line="${id}"]`)).toBeVisible();
  await expect(page.locator('[data-white-spots]')).toBeHidden();
  await page.locator('[data-card-line="dr:flecken"]').click();
  await expect(page.locator('[data-white-spots]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-white-spots]')).toBeVisible();
  await expect(page.locator('[data-card-line="dr:flecken"]')).toHaveCount(0);
});
