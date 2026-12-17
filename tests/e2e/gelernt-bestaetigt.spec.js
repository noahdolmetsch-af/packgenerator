// Bereich: Gipfelbuch und Rückblick
// «Gelernt» kennzeichnet Unbestätigtes (Noah «2b» 16.12.2026): the count line names how many learnings are confirmed, and a learning
// no later look back found again says «noch nicht bestätigt» in its grey line. Fictional learnings; the clock stands on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import { D0, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const L = (id, rule, confirmed) => ({ id, rule, action: '', topic: 'clothing', priority: 'medium', itemIds: [], source: 'test', appliesTo: ['all'], confirmed, createdAt: '2026-10-01T08:00:00.000Z' });

test('Learnings: the count names the confirmed ones, an unconfirmed learning says so', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/debrief/learnings');
  await ready(page);
  await put(page, { learnings: [L('gb1', 'test_data_gb_ Regenjacke nach oben', 2), L('gb2', 'test_data_gb_ Handschuhe doppelt', 0), L('gb3', 'test_data_gb_ Stirnlampe laden', 0)] });
  await page.reload();
  await ready(page);
  // 3 learnings, one of them confirmed
  await expect(page.locator('[data-learn-confirmed]')).toHaveText('1 bestätigt');
  const row = (rule) => page.locator('.lrn-row').filter({ hasText: rule });
  await expect(row('Regenjacke nach oben')).toContainText('2× bestätigt');
  await expect(row('Regenjacke nach oben')).not.toContainText('noch nicht bestätigt');
  await expect(row('Handschuhe doppelt')).toContainText('noch nicht bestätigt');
  await expect(row('Stirnlampe laden')).toContainText('noch nicht bestätigt');
  expect(errors).toEqual([]);
});
