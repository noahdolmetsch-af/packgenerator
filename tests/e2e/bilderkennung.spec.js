// Paket L2 «Bilderkennung» (Noah 19.10.2026): Packliste per Foto (Abhaken, Neu erfassen, «Was ist das?»)
// and the sitting position from a photo and a video, with fictional data and a made-up photo. The MediaPipe
// library is answered by a stand-in (vision-fake.js); nothing leaves the preview server.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { MP_URL } from '../../src/lib/vision/engine.js';
import { FAKE_VISION } from './vision-fake.js';
import { openData, settle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const item = (id, name) => ({ id, name, category: 'other', weightG: 300, qty: 1, weightStatus: 'measured', carry: 'luggage', defaultBag: 'top', ownership: 'owned', role: 'standard', sets: [], kits: [], domains: ['bikepacking'] });
const TRIP = {
  id: 'trip-l2',
  title: 'Jura Probetour',
  startDate: '2030-06-01',
  days: 2,
  domain: 'bikepacking',
  bikeId: 'bike-test',
  entries: [
    { itemId: 'L2B1', slot: 'top', qty: 1, packed: false },
    { itemId: 'L2S1', slot: 'top', qty: 1, packed: false },
    { itemId: 'EL02', slot: 'top', qty: 1, packed: false },
  ],
};

async function start(page, context, info, { noTrips = false, pastTrip = false } = {}) {
  const file = info.outputPath('bilderkennung-fixture.json');
  const data = structuredClone(base);
  data.tables.items.push(item('L2B1', 'Trinkflasche 750 ml'), item('L2S1', 'Schlafsack Sommer'));
  if (noTrips) data.tables.trips = [];
  else data.tables.trips.push(TRIP);
  if (pastTrip) data.tables.trips.push({ ...TRIP, id: 'trip-l2-past', title: 'Alte Tour', startDate: '2020-05-01', days: 1 });
  writeFileSync(file, JSON.stringify(data));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.route(MP_URL, (route) => route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: FAKE_VISION }));
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel(T('Import backup')).setInputFiles(file);
  await panel.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(panel.getByText(/importiert/)).toBeVisible();
}

/** A made-up photo: three coloured squares on grey (where the stand-in «sees» a bottle, a sleeping bag, a teddy). */
const photo = async (page) =>
  Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 240;
      const g = c.getContext('2d');
      g.fillStyle = '#202020';
      g.fillRect(0, 0, 640, 240);
      [['#dc1414', 20], ['#14c814', 240], ['#1414dc', 460]].forEach(([col, x]) => {
        g.fillStyle = col;
        g.fillRect(x, 40, 160, 160);
      });
      return c.toDataURL('image/png').split(',')[1];
    }),
    'base64',
  );

/** The one stored trip and all items, straight from IndexedDB. */
const stored = (page, table) =>
  page.evaluate(
    (table) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction(table).objectStore(table).getAll();
          q.onsuccess = () => {
            r.result.close();
            ok(q.result);
          };
        };
      }),
    table,
  );
const packed = async (page) => Object.fromEntries((await stored(page, 'trips')).find((x) => x.id === TRIP.id).entries.map((e) => [e.itemId, e.packed]));

