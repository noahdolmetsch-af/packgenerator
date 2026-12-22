// v0.67.0 «Übergänge 1»: the user never gets stuck between Planen → Packen → Unterwegs → Rückblick.
// Every interstitial (own address, reload, back), the main button by the PHASE of the trip on a fixed
// clock, a day ride (only «Tour beendet» with a short debrief), ending early with its question and Undo,
// the back key closing dialogs first, and «Weitermachen» on Today jumping into the right step.
// Fictional data only (tests/e2e/fixture.json, test_data_gtp_ records). Labels come from the app's
// German texts (src/lib/i18n/de), the button names from phase.js.
import { tapMin } from './tapmin.js';
import { test, expect } from '@playwright/test';
import { STEP_BAR as BAR } from '../../src/lib/stepbar.js'; // Schrittleiste (Noah 26.10.2026 «1b», changed on purpose): the bar's short names
import { endMenu } from './ending.js';
import { base, tr, mockWeather } from './home0460-fixture.js';
import { importAndSettle, settle, MOTION_FULL } from './settle.js';
import { withoutMeineTour } from './wall-fixture.js';
import { readFileSync } from 'node:fs';
// these tests look at the movement itself: playwright.config.js starts every context with «Bewegung: Aus»
test.use({ storageState: MOTION_FULL });

/** The button corner from the app's own token (UI-Grundlagen 20.10.2026: round buttons). */
const R_BTN = readFileSync(new URL('../../src/app.css', import.meta.url), 'utf8').match(/--r-btn:\s*([^;]+);/)[1].trim();

const T = tr('de');
const D0 = '2026-10-14'; // a Wednesday
// calendar days (no 24 h steps): the date at noon UTC plus n days
const day = (n) => {
  const [y, m, d] = D0.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
};
const ID = (s) => `test_data_gtp_${s}`;
const entries = (n, packed = 0) => base.tables.items.slice(3, 3 + n).map((i, k) => ({ itemId: i.id, slot: 'seat', qty: 1, packed: k < packed }));
const trip = (id, start, extra = {}) => ({
  id: ID(id), title: `test_data_gtp_ ${id}`, domain: 'bikepacking', startDate: start, days: 3, bikeId: 'bike-test', bike: 'test_data_gtp_ Scale',
  setup: { seat: 'bag-TA01', frame: 'bag-TA02', top: 'bag-TA03' }, entries: entries(6, 0), ready: [], status: 'planned', createdAt: `${day(-10)}T08:00:00.000Z`, ...extra,
});
function data(trips, debriefs = []) {
  const d = structuredClone(base);
  d.tables.trips = trips;
  d.tables.debriefs = debriefs;
  d.tables.notes = [];
  d.tables.settings = [{ key: 'homePlace', value: { name: 'test_data_gtp_ Heimort', lat: 47.39, lon: 8.04 } }];
  return d;
}

