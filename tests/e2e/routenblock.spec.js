// Bereich: Packen
// «Neue Tour: Route unter der Sportart» (Noah 05.12.2026 «1a 2a 3a 4a 5a»): the sport first, then the block «Route» with the routes that fit the
// sport, «Take this route» fills name, day, days and the route into the window and «Create trip» makes the trip with the route.
// Fictional fixture; nothing leaves the preview server.
import { test, expect } from './clock.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));

const allTrips = (page) =>
  page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('trips').objectStore('trips').getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }));

async function start(page, context, info) {
  const { writeFileSync } = await import('node:fs');
  const file = info.outputPath('routenblock.json');
  writeFileSync(file, JSON.stringify(structuredClone(base)));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel(T('Import backup')).setInputFiles(file);
  await panel.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
}

async function openNewTrip(page) {
  await page.getByRole('button', { name: T('New'), exact: true }).filter({ visible: true }).click();
  await page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Plan a trip') }).click();
  const dlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
  // Noah «1a» 02.01.2027: route, template and intent stand behind the closed line «Schneller starten»
  await dlg.locator('[data-fast-head]').click();
  return dlg;
}

test('Neue Tour: the route block stands under the sport, a route fills the window, and without a route the trip is made as before', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, info);
  const dlg = await openNewTrip(page);
  const block = dlg.locator('[data-route-block]');
  await expect(block).toBeVisible();
  await expect(dlg.locator('[data-route-step]')).toHaveCount(0);
  // the order: sport, route, intention
  // all three places in ONE read: the window can still be scrolling (the routes load and the focus moves), and two reads one after the other
  // compare places of two different moments (Wackler 06.12./16.12.: sport at -2558, block at -3046)
  await expect
    .poll(() =>
      dlg.evaluate((d, say) => {
        const y = (el) => el.getBoundingClientRect().top;
        const walker = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
        let node;
        let intentEl = null;
        while ((node = walker.nextNode())) if (node.textContent.includes(say)) { intentEl = node.parentElement; break; }
        const sp = y(d.querySelector('fieldset.area'));
        const bl = y(d.querySelector('[data-route-block]'));
        return sp < bl && (!intentEl || bl < y(intentEl));
      }, T('What do you have in mind?')),
    )
    .toBe(true);
  // the routes of the suggestions load by themselves; every bike sport has some
  await expect(block.locator('[data-route-row]').first()).toBeVisible();
  for (const name of [T('Gravel'), T('Cross country'), T('Downhill'), T('Bikepacking'), T('Cycling|sport')]) {
    await dlg.getByRole('button', { name, exact: true }).click();
    await expect(block.locator('[data-route-row]').first(), name).toBeVisible();
  }
  // one tap on «Take this route»: the block is one row, the name is the route's, the way back is «Other route»
  await dlg.getByRole('button', { name: T('Cross country'), exact: true }).click();
  const first = block.locator('[data-route-row]').first();
  const routeName = (await first.locator('b').first().textContent()).trim();
  await first.locator('[data-route-pick]').click();
  await expect(block.locator('[data-route-picked]')).toContainText(routeName);
  await expect(dlg.locator('#tn-name')).toHaveValue(routeName.slice(0, 80));
  await dlg.getByRole('button', { name: T('Create trip') }).click();
  await expect(dlg).toBeHidden();
  const trips = await allTrips(page);
  const made = trips.find((x) => x.title === routeName.slice(0, 80));
  expect(made?.route?.name).toBe(routeName);
  expect(made.route.km).toBeGreaterThan(0);
  expect(made.route.line.length).toBeGreaterThan(1);
  expect(made.fromTour).toBeTruthy();
  expect(made.place?.lat).toBeTruthy();

  // «Other route» takes the choice back; a trip without a route is made as before
  const dlg2 = await openNewTrip(page);
  const block2 = dlg2.locator('[data-route-block]');
  await block2.locator('[data-route-pick]').first().click();
  await expect(block2.locator('[data-route-picked]')).toBeVisible();
  await block2.locator('[data-route-change]').click();
  await expect(block2.locator('[data-route-row]').first()).toBeVisible();
  await dlg2.locator('#tn-name').fill('Ohne Route');
  await dlg2.getByRole('button', { name: T('Create trip') }).click();
  await expect(dlg2).toBeHidden();
  const plain = (await allTrips(page)).find((x) => x.title === 'Ohne Route');
  expect(plain).toBeTruthy();
  expect(plain.route ?? null).toBeNull();
  expect(errors).toEqual([]);
});

