// Gesamttest round 1, part 2: end-to-end scenarios on the big fictional data set, the way a person
// taps, with a data-integrity check after each (no duplicates, ticks kept, references intact, backup
// before/after equal where expected).
//   S1 day ride · S2 3-day bikepacking with tent and GPX debrief · S3 event with preparation and
//   workshop order · S4 new item → weigh → wardrobe → block → trip · S5 empty app → gear import
//   step 1 → merge → step 2 → first trip · S6 backup round trip · S8 demo clock +12 months.
// Fictional data only (tests/fixtures/gesamttest/make.mjs); Open-Meteo mocked. Failing checks that
// are real findings carry the G-ID of /mnt/project-files/design/gesamttest/befunde-runde1.md.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { start, prepare, openData, importBackup, table, snapshot, integrity, ticks, comparable, fixture, tr, esc, day, P, step1, step2, track, gpxText, gearFile, shot, sideways, brokenWords } from './lib.js';
import { fitRide } from '../../fixtures/fit.js';
import { AID_KEY, inSmallAid } from '../../../src/lib/firstaid.js';
// The old block keys, read from the app source (gear.js loads Svelte runes, so it is not imported here).
const OLD_SETS_SRC = Function(`return ${readFileSync(new URL('../../../src/lib/gear.js', import.meta.url), 'utf8').match(/export const OLD_SETS = (\{[^}]*\})/)[1]}`)();
import { newButton } from '../newbutton.js';
import { openRow } from '../debrief-rows.js';
import { flowSeeded, putWall } from '../wall-fixture.js';
import { openTools } from '../gearmenu.js';

const LANG = 'de';
const T = tr(LANG);
// v0.67.0 «Übergänge 1»: the one main button of a trip page sits in the band's main bar (src/lib/ui/MainBar)
const go = (page) => page.locator('.trip-band .mainbar .go');
/**
 * v0.67.0 (U004, U22a): the main button of the last day ends the trip (after «Losfahren» when the day is not started yet). While the day's riding is
 * still ahead by the plan (the real clock runs here) it asks first: then «Tour beenden» in the sheet.
 * Either way the interstitial «Tour beendet» (#/trip/<id>/ended) comes next.
 */
