// Impeccable Touren, Punkt 2 (Noah 24.11.2026 «1-5a»): on Unterwegs the main thing comes first. «Jetzt» stands right under
// the step bar (before 700 px on the phone), the second chip group «Auf dieser Seite» is gone (its three chips joined the
// one row under the step bar), «Bereit für heute?» is one line (the signs and the listening tip open with «Mehr»), the
// tiles «Anziehen» and «Essen» name three things and «alle N ›», and the pill says «Unterwegs · Tag 2 von 3».
// Fictional data only (test_data_gtp_), the clock on Friday 9 October 2026 09:00.
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, trip, day, base } from './home0460-fixture.js';

const T = tr('de');
const phone = (info) => info.project.name === 'phone';
const JURA = 'test_data_gtp_Jura-Wochenende';
const line = Array.from({ length: 30 }, (_, i) => [47.36 + i * 0.002, 7.15 + i * 0.004]);
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

function data() {
  const d = homeFixture();
  const route = { name: 'test_data_gtp_ Schlaufe', km: 62, gainM: 900, lossM: 900, start: { lat: 47.36, lon: 7.15 }, end: { lat: 47.418, lon: 7.266 }, line, profile: Array.from({ length: 63 }, (_, k) => [k, 450 + Math.round(450 * Math.sin((k / 62) * Math.PI))]) };
  const snacks = ['Riegel', 'Gel', 'Nüsse', 'Banane', 'Kekse'].map((n, k) => ({ ...base.tables.items[0], id: `test_data_gtp_snack${k}`, name: `test_data_gtp_ ${n}`, category: 'food', perHours: 1, maxQty: 6, weightG: 40, defaultBag: 'frame', sets: [], kits: [] }));
  d.tables.items.push(...snacks);
  const t = trip('Jura-Wochenende', day(-1), { days: 3, route });
  t.entries = [...t.entries, ...snacks.map((i) => ({ itemId: i.id, slot: 'frame', qty: 1, packed: true }))];
  d.tables.trips = [t, ...d.tables.trips.filter((x) => !/TEST-Runde/.test(x.title))];
  return d;
}

async function open(page, context, info) {
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), JURA);
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/ride');
  await expect(page.locator('#now-h')).toBeVisible({ timeout: 30_000 });
}

test('Unterwegs oben: Jetzt before 700 px, no second chip group, state with the day', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info);
  // the second group of chips is gone, its three chips are in the one row under the step bar
  await expect(page.locator('[data-onpage="ride"]')).toHaveCount(0);
  const row = page.locator('[data-quick-links]');
  await expect(row.locator('[data-quick="note"]')).toHaveText(T('Note for the debrief'));
  await expect(row.locator('[data-quick="wx"]').or(row.locator('[data-quick="chg"]')).first()).toBeVisible();
  // the pill: «Unterwegs · Tag 2 von 3», no «Geplant» next to «unterwegs»
  const pill = page.locator('.trip-band [data-state="plan"]');
  await expect(pill).toContainText(T('On the way'));
  await expect(pill).toContainText(T('Day {n} of {total}', { n: 2, total: 3 }));
  await expect(pill).not.toContainText(T('Planned|state'));
  // Hauptsache vor 700 px: «Jetzt» (with the days above it) starts in the first screen
  if (phone(info)) {
    const top = await page.locator('#now-h').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    expect(top).toBeLessThan(700);
  }
  // the days stay above «Jetzt»
  const order = await page.evaluate(() => {
    const y = (s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1;
    return { days: y('.days'), now: y('#now-h'), ready: y('[data-bereit]'), helpers: y('[data-uw-helpers]') };
  });
  expect(order.days).toBeGreaterThan(0);
  expect(order.days).toBeLessThan(order.now);
  expect(order.now).toBeLessThan(order.ready);
  expect(order.ready).toBeLessThan(order.helpers);
  expect(await noSideways(page)).toBe(0);
  expect(errors).toEqual([]);
});

test('Unterwegs oben: Bereit fuer heute is one line, Mehr opens the listening tip', async ({ page, context }, info) => {
  await open(page, context, info);
  const card = page.locator('[data-bereit]');
  await expect(card).toHaveJSProperty('tagName', 'DETAILS');
  await expect(card).not.toHaveAttribute('open', '');
  await expect(card.locator(':scope > summary')).toContainText(T('Ready for today?'));
  await expect(card.locator(':scope > summary')).toContainText(T('More|ready'));
  const h = await card.locator(':scope > summary').evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeLessThan(90);
  await expect(card.locator('.listen')).toBeHidden();
  await card.locator(':scope > summary').click();
  await expect(card.locator('.listen')).toBeVisible();
  await expect(card.locator('.listen')).toContainText(T('Add a listening tip'));
});

test('Unterwegs oben: Wear and Eat name three things and all N, a tap shows the rest', async ({ page, context }, info) => {
  await open(page, context, info);
  const tiles = page.locator('.now .tiles');
  const eat = tiles.locator('li', { has: page.locator('.lab', { hasText: T('Eat') }) });
  const all = eat.locator('[data-tile-all="eat"]');
  await expect(all).toBeVisible();
  await expect(all).toContainText(/\d+/);
  const shown = (await eat.locator('.val').innerText()).split(',').length;
  expect(shown).toBeLessThanOrEqual(3);
  const n = Number((await all.innerText()).match(/\d+/)[0]);
  expect(n).toBeGreaterThan(3);
  await all.click();
  await expect(all).toHaveCount(0);
  expect((await eat.locator('.val').innerText()).split(',').length).toBe(n);
  expect(await noSideways(page)).toBe(0);
});