/** The app on a fixed day and hour (Europe/Zurich), the fictional data imported through «Your data». */
async function open(page, context, info, trips, { date = D0, hour = 9, debriefs = [], current = null } = {}) {
  await context.route(/^https?:\/\/(?!localhost[:/])(?!.*open-meteo)/, (route) => route.abort());
  await mockWeather(context);
  await page.clock.setFixedTime(new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+02:00`));
  await context.addInitScript(([cur]) => {
    localStorage.setItem('lang', 'de');
    if (cur && !sessionStorage.getItem('pg.test.cur')) {
      localStorage.setItem('pack.currentTrip', cur);
      sessionStorage.setItem('pg.test.cur', '1');
    }
  }, [current]);
  await page.goto('./#/gear');
  // as a buffer: the output folder of these tests has «» and → in its name, which a file pick does not read
  const file = { name: 'ueb.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data(trips, debriefs))) };
  await page.goto('./#/');
  // a trip under way opens On the way (or the last evening its interstitial) right after the import:
  // wait until the tidy-up after the import is done and Today has decided
  await importAndSettle(page, file);
  if (current) await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), current);
  // v0.94.0: the import runs under Me; back to Today, which decides as it did after an import there
  await page.goto('./#/');
  await settle(page);
}
/** Change a stored trip directly (the import fills an empty list with the old «always» items). */
const patchTrip = (page, id, patch) =>
  page.evaluate(([tid, p]) => new Promise((done, fail) => {
    const req = indexedDB.open('pack-generator');
    req.onerror = fail;
    req.onsuccess = () => {
      const store = req.result.transaction('trips', 'readwrite').objectStore('trips');
      const get = store.get(tid);
      get.onsuccess = () => { store.put({ ...get.result, ...p }).onsuccess = () => done(); };
    };
  }), [id, patch]);
/** A stored trip as it is in the database now. */
const storedTrip = (page, id) =>
  page.evaluate((tid) => new Promise((done, fail) => {
    const req = indexedDB.open('pack-generator');
    req.onerror = fail;
    req.onsuccess = () => {
      const get = req.result.transaction('trips').objectStore('trips').get(tid);
      get.onsuccess = () => { req.result.close(); done(get.result); };
    };
  }), id);
const main = (page) => page.locator('main .mainbar .btn.hi');
const go = async (page, hash) => {
  await page.goto(`./${hash}`);
  // an address that only differs in the hash is no new document: wait until the browser holds the new address,
  // else the reload below can still read the one of the tap before (Wackler U004: «Notiz» instead of «Weiter zu Unterwegs»)
  await expect(page).toHaveURL((url) => url.hash === hash);
  await page.reload();
  await settle(page); // the start-up tidy-up has finished: it cannot undo the next tap
};

test('Packen → «Gepackt»: own address, reload, «Zur Startseite», reminder switch, then the waiting state (U001, U002, Ü3a, Ü4a, U21a, U26b)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Alpen', day(4))], { current: ID('Alpen') });
  await go(page, '#/pack?day');
  // Impeccable Packen 2: with less than half packed the main button packs the next bag
  await expect(main(page)).toHaveAccessibleName(/packen \(0 von \d+\)$/); // H05: on the phone the text is short, the name stays whole
  await page.getByRole('button', { name: T('Everything is packed') }).click();
  await expect(page.getByRole('button', { name: T('Everything is packed') })).toHaveCount(0); // ticks saved before the next tap
  await expect(main(page)).toHaveText(T('Finish packing'));
  // U001: one «Weiter» only, «Gute Fahrt!» is not said five days early
  await expect(page.locator('.alldone')).toContainText(T('Everything is in.'));
  await expect(page.locator('.alldone .btn')).toHaveCount(0);
  await main(page).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${ID('Alpen')}/packed$`));
  await expect(page.getByRole('heading', { level: 1, name: T('Packed') })).toBeVisible();
  await expect(page.locator('.stepbar.light a[aria-current="page"]')).toContainText(T(BAR.ride));
  await expect(page.getByText(T('Start in {n} days', { n: 4 }))).toBeVisible();
  await page.reload(); // Ü3a: the address holds
  await expect(page.getByRole('heading', { level: 1, name: T('Packed') })).toBeVisible();
  // U21a: the reminder is a switch, on; off stays off
  const sw = page.getByRole('switch');
  await expect(sw).toBeChecked();
  await sw.click();
  await expect(sw).not.toBeChecked();
  // the switch saves in the background: a reload before the save is done would cancel it
  await expect.poll(async () => (await storedTrip(page, ID('Alpen'))).remindEve).toBe(false);
  await page.reload();
  await expect(page.getByRole('switch')).not.toBeChecked();
  await expect(main(page)).toHaveText(T('To the start page'));
  await main(page).click();
  await expect(page).toHaveURL(/#\/$/);
  await page.goBack(); // back lands on the interstitial again
  await expect(page).toHaveURL(/\/packed$/);
  // Ü4a: afterwards the trip shows its waiting state, the interstitial does not come again.
  // Gesamttest 20.10.2026 B5 (Noah «4a»): Pack and Plan name the next step instead of «Zur Startseite»
  await go(page, '#/pack?day');
  await expect(main(page)).toHaveText(T('Packed · back to Trips'));
  await expect(main(page)).toHaveAttribute('href', '#/trips');
  await go(page, '#/ride');
  await expect(page.locator('.wait')).toContainText(T('Start in {n} days', { n: 4 }));
  await expect(main(page)).toHaveText(T('To the start page')); // U002: no «Zurück zum Packen» loop
  await go(page, '#/pack');
  // Noah 30.11.2026 «1a»: Plan names the next open row of the tour path (here the body, nothing is known about it), the same as «My tour» and Trips
  await expect(main(page)).toHaveText(T('Go on with {title}', { title: T('Body') }));
  await expect(main(page)).toHaveAttribute('data-next-key', 'koerper');
  await go(page, '#/pack?day');
  await expect(main(page)).toHaveText(T('Packed · back to Trips'));
});

