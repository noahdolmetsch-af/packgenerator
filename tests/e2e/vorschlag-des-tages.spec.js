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

// the kept trip tip of the day (db.meta 'vorschlag.tipp'); the Neuland calculation itself is not part of these walks (it runs once a day at rest)
async function keepTipp(page, tip) {
  await page.evaluate(
    async ([day, home, tip]) => {
      await new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(['meta'], 'readwrite');
          tx.objectStore('meta').put({ key: 'vorschlag.tipp', value: { day, home, hours: 3, tip } });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      });
    },
    [day(0), [47.39, 8.04], tip],
  );
  await page.reload();
  await page.locator('main').waitFor();
}
const noDream = () => {
  const d = noTour();
  d.tables.settings = d.tables.settings.filter((x) => x.key !== 'dreams');
  return d;
};

test('Vorschlag des Tages: a trip tip of Touren > Traeume stands as an idea, with Planen', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: noDream() });
  await keepTipp(page, { id: 'test_data_gtp_l1', cid: 'lakes', name: `${P} Hallwilersee`, roundKm: 42, level: 'easy' });
  const card = page.locator('[data-vorschlag]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toHaveAttribute('data-vorschlag-kind', 'tipp');
  await expect(card).toContainText(`Ein Ausflug nach «${P} Hallwilersee»`);
  await expect(card).toContainText('hin und zurück');
  await expect(card).toContainText('heute trocken');
  await expect(card.locator('[data-vorschlag-open]')).toHaveAttribute('href', '#/trips/dreams');
  await expect(card.locator('[data-vorschlag-planen]')).toHaveAttribute('href', /#\/assistent\/plan\?title=.*Hallwilersee.*&start=/);
  await card.scrollIntoViewIfNeeded();
  await shot(card, info, 'VT2-tipp');
  // the round from home is the next idea
  await expect(card.locator('[data-vorschlag-mehr]')).toBeVisible();
});

test('Vorschlag des Tages: the round from home opens the round builder on Touren > Vorschlaege', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: noDream() });
  await keepTipp(page, null); // «checked, nothing fits»
  const card = page.locator('[data-vorschlag]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toHaveAttribute('data-vorschlag-kind', 'runde');
  await expect(card).toContainText('Eine Runde ab Zuhause');
  await card.scrollIntoViewIfNeeded();
  await shot(card, info, 'VT3-runde');
  await card.locator('[data-vorschlag-planen]').click();
  await expect(page.locator('[data-sr-mode="round"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/#\/trips\/vorschlaege$/); // the address is tidied, a reload does not open the window again
  expect(errors).toEqual([]);
});
