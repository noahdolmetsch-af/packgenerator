// Bereich: Sprache, Wissen und Neuigkeiten
// «Vergangene Updates besser dokumentieren» (Noah «1a 2a 3a 4a 5a» 30.11.2026): under an update of Me › What is new, «Warum» and
// «Das hast du entschieden» (from its release and decision file), and in the «?» window of a page the closed line «Das hat sich hier
// geändert» with the newest updates that touch the page, each leading to its update. Fictional data only (gesamttest fixture).
import { test, expect } from './clock.js';
import { start, tr } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { NEWS } from '../../src/lib/news/index.gen.js';
import { NEWS_WARUM } from '../../src/lib/news/warum.gen.js';

const T = tr('de');
/** An update that has a decision (its first point is the why), an order from Noah (the test reads «Noah» in it) and a PR number, found by that number. A night-run finding («Befund des Nachtlaufs …») has an order, but not from Noah. */
const WITH_WHY = NEWS.find((e, i) => i > 12 && NEWS_WARUM[e.id]?.t && /Noah/.test(NEWS_WARUM[e.id]?.a ?? '') && e.pr);

test('Me and What is new: an update shows Warum and what Noah decided, found by its PR number', async ({ page, context }, info) => {
  await start(page, context, info);
  expect(WITH_WHY, 'some update has a decision file').toBeTruthy();
  await page.goto(`./#/me/news?find=${WITH_WHY.pr}`);
  await page.reload();
  await settle(page);
  const row = page.locator(`[data-row="${WITH_WHY.version}"]`);
  await expect(row).toBeVisible({ timeout: 15_000 });
  await row.click();
  const why = page.locator('.wn-vopen [data-warum]').first();
  await expect(why).toBeVisible();
  await expect(why.locator('[data-warum-why] b')).toHaveText(T('Why|update'));
  await expect(why.locator('[data-warum-why]')).toContainText(NEWS_WARUM[WITH_WHY.id].t.slice(0, 30));
  await expect(why.locator('[data-warum-order] b')).toHaveText(T('What you decided'));
  await expect(why.locator('[data-warum-order]')).toContainText('Noah');
  // the page does not run over sideways
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('the window of the question mark shows the closed line What changed here, and a row leads to its update', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('./#/gear');
  await settle(page);
  await page.locator('[data-help-open]:visible').first().click();
  const line = page.locator('dialog[open] [data-here-changed]');
  await expect(line).toBeVisible({ timeout: 15_000 }); // the whole list loads with the first opening
  await expect(line.locator('summary')).toContainText(T('What changed here'));
  await expect(line).not.toHaveAttribute('open', '');
  const n = await line.locator('[data-here-row]').count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThanOrEqual(3);
  // it fits the window: the closed line adds no sideways scroll
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await line.locator('summary').click();
  const first = line.locator('[data-here-row]').first();
  await expect(first).toBeVisible();
  const href = await first.getAttribute('href');
  expect(href).toMatch(/^#\/me\/news(\?find=.+)?$/); // the newest update is the top card (no search), an older one is found by its number
  await first.click();
  await expect.poll(() => new URL(page.url()).hash).toBe(href);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: T('What is new') })).toBeVisible({ timeout: 15_000 });
});
