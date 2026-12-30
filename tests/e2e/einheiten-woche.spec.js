// V3 «Eine Zahl für die Woche»: the head of Aktiv, «Heute abhaken» and the week card say the SAME «k von n Einheiten (Mo bis So)»;
// the week page leads to the one Woche. Fictional data only; the clock stands on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import { D0, aktivRows, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

test('one number for the week on Aktiv, and the week page leads to Woche', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, aktivRows());
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  const main = page.locator('main');
  // the card is drawn first and filled when the week's rows are read: wait for its sentence, then compare (read once, it was sometimes still the empty card)
  const WEEK_RE = /^Diese Woche: (\d+ von \d+ geplanten Einheiten(?: \+ \d+ weitere)?|\d+ Einheiten? erledigt) \(Mo bis So\)$/; // «x von y geplanten Einheiten» (Noah «a» 14.12.2026)
  const readCard = async () => (await main.locator('[data-week-glance] .wgl').innerText()).trim();
  await expect.poll(readCard).toMatch(WEEK_RE);
  const card = await readCard();
  const m = card.match(WEEK_RE);
  expect(m, card).not.toBeNull();
  await expect(main.locator('[data-today-line]')).not.toContainText('diese Woche'); // the number stands once, in the card (Noah «1-5a» 29.12.2026)
  // no second count of goals next to it
  await expect(main.locator('[data-week-glance]')).not.toContainText(/Wochenziel/);
  await main.locator('[data-week-glance] .go').click();
  await expect(page).toHaveURL(/#\/flow\/week$/);
  await main.locator('a[data-to-week]').click();
  await expect(page).toHaveURL(/#\/week$/);
  expect(errors).toEqual([]);
});
