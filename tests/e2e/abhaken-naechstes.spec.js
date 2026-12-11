// «Aktiv und Auswerten» 7 (Noah 03.11.2026 Zusatz 5): after a tick the message says «Als Nächstes» with a tap.
// Noah 19.11.2026 «1-5a» (T1): the two taps «Dein Verlauf» and «Meilensteine» became one, «Was du geschafft hast», which opens
// the page «Geschafft»; the history of the sport and the milestones are on that page (tests/e2e/geschafft.spec.js).
// Noah 09.12.2026 «b» («Haken verlauf als link, nachdem man eine aktität abhehakt hat»): a second, optional link «Haken-Verlauf» (AN-3).
// Fictional wall (wall-fixture.js), German UI, phone + desktop.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded, putWall } from './wall-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const D0 = '2026-10-09T07:52:00+02:00';
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/');
  await flowSeeded(page);
  await putWall(page);
  await expect(page.locator('[data-section="flow"] [data-act="pushups"]')).toBeVisible();
}

test('AN-1 after a tick the message offers the page «Geschafft» with the history of the sport and the milestones', async ({ page, context }, info) => {
  await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  const next = page.locator('.ftoast [data-toast-next]');
  await expect(next).toBeVisible();
  await expect(next).toContainText(T('As next'));
  await expect(next.locator('a')).toHaveCount(2);
  await expect(next.locator('[data-next-to^="#/flow/geschafft"]')).toHaveText(T('What you did|next'));
  await expect(next.locator('[data-next-to="#/auswerten/woche?teil=verlauf"]')).toHaveText(T('Tick history'));
  await page.screenshot({ path: info.outputPath('an-abhaken.png') });
  await press(next.locator('a').first(), info);
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  await expect(page.locator('.ftoast')).toHaveCount(0); // a tap on a link closes the message
  await expect(page.locator('[data-geschafft-all]')).toHaveAttribute('href', /#\/flow\/sport\/act%3Apushups$/);
  await expect(page.locator('[data-geschafft-ms]')).toHaveAttribute('href', /#\/flow\/milestones\?act=pushups$/);
});

test('AN-2 «Rückgängig» still works with the new line', async ({ page, context }, info) => {
  await open(page, context);
  const push = page.locator('[data-section="flow"] [data-act="pushups"]');
  await press(push, info);
  await expect(push).toHaveAttribute('aria-pressed', 'true');
  await press(page.locator('.ftoast').getByRole('button', { name: T('Undo') }), info);
  await expect(push).toHaveAttribute('aria-pressed', 'false');
});

test('AN-3 the link «Haken-Verlauf» opens Auswerten Woche at the open card with todays tick', async ({ page, context }, info) => {
  await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  const link = page.locator('.ftoast [data-next-to="#/auswerten/woche?teil=verlauf"]');
  await expect(link).toBeVisible();
  await press(link, info);
  await expect(page).toHaveURL(/#\/auswerten\/woche\?teil=verlauf$/);
  await expect(page.locator('.ftoast')).toHaveCount(0);
  const card = page.locator('[data-haken-verlauf]');
  await expect(card).toBeVisible();
  await expect(card).toBeInViewport();
  await page.screenshot({ path: info.outputPath('an-verlauf.png') });
});

test('AN-4 the link opens the tick history only for this visit, the cards fold again after leaving', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the cards are folded lines only on the phone');
  await context.addInitScript(() => { globalThis.__pgCardsOpen = false; });
  await open(page, context);
  await press(page.locator('[data-section="flow"] [data-act="pushups"]'), info);
  await press(page.locator('.ftoast [data-next-to="#/auswerten/woche?teil=verlauf"]'), info);
  await expect(page.locator('[data-haken-verlauf]')).toBeVisible();
  await page.goto('./#/');
  await expect(page.locator('[data-section="flow"] [data-act="pushups"]')).toBeVisible();
  await page.goto('./#/auswerten/woche');
  await expect(page.locator('[data-card-line="wo:mehr"]')).toBeVisible();
  await expect(page.locator('[data-haken-verlauf]')).toHaveCount(0);
});