test('main button by phase on a fixed clock: under way, ending early asks, Undo and reopen (U004, U005, U008, U25a)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Jura', day(-1), { entries: entries(6, 6), packedAt: day(-2) })], { current: ID('Jura') }); // day 2 of 3
  await go(page, '#/pack');
  await expect(main(page)).toHaveText(T('Continue to On the way')); // U008: not «Weiter: Packen»
  await go(page, '#/pack?day');
  await expect(main(page)).toHaveText(T('Continue to On the way'));
  await go(page, '#/ride');
  // U004: no «Weiter: Rückblick» before the last day; ending is quiet and asks
  await expect(page.locator('.trip-band .btn.hi.go')).toHaveCount(0); // SN1: «Notiz» is the main button, no «Weiter …»
  await endMenu(page, T); // SN1 (changed on purpose): «Tour beenden …» is in the band's «…»
  const sheet = page.locator('dialog.endsheet');
  await expect(sheet.getByRole('heading', { name: T('End the trip now?') })).toBeVisible();
  // U25a: «Weiterfahren» first, «Tour beenden» below it
  const btns = sheet.locator('.acts .btn');
  await expect(btns.nth(0)).toHaveText(T('Ride on'));
  await expect(btns.nth(1)).toHaveText(T('End the trip'));
  await btns.nth(0).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/#\/ride$/);
  await endMenu(page, T); // SN1 (changed on purpose): «Tour beenden …» is in the band's «…»
  await sheet.getByRole('button', { name: T('Breakdown') }).click();
  await sheet.getByRole('button', { name: T('End the trip'), exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${ID('Jura')}/ended$`));
  await expect(page.getByRole('heading', { level: 1, name: T('Trip ended') })).toBeVisible();
  await expect(main(page)).toHaveText(T('Continue to Debrief'));
  // Undo for a few seconds; v0.99.0 R3 (G3): a tick in front, «Rückgängig» a light word, no frame
  await expect(page.locator('.toast > svg')).toBeVisible();
  expect(await page.locator('.toast .undo').evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('0px');
  await page.locator('.toast').getByRole('button', { name: T('Undo') }).click();
  await expect(page).toHaveURL(/#\/ride$/);
  await expect(page.locator('.trip-band .btn.hi.go')).toHaveCount(0); // SN1: «Notiz» is the main button, no «Weiter …»
  // ended again: «Doch noch unterwegs?» until tomorrow (U005)
  await endMenu(page, T); // SN1 (changed on purpose): «Tour beenden …» is in the band's «…»
  await sheet.getByRole('button', { name: T('End the trip'), exact: true }).click();
  await expect(page).toHaveURL(/\/ended$/);
  await page.reload();
  await expect(page.locator('.toast')).toHaveCount(0); // the Undo shows once, right after
  await page.getByRole('button', { name: T('Still on the way? Reopen the trip') }).click();
  await expect(page).toHaveURL(/#\/ride$/);
  await go(page, '#/pack');
  await expect(main(page)).toHaveText(T('Continue to On the way'));
});

test('the last day: «Letzten Tag abschliessen» without a question in the evening; Today stays (U22a)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Emmental', day(-2), { entries: entries(6, 6), packedAt: day(-3) })], { hour: 20, current: ID('Emmental') });
  await expect(page).toHaveURL(/#\/$/);
  await go(page, '#/ride');
  await expect(main(page)).toHaveText(T('Finish the last day'));
  await main(page).click();
  await expect(page.locator('dialog.endsheet')).toHaveCount(0); // U22a: no question at 20:00 on the last day
  await expect(page).toHaveURL(/\/ended$/);
  await main(page).click();
  await expect(page).toHaveURL(new RegExp(`#/debrief/${ID('Emmental')}$`));
});

