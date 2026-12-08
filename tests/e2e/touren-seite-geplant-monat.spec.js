// Bereich: Touren
// SN4g–SN4i «Touren-Seite, Runde 2» (mockups seiten-neu-touren-2, Noah 13.10.2026 22:24 «SN4g–SN4i
// freigegeben»), German UI, phone 390 and desktop 1440, fictional data (sn4plus-fixture.js plus one uploaded
// ride on its own):
// a) the band «Packen»: a pack draft that stands in «Geplant» is not said twice (Gesamttest 20.10.2026 B4), its card
//    there opens Packen; nothing open: the band with «Neue Tour»; «Geplant» as a short list;
// b) «Packmodus» (AT1, 14.10.2026: was «Abgeschlossene Touren», now the Strava activities): all trips of the period by month, the values of every row (Fahrzeit, Verstrichen,
//    Ø Tempo, Ø and max. Puls, Wetter, Temp.), «ohne Wattwerte» without a power meter, «Bewerten» /
//    «Kurz bewerten» on the grey rows, every trip a card on a phone;
// c) «Filter»: a dialog / sheet with counts, the active filters as chips to tap away, «Filter löschen», a saved
//    filter under «Meine Filter» (remembered after a reload);
// d) «In Zahlen»: all five groups open, the jump bar, «Alle zuklappen»;
// e) the tiles with a filter: «Offene Rückblicke» and «Karte aller Touren» follow it, «Gute Tage» does not.
// (Rows with power values need the activities of the Training PR: tests/sn4g.test.js covers them.)
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { TOUR_GROUPS } from '../../src/lib/review/pastcols.js';
import { SK_BIG } from '../../src/lib/sk/tiles.js';
import { sn4plusData, P, D0, day } from './sn4plus-fixture.js';
import { openData, settle } from './settle.js';
import { openShort } from './kurz-open.js';
import { unfoldTourBar } from './tourbar.js';

const SHOTS = '/tmp/claude-0/sn-shots/sn4g';
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const shot = async (page, info, name, fullPage = true) => {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage });
};
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

const SOLO = `${P}ride-solo`;
/** The SN4 plus data, plus one uploaded ride without a trip (it shows as «Fahrt aus GPX» with «Kurz bewerten»). */
function data({ nothingOpen = false } = {}) {
  const d = sn4plusData();
  const T0 = d.tables;
  const base = T0.rides.find((r) => r.id === `${P}ride-see-0`);
  T0.rides.push({ ...base, id: SOLO, tripId: null, name: 'Feierabend Seeufer', date: day(-5), startAt: `${day(-5)}T16:00:00.000Z`, km: 41, gainM: 520 });
  if (nothingOpen) T0.trips = T0.trips.filter((x) => x.status !== 'planned');
  return d;
}
const DATA = data();
const NEXT = DATA.tables.trips.find((x) => x.status === 'planned');
const ROAD = DATA.tables.bikes.find((b) => b.id === 'bike-road');
const ROAD_TRIPS = DATA.tables.trips.filter((x) => x.bikeId === ROAD.id && x.status === 'done');

async function start(page, context, info, d = DATA) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/sn4g-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(d));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  // in the morning: no trip of the fixture opens «Tour beendet» by itself
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('dialog', (x) => x.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await page.goto('./#/trips');
  await openShort(page);
  await expect(page.getByRole('heading', { level: 1, name: T('Trips|place') })).toBeVisible();
  await expect(page.locator('[data-trip-list] [data-row]').first()).toBeVisible();
  return errors;
}
const list = (page) => page.locator('[data-trip-list]');
const rowOf = (page, title) => list(page).locator('li[data-row]').filter({ has: page.getByRole('link', { name: title, exact: true }) });