async function endLastDay(page, trip, label) {
  // 0.181.2 (Klick-Rundgang H06): on a day not started yet the main button is «Losfahren» first; it saves the start time
  await expect(go(page)).toHaveText(new RegExp(`^(${esc(T('Start riding'))}|${esc(T(label))})$`));
  if ((await go(page).innerText()).trim() === T('Start riding')) await go(page).click();
  await expect(go(page)).toHaveText(T(label));
  await go(page).click();
  const sheet = page.locator('dialog.endsheet');
  await expect(page.locator(`dialog.endsheet[open]`).or(page.getByRole('heading', { level: 1, name: T('Trip ended') }))).toBeVisible();
  if (await sheet.isVisible()) await sheet.getByRole('button', { name: T('End the trip'), exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${esc(encodeURIComponent(trip.id))}/ended$`));
  await expect(page.getByRole('heading', { level: 1, name: T('Trip ended') })).toBeVisible();
}
const noProblems = async (page, where) => expect(integrity(await snapshot(page)), `${where}: data integrity`).toEqual([]);

/** New → Plan a trip: the New trip window. */
async function newTrip(page) {
  await (await newButton(page, T('New'))).click();
  await page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Plan a trip') }).click();
  const dlg = page.locator('dialog.trip-dlg');
  await expect(dlg).toBeVisible();
  return dlg;
}
/** The trip made last (by createdAt). */
const lastTrip = async (page) => (await table(page, 'trips')).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];

/** Tick n unticked items on the packing day (#/pack?day); returns their names. */
async function tickItems(page, n, tripId) {
  const packed = async () => (await table(page, 'trips')).find((t) => t.id === tripId).entries.filter((e) => e.packed).length;
  const was = await packed();
  await page.goto('./#/pack?day');
  const rows = page.locator('.pd ul.items button[aria-pressed]');
  await expect(rows.first()).toBeVisible();
  const names = [];
  for (let k = 0, tapped = 0; tapped < n && k < (await rows.count()); k++) {
    const row = rows.nth(k);
    if ((await row.getAttribute('aria-pressed')) === 'true') continue;
    names.push((await row.textContent()).trim().slice(0, 60));
    const h = await row.elementHandle();
    await h.click();
    await page.waitForFunction((el) => !el.isConnected || el.getAttribute('aria-pressed') === 'true', h);
    tapped++;
    // a person needs a moment to find the next thing; PackDay ignores a second tap on the same spot
    // within 400 ms as a double tap (on purpose), so tap at a human pace here (S2b checks 250 ms)
    await page.waitForTimeout(450);
  }
  // every tap is stored (a tap must never get lost)
  await expect.poll(packed, { message: `${n} taps on the packing day` }).toBe(was + n);
}

test.describe.configure({ timeout: 240_000 });

test('S1 day ride: one tap, pack, ride, debrief', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const before = await table(page, 'trips');
  await page.goto('./#/');
  // v0.46.0: "Day ride" is the first button of "What do you want to do?"; v0.94.0: a small tile on the wall
  // v0.119.0 «Schnellstart» (Noah Q1–Q3): the tile makes the trip and Today stays, with a green card
  // v0.155.0 «Heute neu geordnet» (HN4 3a, changed on purpose): «Quick start» is in the day card (part «Tag»)
  // «Heute neu» A (0.165.0, changed on purpose): the day card left the ready wall (it stays in the catalog); a wall with it
  await flowSeeded(page);
  await putWall(page);
  await page.locator('[data-daycard] [data-clock="day"]').click();
  await page.locator('[data-daycard] [data-daycard-quick]').click();
  await expect(page.locator('[data-quick-made]')).toBeVisible();
  await expect(page).toHaveURL(/#\/$/);
  await expect.poll(async () => (await table(page, 'trips')).length).toBe(before.length + 1);
  const trip = await lastTrip(page);
  expect(trip).toMatchObject({ days: 1, overnight: 'none' });
  expect(trip.entries.length).toBeGreaterThan(3);
  // no night-only items on a day ride; v0.72.0 (Noah 10a): first aid only from the small set
  const items = await table(page, 'items');
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  expect(trip.entries.filter((e) => (byId[e.itemId]?.sets ?? []).some((s) => ['sleep', 'cook'].includes(s))).map((e) => e.itemId), 'night items on a day ride').toEqual([]);
  expect(trip.entries.filter((e) => byId[e.itemId]?.sets?.includes(AID_KEY) && !inSmallAid(byId[e.itemId])).map((e) => e.itemId), 'full first aid set on a day ride').toEqual([]);
  // no gone item comes into a new trip
  expect(trip.entries.filter((e) => byId[e.itemId]?.ownership === 'gone').map((e) => e.itemId), 'gone items on a new trip').toEqual([]);

  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), trip.id);
  await tickItems(page, 3, trip.id);
  await page.reload();
  const stored = (await table(page, 'trips')).find((t) => t.id === trip.id);
  expect(stored.entries.filter((e) => e.packed).length, 'three ticks kept after a reload').toBe(3);

  // On the way → «Tour abschliessen» → «Tour beendet» → «Alles gut» (v0.67.0 Ü5a: a day ride's short debrief)
  await page.goto('./#/ride');
  await page.reload();
  if (stored.startDate === day()) {
    // v0.45.2: the base check waits on the ride page as a reminder; one tap ticks it all
    const check = page.getByRole('region', { name: T('Base check') });
    await check.getByRole('button', { name: T('All with me') }).click();
    await expect(check.getByRole('button', { name: T('All with me') })).toBeHidden();
    await expect.poll(async () => (await table(page, 'trips')).find((t) => t.id === trip.id).ready.every((r) => r.done || r.itemId)).toBe(true);
    await endLastDay(page, trip, 'Finish the trip');
    await page.locator('main .mainbar .btn.hi').click(); // «Alles gut»
    await expect(page.locator('.celebrate.small')).toContainText(T('Debrief saved'));
    await expect.poll(async () => (await table(page, 'debriefs')).find((d) => d.tripId === trip.id)?.status).toBe('done');
    const after = (await table(page, 'trips')).find((t) => t.id === trip.id);
    expect(after.entries.filter((e) => e.packed).length, 'ticks kept after the debrief').toBe(3);
    expect(after.status).toBe('done');
  }
  await noProblems(page, 'S1');
  expect(errors).toEqual([]);
});

test('S2 3-day bikepacking with tent, GPX debrief', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const { summary } = fixture();
  await page.goto('./#/');
  const dlg = await newTrip(page);
  const gravel = fixture().data.tables.bikes.find((b) => b.id === summary.bikeIds[2]);
  await dlg.getByRole('group', { name: T('Bike') }).getByRole('button', { name: gravel.name, exact: true }).click();
  await dlg.getByLabel(T('Start date')).fill(day(-2));
  await dlg.getByRole('button', { name: T('More'), exact: true }).click();
  await dlg.getByRole('spinbutton', { name: T('Days') }).fill('3');
  await dlg.getByRole('button', { name: T('Bivouac + tent'), exact: true }).click();
  await dlg.getByLabel(T('Cooking')).check();
  await dlg.getByRole('button', { name: new RegExp(`^${T('Mild')}`) }).click();
  await dlg.getByLabel(T('Name')).fill(`${P} S2 Zelt 3 Tage`);
  await shot(page, 's2-new-trip');
  await dlg.getByRole('button', { name: new RegExp(`^${esc(T('Create trip'))}`) }).click();
  await expect(dlg).toBeHidden();
  const trip = await lastTrip(page);
  expect(trip).toMatchObject({ title: `${P} S2 Zelt 3 Tage`, days: 3, overnight: 'outdoor', cook: true, bikeId: gravel.id });
  const items = await table(page, 'items');
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const sets = new Set(trip.entries.flatMap((e) => byId[e.itemId]?.sets ?? []));
  // v0.131.0 (data cleanup): the old key «sleep» is gone from the items, its content is in «bivy».
  for (const s of ['bivy', 'tent', 'cook']) expect(sets.has(s), `the ${s} block on a tent trip`).toBe(true);
  expect(new Set(trip.entries.map((e) => `${e.itemId}|${e.slot}`)).size, 'no item twice in a bag').toBe(trip.entries.length);

  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), trip.id);
  await tickItems(page, 5, trip.id);
  // the trip is on its last day (started 2 days ago): On the way → «Letzten Tag abschliessen» →
  // «Tour beendet» → «Weiter zum Rückblick» (v0.67.0)
  await page.goto('./#/ride');
  await page.reload();
  await endLastDay(page, trip, 'Finish the last day');
  await expect(page.locator('main .mainbar .btn.hi')).toHaveText(T('Continue to Debrief'));
  await page.locator('main .mainbar .btn.hi').click();
  await expect(page).toHaveURL(new RegExp(`#/debrief/${esc(trip.id)}`));

  // the recorded ride of day 1 (GPX), saved to this trip
  const gpx = info.outputPath(`${P}s2.gpx`);
  writeFileSync(gpx, gpxText(track({ seed: 42, date: day(-2), km: 55, pauseMin: 30 }), `${P} S2 Tag 1`));
  await page.goto('./#/debrief/ride');
  await page.locator('.pickbtn input[type=file]').setInputFiles(gpx);
  await expect(page.getByRole('button', { name: `${P} S2 Zelt 3 Tage` })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: T('Save ride') }).click();
  await expect(page).toHaveURL(/#\/debrief\/ride\/ride-/);
  const ride = (await table(page, 'rides')).find((r) => r.tripId === trip.id);
  expect(ride, 'the ride is saved to the trip').toBeTruthy();
  expect(ride.km).toBeGreaterThan(50);
  expect(ride.pauses.length).toBeGreaterThanOrEqual(1);

  await page.goto(`./#/debrief/${trip.id}`);
  await page.reload();
  await openRow(page, 'how-fold'); // v0.92.0: the ride is under «Wie war's?»
  await expect(page.getByRole('link', { name: new RegExp(T('Planned vs real')) })).toBeVisible();
  await page.getByRole('button', { name: T('Done|debrief') }).first().click();
  await expect.poll(async () => (await table(page, 'debriefs')).find((d) => d.tripId === trip.id)?.status).toBe('done');
  const after = (await table(page, 'trips')).find((t) => t.id === trip.id);
  expect(after.entries.filter((e) => e.packed).length, 'ticks kept').toBe(5);
  // the bike km: the debrief adds the trip km once
  const bikeAfter = (await table(page, 'bikes')).find((b) => b.id === gravel.id);
  expect(bikeAfter.km).toBeGreaterThanOrEqual(gravel.km);
  await noProblems(page, 'S2');
  expect(errors).toEqual([]);
});

test('S2b packing day: two quick taps on two rows both count', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const tripId = fixture().summary.tripIds.tent;
  const packed = async () => (await table(page, 'trips')).find((t) => t.id === tripId).entries.filter((e) => e.packed).length;
  const was = await packed();
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), tripId);
  await page.goto('./#/pack?day');
  await page.reload();
  const open = page.locator('.pd ul.items button[aria-pressed="false"]');
  await expect(open.first()).toBeVisible();
  // tap the first open row, then 250 ms later the row that is now first (it slid into the same place)
  await open.first().click();
  await page.waitForTimeout(250);
  await open.first().click();
  await expect.poll(packed, { message: 'two taps, two ticks' }).toBe(was + 2);
  expect(errors).toEqual([]);
});

