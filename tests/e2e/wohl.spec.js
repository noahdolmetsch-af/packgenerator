// Paket P «Was mir gut tut» (Noah 19.10.2026): Ich › Was mir gut tut. With 30 fictional days of answers
// the results show with «Wie kommt die App darauf?»; start an experiment, add Neuland, tick the season
// switch, set a wished mix, rename a life phase. Fictional data only; nothing leaves the device.
import { test, expect } from './clock.js';
import { viaTab } from './placetab.js'; // UI-Ziele #6: the pages that were rows under Ich are tabs now
import { ready } from './settle.js';
import { day } from './leistung-data.js';
import { openRound, toLastStep } from './runde-fixture.js';

const shot = async (page, info, name) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
};
const AREA = (qid) => qid.split('.')[0];
const KIND = { 'erholung.akku': 'scale', 'achtsamkeit.dank': 'scale', 'erreicht.zufrieden': 'scale', 'natur.draussen': 'chips', 'freunde.zeit': 'chips', 'achtsamkeit.moment': 'yesno' };
/** 30 days: every second day outside and with friends (day score 8), the others not (5); a mindful moment every third day. */
function answers() {
  const out = [];
  for (let i = 1; i <= 30; i++) {
    const d = day(-i);
    const on = i % 2 === 0;
    const add = (qid, value) => out.push({ id: `wohl-${qid}-${d}`, qid, area: AREA(qid), day: d, at: `${d}T20:00`, slot: null, kind: KIND[qid], value, note: null, unit: null, src: 'hand' });
    add('erreicht.zufrieden', on && i % 3 === 0 ? 9 : on ? 8 : 5);
    add('natur.draussen', on ? 'm90' : 'm0');
    add('freunde.zeit', on ? 'much' : 'no');
    add('achtsamkeit.moment', i % 3 === 0 ? 'yes' : 'no');
    if (i <= 4) out.push({ id: `wohl-dank-${d}`, qid: 'achtsamkeit.dank', area: 'achtsamkeit', day: d, at: `${d}T20:00`, slot: null, kind: 'scale', value: 7, note: `Kaffee am See ${i}`, unit: null, src: 'hand' });
  }
  const t0 = day(0);
  out.push({ id: `wohl-akku-${t0}`, qid: 'erholung.akku', area: 'erholung', day: t0, at: `${t0}T08:00`, slot: null, kind: 'scale', value: 3, note: null, unit: null, src: 'hand' });
  return out;
}
async function seed(page, rows) {
  await page.evaluate(
    (rows) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['abAnswers'], 'readwrite');
          for (const x of rows) tx.objectStore('abAnswers').put(x);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    rows,
  );
}

test('Was mir gut tut: results with their source, experiment, Neuland, season, wish, phase', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);

  // the way in: Auswerten › Was mir gut tut (UI-Ziele #6, was under Ich); empty first, it says how many days are still missing
  await viaTab(page, 'analysis', '#/me/wohl');
  await expect(page.getByRole('heading', { level: 1, name: 'Was mir gut tut' })).toBeVisible();
  await expect(page.locator('[data-wohl-wait]')).toContainText('Noch 10 Tage mit Tagesbewertung');
  // «Kommt bald» (Noah 05.12.2026 «2a»): the blocks that wait for days stand in one block, with the days to go, not as empty cards
  await expect(page.locator('[data-wohl-soon] [data-soon="helps"]')).toContainText('Noch 10 Tage mit Tagesbewertung, dann erscheint das Erste.');
  await expect(page.locator('[data-wohl-helps]')).toHaveCount(0);
  await expect(page.locator('[data-wohl-comfort]')).toHaveCount(0);

  await seed(page, answers());
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-wohl-wait]')).toHaveCount(0);
  const helps = page.locator('[data-wohl-helps]');
  await expect(helps).toContainText('Tage mit «mind. 30 Min draussen»');
  await helps.locator('summary').first().click();
  await expect(helps).toContainText('Aus 30 Tagen mit Tagesbewertung');
  await expect(page.locator('[data-wohl-comfort]')).toContainText('Zeit draussen: 30–90 Min');
  await expect(page.locator('[data-wohl-recipe]')).toContainText('Deine guten Tage (15) hatten am häufigsten');
  // the jar of good moments and the morning suggestion (battery 3 today)
  await expect(page.locator('[data-wohl-jar]')).toContainText('Kaffee am See');
  await expect(page.locator('[data-wohl-jar]')).toContainText('4 Momente im Glas');
  await expect(page.locator('[data-wohl-morning]')).toContainText('Weil deine guten Tage oft');
  await shot(page, info, 'P-wohl');

  // the two closed groups (Noah 05.12.2026 «1a»): what does not explain the good days waits behind one tap each
  await expect(page.locator('[data-wohl-exp]')).toHaveCount(0);
  await expect(page.locator('[data-wohl-season]')).toHaveCount(0);
  await page.locator('summary', { hasText: 'Ausprobieren' }).click();
  await page.locator('summary', { hasText: 'Mein Jahr' }).click();

  // a small experiment: the suggestion for 7 days
  await page.locator('[data-exp-suggest]').click();
  const exp = page.locator('[data-exp-sheet]');
  await expect(exp).toBeVisible();
  await exp.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('[data-wohl-exp]')).toContainText('Tag 1 von 7');

  // Neuland: add one and remove it again
  await page.locator('[data-neuland-add]').click();
  await page.getByRole('dialog').locator('input').fill('Seeweg zur alten Mühle');
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern' }).click();
  const nl = page.locator('[data-wohl-neuland]');
  await expect(nl).toContainText('Seeweg zur alten Mühle');
  await nl.getByRole('button', { name: '«Seeweg zur alten Mühle» löschen' }).click();
  await expect(nl).not.toContainText('Seeweg zur alten Mühle');

  // season switch: tick the first point; arrows, pencil and bin only after «Anpassen» (Noah 05.12.2026 «5a»)
  const season = page.locator('[data-wohl-season]');
  await season.locator('input[type="checkbox"]').first().check();
  await expect(season).toContainText(/1 von \d+ erledigt/);
  await expect(season.locator('.wl-iacts')).toHaveCount(0);
  await season.locator('[data-season-adjust]').click();
  await expect(season.locator('.wl-iacts').first()).toBeVisible();
  await expect(season.locator('[data-season-add]')).toBeVisible();
  await season.locator('[data-season-adjust]').click();
  await expect(season.locator('.wl-iacts')).toHaveCount(0);

  // wished mix
  await page.locator('[data-wish-edit]').click();
  const wish = page.locator('[data-wish-sheet]');
  await wish.getByRole('button', { name: 'Speichern' }).click();
  await expect(page.locator('[data-wohl-wish] path.wish')).toHaveCount(9);

  // a life phase suggested by the app can be renamed
  const ph = page.locator('[data-wohl-phases] li').first();
  await ph.getByRole('button', { name: /umbenennen/ }).click();
  const sheet = page.locator('[data-phase-sheet]');
  await sheet.locator('input[type="text"]').fill('Herbst der langen Touren');
  await sheet.getByRole('button', { name: 'Speichern' }).click();
  await expect(page.locator('[data-wohl-phases]')).toContainText('Herbst der langen Touren');

  // no sideways scrolling on a phone
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

