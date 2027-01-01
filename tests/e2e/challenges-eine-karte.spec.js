// Bereich: Training, Woche und Challenge
// Challenges: ONE card with the ways to start (Noah «jetzt» 11.12.2026, Fund F-17 des täglichen Tests). Window, sentence and Draussen sit in
// the card «Neue Challenge»; «Läuft jetzt» has no start button of its own while nothing runs. German, phone + desktop, fictional data only.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS ?? null;

async function open(page, context, hash = './#/flow/challenges') {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'));
  await page.goto('./#/flow/milestones');
  await ready(page);
  await page.goto(hash);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-challenges-page]')).toBeVisible();
}
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.evaluate(() => document.querySelectorAll('body *').forEach((el) => el.tagName !== 'DIALOG' && getComputedStyle(el).position === 'fixed' && (el.style.display = 'none'))); // bars that float over a long picture
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
};

test('the ways to start sit in one card: window, sentence and Draussen; Läuft jetzt has no start button', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context);
  const card = page.locator('[data-satz]');
  await expect(card.locator('[data-ziel-new]')).toBeVisible();
  // the sentence and Draussen stand behind «More ways» (Noah «3a» 01.01.2027)
  // (the line is open while the question «Zeit für einen Blick» is due, as it is here; otherwise it is closed)
  await card.locator('[data-mehr-wege-toggle]').evaluate((s) => { if (!s.closest('details').open) s.click(); });
  await expect(card.locator('[data-satz-input]')).toBeVisible();
  await expect(card.locator('[data-outdoor-offer] [data-outdoor-start]')).toBeVisible();
  await expect(page.locator('[data-challenges-empty]')).toBeVisible();
  // while nothing runs there is no part «Running now» at all (the first line of the card says so); the offer of Draussen stands once
  await expect(page.locator('#ch-now')).toBeHidden();
  await expect(page.locator('[data-outdoor-offer]')).toHaveCount(1);
  if (SHOTS) {
    await card.evaluate((el) => (el.style.outline = '3px solid #f08a24')); // the new part, framed for the pictures
    await shot(page, info, 'challenges-eine-karte');
  }
  // the start of Draussen from here: the window opens, Start makes the card under «Läuft jetzt» and the offer goes
  await card.locator('[data-outdoor-start]').click();
  const sheet = page.locator('dialog.oc-sheet[open]');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.locator('[aria-labelledby="ch-now"] [data-outdoor-card]')).toBeVisible();
  await expect(page.locator('[data-challenges-empty]')).toHaveCount(0);
  await expect(page.locator('[data-outdoor-offer]')).toHaveCount(0);
  await expect(page.locator('[data-satz] [data-ziel-new]')).toBeVisible();
  // the window of an own challenge still opens from the card
  await card.locator('[data-ziel-new]').click();
  await expect(page.locator('[data-ziel-sheet]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the sentence still works inside the shared card', async ({ page, context }) => {
  await open(page, context);
  const card = page.locator('[data-satz]');
  await card.locator('[data-mehr-wege-toggle]').evaluate((s) => { if (!s.closest('details').open) s.click(); });
  await card.locator('[data-satz-input]').fill('5 × Gym im Dezember');
  await expect(card.locator('[data-satz-preview]')).toContainText('5 × Gym');
  await expect(card.locator('[data-satz-create]')).toBeVisible();
});