test('a) the pack draft is said once, at its card in «Geplant»; «Geplant» as a short list', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  // Gesamttest 20.10.2026 B4: the trip being packed stands in «Geplant», so no band above repeats it
  await expect(page.locator('[data-pack-band]')).toHaveCount(0);
  // «Geplant» above the trips with a packing list
  const y = async (l) => (await l.boundingBox()).y;
  const planned = page.locator('section[data-planned]');
  expect(await y(planned)).toBeLessThan(await y(page.locator('section[data-finished]')));
  await expect(planned.getByRole('heading', { level: 2, name: T('Planned|group') })).toBeVisible();
  const card = planned.locator(`article[data-trip="${NEXT.id}"]`);
  await expect(card).toContainText(NEXT.title);
  await expect(card).toContainText(T('{done} of {n} packed', { done: NEXT.entries.filter((e) => e.packed).length, n: NEXT.entries.length }));
  // «Touren-Seite klarer» (Noah 25.11.2026 «3a»): the trip has its card on top (PackKarten) with «Continue with …» or «Open», so «Geplant» carries no second «Open packing»
  await expect(card.locator('a[data-in-pack-mode]')).toHaveCount(0);
  await expect(card.locator('[data-way="pack"]')).toHaveCount(0);
  await expect(card.locator('.tst[data-state="plan"]')).toBeVisible();
  await shot(page, info, 'SN4g-touren-liste-entwurf');
  await noSideways(page);
  // the card on top opens Packen (the list of that trip)
  const top = page.locator(`section[data-planned] [data-pack-card="${NEXT.id}"]`);
  await expect(top).toBeVisible();
  // the title of the row opens the trip where it stands (Packen before the ride, the ride page on the day)
  await top.locator('a.pn').click();
  await expect(page).toHaveURL(/#\/(pack|ride)$/);
  expect(await page.evaluate(() => localStorage.getItem('pack.currentTrip'))).toBe(NEXT.id);
  expect(errors).toEqual([]);
});