test('S3 event with preparation tasks and workshop order', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const { summary } = fixture();
  const hardtail = fixture().data.tables.bikes.find((b) => b.id === summary.bikeIds[0]);
  await page.goto('./#/');
  const dlg = await newTrip(page);
  await dlg.getByRole('group', { name: T('Bike') }).getByRole('button', { name: hardtail.name, exact: true }).click();
  await dlg.getByLabel(T('Start date')).fill(day(14));
  await dlg.getByRole('button', { name: T('2 days'), exact: true }).click();
  await dlg.getByRole('button', { name: T('Hotel/hut'), exact: true }).click();
  await dlg.getByLabel(T('Name')).fill(`${P} S3 Rennen`);
  await dlg.getByRole('checkbox', { name: T('Event: a race or organised ride') }).check();
  await dlg.getByRole('button', { name: new RegExp(`^${esc(T('Create trip'))}`) }).click();
  await expect(dlg).toBeHidden();
  const trip = await lastTrip(page);
  expect(trip).toMatchObject({ event: true, bikeId: hardtail.id, days: 2 });

  // Plan: "Before the trip" counts the bike care of the hardtail
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), trip.id);
  await page.goto('./#/pack');
  await page.reload();
  const before = page.locator('summary, button').filter({ hasText: T('Before the trip') }).first();
  await expect(before).toBeVisible();
  const planLine = (await before.textContent()).replace(/\s+/g, ' ');

  // Bike care, this trip: tick two preparation tasks, open the workshop order
  await page.goto(`./#/bikes?tab=care&trip=${encodeURIComponent(trip.id)}`);
  await page.reload();
  const block = page.locator(`#before-${CSS_ESC(trip.id)}`);
  await expect(block).toBeVisible();
  if (!(await block.evaluate((d) => d.open))) await block.locator('> summary').click();
  const prep = block.locator('details.prep');
  if (!(await prep.evaluate((d) => d.open))) await prep.locator('> summary').click();
  const done = prep.getByRole('button', { name: T('Done|task'), exact: true });
  await expect(done.first()).toBeVisible();
  const open0 = await done.count();
  await done.first().click();
  await expect(done).toHaveCount(open0 - 1);
  await done.first().click();
  await expect(done).toHaveCount(open0 - 2);
  await expect.poll(async () => Object.keys((await table(page, 'trips')).find((t) => t.id === trip.id).prep ?? {}).length).toBe(2);

  const order = block.getByRole('button', { name: new RegExp(esc(T('Workshop order · about CHF {chf}', { chf: '' }).trim())) });
  await expect(order, 'a workshop order for a bike with due work').toBeVisible();
  await order.click();
  const od = page.locator('dialog[open]').filter({ hasText: T('Workshop order') });
  await expect(od).toBeVisible();
  const rows = await od.locator('li').count();
  expect(rows).toBeGreaterThan(0);
  expect((await sideways(page)).sw).toBeLessThanOrEqual((await sideways(page)).w);
  await shot(page, 's3-order');
  // v0.105.0 Design-Refresh P7: «×» on top and «Close» at the bottom; the bottom button closes
  await od.getByText(T('Close'), { exact: true }).click();

  // the ticks are kept after a reload, Plan says the same
  await page.reload();
  expect(Object.keys((await table(page, 'trips')).find((t) => t.id === trip.id).prep ?? {}).length).toBe(2);
  info.annotations.push({ type: 'plan-before', description: planLine });
  await noProblems(page, 'S3');
  expect(errors).toEqual([]);
});
const CSS_ESC = (s) => s.replace(/([^a-zA-Z0-9_-])/g, '\\$1');

