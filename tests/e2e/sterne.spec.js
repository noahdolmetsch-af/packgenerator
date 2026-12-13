// Bereich: Rennen
// «Stern am Ort» (Noah 13.12.2026 «1a 2a 3a 4a 5a»): a star in the Routenbuch of the sample race, the kind of star, the note, the preview for the bike computer,
// the suggestion before a gap, and tidying up in «Danach». Invented places; German UI. No network.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { settle } from './settle.js';

const read = (page, table, key) => page.evaluate(([tbl, k]) => new Promise((done, fail) => {
  const req = indexedDB.open('pack-generator');
  req.onerror = fail;
  req.onsuccess = () => {
    const g = req.result.transaction(tbl).objectStore(tbl).get(k);
    g.onsuccess = () => (req.result.close(), done(g.result ?? null));
    g.onerror = () => fail(g.error);
  };
}), [table, key]);

test('Stars: star a bed, choose the kind, write a note, see the preview and tidy up afterwards', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await settle(page);
  await page.goto('./#/race/race-sample/routenbuch');
  await expect(page.getByText(T('Where am I?')).first()).toBeVisible();
  // from km 160 the first bed of the sample race is a hotel
  await page.locator('input[type="number"]').first().fill('160');
  await page.locator('input[type="number"]').first().blur();
  const bed = page.locator('li[data-rb-stop="sleep"]').first();
  const star = bed.locator('[data-star]');
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-edge-count]')).toHaveCount(0);
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  // the kind of star and the note
  await bed.locator('[data-star-tier="tired"]').click();
  await expect(bed.locator('[data-star-tier="tired"]')).toHaveAttribute('aria-pressed', 'true');
  await bed.locator('[data-star-note]').fill('Spa, Kueche bis 21 Uhr');
  await bed.locator('[data-star-note]').blur();
  await expect(page.locator('[data-edge-count]')).toContainText('1');
  const kept = await read(page, 'settings', 'ort-sterne');
  const s = Object.values(kept.value.stars)[0];
  expect(s).toMatchObject({ tier: 'tired', note: 'Spa, Kueche bis 21 Uhr', kind: 'sleep' });
  expect(Number.isFinite(s.lat) && Number.isFinite(s.lon)).toBe(true);
  // the file for the device holds the waypoint with the mark of the kind
  const dl = page.waitForEvent('download');
  await page.locator('[data-edge-save]').click();
  const file = await (await dl).createReadStream();
  let xml = '';
  for await (const c of file) xml += c;
  expect(xml).toContain('<wpt');
  expect(xml).toContain('Z Hotel');
  expect(xml).toContain('Spa, Kueche bis 21 Uhr');
  // before a gap: the sample race has stretches without food or water, a tap stars the place
  const gapStar = page.locator('[data-edge-gaps] [data-edge-gap-star]').first();
  if (await gapStar.count()) {
    await gapStar.click();
    await expect.poll(async () => Object.keys((await read(page, 'settings', 'ort-sterne')).value.stars).length).toBe(2);
  }
  // tidy up in «After»: «Star off» takes the star away
  await page.goto('./#/race/race-sample/after');
  const row = page.locator('[data-after-star]').first();
  await expect(row).toBeVisible();
  const before = Object.keys((await read(page, 'settings', 'ort-sterne')).value.stars).length;
  await row.locator('[data-after-off]').click();
  await expect.poll(async () => Object.keys((await read(page, 'settings', 'ort-sterne')).value.stars).length).toBe(before - 1);
  if (info.project.name === 'phone') {
    await page.goto('./#/race/race-sample/routenbuch');
    await expect(page.locator('[data-rb-km]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