test('a2) nothing open: «Gerade wird keine Tour gepackt» with «Neue Tour» and «Aus einer Vorlage»; the band can be hidden', async ({ page, context }, info) => {
  const errors = await start(page, context, info, data({ nothingOpen: true }));
  const band = page.locator('[data-pack-band]');
  await expect(band).toHaveAttribute('data-pack-band', 'none');
  await expect(band).toContainText(T('nothing open'));
  await expect(band).toContainText(T('No trip is being packed right now'));
  await expect(band.getByRole('button', { name: T('New trip') })).toBeVisible();
  await expect(band.getByRole('link', { name: T('From a template|band') })).toHaveAttribute('href', '#/pack/templates');
  await expect(page.locator('[data-in-pack-mode]')).toHaveCount(0);
  // «Geplant» says it quietly
  await expect(page.locator('[data-no-plan]')).toContainText(T('No trip planned.'));
  await shot(page, info, 'SN4g-touren-liste-nichts-offen');
  // a suggestion: «×» hides it, the quiet link brings it back (kept in the settings)
  await band.getByRole('button', { name: T('Hide the packing band') }).click();
  await expect(band).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-pack-band]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Show the packing band') }).click();
  await expect(page.locator('[data-pack-band]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('b) every finished trip of the period by month with its values; grey rows keep «Bewerten» / «Kurz bewerten»', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const phone = info.project.name === 'phone';
  // AT1 (Noah 14.10.2026 21:19): «Abgeschlossene Touren» lists the Strava activities (tests/e2e/at1.spec.js);
  // the trips packed in the app are the section «Mit Packliste» (was «Packmodus»), with their values (answer 4a, 14.10.2026 «1-5a»)
  await expect(page.locator('section[data-finished]').getByRole('heading', { level: 2, name: T('My trips|section') })).toBeVisible();
  // the month heads, newest first
  const heads = await list(page).locator('h3.mh').allTextContents();
  expect(heads.length).toBeGreaterThan(3);
  // a rated trip with its rides: all the values, highlighted, no button; no power meter: «ohne Wattwerte»
  const herbst = rowOf(page, 'Herbsttour Hochland');
  await expect(herbst).toHaveAttribute('data-state', 'rated');
  // «Touren-Liste aufräumen» (Noah 23.11.2026, changed on purpose): one compact line per trip; the values open behind the arrow
  await expect(herbst.locator('[data-values]')).toHaveCount(0);
  await expect(herbst.locator('[data-row-stats]')).toContainText('km');
  await herbst.locator('[data-row-toggle]').click();
  for (const w of ['Moving time|col', 'Elapsed|col', 'Ø pace', 'Ø heart rate', 'Max. heart rate', 'Weather', 'Temp.']) await expect(herbst.locator('[data-values] dt', { hasText: T(w) }).first()).toBeVisible();
  // the riding time with its unit, never like minutes (Noah 21.10.2026); now «1 h 28 min», never dd:hh:mm:ss (Noah 23.11.2026)
  await expect(herbst.locator('[data-values] dd').first()).toHaveText(/^(\d+ d( \d+ h)?|\d+ h( \d+ min)?|\d+ min|\d+ s)$/);
  await expect(herbst.locator('[data-values] dd').filter({ hasText: /^–$/ })).toHaveCount(0); // no empty value
  await expect(herbst.locator('[data-no-power]')).toContainText(T('without power values'));
  await expect(herbst.locator('[data-power]')).toHaveCount(0);
  // AT1: below the values, which Strava activity belongs to the trip (none in this fixture: nothing is said then)
  await expect(herbst.locator('[data-strava-of]')).toHaveCount(0);
  await expect(herbst.locator('[data-rate]')).toHaveCount(0);
  // grey: a trip whose Rückblick is missing keeps «Bewerten» inside its values, the uploaded ride on its own «Kurz bewerten»
  const abend = rowOf(page, 'Abendrunde Hügel');
  await expect(abend).toHaveAttribute('data-state', 'done');
  await expect(abend.locator('[data-rate]')).toHaveCount(0); // no button on the closed row
  await abend.locator('[data-row-toggle]').click();
  await expect(abend.getByRole('link', { name: `${T('Rate|debrief')}: Abendrunde Hügel` })).toHaveAttribute('href', `#/debrief/${encodeURIComponent(`${P}abend`)}`);
  const solo = rowOf(page, 'Feierabend Seeufer');
  await expect(solo).toContainText(T('Ride from GPX|kind'));
  await solo.locator('[data-row-toggle]').click();
  await expect(solo.getByRole('link', { name: `${T('Rate briefly')}: Feierabend Seeufer` })).toBeVisible();
  // a trip without a ride: only weather and temp.; Impeccable Touren 2: «no ride linked» is said once above the list
  const ski = rowOf(page, 'Skitour Hochgipfel');
  if (!phone && (await ski.count())) {
    await ski.locator('[data-row-toggle]').click();
    await expect(ski.locator('[data-no-power]')).toHaveCount(0);
    await expect(page.locator('[data-no-ride]')).toContainText(T('Upload ride'));
  }
  await expect(page.getByText(T('highlighted: with a Rückblick (Rated)'))).toHaveCount(0); // «Touren-Seite klarer» 25.11.2026 «4a»: the legend is in the «?» window, no longer under the list
  await shot(page, info, 'SN4g-touren-werte');
  // «Alle» shows more trips than 12 months (the 2025 ones)
  const n12 = await list(page).locator('li[data-row]').count();
  // «Computer-Breite» (Noah 26.10.2026 «1a», changed on purpose): from 1200 px period and chips stand in the right column
  await page.locator('section[data-finished] .tools, [data-trips-side] [data-side-filter] .tools').getByRole('button', { name: T('All|period'), exact: true }).click();
  await expect.poll(() => list(page).locator('li[data-row]').count()).toBeGreaterThan(n12);
  // a row opens its trip, on the page «Tour» (Noah 19.10.2026 «1a»: the Rückblick is a part of it)
  await herbst.getByRole('link', { name: 'Herbsttour Hochland', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`#/tour/${esc(encodeURIComponent(`t:${P}herbst`))}`));
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('c) «Filter»: counts, the active filters as chips, «Filter löschen», a saved filter under «Meine Filter»', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const all = await list(page).locator('li[data-row]').count();
  await unfoldTourBar(page);
  await page.getByRole('button', { name: T('More filters'), exact: true }).click();
  const dlg = page.getByRole('dialog', { name: T('Filter') });
  await expect(dlg).toBeVisible();
  for (const fl of ['FL1', 'FL2', 'FL3', 'FL4', 'FL5', 'FL6', 'FL7', 'FL8']) await expect(dlg.locator(`[data-fs="${fl}"]`)).toBeVisible();
  // FL2: every bike with its number; FL7 with its number
  const road = dlg.locator('[data-fs="FL2"] [data-value="bike-road"]');
  await expect(road).toContainText(`${ROAD.name}${ROAD_TRIPS.length}`);
  await expect(dlg.locator('[data-fs="FL7"]')).toContainText(T('{n} trips with a power meter', { n: 0 }));
  await expect(dlg.locator('[data-apply]')).toHaveText(T('Show {n} trips', { n: all }));
  await road.click();
  await expect(road).toHaveAttribute('aria-pressed', 'true');
  await expect(dlg.locator('[data-apply]')).toHaveText(T('Show {n} trip', { n: ROAD_TRIPS.length }));
  if (info.project.name === 'phone') {
    const b = await dlg.boundingBox();
    expect(Math.round(b.y + b.height)).toBeGreaterThanOrEqual(page.viewportSize().height - 1);
  }
  await shot(page, info, 'SN4g-touren-filter', false);
  // FL8: save it under a name
  await dlg.locator('[data-save-name]').fill('Rennrad allein');
  await dlg.locator('[data-save]').click();
  await expect(dlg.locator('.saved')).toContainText('Rennrad allein');
  await dlg.locator('[data-apply]').click();
  await expect(dlg).toBeHidden();
  // the chip, the number on «Filter», the list «1 von n · gefiltert»
  await expect(page.locator('[data-filter-n]')).toHaveText('1');
  const chip = page.locator('section[data-finished] [data-active-filters] [data-chip="bike:bike-road"]');
  await expect(chip).toHaveText(T('Bike: {name}', { name: ROAD.name }));
  await expect(list(page).locator('li[data-row]')).toHaveCount(ROAD_TRIPS.length);
  await expect(page.locator('[data-list-sub]')).toHaveText(T('{n} of {all} · filtered', { n: ROAD_TRIPS.length, all }));
  await expect(page.locator('[data-my-filters] [data-saved="Rennrad allein"]')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, info, 'SN4g-touren-filter-aktiv');
  // a tap on the chip takes it away
  await chip.click();
  await expect(list(page).locator('li[data-row]')).toHaveCount(all);
  await expect(page.locator('[data-filter-n]')).toHaveCount(0);
  // the saved filter is kept: after a reload one tap sets it again, «Filter löschen» clears it
  await page.reload();
  await openShort(page);
  const saved = page.locator('[data-my-filters] [data-saved="Rennrad allein"]');
  await expect(saved).toHaveAttribute('aria-pressed', 'false');
  await saved.click();
  await expect(list(page).locator('li[data-row]')).toHaveCount(ROAD_TRIPS.length);
  await page.locator('section[data-finished] [data-clear-filters]').click();
  await expect(list(page).locator('li[data-row]')).toHaveCount(all);
  // FL4 several days and FL6 rain together («and»): only multi-day trips with rain
  await unfoldTourBar(page);
  await page.getByRole('button', { name: T('More filters'), exact: true }).click();
  await dlg.locator('[data-fs="FL4"]').getByRole('button', { name: new RegExp(`^${T('Several days|duration')}`) }).click();
  await dlg.locator('[data-fs="FL6"] [data-value="rain"]').click();
  await dlg.locator('[data-apply]').click();
  await expect(page.locator('[data-filter-n]')).toHaveText('2');
  for (const r of await list(page).locator('li[data-row]').all()) await expect(r.locator('.rs')).toContainText(/\d+ Tage/);
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('d) «In Zahlen»: five groups folded at first (Paket M #1002), «Alle aufklappen», a jump bar, «Alle zuklappen»', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const iz = page.locator('section[data-in-numbers][data-tours]');
  await expect(iz.getByRole('heading', { level: 2, name: T('In numbers') })).toBeVisible();
  await expect(iz.locator('[data-group]')).toHaveCount(TOUR_GROUPS.length);
  // Paket M (#1002, Noah «5a»): the numbers wait folded; each head keeps its main numbers
  for (const g of TOUR_GROUPS) await expect(iz.locator(`[data-group="${g.key}"] .gh button`)).toHaveAttribute('aria-expanded', 'false');
  await expect(iz.locator('[data-fold-all]')).toHaveText(T('Open all'));
  await iz.locator('[data-fold-all]').click();
  for (const g of TOUR_GROUPS) {
    await expect(iz.locator(`[data-group="${g.key}"] .gh button`)).toHaveAttribute('aria-expanded', 'true');
    await expect(iz.locator(`[data-group="${g.key}"] [data-block]`).first()).toBeVisible();
  }
  // the map is the tile at the end, not a block
  await expect(iz.locator('[data-block="V7"]')).toHaveCount(0);
  // the new blocks: Tempo über die Monate, Geplant und gefahren, Abnutzung, Vergleichsgruppen
  // «Diagramme zum Antippen»: the month bars follow the chart rules (axis, pointing, window, table)
  const t1 = iz.locator('[data-block="T1"] [data-chart="iz-T1"]');
  await expect(t1.locator('[data-plot]')).toHaveAttribute('data-n', /^\d+$/);
  await t1.locator('[data-plot]').scrollIntoViewIfNeeded();
  const box = await t1.locator('[data-plot]').boundingBox();
  await page.mouse.click(box.x + box.width - 4, box.y + box.height / 2);
  await expect(page.locator('[data-zahlen-sheet]')).toContainText('km/h');
  await page.keyboard.press('Escape');
  await t1.getByRole('button', { name: T('As table') }).click();
  await expect(t1.locator('table tbody tr').first()).toBeVisible();
  await t1.getByRole('button', { name: T('Chart|table') }).click();
  await expect(iz.locator('[data-block="T3"] [data-pr]').first()).toBeVisible();
  await expect(iz.locator('[data-block="C1"] [data-cmp]').first()).toBeVisible();
  const jump = iz.locator('[data-jump]');
  await expect(jump.getByRole('button')).toHaveText(TOUR_GROUPS.map((g) => T(g.name)));
  await shot(page, info, 'SN4h-touren-analysen');
  // the jump bar stays on top while scrolling
  await iz.locator('[data-group="records"]').scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 400);
  await expect.poll(async () => (await jump.boundingBox()).y).toBeLessThan(200);
  // «Alle zuklappen»: the jump bar goes too (it only repeated the rows, «Touren-Seite klarer» 25.11.2026 «4a»); a group opens by its own row, then the bar is back
  await iz.locator('[data-fold-all]').click();
  for (const g of TOUR_GROUPS) await expect(iz.locator(`[data-group="${g.key}"] .gh button`)).toHaveAttribute('aria-expanded', 'false');
  await expect(iz.locator('[data-fold-all]')).toHaveText(T('Open all'));
  await expect(jump).toHaveCount(0);
  await iz.locator('[data-group="body"] .gh button').click();
  await expect(iz.locator('[data-group="body"] .gh button')).toHaveAttribute('aria-expanded', 'true');
  await expect(jump.locator('[data-jump-to="body"]')).toBeVisible();
  await jump.locator('[data-jump-to="records"]').click();
  await expect(iz.locator('[data-group="records"] .gh button')).toHaveAttribute('aria-expanded', 'true');
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('e) the tiles: «Offene Rückblicke» and «Karte» follow a filter, «Gute Tage» does not', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  // Paket M (#1002, Noah «5a»): on a computer «Offene Rückblicke» (o2) is at the top of the page, the other tiles
  // stay at the end; on a phone (Handy kurz) all of them stay in the folded end
  const tiles = page.locator('[data-tour-tiles=""]');
  await expect(page.locator('[data-tour-tiles] [data-tile]')).toHaveCount(SK_BIG.trips.length);
  const o1 = tiles.locator('[data-tile="o1"]');
  const o2 = page.locator('[data-tile="o2"]');
  const o5 = tiles.locator('[data-tile="o5"]');
  await expect(o1.getByRole('heading', { name: T('Good days for a trip') })).toBeVisible();
  // no home place in the fixture and no internet: a quiet line
  await expect(o1).toContainText(T('Set your home place, then the best days for a ride show here.'));
  // without a filter: every trip shown without a Rückblick (the grey rows), each with «Kurz bewerten»
  const grey = await list(page).locator('li[data-row][data-state="done"]').count();
  expect(grey).toBeGreaterThanOrEqual(2);
  await expect(o2.locator('[data-open]')).toHaveCount(Math.min(4, grey));
  await expect(o2.getByRole('link', { name: `${T('Rate briefly')}: Abendrunde Hügel` })).toBeVisible();
  const routes = await o5.locator('svg line').count();
  expect(routes).toBeGreaterThan(0);
  await expect(tiles.locator('[data-filtered]')).toHaveCount(0);
  // a filter: Velo Rennrad Blau (its one trip has a Rückblick)
  await unfoldTourBar(page);
  await page.getByRole('button', { name: T('More filters'), exact: true }).click();
  const dlg = page.getByRole('dialog', { name: T('Filter') });
  await dlg.locator('[data-fs="FL2"] [data-value="bike-road"]').click();
  await dlg.locator('[data-apply]').click();
  await expect(tiles.locator('[data-active-filters] [data-chip="bike:bike-road"]')).toBeVisible();
  // «Eine Liste» (Noah «4a» 07.12.2026): on a computer the tile «Offene Rückblicke» on top is there only while a trip of the filter waits for its
  // debrief; on a phone it stays in the folded end of the page and says so
  if (info.project.name === 'phone') {
    await expect(o2.locator('[data-open]')).toHaveCount(0);
    await expect(o2.locator('[data-filtered]')).toHaveText(T('filtered: {what}', { what: T('Bike: {name}', { name: ROAD.name }) }));
  } else await expect(o2).toHaveCount(0);
  await expect(o5.locator('[data-filtered]')).toBeVisible();
  await expect.poll(() => o5.locator('svg line').count()).toBeLessThan(routes);
  await expect(o1.locator('[data-filtered]')).toHaveCount(0);
  await o5.scrollIntoViewIfNeeded();
  await shot(page, info, 'SN4i-touren-kacheln');
  // «Filter löschen» above the tiles clears it
  await tiles.locator('[data-clear-filters]').click();
  await expect(o2.locator('[data-open]')).toHaveCount(Math.min(4, grey));
  // a tile can be hidden (Undo) and shown again
  await o1.getByRole('button', { name: T('More for {what}', { what: T('Good days for a trip') }) }).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${esc(T('Hide'))}`) }).click();
  await expect(o1).toHaveCount(0);
  await tiles.locator('[data-show-tile="o1"]').click();
  await expect(tiles.locator('[data-tile="o1"]')).toBeVisible();
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('f) one filter: the field and four buttons on top filter the trip list, no box beside it', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const all = await list(page).locator('li[data-row]').count();
  expect(all).toBeGreaterThan(2);
  // Noah 26.11.2026 «Ja», «a»: one place to filter; the box «Liste filtern» beside the list is gone
  await expect(page.locator('[data-side-filter]')).toHaveCount(0);
  const bar = await unfoldTourBar(page);
  await expect(bar.locator('input')).toHaveAttribute('placeholder', T('Find a trip or ride'));
  await expect(bar.locator('[data-suche-filter]')).toHaveCount(4);
  await expect(bar.getByRole('button', { name: T('More filters'), exact: true })).toBeVisible();
  // the field filters the list itself
  const first = (await list(page).locator('li[data-row] a').first().innerText()).trim().split(/\s+/)[0];
  await bar.locator('input').fill(first);
  await expect.poll(() => list(page).locator('li[data-row]').count()).toBeLessThanOrEqual(all);
  expect(await list(page).locator('li[data-row]').count()).toBeGreaterThan(0);
  await expect(page.locator('[data-list-sub]')).toContainText(T('filtered').toLowerCase().slice(0, 4));
  // a line under the buttons says how many trips the list shows now, and leads to it
  await expect(bar.locator('[data-tour-sum]')).toContainText(T('To the list'));
  await bar.locator('[data-tour-sum-go]').click();
  await expect(page.locator('#trips-done')).toBeInViewport();
  await bar.locator('input').fill('zzzqqq');
  await expect(list(page).locator('li[data-row]')).toHaveCount(0);
  await bar.locator('input').fill('');
  await expect(list(page).locator('li[data-row]')).toHaveCount(all);
  // the button «Velo»: the same filter as in the window, with its chip to tap away
  await bar.locator('[data-suche-filter="bike"]').click();
  await bar.locator('[data-suche-choice="bike-road"]').click();
  await expect(list(page).locator('li[data-row]')).toHaveCount(ROAD_TRIPS.length);
  await expect(page.locator('[data-filter-n]')).toHaveText('1');
  await expect(page.locator('section[data-finished] [data-active-filters] [data-chip="bike:bike-road"]')).toBeVisible();
  await page.locator('section[data-finished] [data-clear-filters]').click();
  await expect(list(page).locator('li[data-row]')).toHaveCount(all);
  // the button «Distanz» sets the km range of the window's filter
  await bar.locator('[data-suche-filter="dist"]').click();
  await bar.locator('[data-suche-choice="long"]').click();
  await expect(page.locator('[data-filter-n]')).toHaveText('1');
  await expect.poll(() => list(page).locator('li[data-row]').count()).toBeLessThan(all);
  await page.locator('section[data-finished] [data-clear-filters]').click();
  // the button «Jahr»: a calendar year takes the place of the period until a period is tapped
  await bar.locator('[data-suche-filter="year"]').click();
  await bar.locator('[data-suche-choice="2025"]').click();
  await expect(bar.locator('[data-suche-filter="year"]')).toHaveText(/2025/);
  await expect.poll(() => list(page).locator('li[data-row]').count()).toBeGreaterThan(0);
  const tools = page.locator('section[data-finished] .tools');
  await tools.getByRole('button', { name: T('All|period'), exact: true }).click();
  await expect(bar.locator('[data-suche-filter="year"]')).toHaveText(new RegExp(`^${T('Year')}\\s*▾$`));
  await noSideways(page);
  await shot(page, info, 'ein-filter');
  expect(errors).toEqual([]);
});