test('S4 new item, weigh, wardrobe, block, trip', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const NAME = `${P} S4 Regenjacke neu`;
  await page.goto('./#/gear');
  await page.reload();
  // the New button works on every screen (on the phone the inventory is look-up and weigh only)
  await (await newButton(page, T('New'))).click();
  await page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Gear item') }).click();
  const dlg = page.locator('dialog[open]');
  await dlg.getByRole('textbox', { name: new RegExp(`^${T('Name')}`) }).fill(NAME);
  await dlg.getByRole('combobox', { name: new RegExp(`^${T('Category')}`) }).selectOption('rain');
  await dlg.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect.poll(async () => (await table(page, 'items')).filter((i) => i.name === NAME).length).toBe(1);
  const item = (await table(page, 'items')).find((i) => i.name === NAME);
  expect(item.weightG).toBeNull();

  // weigh: skip to the new item, 245 g
  await page.goto('./#/gear');
  await page.reload();
  // changed on purpose (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4): the menu «…» has one entry «Material in Ordnung
  // bringen»; it asks for the missing weights first (the old window «Gewichte erfassen» stays at #/gear?tab=weigh)
  await openTools(page);
  await page.locator('[data-gear-quick-item="tidy"]').click();
  const weigh = page.locator('[data-tidy-task="weight"]');
  const name = weigh.locator('.name');
  await expect(name).toBeVisible();
  for (let k = 0; k < 80 && (await name.textContent()).trim() !== NAME; k++) {
    await weigh.locator('[data-tidy-later]').click();
    await page.waitForTimeout(60);
  }
  await expect(name).toHaveText(NAME);
  await weigh.locator('[data-tidy-grams]').fill('245');
  await weigh.getByRole('button', { name: T('Save and next') }).click();
  await expect.poll(async () => (await table(page, 'items')).find((i) => i.id === item.id).weightG).toBe(245);

  // wardrobe: "Noch einordnen" → outer, upper body
  await page.goto('./#/wardrobe');
  await page.reload();
  // exact: «Alle» must not match the search button «Alles durchsuchen» (it opened the search sheet over the page);
  // the filter shows only with enough clothes, so a short wait, not the whole test time
  await page.getByRole('button', { name: T('All|use'), exact: true }).click({ timeout: 3000 }).catch(() => {});
  const row = page.locator('li, .row, div').filter({ hasText: NAME }).last();
  await expect(row).toBeVisible();
  // v0.47.0 (Noah 3b): a compact row with a suggestion chip; "anders …" opens layer and zone
  await row.getByRole('button', { name: /^(Andere Schicht oder Zone|Other layer or zone): / }).click();
  await row.getByRole('button', { name: T('Outer|short') }).or(row.getByRole('button', { name: /^Aussen$|^Outer$/ })).first().click();
  await row.getByRole('button', { name: /^Oberkörper$|^Upper body$/ }).first().click();
  await expect.poll(async () => (await table(page, 'items')).find((i) => i.id === item.id)).toMatchObject({ layer: 'outer', zone: 'torso' });

  // block: the item into the first own building block ("Rain")
  const setsRec = (await table(page, 'settings')).find((s) => s.key === 'sets').value;
  const rain = setsRec.find((s) => s.key === fixture().summary.blockKeys[0]);
  await page.goto(`./#/gear?q=${encodeURIComponent('S4 Regenjacke')}`);
  await page.reload();
  await page.getByRole('button', { name: T('Select'), exact: true }).click();
  await page.getByRole('checkbox', { name: NAME }).check();
  await page.getByRole('button', { name: T('Into block …') }).click();
  const assign = page.locator('dialog[open]');
  await assign.getByRole('combobox').first().selectOption({ label: rain.name });
  await assign.getByRole('button', { name: /^(Zuordnen|Assign)$/ }).click();
  await expect.poll(async () => (await table(page, 'items')).find((i) => i.id === item.id).sets ?? []).toContain(rain.key);

  // trip: a new trip, then that block in Packen (v0.114.0, Noah 1a: building blocks only in Packen)
  await page.goto('./#/');
  const nt = await newTrip(page);
  await nt.getByLabel(T('Name')).fill(`${P} S4 Tour`);
  await nt.getByRole('button', { name: new RegExp(`^${esc(T('Create trip'))}`) }).click();
  await expect(nt).toBeHidden();
  const trip = await lastTrip(page);
  expect(trip.title).toBe(`${P} S4 Tour`);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), trip.id);
  await page.goto('./#/pack');
  await page.reload();
  await page.getByRole('button', { name: T('Add material') }).first().click();
  const sheet = page.getByRole('dialog', { name: T('Add material') });
  await sheet.locator('button').filter({ hasText: new RegExp(`^\\+ ${esc(rain.name)} \\(`) }).click();
  await expect.poll(async () => (await table(page, 'trips')).find((t) => t.id === trip.id).entries.map((e) => e.itemId), { message: 'the new item comes with its block' }).toContain(item.id);
  await noProblems(page, 'S4');
  expect(errors).toEqual([]);
});

