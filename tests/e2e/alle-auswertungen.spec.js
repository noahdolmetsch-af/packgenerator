// «Alle Auswertungen ›» (Noah 27.11.2026 «3a», Paket C): the old places with tick figures end in one line that leads to
// Auswerten › Woche. German, phone + desktop, fictional ticks, the clock on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const tick = (actId, back) => ({ id: `test_aa_${actId}_${back}`, actId, day: addDays(TODAY, -back), at: `${addDays(TODAY, -back)}T08:00:00+02:00`, n: 1 });

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, { flowLog: [0, 1, 2, 4, 5, 7, 9, 12].map((b) => tick('gym', b)) });
  await page.goto(hash);
  await page.reload();
  await ready(page);
  return errors;
}

for (const [name, hash] of [
  ['Sportjahr', './#/auswerten/sportjahr'],
  ['Form und Erholung', './#/flow/form'],
]) {
  test(`${name}: the line leads to Auswerten Woche, below the content, no sideways scroll`, async ({ page, context }) => {
    const errors = await open(page, context, hash);
    const link = page.locator('[data-alle-auswertungen]').first();
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    await expect(link).toContainText(T('More in Auswerten'));
    expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(32);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await link.click();
    // «Diese Woche» stands first (05.12.2026 «3a»); «Dein Tag und deine Woche» sits behind «Mehr dazu» on a phone
    await expect(page.locator('[data-page="auswerten-woche"] [data-wochenrueckblick]')).toBeVisible();
    expect(page.url()).toContain('#/auswerten/woche');
    expect(errors).toEqual([]);
  });
}