test('Packliste per Foto: tick off, ask what it is, remember, Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, info);
  await page.goto(`#/me/tools/packphoto?trip=${TRIP.id}`);
  await expect(page.getByRole('heading', { level: 1, name: T('Packing list by photo') })).toBeVisible();
  await expect(page.locator('[data-pp-trip]')).toHaveValue(TRIP.id);
  const img = await photo(page);
  await page.locator('[data-pp-file]').setInputFiles({ name: 'ausgelegt.png', mimeType: 'image/png', buffer: img });

  // the bottle and the sleeping bag are found by their names; the teddy is asked about
  await expect(page.locator('[data-pp-row="L2B1"]')).toBeVisible();
  await expect(page.locator('[data-pp-row="L2S1"]')).toBeVisible();
  const ask = page.locator('[data-pp-ask]');
  await expect(ask).toHaveCount(1);
  await expect(page.getByRole('heading', { name: T('What is this?') })).toBeVisible();
  await ask.locator('select').selectOption('EL02');
  await ask.locator('[data-pp-teach]').click();
  await expect(page.locator('[data-pp-row="EL02"]')).toBeVisible();
  await expect(page.locator('[data-pp-ask]')).toHaveCount(0);

  // deselect one, tick the others; Undo brings them back
  await page.locator('[data-pp-row="L2S1"] input[type=checkbox]').uncheck();
  await page.locator('[data-pp-apply]').click();
  await expect(page.getByText(T('{n} items ticked on «{trip}».', { n: 2, trip: TRIP.title }))).toBeVisible();
  expect(await packed(page)).toEqual({ L2B1: true, L2S1: false, EL02: true });
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect.poll(() => packed(page)).toEqual({ L2B1: false, L2S1: false, EL02: false });

  // the next photo: the taught thing is found again without a question
  await page.locator('[data-pp-file]').setInputFiles({ name: 'nochmals.png', mimeType: 'image/png', buffer: img });
  await expect(page.locator('[data-pp-row="EL02"]')).toBeVisible();
  await expect(page.locator('[data-pp-row="EL02"]')).toContainText(T('remembered'));
  await expect(page.locator('[data-pp-ask]')).toHaveCount(0);
  await expect(page.locator('.pp-known summary')).toContainText(T('{n} thing remembered on this device', { n: 1 }));

  // KI entfernen, Schritt 3: recognition is on the device only, there is no switch to an online helper
  await expect(page.getByRole('button', { name: T('KI-Helfer (online)') })).toHaveCount(0);
  await expect(page.locator('[data-pp-send]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Packliste per Foto: add new gear, a name taught by asking', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('#/me/tools/packphoto');
  await page.getByRole('button', { name: T('Add new') }).click();
  await page.locator('[data-pp-file]').setInputFiles({ name: 'neu.png', mimeType: 'image/png', buffer: await photo(page) });
  await expect(page.getByText(T('Already in your gear: {names}', { names: 'Trinkflasche 750 ml, Schlafsack Sommer' }))).toBeVisible();
  const ask = page.locator('[data-pp-ask]');
  await expect(ask).toHaveCount(1);
  await ask.getByPlaceholder(T('or type a name')).fill('Test Glücksbär');
  await ask.locator('[data-pp-teach]').click();
  await expect(page.locator('[data-pp-new="0"] .tool-input')).toHaveValue('Test Glücksbär');
  await page.locator('[data-pp-add]').click();
  await expect(page.getByText(T('{n} item added to your gear.', { n: 1 }))).toBeVisible();
  await expect.poll(async () => (await stored(page, 'items')).filter((x) => x.name === 'Test Glücksbär').length).toBe(1);
  await page.getByRole('link', { name: T('Show in gear') }).click();
  await expect(page).toHaveURL(/#\/gear\?item=/);
});

test('Sitzposition: photo and video, saved with the bike with history, delete with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, info);
  await page.goto('#/me/tools/sitpos?bike=bike-test');
  await expect(page.getByRole('heading', { level: 1, name: T('Sitting position') })).toBeVisible();
  await page.locator('[data-sp-file]').setInputFiles({ name: 'seite.png', mimeType: 'image/png', buffer: await photo(page) });
  const res = page.locator('[data-sp-result]');
  await expect(res).toBeVisible();
  await expect(res).toContainText(T('Knee at the bottom'));
  await expect(page.locator('.sp-hints li').first()).toBeVisible();
  await page.locator('[data-sp-seat]').fill('742');
  await page.locator('[data-sp-save]').click();
  await expect(page.locator('[data-sp-saved]')).toHaveText(T('Saved with the {bike} as sitting position.', { bike: 'Test gravel bike' }));
  await expect(page.locator('[data-sitpos]')).toHaveCount(1);
  await expect(page.locator('[data-sitpos]')).toContainText(T('Saddle {n} mm', { n: '742' }));

  // a short video while pedalling (made in the browser): the knee at the top comes too
  const video = Buffer.from(
    await page.evaluate(async () => {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 240;
      const g = c.getContext('2d');
      const rec = new MediaRecorder(c.captureStream(15), { mimeType: 'video/webm' });
      const parts = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.start();
      for (let i = 0; i < 20; i++) {
        g.fillStyle = `hsl(${i * 18} 40% 60%)`;
        g.fillRect(0, 0, 320, 240);
        await new Promise((r) => setTimeout(r, 60));
      }
      rec.stop();
      await new Promise((r) => (rec.onstop = r));
      const buf = await new Blob(parts, { type: 'video/webm' }).arrayBuffer();
      let s = '';
      new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
      return btoa(s);
    }),
    'base64',
  );
  await page.getByRole('button', { name: T('Video while pedalling') }).click();
  await page.locator('[data-sp-file]').setInputFiles({ name: 'treten.webm', mimeType: 'video/webm', buffer: video });
  await expect(res).toContainText(T('Knee at the top'), { timeout: 30_000 });
  await page.locator('[data-sp-save]').click();
  await expect(page.locator('[data-sitpos]')).toHaveCount(2);
  const bike = (await stored(page, 'bikes')).find((b) => b.id === 'bike-test');
  expect(bike.sitPos.map((r) => r.source).sort()).toEqual(['photo', 'video']);
  expect(bike.sitPos.find((r) => r.source === 'photo').seatHeight).toBe(742);

  // delete one, then Undo
  await page.locator('[data-sitpos]').first().getByRole('button').click();
  await expect(page.locator('[data-sitpos]')).toHaveCount(1);
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(page.locator('[data-sitpos]')).toHaveCount(2);

  // the bike's equipment page shows the card: the last measurement, the link to measure, the earlier one behind a tap
  await page.goto('#/bikes?tab=compare&bike=bike-test');
  await expect(page.locator('[data-sitpos-measure]')).toBeVisible();
  await expect(page.locator('[data-sitpos]')).toHaveCount(1);
  await page.getByRole('button', { name: T('Show {n} earlier measurement', { n: 1 }) }).click();
  await expect(page.locator('[data-sitpos]')).toHaveCount(2);
  await page.locator('[data-sitpos-measure]').click();
  await expect(page).toHaveURL(/#\/me\/tools\/sitpos\?bike=bike-test/);
  expect(errors).toEqual([]);
});

// «Packliste per Foto verbessern» (Noah 29.12.2026): F1 the result is in view next to or under the photo, F2 the 30 MB hint only until the first
// download, F4 trips in groups and «What is this?» without what was found, F5 what is left and the way back, R1 one tap area per row,
// R2 «Try again», R3 no trip.
test('Packliste per Foto: result in view, trips in groups, what is left after ticking', async ({ page, context }, info) => {
  await start(page, context, info, { pastTrip: true });
  await page.goto(`#/me/tools/packphoto?trip=${TRIP.id}`);
  await expect(page.locator('[data-pp-trip]')).toHaveValue(TRIP.id);
  // F4: upcoming trips first, earlier trips as their own group
  await expect(page.locator('[data-pp-trip] optgroup')).toHaveCount(2);
  await expect(page.locator('[data-pp-trip] optgroup').first()).toHaveAttribute('label', T('Upcoming trips'));
  await expect(page.locator('[data-pp-trip] optgroup').last()).toHaveAttribute('label', T('Earlier trips'));
  await expect(page.locator('[data-pp-trip] optgroup').last().locator('option')).toHaveCount(1);
  // F2: the hint with the 30 MB stays until the recognition has been loaded once
  await expect(page.getByText(/30 MB/)).toBeVisible();
  await page.locator('[data-pp-file]').setInputFiles({ name: 'ausgelegt.png', mimeType: 'image/png', buffer: await photo(page) });
  await expect(page.locator('[data-pp-row="L2B1"]')).toBeVisible();
  await expect(page.getByText(/30 MB/)).toHaveCount(0);
  await expect(page.getByText(T('Private and offline: the photo stays on this device.'))).toBeVisible();
  // F1: the main button is in the window without scrolling by hand (phone: the page brings the photo to the top, laptop: two columns)
  await expect(page.locator('[data-pp-apply]')).toBeInViewport();
  await expect(page.locator('.pp-photo')).toBeInViewport();
  // F4: «What is this?» offers only what is open and was not found on this photo
  const opts = await page.locator('[data-pp-ask] select option').allInnerTexts();
  expect(opts).toContain('Power bank 10000 mAh'); // EL02 of the fixture: open on the trip and not found on the photo
  expect(opts.some((o) => o.includes('Trinkflasche'))).toBe(false);
  // F5: tick one of two, then say what is left and lead back to the list
  await page.locator('[data-pp-row="L2S1"] input[type=checkbox]').uncheck();
  await page.locator('[data-pp-apply]').click();
  await expect(page.locator('.pp-rest')).toContainText(T('Still {open} of {total} open.', { open: 2, total: 3 }));
  await expect(page.locator('[data-pp-tolist]')).toHaveAttribute('href', `#/pack?trip=${TRIP.id}`);
});

test('Packliste per Foto: one tap area per new row, try again, no trip', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('#/me/tools/packphoto');
  await page.getByRole('button', { name: T('Add new') }).click();
  // R2: the recognition cannot be loaded: a button tries again without choosing the photo anew
  await context.unroute(MP_URL);
  await context.route(MP_URL, (route) => route.abort());
  await page.locator('[data-pp-file]').setInputFiles({ name: 'neu.png', mimeType: 'image/png', buffer: await photo(page) });
  await expect(page.getByRole('alert')).toBeVisible();
  await context.unroute(MP_URL);
  await context.route(MP_URL, (route) => route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: FAKE_VISION }));
  await page.locator('[data-pp-retry]').click();
  await expect(page.locator('[data-pp-ask]')).toHaveCount(1);
  // R1: the tick box lies in a label with the picture and the number, as big as a tap area
  await page.locator('[data-pp-ask] input.tool-input').fill('Test Teddy');
  await page.locator('[data-pp-ask] [data-pp-teach]').click();
  const row = page.locator('[data-pp-new="0"]');
  await expect(row.locator('label.pp-pick-new input[type=checkbox]')).toHaveCount(1);
  expect((await row.locator('label.pp-pick-new').boundingBox()).height).toBeGreaterThanOrEqual(36);
  await row.locator('label.pp-pick-new').click();
  await expect(row.locator('input[type=checkbox]')).not.toBeChecked();
});

test('Packliste per Foto: without a trip the photo is not the main button and a new trip is offered', async ({ page, context }, info) => {
  await start(page, context, info, { noTrips: true });
  await page.goto('#/me/tools/packphoto');
  await expect(page.locator('[data-pp-trip]')).toHaveCount(0);
  await expect(page.locator('main a[href="#/pack?new"]')).toBeVisible();
  await expect(page.getByRole('button', { name: T('Take photo') })).not.toHaveClass(/hi/);
  await page.getByRole('button', { name: T('Add new') }).click();
  await expect(page.getByRole('button', { name: T('Take photo') })).toHaveClass(/hi/);
});

test('Packliste: the photo chip stands in the list head as long as something is open', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto(`#/pack?trip=${TRIP.id}`);
  const chip = page.locator('[data-pack-photo-chip]');
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute('href', `#/me/tools/packphoto?trip=${TRIP.id}`);
  await chip.click();
  await expect(page).toHaveURL(/#\/me\/tools\/packphoto\?trip=trip-l2/);
});
