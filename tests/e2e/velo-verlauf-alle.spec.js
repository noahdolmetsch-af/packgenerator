// Bereich: Velos und Pflege
// «Verlauf für alle Velos» (Noah «1a 2a 3a 4a 5a» 01.01.2027), German UI: in the open history «Alle Velos» puts every bike in one list
// (each row names its bike), the search field and the part chips («Kette») narrow it, a workshop visit then shows its chain job with the
// day and km of the visit, a value typed with a job («2 bar») shows on the row, and a quick tap on the bike's page writes «Velo gewaschen».
// Fictional data (the ride-ledger set); nothing leaves the preview server.
import { writeFileSync } from 'node:fs';
import { test, expect } from './clock.js';
import { q1Data, RENN, GRAVEL, P, day } from './q1km-fixture.js';
import { importAndSettle } from './settle.js';

function file(info) {
  const { fix } = q1Data();
  const T = fix.tables;
  const e = (n, km, over) => ({ date: day(n), km, value: null, action: 'check', result: 'ok', by: 'self', model: null, note: '', ...over });
  T.bikes.find((b) => b.id === GRAVEL).parts = [{ key: 'chain', model: 'Demo Kette', history: [e(-20, 6000, { action: 'service', result: 'done' })] }];
  const renn = T.bikes.find((b) => b.id === RENN);
  renn.parts = [{ key: 'tyres', model: 'Demo Reifen', history: [e(-5, 3000, { reading: '2 bar' })] }];
  renn.washes = [{ date: day(-3), km: 3010, by: 'self' }];
  T.visits = [{ id: `${P}va1`, bikeId: GRAVEL, date: day(-30), km: 5900, shop: 'Demo Velo shop', totalChf: 80, parts: [{ part: 'chain', action: 'replace', chf: 60, what: 'Kette' }, { part: 'padsF', action: 'replace', chf: 20, what: 'Bremsbeläge' }] }];
  T.inspections = [];
  const path = info.outputPath('verlauf-alle-fixture.json');
  writeFileSync(path, JSON.stringify(fix));
  return path;
}

async function start(page, context, info) {
  const path = file(info);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const data = await importAndSettle(page, path);
  await expect(data.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
}

test('all bikes in one list, the search and the part chip narrow it, a value shows on its row, a quick tap washes', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto(`./#/bikes?tab=care&bike=${GRAVEL}&open=1`);
  const card = page.locator('[data-verlauf]');
  await card.locator('[data-verlauf-open]').click();
  const rows = card.locator('[data-verlauf-row]');
  const one = await rows.count();
  await card.locator('[data-verlauf-scope]').getByRole('radio', { name: 'Alle Velos' }).click();
  await expect.poll(() => rows.count()).toBeGreaterThan(one);
  if (await card.locator('[data-verlauf-more]').count()) await card.locator('[data-verlauf-more]').click(); // a phone shows the first rows only
  await expect(card.locator(`[data-verlauf-row][data-verlauf-bike="${RENN}"]`).first()).toBeVisible();
  await expect(card.locator(`[data-verlauf-row][data-verlauf-bike="${GRAVEL}"]`).first()).toBeVisible();
  // the value of the tyres
  await expect(card).toContainText('2 bar');
  // the search field
  await card.locator('[data-verlauf-search]').fill('2 bar');
  await expect(rows).toHaveCount(1);
  await card.locator('[data-verlauf-search]').fill('');
  // the part chip «Kette»: the workshop visit splits, only its chain job stays with the price of its line
  await card.locator('[data-verlauf-part]').getByRole('radio', { name: /^Kette/ }).click();
  const chain = card.locator('[data-verlauf-row="service"]');
  await expect(chain).toHaveCount(1);
  await expect(chain).toContainText('CHF 60');
  await expect(chain).not.toContainText('Bremsbeläge');
  await expect(card.locator('[data-verlauf-sum]')).toContainText('CHF 60');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(wide).toBeLessThanOrEqual(0);
  // the quick tap on the page of a bike writes «Velo gewaschen» for that bike, with Undo
  await page.goto(`./#/bikes?tab=care&bike=${RENN}&open=1`);
  await page.reload();
  const fresh = page.locator('[data-verlauf]');
  await expect(fresh).toBeVisible();
  await fresh.locator('[data-verlauf-open]').click();
  const before = await fresh.locator('[data-verlauf-row]').count();
  await fresh.locator('[data-quick-job="wash"]').click();
  const toast = page.getByRole('status').filter({ hasText: 'Velo gewaschen' });
  await expect(toast).toBeVisible();
  await expect.poll(() => fresh.locator('[data-verlauf-row]').count()).toBe(before + 1);
  await toast.getByRole('button', { name: /Rückgängig/ }).click();
  await expect.poll(() => fresh.locator('[data-verlauf-row]').count()).toBe(before);
});
