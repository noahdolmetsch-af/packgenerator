// Bereich: Touren
// «Skitouren: Lawinen-Teile» (Noah 18.12.2026 «1a 2a 3a 4a 5a», Merkblatt «Achtung Lawinen 2026»): Lawinenprobleme, Vor der Tour, Steilheit der Route
// und die vier White-Risk-Links in «Tour planen»; der Start-Check zeigt «Vor der Tour» nur lesend.
// German UI, fictional data (test_data_gtp_, Piz Beispiel); the clock stands on Saturday 12 December 2026, 09:00.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en;
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const D0 = '2026-12-12';
const day = (n) => new Date(Date.parse(`${D0}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const ID = 'test_data_gtp_lw_trip';
const packs = [{ key: 'pack', name: 'Backpack 30 L', volumeL: 30 }];
// a route of about 2 km going north near Grindelwald (fictional name)
const LINE = Array.from({ length: 30 }, (_, i) => [46.62 + i * 0.0006, 8.04]);

function fixture(path) {
  const data = structuredClone(base);
  data.tables.trips = [
    { id: ID, domain: 'ski', title: 'test_data_gtp_ Piz Beispiel', startDate: day(1), days: 1, bikeId: null, bike: null, setup: {}, packs, entries: [], ready: [], status: 'planned', route: { name: 'Piz Beispiel', km: 2, gainM: 400, lossM: 400, maxM: 2500, line: LINE, file: '', source: 'test' } },
  ];
  data.tables.debriefs = [];
  data.tables.settings = [...(data.tables.settings ?? []), { key: 'vs.heimbahnhof', value: { name: 'Zürich HB' } }];
  writeFileSync(path, JSON.stringify(data));
}

async function open(page, context, info, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  // the height model of swisstopo, mocked: a plane that rises 0.7 m per metre to the north (35° slope, faces south), about 1760 to 3150 m high on the route
  await context.route(/api3\.geo\.admin\.ch\/rest\/services\/profile\.json/, (route) => {
    const geom = JSON.parse(decodeURIComponent(route.request().url().split('geom=')[1].split('&')[0]));
    const rows = geom.coordinates.map(([e, n]) => ({ alts: { COMB: 1500 + 0.7 * (n - 1163000) }, dist: 0, easting: e, northing: n }));
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(rows) });
  });
  // the public timetable, mocked: the stop at the start, two trains there and three back
  await context.route(/transport\.opendata\.ch\/v1\//, (route) => {
    const u = decodeURIComponent(route.request().url());
    const c = (dep, arr) => ({ from: { departure: `2026-12-13T${dep}:00+0100` }, to: { arrival: `2026-12-13T${arr}:00+0100` }, duration: '00d01:30:00', transfers: 1, products: ['IR 15'] });
    const json = u.includes('/locations') ? { stations: [{ name: 'Beispiel Bahnhof', distance: 400, icon: 'train' }] } : u.includes('from=Zürich') ? { connections: [c('06:02', '07:40'), c('06:32', '08:10')] } : { connections: [c('16:10', '17:50'), c('18:40', '20:10')] };
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(json) });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const file = info.outputPath('lw-fixture.json');
  fixture(file);
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto(`./${hash}`);
  await expect(page.locator('h1')).toHaveCount(1);
}

const planOf = (page) =>
  page.evaluate(async (id) => {
    const req = indexedDB.open('pack-generator');
    const db = await new Promise((r) => (req.onsuccess = () => r(req.result)));
    const tx = db.transaction('trips').objectStore('trips').get(id);
    const trip = await new Promise((r) => (tx.onsuccess = () => r(tx.result)));
    db.close();
    return trip?.ski?.plan ?? {};
  }, ID);

test('Tour planen: avalanche problems, Before the tour, White Risk links and the steepness of the route', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, `#/ski/plan/${ID}`);
  await page.locator('[data-evening-row]').click(); // the day before at 09:00 «Am Vorabend» is still one closed row

  // the four White Risk pages Noah named
  const links = page.locator('[data-whiterisk] a');
  await expect(links).toHaveCount(4);
  const hrefs = await links.evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  expect(hrefs).toEqual(expect.arrayContaining(['https://whiterisk.ch/de/conditions', 'https://whiterisk.ch/de/tour/tours', 'https://whiterisk.ch/de/conditions/bulletin', 'https://whiterisk.ch/de/conditions/snow-maps/new_snow']));

  // avalanche problems: a tap shows the short sentence and saves the id
  const box = page.locator('[data-plan="problems"]');
  await expect(box).toBeVisible();
  await expect(box.locator('[data-problem-tips]')).toHaveCount(0);
  await box.locator('[data-problem="drift"]').click();
  await expect(box.locator('[data-problem-tips]')).toContainText(T('Drifted snow'));
  await expect(box.locator('[data-problem="drift"]')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await planOf(page)).problems).toEqual(['drift']);
  await box.locator('[data-problem="drift"]').click();
  await expect.poll(async () => (await planOf(page)).problems).toEqual([]);
  await box.locator('[data-problem="wet"]').click();
  await box.locator('[data-problem="new"]').click();
  await expect.poll(async () => (await planOf(page)).problems).toEqual(['new', 'wet']);

  // Before the tour: six points, the count follows
  const pre = page.locator('[data-plan="pre"]');
  await expect(pre.locator('[data-pre]')).toHaveCount(6);
  await expect(pre.locator('[data-pre-count]')).toContainText(T('{done} of {total} ticked', { done: 0, total: 6 }));
  await pre.locator('[data-pre="bulletin"] button').click();
  await pre.locator('[data-pre="map"] button').click();
  await expect(pre.locator('[data-pre-count]')).toContainText(T('{done} of {total} ticked', { done: 2, total: 6 }));
  await expect.poll(async () => (await planOf(page)).pre).toEqual(['bulletin', 'map']);

  // the steepness of the route: the plane is about 35°, so the whole route lies in one class
  const steep = page.locator('[data-plan="steep"] [data-sv-steil]');
  await expect(steep).toBeVisible({ timeout: 20000 });
  await expect(steep).toContainText(/steiler als 30°/);
  await expect(steep.locator('.leg li.c35')).toBeVisible();

  // the bulletin against the route: the plane faces south, so «S» counts metres and «N» counts none
  const zone = page.locator('[data-plan="zone"]');
  await zone.locator('[data-f="zoneFrom"]').fill('100');
  await zone.locator('[data-f="zoneFrom"]').blur();
  await zone.locator('[data-aspect="S"]').click();
  await expect(zone.locator('[data-zone-result]')).toContainText(/[1-9][\d’.]* m deiner Route sind steiler als 30° über 100 m und in den Expositionen S/, { timeout: 20000 });
  await zone.locator('[data-aspect="S"]').click();
  await zone.locator('[data-aspect="N"]').click();
  await expect(zone.locator('[data-zone-result]')).toContainText(/^0 m deiner Route sind steiler als 30° über 100 m und in den Expositionen N/);
  await expect.poll(async () => [(await planOf(page)).zoneFrom, (await planOf(page)).aspects]).toEqual([100, ['N']]);

  // after a reload the notes are still there, and the start check shows them read-only
  await page.reload();
  await expect(page.locator('[data-problem="new"]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto(`./#/ski/start/${ID}`);
  await expect(page.locator('[data-pre-line]')).toContainText(T('Before the tour: {done} of {total} ticked', { done: 2, total: 6 }));
  expect(errors).toEqual([]);
});

test('Tour planen without a route has no steepness card and stays quiet', async ({ page, context }, info) => {
  await open(page, context, info, `#/ski/plan/${ID}`);
  await page.locator('[data-evening-row]').click();
  await expect(page.locator('[data-plan="problems"]')).toBeVisible();
  await page.evaluate(async (id) => {
    const req = indexedDB.open('pack-generator');
    const db = await new Promise((r) => (req.onsuccess = () => r(req.result)));
    const store = db.transaction('trips', 'readwrite').objectStore('trips');
    const cur = await new Promise((r) => (store.get(id).onsuccess = (e) => r(e.target.result)));
    await new Promise((r) => (store.put({ ...cur, route: null }).onsuccess = r));
    db.close();
  }, ID);
  await page.reload();
  await page.locator('[data-evening-row]').click();
  await expect(page.locator('[data-plan="problems"]')).toBeVisible();
  await expect(page.locator('[data-plan="steep"]')).toHaveCount(0);
});

test('Tour planen: timetable to the start and back puts times into the plan only on a tap; the map can be kept offline', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, `#/ski/plan/${ID}`);
  const box = page.locator('[data-plan="train"]');
  await expect(box).toBeVisible();
  await expect(box.locator('[data-train-stop]')).toHaveCount(0); // nothing is asked before the tap
  await box.locator('[data-train-look]').click();
  await expect(box.locator('[data-train-stop]')).toContainText('Beispiel Bahnhof');
  await expect(box.locator('[data-train-out] li')).toHaveCount(2);
  await expect(box.locator('[data-train-back]')).toContainText('18:40');
  expect((await planOf(page)).leaveAt).toBeUndefined(); // a suggestion, nothing filled in alone
  await box.locator('[data-train-out] li').first().getByRole('button').click();
  await expect.poll(async () => (await planOf(page)).leaveAt).toBe('06:02');
  await box.locator('[data-train-back] button').click();
  await expect
    .poll(() =>
      page.evaluate(async (id) => {
        const req = indexedDB.open('pack-generator');
        const db = await new Promise((r) => (req.onsuccess = () => r(req.result)));
        const g = db.transaction('trips').objectStore('trips').get(id);
        const trip = await new Promise((r) => (g.onsuccess = () => r(g.result)));
        db.close();
        return trip?.ski?.trainAt;
      }, ID),
    )
    .toBe('18:40');

  // the map of the route offline: one closed line, the box loads when it is opened
  const off = page.locator('[data-plan="offline"]');
  await off.locator('summary').click();
  await expect(off.locator('button').first()).toBeVisible({ timeout: 20000 });
  expect(errors).toEqual([]);
});

