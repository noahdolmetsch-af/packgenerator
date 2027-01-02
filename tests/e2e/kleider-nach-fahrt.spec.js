// Bereich: Kleider
// «Was hattest du an?» (Noah «1-5a» 01.01.2027): the card on the page of a finished tour.
// - Worn clothes stand by place (head to feet); a tap on a piece opens «Tauschen», a tap on an alternative swaps it, with Undo.
// - A piece in the bag can be «Nicht gebraucht»; what is worn has no such chip.
// - «Was hat gefehlt?» offers wardrobe pieces that were not along; one tap notes it (with the wardrobe piece), a typed thing goes to the wishlist.
// - The wardrobe says «n× dabei» per piece.
// Fictional data only (test_data_gtp_, v0520-fixture.js); every outside request is blocked.
import { test, expect } from './clock.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tauschData, P, TRIP } from './v0520-fixture.js';
import { openData, settle } from './settle.js';
import { openLayers } from './wardrobe-open.js';

const id = (n) => `${P}${n}`;
const name = (n) => `${P}${n}`;
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`));
const key = (k) => `#/tour/${encodeURIComponent(k)}`;

const NOW = new Date().toISOString();
const DEBRIEF = (tripId) => ({ tripId, status: 'done', weather: 'planned', amount: 'right', bags: 'fine', note: '', items: {}, missing: [], applied: [], km: null, kmApplied: 0, gearAnswer: 'all', createdAt: NOW, updatedAt: NOW, doneAt: NOW });

function data({ debrief = false } = {}) {
  const fix = tauschData();
  const trip = fix.tables.trips.find((x) => x.id === TRIP);
  const bag = trip.entries.find((e) => e.slot !== 'body')?.slot ?? 'top';
  Object.assign(trip, { startDate: day(-3), finished: true, status: 'done' }); // ended in the app: a finished tour
  // one piece in the bag (the rain jacket stays unworn), so it can be «not used»
  trip.entries.push({ itemId: id('T17'), slot: bag, qty: 1, packed: true });
  if (debrief) fix.tables.debriefs = [DEBRIEF(TRIP)];
  return fix;
}

async function start(page, context, info, opts) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/kleider-nach-fahrt-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(data(opts)));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await expect(panel.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
  await page.goto(`./${key(`t:${TRIP}`)}`);
  await expect(page.locator('[data-tour-kleider]')).toBeVisible();
  return errors;
}

const tap = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

test('worn clothes by place, swap with Undo, bag piece not used', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const card = page.locator('[data-tour-kleider]');
  await expect(card).toHaveAttribute('data-kl-mode', 'live');
  await expect(card.locator('h4.zl')).toHaveText(['Kopf', 'Oberkörper', 'Beine', 'Hände', 'Füsse', 'In der Tasche']);
  await expect(card.locator(`[data-kl-worn="${id('T03')}"]`)).toBeVisible();
  // the same piece stands only once on the page (not again in the list of the bag)
  await expect(page.locator(`[data-kl-worn="${id('T03')}"]`)).toHaveCount(1);
  // swap: tap the piece, tap the alternative
  await tap(card.getByRole('button', { name: `${name('Trikot kurzarm grau')} tauschen` }), info);
  const sheet = page.locator('dialog.swap-sheet');
  await expect(sheet.getByRole('heading', { name: 'Tauschen' })).toBeVisible();
  await tap(sheet.getByRole('button', { name: `Tauschen gegen ${name('Merino-Shirt kurzarm grau')}` }), info);
  await expect(card.locator(`[data-kl-worn="${id('T13')}"]`)).toBeVisible();
  await expect(card.locator(`[data-kl-worn="${id('T03')}"]`)).toHaveCount(0);
  // the bag piece: «Nicht gebraucht» on, the worn ones have no such chip
  await expect(card.locator('[data-kl-unused]')).toHaveCount(1);
  const chip = card.locator(`[data-kl-unused="${id('T17')}"]`);
  await tap(chip, info);
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('what was missed: a wardrobe piece by one tap, a new thing to the wishlist', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const miss = page.locator('[data-missing="gear"]');
  await expect(miss).toBeVisible();
  const piece = miss.locator('[data-missing-chips] [data-missing-piece]').first();
  await expect(piece).toBeVisible();
  const itemId = await piece.getAttribute('data-missing-piece');
  await tap(piece, info);
  await expect(miss.locator('[data-missing-row]')).toHaveCount(1);
  await expect(miss.locator(`[data-missing-piece="${itemId}"]`)).toHaveCount(0);
  // a thing not owned: typed, then one tap to the wishlist
  await miss.locator('[data-missing-input="gear"]').fill(`${P}Sonnenbrille`);
  await miss.locator('[data-missing-add="gear"]').click();
  const row = miss.locator('[data-missing-row]').filter({ hasText: `${P}Sonnenbrille` });
  await expect(row).toBeVisible();
  await tap(row.locator('[data-missing-wish]'), info);
  await expect(row.getByText('Auf der Wunschliste')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the wardrobe says how often a piece was along', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { debrief: true });
  await page.goto('./#/wardrobe');
  await openLayers(page);
  await expect(page.locator(`[data-wardrobe-along="${id('T03')}"]`).first()).toContainText(/\d+× dabei/);
  expect(errors).toEqual([]);
});
