// Bereich: Heute
// «Vorschlag des Tages» (Noah «1-5a» 02.01.2027, Paket C): while no tour is planned, ONE card on Heute names the idea that fits today, with «Planen»;
// with a planned tour the loose lines stand as before. Fictional data only; the forecast is faked, nothing leaves the preview.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const P = 'test_data_gtp_';
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (loc, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await loc.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};
const race = { id: `${P}r1`, title: `${P} Nachtrennen`, kind: 'race', days: 2, note: '', url: '', at: '2026-10-01T08:00:00.000Z', raceDate: day(3), night: true };
// the data of Today without any planned tour (only the finished ones stay) and with one dream
const noTour = () => {
  const d = homeFixture();
  d.tables.trips = d.tables.trips.filter((x) => x.status === 'done');
  d.tables.settings.push({ key: 'dreams', value: { dreams: [race] } });
  return d;
};
const withTour = () => {
  const d = homeFixture();
  d.tables.settings.push({ key: 'dreams', value: { dreams: [race] } });
  return d;
};

test('Vorschlag des Tages: the dream of the week stands as one card with Planen, and the loose tile rests', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: noTour() });
  const card = page.locator('[data-vorschlag]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toContainText('Vorschlag des Tages');
  await expect(card).toContainText(`${P} Nachtrennen`);
  await expect(card).toContainText('in 3 Tagen');
  await expect(page.locator('[data-section="wochentraum"]')).toHaveCount(0); // the card says it, the tile rests
  await expect(page.locator('[data-traum-passt]')).toHaveCount(0);
  await expect(card.locator('[data-vorschlag-planen]')).toHaveAttribute('href', /#\/assistent\/plan\?title=.*Nachtrennen.*&start=/);
  await card.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await shot(card, info, 'VT1-karte');
  // «Not today» puts it away, also after a reload
  await card.locator('[data-vorschlag-nicht]').click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await page.locator('main').waitFor();
  await expect(page.locator('[data-vorschlag]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Vorschlag des Tages: «Planen» opens the planner with the name and the day', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: noTour() });
  const card = page.locator('[data-vorschlag]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.locator('[data-vorschlag-planen]').click();
  await expect(page).toHaveURL(/#\/assistent\/plan\?/);
  const q = new URLSearchParams(page.url().split('?')[1]);
  expect(q.get('title')).toBe(`${P} Nachtrennen`);
  expect(q.get('start')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test('Vorschlag des Tages: with a planned tour there is no card and the tile stands as before', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withTour() });
  await expect(page.locator('[data-section="wochentraum"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[data-vorschlag]')).toHaveCount(0);
});
