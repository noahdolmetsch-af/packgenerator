// Bereich: Suche und Finden
// «Sag's einfach» (Noah «1-5a» 19.12.2026, docs/decisions/sagseinfach.md): ein Satz zu einer Tour in der Suche zeigt «So verstanden»;
// «Tour erstellen» öffnet «Neue Tour» ausgefüllt, «Alles prüfen» öffnet «Hilf mir planen». Schalter aus: wie bisher. Deutsch, leere App.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

async function open(page, context, words, { off = false } = {}) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((o) => {
    localStorage.setItem('lang', 'de');
    if (o) localStorage.setItem('ops.sagseinfach', '0');
  }, off);
  await page.goto('./#/');
  await ready(page);
  const glass = page.getByRole('button', { name: T('Search everything') });
  if (await glass.first().isVisible()) await glass.first().click();
  const field = page.locator('input[type=search]:visible').first();
  await field.fill(words);
  return field;
}

test('a trip sentence shows its parts and Create trip opens New trip filled in', async ({ page, context }) => {
  await open(page, context, 'samstag skitour Piz Beverin');
  const card = page.locator('[data-say-card]:visible');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-say-part="place"]')).toHaveText('Piz Beverin');
  await expect(card.locator('[data-say-part="days"]')).toHaveText(T('Day ride'));
  await expect(card.locator('[data-say-part="day"]')).not.toBeEmpty();
  await card.locator('[data-say-create]').click();
  const dlg = page.locator('dialog.trip-dlg[open]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('input.inp[required]').first()).toHaveValue('Piz Beverin');
});

test('Enter creates, km and nights go into the trip; Check everything opens Help me plan', async ({ page, context }) => {
  await open(page, context, 'velotour 120 km jura zwei Nächte im Zelt');
  const card = page.locator('[data-say-card]:visible');
  await expect(card.locator('[data-say-part="km"]')).toHaveText('120 km');
  await expect(card.locator('[data-say-part="days"]')).toContainText('3');
  await card.locator('[data-say-check]').click();
  await expect(page).toHaveURL(/#\/assistent\/plan\?/);
  await expect(page).toHaveURL(/days=3/);
  await expect(page.locator('[data-plan-from-search]')).toBeVisible();
});

test('a search word alone and a bike job show no card', async ({ page, context }) => {
  const field = await open(page, context, 'gravel');
  await expect(page.locator('[data-say-card]')).toHaveCount(0);
  await field.fill('Velo morgen in den Service');
  await expect(page.locator('[data-say-card]')).toHaveCount(0);
});

test('the old trip sentence: the card keeps the rain, Check everything opens Help me plan with it', async ({ page, context }) => {
  await open(page, context, '3 Tage Bikepacking im Engadin, Regen angesagt');
  const card = page.locator('[data-say-card]:visible');
  await expect(card.locator('[data-say-part="place"]')).toHaveText('Engadin');
  await expect(card.locator('[data-say-part="rain"]')).toBeVisible();
  await card.locator('[data-say-check]').click();
  await expect(page).toHaveURL(/#\/assistent\/plan\?.*days=3.*area=bikepacking.*rain=rain/);
  await expect(page.locator('[data-plan-from-search]')).toContainText('Engadin');
});

test('switched off: the same sentence shows no card', async ({ page, context }) => {
  await open(page, context, 'samstag skitour Piz Beverin', { off: true });
  await expect(page.locator('[role="region"]').first()).toBeVisible();
  await expect(page.locator('[data-say-card]')).toHaveCount(0);
});
