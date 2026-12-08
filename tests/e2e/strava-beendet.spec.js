// Bereich: Verbindungen
// «Strava ist beendet» (Noah «1a» 08.12.2026, Ausfall-Test): a third choice under «Fahrten holen» on the Strava page.
// Chosen: no button «Jetzt holen», no automatic fetch and no message, a calm line says why; the fetched rides stay.
// Fictional data only; the server is answered by the test so that every question to it is counted.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en;
const P = 'test_data_gtp_';

test('Strava has ended: nothing is asked, the rides stay, the way back works', async ({ page, context }, info) => {
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.route(/packgen-three\.vercel\.app\/api\/strava/, async (route) => {
    asked.push(route.request().url());
    await route.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify({ ok: false, code: 'server_error' }) });
  });
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
    localStorage.setItem('pg.strava.key', 'test_data_gtp_key');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await ready(page);
  // the Strava settings as a connected device has them, already on «ended»
  await page.evaluate(
    (P) =>
      new Promise((ok, fail) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => fail(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'strava', value: { fetch: 'ended', lastSync: new Date().toISOString(), athlete: `${P}Beispiel`, ignore: [], gear: [] } });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => fail(tx.error);
        };
      }),
    P,
  );
  asked.length = 0; // the first start still had the usual setting and may have asked
  await page.reload();
  await ready(page);
  await page.goto('./#/bikes?tab=care&view=strava');
  const ended = page.locator('[data-strava-ended]');
  await expect(ended).toBeVisible();
  await expect(ended).toContainText(T('Nothing is fetched from Strava any more. Your fetched rides stay. To start again, choose «Automatically when opening» below.'));
  await expect(page.getByRole('button', { name: T('Fetch now') })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: new RegExp(T('Strava has ended')) })).toBeChecked();
  expect(asked.filter((u) => !/step=friends/.test(u))).toEqual([]); // no start-up fetch asks (the friends list is our own server, not Strava)

  // the way back: «Automatisch beim Öffnen» brings the button again
  await page.getByRole('radio', { name: new RegExp(T('Automatically when opening')) }).check();
  await expect(page.getByRole('button', { name: T('Fetch now') })).toBeVisible();
  await expect(ended).toHaveCount(0);
  // the control: with the button back, the same tap does ask the server (so the empty list above meant something)
  await page.getByRole('button', { name: T('Fetch now') }).click();
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