test('a day ride: no «Gepackt», at 08:00 ending asks, then «Tour beendet» with the short debrief (Ü5a, U004)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Feierabend', D0, { days: 1, hours: 3 })], { hour: 8, current: ID('Feierabend') });
  await go(page, '#/pack?day');
  await page.getByRole('button', { name: T('Everything is packed') }).click();
  await expect(page.getByRole('button', { name: T('Everything is packed') })).toHaveCount(0); // ticks saved before the next tap
  await main(page).click();
  await expect(page).toHaveURL(/#\/ride$/); // Ü5a: straight on, no «Gepackt»
  // Klick-Rundgang H06 (changed on purpose): «Losfahren» first, it records the start time
  await expect(main(page)).toHaveText(T('Start riding'));
  await main(page).click();
  await expect(main(page)).toHaveText(T('Finish the trip'));
  await main(page).click();
  const sheet = page.locator('dialog.endsheet');
  await expect(sheet).toBeVisible(); // U004: 08:00, the ride is still ahead
  await sheet.getByRole('button', { name: T('End the trip'), exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${ID('Feierabend')}/ended$`));
  await expect(main(page)).toHaveText(T('All good'));
  await expect(page.getByRole('link', { name: T('Debrief in detail') })).toBeVisible();
  await main(page).click();
  await expect(page.locator('.celebrate.small')).toContainText(T('Debrief saved'));
  await expect(main(page)).toHaveText(T('To the start page'));
});

test('«Rückblick speichern» → «Rückblick fertig»: the loop closes, the trip stays findable (U006)', async ({ page, context }, info) => {
  const past = trip('Napf', day(-6), { entries: entries(6, 6), packedAt: day(-7) });
  const draft = { tripId: ID('Napf'), status: 'draft', weather: 'planned', amount: 'right', bags: 'fine', note: '', items: { [past.entries[0].itemId]: 'unused' }, missing: [{ id: 'm1', name: 'test_data_gtp_ Ersatzschlauch', itemId: null }], applied: [] };
  await open(page, context, info, [past], { debriefs: [draft], current: ID('Napf') });
  await go(page, '#/pack');
  await expect(main(page)).toHaveText(T('Continue to Debrief'));
  await go(page, `#/debrief/${ID('Napf')}`);
  await page.locator('.trip-band').getByRole('button', { name: T('Done|debrief') }).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${ID('Napf')}/debriefed$`));
  await expect(page.getByRole('heading', { level: 1, name: T('Debrief finished|title') })).toBeVisible();
  await expect(page.getByText(T('{name} was missing', { name: 'test_data_gtp_ Ersatzschlauch' }))).toBeVisible();
  await expect(main(page)).toHaveText(T('Back to Trips'));
  await main(page).click();
  await expect(page).toHaveURL(/#\/trips$/);
  // the tap is done when Touren stands there with its tabs, not when the address changes: a new address typed meanwhile can be taken back by the step that is still running (Wackler 13.12., PR 2356, the page stood on Touren)
  await expect(page.locator('main nav').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => history.state?.pgDialog ?? null)).toBeNull();
  await go(page, '#/pack');
  await expect(main(page)).toHaveText(T('Back to Trips'));
});

test('an empty list never says «Alles gepackt, los» (U014); a trip without a bike has no loop (U013)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Leer', day(3), { entries: [], days: 1 }), trip('Wandern', day(4), { domain: 'hiking', bikeId: null, bike: null, packs: [{ key: 'p1', name: 'Rucksack' }], setup: {}, entries: entries(2, 0).map((e) => ({ ...e, slot: 'p1' })) })], { current: ID('Leer') });
  await patchTrip(page, ID('Leer'), { entries: [] });
  await go(page, '#/pack');
  await expect(main(page)).toHaveText(T('Add material'));
  await expect(page.locator('main')).not.toContainText(T("All packed, let's go"));
  await go(page, '#/pack?day');
  await expect(page.locator('.empty')).toContainText(T('The packing list is still empty. Add gear in Plan first, then pack here.'));
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), ID('Wandern'));
  await go(page, '#/pack?day');
  await page.getByRole('button', { name: T('Everything is packed') }).click();
  await expect(page.getByRole('button', { name: T('Everything is packed') })).toHaveCount(0); // ticks saved before the next tap
  await main(page).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${ID('Wandern')}/packed$`));
  await go(page, `#/debrief/${ID('Wandern')}`);
  await expect(main(page)).toHaveText(T('To the start page')); // no «Zurück zum Packen» loop
});