test('Tour planen: the times worked out from the train stand in grey, a tap takes one over, never the turnaround, and can be undone', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, `#/ski/plan/${ID}`);
  // «Jetzt» first: the morning, before the train and the numbers; no button «Fill in the times» any more (Noah «2b» 29.12.2026)
  const morning = page.locator('[data-plan="morning"]');
  await expect(morning.locator('[data-fill-times]')).toHaveCount(0);
  await page.locator('[data-f="time"]').fill('3:00');
  await page.locator('[data-f="time"]').blur();
  await morning.locator('[data-time="turnAt"]').fill('12:00');
  await morning.locator('[data-time="turnAt"]').blur();
  await expect.poll(async () => (await planOf(page)).timeMin).toBe(180);
  // first train 06:02 → 07:40, 400 m on foot and 15 minutes ready: ascent 08:05, peak 11:05; up 45 minutes before the train; last train back 18:40
  await expect(morning.locator('[data-suggest="ascentAt"]')).toHaveText('08:05');
  await expect(morning.locator('[data-suggest="peakPlanAt"]')).toHaveText('11:05');
  await expect(morning.locator('[data-suggest="wakeAt"]')).toHaveText('05:15');
  await expect(morning.locator('[data-suggest="leaveAt"]')).toHaveText('06:02');
  await expect(morning.locator('[data-suggest="trainAt"]')).toHaveText('18:40');
  await expect(morning.locator('[data-suggest="turnAt"]')).toHaveCount(0); // the turnaround stays the person's own decision
  expect((await planOf(page)).ascentAt ?? '').toBe(''); // a suggestion, nothing is saved alone
  await morning.locator('[data-suggest="wakeAt"]').click();
  await expect.poll(async () => (await planOf(page)).wakeAt).toBe('05:15');
  await expect(morning.locator('[data-time="wakeAt"]')).toHaveValue('05:15');
  await expect(morning.locator('[data-suggest="wakeAt"]')).toHaveCount(0);
  await morning.locator('[data-suggest="ascentAt"]').click();
  await expect.poll(async () => (await planOf(page)).ascentAt).toBe('08:05');
  await expect(morning.locator('[data-time="turnAt"]')).toHaveValue('12:00');
  const toast = page.locator('.rtoast').filter({ hasText: T('Time taken over from the suggestion.') });
  await toast.getByRole('button', { name: T('Undo') }).click();
  await expect.poll(async () => (await planOf(page)).ascentAt ?? '').toBe('');
  await expect(morning.locator('[data-suggest="ascentAt"]')).toHaveText('08:05');
  await expect(morning.locator('[data-time="turnAt"]')).toHaveValue('12:00');
  // the car park: one row to the start check
  await expect(page.locator('[data-plan-start]')).toHaveAttribute('href', `#/ski/start/${ID}`);
  expect(errors).toEqual([]);
});