test('S5 empty app, gear import step 1, merge, step 2, first trip', async ({ page, context }, info) => {
  const errors = await prepare(page, context, LANG);
  await page.goto('./');
  const panel = await openData(page);
  const f1 = gearFile(info, 'step1.json', step1());
  await panel.locator('input[type=file]').setInputFiles(f1);
  await panel.getByRole('dialog', { name: T('Check import') }).getByRole('link', { name: T('Check import') }).click();
  await expect(page).toHaveURL(/#\/gear\/import$/);
  await shot(page, 's5-step1');
  // G001 (fixed in 0.45.1): the second line of the same item waits under "Unsure", never a second item
  await expect(page.locator('ul.rows.unsure li').filter({ hasText: T('is twice in the file') })).toHaveCount(3);
  await page.getByRole('button', { name: T('Apply|import'), exact: true }).click(); // SN5 «Seiten neu»: was «Apply safe»
  await expect(page.getByRole('button', { name: T('Undo') }).first()).toBeVisible();
  const items = await table(page, 'items');
  // the broken row without a name is left out; everything else is there once
  expect(items.some((i) => !String(i.name ?? '').trim()), 'an item without a name').toBe(false);
  const norm = (s) => String(s).replace(P, '').trim().toLowerCase();
  const names = items.map((i) => norm(i.name));
  const dups = names.filter((n, k) => names.indexOf(n) !== k);
  expect.soft(dups, 'G001: rows that are the same item twice in the file become two items').toEqual([]);
  if (dups.length) {
    await page.goto(`./#/gear?q=${encodeURIComponent(dups[0])}`);
    await page.reload();
    await shot(page, 's5-doubles');
  }
  // weights that are text or 0 are not stored as numbers
  for (const i of items) if (i.weightG != null) expect(Number.isFinite(i.weightG) && i.weightG > 0, `${i.name}: weight ${i.weightG}`).toBe(true);
  for (const i of items) expect(i.qty >= 1, `${i.name}: quantity ${i.qty}`).toBe(true);
  for (const i of items) expect(Array.isArray(i.domains), `${i.name}: areas`).toBe(true);
  expect((await table(page, 'learnings')).filter((l) => l.sourceId === 'GTP-L01').length, 'a learning twice in the file is stored once').toBe(1);

  // merge the duplicates in Gear (item → Merge with …); v0.45.1 (G014a) on the phone too
  const twice = [...new Set(dups)];
  for (const n of twice) {
    const both = (await table(page, 'items')).filter((i) => norm(i.name) === n && i.ownership !== 'gone');
    if (both.length < 2) continue;
    await page.goto(`./#/gear?q=${encodeURIComponent(n)}&item=${encodeURIComponent(both[1].id)}`);
    await page.reload();
    const dlg = page.locator('dialog[open]');
    await expect(dlg).toBeVisible();
    // v0.102.0 Design-Refresh P3: «Merge with …» moved into the last row «More» of the item window
    // changed on purpose (Noah «1-5a» 20.12.2026): «More» sits under «Mehr Angaben»
    const extra = dlg.locator('details[data-fold="extra"]');
    if (!(await extra.evaluate((d) => d.open))) await extra.locator('> summary').click();
    const more = dlg.locator('details.fold[data-fold="more"]');
    if (!(await more.evaluate((d) => d.open))) await more.locator('> summary').click();
    await dlg.getByRole('button', { name: T('Merge with …') }).click();
    const sheet = page.locator('dialog[open]').last();
    await sheet.getByRole('button', { name: T('Merge|items'), exact: true }).click();
    await expect.poll(async () => (await table(page, 'items')).filter((i) => norm(i.name) === n && i.ownership !== 'gone').length).toBe(1);
  }

  // step 2: the same file again with kits, blocks, tasks, old trips
  await page.goto('./#/');
  const p2 = await openData(page);
  const f2 = gearFile(info, 'step2.json', step2());
  await p2.locator('input[type=file]').setInputFiles(f2);
  await p2.getByRole('dialog', { name: T('Check import') }).getByRole('link', { name: T('Check import') }).click();
  await expect(page).toHaveURL(/#\/gear\/import$/);
  await shot(page, 's5-step2');
  const countBefore = (await table(page, 'items')).filter((i) => i.ownership !== 'gone').length;
  const tab2 = page.getByRole('tab', { name: /Schritt 2|Step 2|Bausteine|Kits/ }).or(page.getByRole('button', { name: /Schritt 2|Step 2/ }));
  if (await tab2.count()) await tab2.first().click();
  const apply2 = page.getByRole('button', { name: /übernehmen|Apply/i }).first();
  await apply2.click();
  await page.waitForTimeout(800);
  const after = await table(page, 'items');
  expect(after.filter((i) => i.ownership !== 'gone').length, 'step 2 adds no copies of step-1 items').toBeLessThanOrEqual(countBefore + 3);
  const sets = (await table(page, 'settings')).find((s) => s.key === 'sets')?.value ?? [];
  info.annotations.push({ type: 'step2-sets', description: JSON.stringify(sets.map((s) => [s.key, s.name, s.minC, s.maxC])) });

  // first trip: a bike is needed; the dialog adds one inline
  await page.goto('./#/pack');
  await page.reload();
  const create = page.getByRole('button', { name: T('Create a trip') });
  if (await create.count()) await create.click();
  else await newTrip(page);
  const dlg = page.locator('dialog.trip-dlg');
  await expect(dlg).toBeVisible();
  const addBike = dlg.getByRole('button', { name: `+ ${T('Add a bike')}` });
  if (await addBike.count()) {
    await addBike.click();
    await dlg.getByLabel(T('Name of the bike')).fill(`${P} S5 Velo`);
    await dlg.getByRole('button', { name: T('Save'), exact: true }).click();
    // the new bike is chosen before the trip is made (under load the save can take a moment)
    await expect(dlg.getByRole('button', { name: `${P} S5 Velo` })).toHaveAttribute('aria-pressed', 'true');
  }
  // a click that lands while the dialog still settles is tried again (stable under CI load)
  await expect(async () => {
    if ((await dlg.isVisible()) && !(await table(page, 'trips')).length) await dlg.getByRole('button', { name: new RegExp(`^${esc(T('Create trip'))}`) }).click({ timeout: 3000 });
    await expect(dlg).toBeHidden({ timeout: 3000 });
  }).toPass({ timeout: 20_000 });
  const trips = await table(page, 'trips');
  expect(trips.length).toBe(1);
  expect(trips[0].entries.length, 'the first trip has items from the import').toBeGreaterThan(0);
  await noProblems(page, 'S5');
  expect(errors).toEqual([]);
});

/** Short list of what differs between the file's records and the stored ones (by id, by field). */
function changes(before, after) {
  const by = (rows) => new Map(rows.map((r) => [String(r.id ?? r.tripId ?? r.key), r]));
  const a = by(after), out = [];
  for (const [id, r] of by(before)) {
    const s = a.get(id);
    if (!s) { out.push(`${id} gone`); continue; }
    for (const k of new Set([...Object.keys(r), ...Object.keys(s)])) {
      if (JSON.stringify(r[k]) === JSON.stringify(s[k])) continue;
      if (k === 'entries') {
        const ids = (es) => (es ?? []).map((e) => e.itemId);
        const lost = ids(r[k]).filter((x) => !ids(s[k]).includes(x));
        out.push(`${id}.entries lost [${lost.join(',')}]`);
      } else out.push(`${id}.${k}`);
    }
  }
  return out.slice(0, 12).join('; ') + (out.length > 12 ? ` (+${out.length - 12})` : '');
}

test('S6a import keeps the records as they are in the file', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const fix = fixture().data.tables;
  const db1 = await snapshot(page);
  // v0.66.0: the one-time update «Bausteine neu» (blocksplit.js) runs on an old file. It only adds:
  // the old block keys stay and the new ones come after them, a Warm item gets coldBelow, and the
  // marker split2026. Check that, then compare the rest as it is in the file.
  // v0.131.0 (data cleanup, cleanup.js) runs after it: the old block keys, split2026, role standard /
  // optional, always, kits and lightSetDone go; Standard and «stays at home» keep their meaning.
  const fixItems = new Map(fix.items.map((i) => [i.id, i]));
  const oldKeys = Object.keys(OLD_SETS_SRC);
  const std = (x) => !!x.sets?.includes('standard') || x.role === 'standard' || !!x.always;
  const home = (x) => x.leaveHome === true || (x.leaveHome == null && x.role === 'optional');
  const moved = ['always', 'kits', 'lightSetDone', 'split2026', 'role', 'leaveHome', 'sets'];
  db1.items = db1.items.map((i) => {
    const f = fixItems.get(i.id);
    if (!f) return i;
    for (const k of ['always', 'kits', 'lightSetDone', 'split2026']) expect.soft(k in i, `${i.id}.${k} is gone`).toBe(false);
    expect.soft(i.role == null || i.role === 'worn', `${i.id}: role only worn`).toBe(true);
    expect.soft(std(i), `${i.id}: Standard stays`).toBe(std(f));
    expect.soft(home(i), `${i.id}: stays at home stays`).toBe(home(f));
    const lost = (f.sets ?? []).filter((k) => !(i.sets ?? []).includes(k));
    expect.soft(lost.filter((k) => !oldKeys.includes(k)), `${i.id}: only old block keys go`).toEqual([]);
    const out = { ...i };
    for (const k of moved) if (k in f) out[k] = f[k]; else delete out[k];
    // blocksplit.js gives a Warm item coldBelow (on a file from before it)
    if (!('coldBelow' in f)) delete out.coldBelow;
    return out;
  });
  // the import keeps the user's records as they are (only the app's own markers are added)
  for (const name of ['items', 'debriefs', 'learnings', 'notes', 'rides', 'visits', 'maintenance', 'events', 'containers', 'trips', 'bikes'])
    expect.soft(comparable({ [name]: db1[name] })[name], `import changed ${name}: ${changes(fix[name], db1[name])}`).toEqual(comparable({ [name]: fix[name] })[name]);
  expect(errors).toEqual([]);
});

// 'tips' is the app's own "tip of the day" memory, rewritten whenever Today is shown: not user data.
// v0.45.1 (G015a): it is no longer in a backup; the stored data is compared without it.
const noTips = (db) => ({ ...db, settings: db.settings.filter((r) => r.key !== 'tips') });

test('S6 backup round trip: export, replace, export again, merge', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  // v0.94.0: the import runs under Me, and the first visit may open Unterwegs. Today, seen once, stores its
  // milestone levels (homeMilestones); show it before the first backup, as the import on Today used to.
  await page.goto('./#/');
  await page.reload();
  await expect.poll(async () => (await table(page, 'settings')).some((s) => s.key === 'homeMilestones'), { timeout: 20_000 }).toBe(true);
  // 21.11.2026: the app seeds some of its own rows late (the meditation templates, the sayings memory of Today) and
  // writes more when a page opens. A snapshot taken before «Ich › Daten» opened lacked them, the export held them, and
  // this test went red in every night run although nothing was lost (the export is the newer, fuller state).
  // So: open the window first, then wait until the stored data stops changing, and only then compare.
  const panel = await openData(page);
  let db1 = await snapshot(page);
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(600);
    const again = await snapshot(page);
    const same = JSON.stringify(comparable(again)) === JSON.stringify(comparable(db1));
    db1 = again;
    if (same) break;
  }
  const [dl] = await Promise.all([page.waitForEvent('download'), panel.getByRole('button', { name: T('Save backup') }).and(page.locator(':not([data-status-save])')).click()]);
  const path = info.outputPath('export1.json');
  await dl.saveAs(path);
  const exp1 = JSON.parse(readFileSync(path, 'utf8'));
  expect(Object.keys(exp1.tables).sort()).toEqual(Object.keys(db1).sort());
  expect(exp1.tables.settings.map((r) => r.key), 'G015a: the backup holds no tips memory').not.toContain('tips');
  expect(comparable(exp1.tables), 'export = stored data').toEqual(comparable(noTips(db1)));

  await importBackup(page, info, exp1, { lang: LANG, name: 'export1.json' });
  await page.waitForTimeout(800);
  const db2 = await snapshot(page);
  expect(comparable(noTips(db2)), 'export → replace → the same data').toEqual(comparable(noTips(db1)));
  expect(ticks(db2)).toEqual(ticks(db1));
  await noProblems(page, 'S6');

  // G015a: Today shown again (the tips memory is written), a second export is the same as the first
  await page.goto('./#/');
  await page.reload();
  await page.waitForTimeout(800);
  const panel2 = await openData(page);
  const [dl2] = await Promise.all([page.waitForEvent('download'), panel2.getByRole('button', { name: T('Save backup') }).and(page.locator(':not([data-status-save])')).click()]);
  const path2 = info.outputPath('export2.json');
  await dl2.saveAs(path2);
  const exp2 = JSON.parse(readFileSync(path2, 'utf8'));
  // Today picks a new saying every time it is shown and keeps the last 30 in the settings row home.spruch («recent», PR #1246):
  // the app's own memory, like the tips. The rest of that row (tone, switched-off sayings) is the user's and is compared.
  const noSaid = (tables) => ({ ...tables, settings: tables.settings.map((r) => (r.key === 'home.spruch' ? { ...r, value: { ...r.value, recent: [] } } : r)) });
  expect(comparable(noSaid(exp2.tables)), 'G015a: two backups without a change are the same').toEqual(comparable(noSaid(exp1.tables)));

  // merge the same file again: nothing doubles, nothing changes
  await importBackup(page, info, exp1, { lang: LANG, name: 'export1.json', mode: 'merge' });
  await page.waitForTimeout(800);
  const db3 = await snapshot(page);
  for (const name of Object.keys(db1)) {
    const key = name === 'debriefs' ? 'tripId' : name === 'settings' ? 'key' : name === 'flowChecks' ? 'day' : 'id';
    const ids = (db) => db[name].map((r) => String(r[key]));
    const extra = ids(db3).filter((k) => !ids(db1).includes(k) && k !== 'tips');
    expect(new Set(ids(db3)).size, `merge twice: ${name} has no doubles`).toBe(ids(db3).length);
    expect(extra, `merge twice: new ${name} records`).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('S8 demo clock +12 months', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const db1 = await snapshot(page);
  await page.evaluate(() => localStorage.setItem('demo.clockOffset', String(365 * 864e5)));
  const pages = ['#/', '#/pack', '#/pack/past', '#/debrief', '#/review', '#/gear', '#/wardrobe', '#/bikes', '#/care', '#/inbox', '#/pack/templates'];
  for (const h of pages) {
    const n = errors.length;
    await page.goto(`./${h}`);
    await page.reload();
    // the German texts load first and the app after them (main.js): wait for the page, not for 700 ms
    await page.locator('main').waitFor();
    await page.waitForTimeout(700);
    expect.soft(errors.slice(n), `${h} a year later: errors`).toEqual([]);
    const s = await sideways(page);
    expect.soft(s.sw, `${h} a year later: sideways`).toBeLessThanOrEqual(s.w);
  }
  const shifted = await page.evaluate(() => new Date().getFullYear());
  expect(shifted).toBe(new Date().getFullYear() + 1);
  await page.goto('./#/');
  await page.reload();
  await shot(page, 's8-today');
  // every planned trip is over now: they wait for a debrief; the "Last 12 months" count none of the old ones
  await page.goto('./#/review');
  await page.reload();
  await shot(page, 's8-review');
  // only looking must not change the user's records
  const db2 = await snapshot(page);
  for (const name of ['items', 'trips', 'debriefs', 'learnings', 'notes', 'rides', 'bikes'])
    expect.soft(comparable({ [name]: db2[name] })[name], `a year later, only looking changed ${name}`).toEqual(comparable({ [name]: db1[name] })[name]);
  await noProblems(page, 'S8');
  await page.evaluate(() => localStorage.removeItem('demo.clockOffset'));
});

/* ---------- v0.69.1 Gesamttest-Runde: the 0.68 ride ledger and the 0.69 Velo-Blätter on the big data set ---------- */

/** A Strava CSV date («Oct 9, 2026, 7:00:00 AM», UTC) for a Zurich calendar day and an hour. */
const stravaDate = (iso, h) => {
  const d = new Date(`${iso}T${String(h).padStart(2, '0')}:00:00Z`);
  return `"${d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })} ${d.getUTCDate()}, ${d.getUTCFullYear()}, ${h % 12 || 12}:00:00 ${h < 12 ? 'AM' : 'PM'}"`;
};

test('S9 import rides: a ride type rule places the ride, take over, undo', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const { summary } = fixture();
  const [HT, , GRAVEL] = summary.bikeIds;
  const bikes0 = await table(page, 'bikes');
  const name = Object.fromEntries(bikes0.map((b) => [b.id, b.name]));
  // the migrated counters start their ledgers on bike.kmDate (fixture: 2 to 5 days ago): rides after that
  const csv = [
    'Activity ID,Activity Date,Activity Name,Activity Type,Elapsed Time,Distance,Commute,Activity Gear',
    `9101,${stravaDate(day(0), 6)},${P} Albis gravel,Gravel Ride,7200,41.2,false,${name[GRAVEL]}`,
    `9102,${stravaDate(day(0), 15)},${P} Trail abend,Mountain Bike Ride,3000,14.0,false,`,
    `9103,${stravaDate(day(0), 5)},${P} Arbeitsweg,Ride,1800,9.5,true,`,
    `9104,${stravaDate(day(0), 17)},${P} Lauf,Run,1800,8.0,false,`,
  ].join('\n');
  const csvFile = info.outputPath('activities.csv');
  writeFileSync(csvFile, csv);
  const fitFile = info.outputPath('gravel.fit');
  writeFileSync(fitFile, fitRide({ start: `${day(0)}T12:00:00Z`, km: 33.3, profile: `${P} Sonst`, subSport: 46 }));

  await page.goto(`./#/bikes?tab=care&bike=${GRAVEL}&open=1`);
  // since the Velopflege rebuild («Mehr zugeklappt», Noah) the ride ledger with «Import rides» is one tap down, behind «More»
  const importLink = page.getByRole('link', { name: T('Import rides') }).or(page.getByRole('button', { name: T('Import rides') })).first();
  const moreFold = page.locator('[data-care-more]');
  const inMore = (target) => expect(async () => {
    if (!(await target.isVisible()) && !(await moreFold.evaluate((d) => d.open))) await moreFold.locator(':scope > summary').click();
    await expect(target).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  await inMore(importLink);
  await importLink.click();
  await expect(page).toHaveURL(/view=import/);
  await page.getByLabel(T('Choose files')).setInputFiles([csvFile, fitFile]);
  const check = page.locator('section.check');
  // without a rule the type decides nothing: the MTB ride, the commute and the FIT ride wait in «Check»
  await expect(check.locator('li.ir')).toHaveCount(3);
  // v0.72.0 (D1a): each new ride type is asked once; nothing is pre-filled from the type, only the bike
  // Strava gave a ride of that type is suggested (Gravel Ride: the Albis ride on the Gravel)
  const ask = (type) => page.locator('ul.hints li').filter({ hasText: T('Which bike do you ride for «{type}»?', { type }) });
  await expect(ask('Mountain Bike Ride').locator('select')).toHaveValue('');
  await expect(ask('Ride')).toHaveCount(1);
  await expect(ask('Gravel Ride').locator('select')).toHaveValue(GRAVEL);
  // «+ Rule» stays (Mountain Bike Ride → Hardtail), the question makes the other one (Gravel Ride → Gravel)
  await page.getByRole('button', { name: `+ ${T('Rule')}` }).click();
  const nr = page.locator('.newrule');
  await nr.locator('select').selectOption('type');
  await nr.getByLabel(T('Ride type, as in Strava (e.g. Gravel Ride)')).fill('Mountain Bike Ride');
  await nr.getByRole('button', { name: name[HT] }).click();
  await nr.getByRole('button', { name: T('Add') }).click();
  await expect(ask('Mountain Bike Ride')).toHaveCount(0);
  await ask('Gravel Ride').getByRole('button', { name: T('Remember') }).click();
  await expect(ask('Gravel Ride')).toHaveCount(0);
  const rules = page.locator('ol.rules');
  // D4a: the silent rule «profile named like a bike» stands in the list as a quiet line
  await expect(rules.locator('li.silent')).toContainText(T('Profile named like a bike'));
  await expect(rules).toContainText(T('Ride type «{type}»', { type: 'Mountain Bike Ride' }));
  await expect(rules).toContainText(T('Ride type «{type}»', { type: 'Gravel Ride' }));
  // only the commute («Ride», no rule) is left to check; the rules are stored with the backup
  await expect(check.locator('li.ir')).toHaveCount(1);
  await expect(check).toContainText(`${P} Arbeitsweg`);
  expect((await table(page, 'settings')).find((x) => x.key === 'kmRules').value.map((r) => [r.kind, r.value, r.bikeIds])).toEqual([['type', 'Mountain Bike Ride', [HT]], ['type', 'Gravel Ride', [GRAVEL]]]);
  const ht = page.locator(`section.pb[aria-labelledby="pb-${HT}"]`);
  await ht.getByRole('button', { name: T('show') }).click().catch(() => {});
  await expect(ht).toContainText(T('Ride type rule'));
  expect(await brokenWords(page), 'import: words broken in the middle').toEqual([]);
  await shot(page, 's9-import');
  await page.getByRole('button', { name: T('Take over'), exact: true }).click();
  await expect(page).toHaveURL(/tab=care/);
  const mine = async () => (await table(page, 'kmBook')).filter((e) => e.importId);
  await expect.poll(async () => (await mine()).length).toBe(4);
  const got = Object.fromEntries((await mine()).map((e) => [e.name || e.source, [e.bikeId, e.by, e.state, e.type]]));
  expect(got).toEqual({
    [`${P} Albis gravel`]: [GRAVEL, 'gear', 'counted', 'Gravel Ride'],
    [`${P} Trail abend`]: [HT, 'type', 'counted', 'Mountain Bike Ride'],
    [`${P} Arbeitsweg`]: [null, null, 'open', 'Ride'],
    fit: [GRAVEL, 'type', 'counted', 'Gravel Ride'],
  });
  const km = async (id) => (await table(page, 'bikes')).find((b) => b.id === id).km;
  expect(await km(GRAVEL)).toBe(Math.round(bikes0.find((b) => b.id === GRAVEL).km + 41.2 + 33.3));
  expect(await km(HT)).toBe(bikes0.find((b) => b.id === HT).km + 14);
  // Undo on the bike page takes it all back (the ride ledger, with its Undo, is behind «More»)
  const undo = page.getByRole('button', { name: T('Undo') }).first();
  await inMore(undo);
  await undo.click();
  await expect.poll(async () => (await mine()).length).toBe(0);
  expect(await km(GRAVEL)).toBe(bikes0.find((b) => b.id === GRAVEL).km);
  expect(await km(HT)).toBe(bikes0.find((b) => b.id === HT).km);
  await noProblems(page, 'S9');
  expect(errors).toEqual([]);
});

// the sheets in the folder's order, read from the app source (sheets.js imports the Svelte i18n, so it is read as text)
const SHEETS_SRC = readFileSync(new URL('../../../src/lib/sheets.js', import.meta.url), 'utf8');
const SHEETS = [...SHEETS_SRC.slice(SHEETS_SRC.indexOf('export const SHEETS'), SHEETS_SRC.indexOf('];', SHEETS_SRC.indexOf('export const SHEETS'))).matchAll(/\{ key: '(\w+)', name: '([^']+)'/g)].map((m) => ({ key: m[1], name: m[2] }));

test('S10 Velo-Blaetter: every sheet, copy as text, pick-up check into care, undo', async ({ page, context }, info) => {
  await context.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(Navigator.prototype, 'clipboard', { value: { writeText: async (s) => window.__copied.push(s) }, configurable: true });
  });
  const errors = await start(page, context, info, { lang: LANG });
  const { summary } = fixture();
  const GRAVEL = summary.bikeIds[2];
  const bike0 = (await table(page, 'bikes')).find((b) => b.id === GRAVEL);
  expect(SHEETS.length).toBeGreaterThanOrEqual(4);
  for (const sh of SHEETS) {
    await page.goto(`./#/bikes?bike=${GRAVEL}&sheet=${sh.key}`);
    await expect(page.locator('main')).toContainText(T(sh.name));
    await page.getByRole('button', { name: T('Copy text') }).click();
    await expect.poll(() => page.evaluate(() => window.__copied.length)).toBeGreaterThan(0);
    const text = await page.evaluate(() => window.__copied.at(-1));
    // the copied text starts with the sheet and names the bike; km as the app shows them
    expect(text.split('\n')[0].length, `${sh.key}: copied text`).toBeGreaterThan(3);
    expect(text, `${sh.key}: the bike`).toContain(bike0.name);
    expect(await brokenWords(page), `${sh.key}: words broken in the middle`).toEqual([]);
    const s = await sideways(page);
    expect(s.sw, `${sh.key}: sideways`).toBeLessThanOrEqual(s.w);
  }
  // Pick-up check: tick the first job, take the ticked work into care, then undo
  await page.goto(`./#/bikes?bike=${GRAVEL}&sheet=pickup`);
  const boxes = page.locator('main label.ck input[type=checkbox]');
  await boxes.first().check();
  await expect(page.getByRole('button', { name: T('Take over|care') })).toBeEnabled();
  const histories = async () => ((await table(page, 'bikes')).find((b) => b.id === GRAVEL).parts ?? []).reduce((n, p) => n + (p.history ?? []).length, 0);
  const h0 = await histories();
  await page.getByRole('button', { name: T('Take over|care') }).click();
  await expect.poll(histories).toBeGreaterThan(h0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(histories).toBe(h0);
  await noProblems(page, 'S10');
  expect(errors).toEqual([]);
});

test('S11 Velos: the chosen bike is the framed card; the cards stay inside the page; nothing cut at the edge (G008)', async ({ page, context }, info) => {
  const errors = await start(page, context, info, { lang: LANG });
  const { summary } = fixture();
  for (const id of summary.bikeIds) {
    await page.goto(`./#/bikes?bike=${id}`);
    // Velos aufräumen (PR 1508, Noah 23.11.2026): no chips any more; the bikes are cards (a grid on a computer, one row to swipe on
    // a phone), the chosen one has the frame and aria-current, and its details stand below. The old check (the chosen chip lies
    // fully inside its row) is now: the chosen card is there and current, and the page never moves sideways.
    const row = page.locator('[data-bike-cards]');
    const sel = row.locator('[data-velo-card][aria-current="true"]');
    await expect(sel, `${id}: one chosen card`).toHaveCount(1);
    await expect(sel).toHaveAttribute('data-velo-card', id);
    await expect(sel).toBeVisible();
    const st = await row.evaluate((el) => ({ sw: el.scrollWidth, w: el.clientWidth, ox: getComputedStyle(el).overflowX }));
    // a computer: the grid never overflows (no card cut at the edge); a phone: the row is a swipe row on purpose
    if (st.ox !== 'auto') expect(st.sw, `${id}: no card cut at the edge`).toBeLessThanOrEqual(st.w + 1);
    const page_ = await sideways(page);
    expect(page_.sw, `${id}: the page does not move sideways`).toBeLessThanOrEqual(page_.w);
  }
  expect(errors).toEqual([]);
});