test('Today: from 18:00 the evening before a reminder on top; no «Weitermachen» for the trip the card shows (Ü6a; v0.73.0 Noah 2a)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Herbst', day(1), { entries: entries(6, 2) }), trip('Später', day(9))], { hour: 19 });
  await withoutMeineTour(page); // «My tour» off the wall: the big trip card stands (Noah 30.11.2026 «2a»)
  await expect(page.locator('[data-row="eve"]')).toContainText(T('Tomorrow it starts: {trip}', { trip: 'test_data_gtp_ Herbst' }));
  await expect(page.locator('#next-h')).toHaveText('test_data_gtp_ Herbst');
  await expect(page.locator('[data-row="continue"]')).toHaveCount(0);
});

test('Today: «Weitermachen» for another trip than the card jumps into the right step (U007, U24b)', async ({ page, context }, info) => {
  // the card asks about a trip that ended yesterday and was ended in the app (a date that passed alone asks «Bist du gefahren?» first, Noah 21.12.2026); the next trip is more than two weeks away
  await open(page, context, info, [trip('Napf', day(-2), { days: 2, entries: entries(4, 4), finished: day(-1) }), trip('Herbst', day(15), { entries: entries(6, 2) })]);
  await expect(page.locator('#next-h')).toHaveText(T('How was {trip}?', { trip: 'test_data_gtp_ Napf' }));
  const cont = page.locator('[data-row="continue"]');
  await expect(cont).toContainText('test_data_gtp_ Herbst');
  await expect(cont).toContainText(T('Continue · {step}, step {n} of {total}', { step: T('Pack|stage'), n: 2, total: 4 }));
  await cont.click();
  await expect(page).toHaveURL(/#\/pack\?day$/);
  await expect(page.locator('.trip-band h1')).toContainText('test_data_gtp_ Herbst');
  // packed, Weitermachen leads to On the way (U009)
  await patchTrip(page, ID('Herbst'), { entries: entries(6, 6) });
  await go(page, '#/');
  await expect(page.locator('[data-row="continue"]')).toHaveAttribute('data-step', 'ride');
});

test('the back key closes a dialog first and keeps the inputs; the page stays (Ü7a, U070)', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Alpen', day(4))], { current: ID('Alpen') });
  await page.goto('./#/');
  await page.goto('./#/gear');
  await expect(page.locator('main')).not.toBeEmpty();
  const phone = info.project.name === 'phone';
  // v0.98.0 R2: the + in the top bar on a phone, «+ Neu» in the sidebar on a computer
  const plus = () => (phone ? page.locator('header.top button.plus') : page.locator('.side .newbtn'));
  // «Neu» sheet
  await plus().click();
  const sheet = page.locator('dialog.sheet.new');
  await expect(sheet).toBeVisible();
  await page.goBack();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/#\/gear$/);
  // a note with text: closed, kept (saved), the page stays
  await plus().click();
  await sheet.getByRole('button', { name: T('Note + photo') }).click();
  const note = page.locator('dialog.sheet[aria-labelledby="qn-h"]');
  await expect(note).toBeVisible();
  await note.locator('textarea').fill('test_data_gtp_ Notiz Zurück');
  await page.goBack();
  await expect(note).toBeHidden();
  await expect(page).toHaveURL(/#\/gear$/);
  await page.goto('./#/inbox');
  await expect(page.locator('main')).toContainText('test_data_gtp_ Notiz Zurück');
  // New trip: back closes it (what was typed is kept as for Escape), the page under it stays
  await plus().click();
  await sheet.getByRole('button', { name: T('Plan a trip') }).click();
  const tripDlg = page.locator('dialog.trip-dlg');
  await expect(tripDlg).toBeVisible();
  const at = page.url();
  await page.goBack();
  await expect(tripDlg).toBeHidden();
  expect(page.url()).toBe(at);
  // Bike details (Regeln der App C b: the pencil opens it): back keeps the new name
  await page.goto('./#/');
  await page.goto('./#/bikes');
  await page.getByRole('button', { name: T('Edit {name}', { name: base.tables.bikes[0].name }) }).click();
  const bike = page.locator('dialog[aria-labelledby="bike-dlg-h"]');
  await expect(bike).toBeVisible();
  await bike.locator('input').first().fill('test_data_gtp_ Scale neu');
  await page.goBack();
  await expect(bike).toBeHidden();
  await expect(page).toHaveURL(/#\/bikes/);
  await expect(page.locator('main')).toContainText('test_data_gtp_ Scale neu');
  // an item: back closes it and keeps the new item
  await page.goto('./#/');
  await page.evaluate(() => {
    localStorage.setItem('gear.add', JSON.stringify({ name: 'test_data_gtp_ Spork' }));
    location.hash = '#/gear';
  });
  const item = page.locator('dialog.sheet[aria-labelledby="item-h"]');
  await expect(item).toBeVisible();
  await page.waitForTimeout(500); // the new item saves itself while typing
  await page.goBack();
  await expect(item).toBeHidden();
  await expect(page).toHaveURL(/#\/gear$/);
  await expect(page.locator('main')).toContainText('test_data_gtp_ Spork');
});

// v0.99.0 Design-Refresh R3 (G2/G3, Noah 11.10 23:10 «G1–G12 freigegeben», 12.10 «3b» = with confetti)
test('the kit: soft 44 px buttons, the empty card with its picture, confetti once on «Gepackt», none with reduce motion', async ({ page, context }, info) => {
  await open(page, context, info, [trip('Leer', day(3), { entries: [], days: 1 }), trip('Alpen', day(4))], { current: ID('Leer') });
  await patchTrip(page, ID('Leer'), { entries: [] });
  await go(page, '#/pack?day');
  const empty = page.locator('.empty');
  await expect(empty.locator('.ring svg')).toBeVisible();
  const btn = empty.locator('.btn');
  const look = await btn.evaluate((el) => ({ r: getComputedStyle(el).borderTopLeftRadius, h: el.getBoundingClientRect().height }));
  // UI-Grundlagen (Noah 20.10.2026, changed on purpose): buttons are round, the corner comes from --r-btn
  expect(look.r).toBe(R_BTN);
  expect(look.h).toBeGreaterThanOrEqual(await tapMin(page));

  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), ID('Alpen'));
  await go(page, '#/pack?day');
  await page.getByRole('button', { name: T('Everything is packed') }).click();
  await expect(page.getByRole('button', { name: T('Everything is packed') })).toHaveCount(0); // ticks saved before the next tap
  await main(page).click();
  await expect(page).toHaveURL(new RegExp(`#/trip/${ID('Alpen')}/packed$`));
  const confetti = page.locator('.confetti');
  await expect(confetti.locator('i')).toHaveCount(28);
  // it never takes a tap and never makes the page wider
  expect(await confetti.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await expect(main(page)).toBeEnabled();
  // v0.217.0 «Neuer Schwung» 2b: the tick draws itself as a small Lottie animation (loaded on first use)
  await expect(page.locator('.celebrate .lot[data-lottie="on"] svg')).toBeVisible();
  await expect(page.locator('.celebrate .lot .lt-check path').first()).toBeAttached();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(confetti).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: T('Packed') })).toBeVisible();
});
