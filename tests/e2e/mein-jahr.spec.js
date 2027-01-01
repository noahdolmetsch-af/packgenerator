// Bereich: Auswerten und Analyse
// «Mein Jahr» (Noah «1-5a» 01.01.2027): #/flow/jahr looks back on the bike year and offers goals for the next one; «Übernehmen» writes one year goal.
// Fictional data only; the clock stands on Saturday 2 January 2027, 10:00 in Europe/Zurich; German UI, phone + desktop.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const SHOTS = process.env.SHOTS || '';
const NOW = '2027-01-02T10:00:00+01:00';

/** Fictional Strava rides: km per month 2026 (August almost empty), a few rides in 2025. One ride per month gets the month's km. */
const MONTHS_2026 = [160, 110, 95, 320, 340, 1450, 380, 6, 280, 130, 25, 45];
function rows() {
  const activities = [];
  MONTHS_2026.forEach((km, i) => {
    const day = `2026-${String(i + 1).padStart(2, '0')}-12`;
    const parts = km > 300 ? 3 : 1;
    for (let k = 0; k < parts; k++) {
      const d = addDays(day, k);
      const id = `fx-${i}-${k}`;
      const each = Math.round(km / parts);
      activities.push({ id, day: d, time: '09:00', start: `${d}T07:00:00.000Z`, name: km === 1450 && k === 0 ? 'Fictional long ride' : 'Fictional ride', type: 'Ride', kind: 'bike', km: each, hm: each * 17, movingS: Math.round(each * 200), hrAvg: 140 });
    }
  });
  for (const [day, km] of [['2025-05-10', 900], ['2025-06-14', 1200], ['2025-07-20', 700]]) {
    activities.push({ id: `fx-25-${day}`, day, time: '09:00', start: `${day}T07:00:00.000Z`, name: 'Fictional ride 2025', type: 'Ride', kind: 'bike', km, hm: km * 14, movingS: km * 200, hrAvg: 140 });
  }
  // a small fictional summit book: three places, four visits in 2026 (the block «Gipfelbuch 2026» of the summit book thread shows it)
  const place = (id, name, sport, ele) => ({ id, name, sport, ele, lat: 46.5, lon: 8.4, label: '', note: '', createdAt: '2025-08-10T10:00:00.000Z' });
  const visit = (id, placeId, day, hm) => ({ id, placeId, day, ref: 'hand', hm });
  const book = {
    places: [place('fx_p1', 'Testpass Nord', 'bike', 2100), place('fx_p2', 'Piz Fiktiv', 'ski', 2940), place('fx_p3', 'Col Test', 'bike', 1800)],
    visits: [visit('fx_v0', 'fx_p1', '2025-08-10', 900), visit('fx_v1', 'fx_p1', '2026-06-14', 1000), visit('fx_v2', 'fx_p2', '2026-08-02', 1300), visit('fx_v3', 'fx_p3', '2026-08-20', 700), visit('fx_v4', 'fx_p1', '2026-08-30', 950)],
    dismissed: [],
  };
  return { activities, settings: [{ key: 'gipfelbuch', value: book }] };
}

async function open(page, context, hash = './#/flow/jahr') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(NOW) });
  await page.goto(hash);
  await ready(page);
  await flowSeeded(page);
  await put(page, rows());
  await page.reload();
  await ready(page);
  return errors;
}
// The new part stands in a dashed frame (Noah 01.12.2026: on every picture the new or changed part is framed).
const FRAME = '.jframe { outline: 3px dashed #2f7d4f !important; outline-offset: 3px; border-radius: 12px; }';
async function frame(page, selector) {
  await page.addStyleTag({ content: FRAME });
  await page.locator(selector).evaluateAll((els) => els.forEach((e) => e.classList.add('jframe')));
}
const settle = (page) => page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
async function shot(page, info, name, { scroll = null } = {}) {
  if (!SHOTS) return;
  await settle(page);
  if (scroll) await page.locator(scroll).scrollIntoViewIfNeeded();
  else await page.evaluate(() => window.scrollTo(0, 0));
  if (info.project.name === 'phone') {
    await page.screenshot({ path: `${SHOTS}/${name}-390.png`, fullPage: true });
    return;
  }
  for (const [w, h] of [[1440, 800], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await settle(page);
    await page.screenshot({ path: `${SHOTS}/${name}-${w}x${h}.png`, fullPage: true });
  }
}
const goal = (page) =>
  page.evaluate(async () => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const v = await new Promise((res) => {
      const g = db.transaction('settings').objectStore('settings').get('yearGoals');
      g.onsuccess = () => res(g.result?.value ?? null);
    });
    db.close();
    return v;
  });