// Paket P after C (Noah «2 beides», «3a», #221): on Heute the tile «Deine Werte heute»; the Abend-Check window
// shows today's ride in km, Hm and pulse. Fictional data (home0460-fixture.js: Friday 9 October 2026).
test('Was mir gut tut on Heute: the values tile and the ride in the evening check', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const { openHome, homeFixture, D0 } = await import('./home0460-fixture.js');
  const { withWall } = await import('./wall-fixture.js');
  // «Heute neu» A (0.165.0): the values tile left the ready wall (it stays in the catalog); a wall with it
  await openHome(page, context, info, { hour: 9, data: withWall(homeFixture()) });
  await expect(page.locator('[data-tile="values"] [data-data-widget]')).toBeVisible();
  await expect(page.locator('[data-tile="values"]')).toContainText('Deine Werte heute');
  await page.evaluate(
    (d) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['kmBook'], 'readwrite');
          tx.objectStore('kmBook').put({ id: 'wohl-ride-1', bikeId: 'bike-test', date: d, kind: 'ride', km: 42.5, hm: 610, hrAvg: 131, state: 'ok' });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    D0,
  );
  // Heute writes when «Deine Abfragen» began (abdb.js ensureConfig) a moment after the import; jumping to the
  // evening before that makes the evening the start, and then no question is due yet
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise((ok) => {
            const r = indexedDB.open('pack-generator');
            r.onsuccess = () => {
              const g = r.result.transaction('settings').objectStore('settings').get('abfragen');
              g.onsuccess = () => (r.result.close(), ok(g.result?.value?.since ?? null));
              g.onerror = () => (r.result.close(), ok(null));
            };
          }),
      ),
    )
    .toMatch(new RegExp(`^${D0}T09`));
  await page.clock.setFixedTime(new Date(`${D0}T20:45:00+02:00`));
  await page.reload();
  await openRound(page);
  const win = page.locator('dialog[data-section="abfragen"][data-round="evening"]');
  await expect(win).toHaveJSProperty('open', true);
  await toLastStep(win); // the ride line sits under the last question
  await expect(win.locator('[data-check-ride]')).toContainText('Heute auf dem Velo: 42.5 km · 610 Hm · Puls 131');
  await expect(win.locator('[data-check-ride]')).toContainText('610 Hm');
  await expect(win.locator('[data-check-ride]')).toContainText('Puls 131');
  await shot(page, info, 'P-abend-check');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

// 21.11.2026: «Was mir gut tut» crashed with «Illegal invocation» as soon as «Energieräuber anzeigen» was on and a
// drain existed (a <details> inside a <p> broke the page's structure). A day of much screen time is a low day here.
test('Was mir gut tut: Energieräuber anzeigen lässt die Seite stehen', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  const rows = answers();
  for (let i = 1; i <= 30; i++) {
    const d = day(-i);
    rows.push({ id: `wohl-screen-${d}`, qid: 'koerper.bildschirm', area: 'koerper', day: d, at: `${d}T20:00`, slot: null, kind: 'scale', value: i % 2 === 0 ? 2 : 7, note: null, unit: null, src: 'hand' });
  }
  await seed(page, rows);
  await page.goto('./#/me/wohl');
  await page.reload();
  await ready(page);
  const drains = page.locator('[data-wohl-drains]');
  await expect(drains).toBeVisible();
  await drains.locator('input[type="checkbox"]').check();
  await expect(drains).toContainText('Tage mit');
  await expect(drains.locator('details')).not.toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-error-page]')).toHaveCount(0);
  await expect(page.locator('[data-wohl-drains]')).toContainText('Tage mit');
  expect(errors).toEqual([]);
});
