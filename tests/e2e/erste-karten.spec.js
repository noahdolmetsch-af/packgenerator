// Bereich: Heute
// «Ruhige Karten» (Noah «1-5a» 01.01.2027, 4a): in den ersten Tagen steht hoechstens EINE ruhige Karte unter dem Gruss. Backup ab Tag 3,
// Erinnerung nach der ersten geplanten Tour, Strava nach der ersten Fahrt; «Nicht jetzt» ruht 30 Tage. Erfundene Daten, Deutsch.
import { test, expect } from './clock.js';

const ZURICH = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' });
// calendar-day arithmetic in Europe/Zurich (never Date.now() + n*864e5)
const dayPlus = (n) => { const [y, m, d] = ZURICH.format(new Date()).split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n, 12)); return x.toISOString().slice(0, 10); };

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/');
  await expect(page.locator('[data-section="greeting"]')).toBeVisible();
  return errors;
}

/** Writes rows into the app's own database (the app has created it by now), then reloads. */
async function seed(page, { firstAgo = null, trip = null, trips = [], item = false, backup = false } = {}) {
  await page.evaluate(async ({ firstAt, trip, trips, item, backup }) => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res, rej) => { open.onsuccess = () => res(open.result); open.onerror = () => rej(open.error); });
    const put = (store, row) => new Promise((res, rej) => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(row); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    if (firstAt) await put('settings', { key: 'firstStart', value: { choice: 'empty', at: firstAt, ids: {} } });
    if (trip) await put('trips', trip);
    for (const x of trips) await put('trips', x);
    if (backup) await put('meta', { key: 'lastBackup', at: new Date().toISOString() });
    if (item) await put('items', { id: 'test_data_karte_helm', name: 'Testhelm', category: 'clothing', ownership: 'own', weightG: 300, domains: ['bike'] });
    db.close();
  }, { firstAt: firstAgo == null ? null : new Date(`${dayPlus(-firstAgo)}T10:00:00+01:00`).toISOString(), trip, trips, item, backup });
  await page.reload();
  await expect(page.locator('[data-section="greeting"]')).toBeVisible();
}

const card = (page) => page.locator('[data-first-card]');
const TRIP = (startDate) => ({ id: 'tour-1', title: 'Testrunde', domain: 'bike', startDate, days: 1, status: 'planned', entries: [], ready: [] });

test('ab Tag 3 ohne Backup fragt eine ruhige Karte; «Nicht jetzt» ruht und kommt nicht wieder', async ({ page, context }) => {
  const errors = await start(page, context);
  await seed(page, { firstAgo: 1, trip: TRIP(dayPlus(-2)) });
  await expect(card(page)).toHaveCount(0); // Tag 1: noch nichts
  await seed(page, { firstAgo: 5, trip: TRIP(dayPlus(-2)) });
  await expect(card(page)).toHaveAttribute('data-first-card', 'backup');
  await expect(card(page).locator('[data-first-card-go]')).toHaveAttribute('href', '#/me/data');
  // die Karte steht im ersten Bildschirm und passt in die Breite
  const box = await card(page).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  await card(page).locator('[data-first-card-later]').click();
  await expect(card(page)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-section="greeting"]')).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  const rest = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res) => { open.onsuccess = () => res(open.result); });
    return new Promise((res) => { const r = db.transaction('settings').objectStore('settings').get('firstCards'); r.onsuccess = () => res(r.result?.value ?? null); });
  });
  expect(rest.backup).toBe(dayPlus(30));
  expect(errors).toEqual([]);
});

test('nach der ersten geplanten Tour fragt die Karte nach der Erinnerung am Vorabend', async ({ page, context }) => {
  const errors = await start(page, context);
  await seed(page, { firstAgo: 1, trip: TRIP(dayPlus(10)) });
  const has = await page.evaluate(() => !!(navigator.serviceWorker && window.PushManager && window.Notification) && Notification.permission !== 'denied');
  test.skip(!has, 'this browser cannot ask for push');
  await expect(card(page)).toHaveAttribute('data-first-card', 'reminder');
  await expect(card(page).locator('[data-first-card-go]')).toHaveAttribute('href', '#/me/push');
  expect(errors).toEqual([]);
});

test('nie zwei Karten zugleich: zuerst das Backup, nach «Nicht jetzt» die Erinnerung', async ({ page, context }) => {
  const errors = await start(page, context);
  await seed(page, { firstAgo: 5, trip: TRIP(dayPlus(10)) });
  const has = await page.evaluate(() => !!(navigator.serviceWorker && window.PushManager && window.Notification) && Notification.permission !== 'denied');
  await expect(card(page)).toHaveCount(1);
  await expect(card(page)).toHaveAttribute('data-first-card', 'backup');
  await card(page).locator('[data-first-card-later]').click();
  if (has) await expect(card(page)).toHaveAttribute('data-first-card', 'reminder');
  else await expect(card(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('die rote Backup-Zeile schweigt bei Neuen in den ersten 14 Tagen und kommt danach', async ({ page, context }) => {
  const errors = await start(page, context);
  // the one quiet line «Die App wartet auf dich: Backup fällig». Other rows (for example «Noch keine Sicherung ausserhalb der App» on a phone)
  // use the same line and may come later, so the test looks for the words of the red backup row only.
  const red = page.locator('[data-app-wartet]', { hasText: 'Backup fällig' });
  await seed(page, { firstAgo: 5, trip: TRIP(dayPlus(-1)), item: true });
  await expect(red).toHaveCount(0);
  await seed(page, { firstAgo: 20, trip: TRIP(dayPlus(-1)), item: true });
  await expect(red).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('nach drei abgeschlossenen Touren und 14 Tagen sagt eine ruhige Karte, was der App auffaellt, und kommt nur einmal', async ({ page, context }) => {
  const errors = await start(page, context);
  // three finished trips on the same weekday (7, 14, 21 days back), one of them two days long; a backup exists, so the backup card stays away
  const done = [7, 14, 21].map((n, i) => ({ ...TRIP(dayPlus(-n)), id: `tour-${i}`, status: 'done', days: i === 1 ? 2 : 1 }));
  await seed(page, { firstAgo: 5, trips: done, backup: true });
  await expect(card(page)).toHaveCount(0); // day 5 and only three trips: too early
  await seed(page, { firstAgo: 20, trips: done, backup: true });
  await expect(card(page)).toHaveAttribute('data-first-card', 'learned');
  const lines = card(page).locator('[data-first-card-lines] li');
  await expect(lines).toHaveCount(3);
  await expect(lines.nth(0)).toContainText('3 abgeschlossene Touren');
  await expect(lines.nth(1)).toContainText('Die meisten deiner Touren starten an einem');
  await expect(lines.nth(2)).toContainText('1 Tag');
  await expect(card(page).locator('[data-first-card-go]')).toHaveAttribute('href', '#/trips');
  const box = await card(page).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
  await card(page).locator('[data-first-card-later]').click();
  await expect(card(page)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-section="greeting"]')).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  const rest = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res) => { open.onsuccess = () => res(open.result); });
    return new Promise((res) => { const r = db.transaction('settings').objectStore('settings').get('firstCards'); r.onsuccess = () => res(r.result?.value ?? null); });
  });
  expect(rest.learned).toBe(dayPlus(365));
  expect(errors).toEqual([]);
});