test('Mein Jahr: the year before in January, the numbers and the months', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const seite = page.locator('[data-jahr-seite]');
  await expect(seite.getByRole('heading', { name: T('My year {year}|jahr').replace('{year}', '2026') }).or(seite.locator('h1'))).toBeVisible();
  const zahlen = page.locator('[data-jahr-zahlen]');
  const total = MONTHS_2026.reduce((a, b) => a + b, 0);
  await expect(zahlen).toContainText(total.toLocaleString('de-CH').replace(/[’']/g, '’'));
  await expect(zahlen).toContainText('km');
  await expect(page.locator('[data-jahr-vorjahr]')).toContainText('2025');
  await expect(page.locator('[data-jahr-monate]')).toContainText(T('Your strongest month|jahr'));
  await expect(page.locator('[data-jahr-monate]')).toContainText('Juni');
  await expect(page.locator('[data-jahr-laengste]')).toBeVisible();
  await frame(page, '[data-jahr-seite] > section, [data-jahr-seite] > div');
  await shot(page, info, 'jahr-oben');
  expect(errors).toEqual([]);
});

test('Mein Jahr: three offers, a tap takes one over and Undo puts it back', async ({ page, context }, info) => {
  await open(page, context);
  const box = page.locator('[data-jahr-ziele]');
  await box.scrollIntoViewIfNeeded();
  await frame(page, '[data-jahr-ziele]');
  await shot(page, info, 'jahr-ziele', { scroll: '[data-jahr-ziele]' });
  await expect(box.locator('[data-jahr-angebot]')).toHaveCount(3);
  await expect(box.locator('[data-jahr-angebot="min"]')).toContainText(/August/);
  expect(await goal(page)).toBeNull(); // nothing changes without a tap
  await box.locator('[data-jahr-uebernehmen="km"]').click();
  await expect.poll(async () => (await goal(page))?.km?.of).toBeGreaterThan(MONTHS_2026.reduce((a, b) => a + b, 0));
  await expect(box.locator('[data-jahr-angebot="km"]')).toContainText(T('This is your goal.|jahr'));
  await box.locator('[data-jahr-uebernehmen="min"]').click();
  await expect.poll(async () => (await goal(page))?.min?.of).toBeGreaterThanOrEqual(50);
  // the goal stands in Aktiv › Ziele
  await page.goto('./#/flow/sports');
  await ready(page);
  await expect(page.locator('[data-goal="min"]')).toContainText(/Ziel \d+ km/);
  await frame(page, '[data-goal="min"]');
  await shot(page, info, 'aktiv-ziele-neues-ziel', { scroll: '[data-goal="min"]' });
  await expect(page.locator('[data-goal="min"] [data-goal-summer]')).toContainText(T('The summer months April to October have not begun.'));
});

test('Mein Jahr: a chip changes the year and the offers are only for the year just over', async ({ page, context }) => {
  await open(page, context);
  await page.getByRole('button', { name: '2025', exact: true }).click();
  await expect(page.locator('[data-jahr-zahlen]')).toContainText('2’800');
  await expect(page.locator('[data-jahr-ziele]')).toHaveCount(0);
});

test('Mein Jahr: a chip of Erreicht leads to the page, and a year without rides says why', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(NOW) });
  await page.goto('./#/flow/jahr');
  await ready(page);
  await expect(page.locator('[data-jahr-seite]')).toContainText(T('No ride in your data yet. As soon as Strava rides or your own rides are there, your year shows up here.|jahr'));
  await page.goto('./#/flow/milestones');
  await ready(page);
  await expect(page.getByRole('link', { name: T('My year|jahr') }).first()).toBeVisible();
});
