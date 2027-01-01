// Bereich: Training, Woche und Challenge
// «Ziele im Blick» (Noah 05.12.2026 «1c 2c 3b 4a 5a 6a 7c 8b»): the page behind the tab «Training» of Woche and the card on Heute. Invented data: one
// challenge Draussen, an own daily goal, two week goals, the year goals, four activities, a way to a goal.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { seedAll, seed, ziele, clear } from './ziele-data.js';
import { day } from './leistung-data.js';

async function open(page, context, hash, withData = true, before = null) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await before?.(); // later routes win: a mock set here answers before the block above
  await page.goto('./');
  await ready(page);
  if (withData) await seedAll(page, ziele());
  else await clear(page, ['flowActs', 'flowLog']);
  await page.goto(`./${hash}`);
}

test('Ziele: the page says how many goals are on course, lists them by time frame and offers at most three ways to step on the gas', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, '#/flow/ziele');
  await expect(page.locator('[data-ziele-satz]')).toContainText(/Zielen? sind auf Kurs/);
  await expect(page.locator('[data-ziele-segmente] i').first()).toBeVisible();
  const gas = page.locator('[data-ziele-gas] li');
  expect(await gas.count()).toBeGreaterThan(0);
  expect(await gas.count()).toBeLessThanOrEqual(3);
  for (const h of ['today', 'week', 'until', 'year']) await expect(page.locator(`[data-ziele-abschnitt="${h}"]`)).toBeVisible();
  // the quiet activities sit in one closed line
  const calm = page.locator('[data-ziele-ruhig="week"]');
  await expect(calm).toBeVisible();
  await expect(calm.locator('summary')).toContainText('im Soll');
  // never red, never «missed»
  await expect(page.locator('[data-ziele-seite]')).not.toContainText('verpasst');
  expect(errors).toEqual([]);
});

test('Ziele: a row opens its window, which leads to the place where the goal lives', async ({ page, context }) => {
  await open(page, context, '#/flow/ziele');
  const row = page.locator('[data-ziel="outdoor"]');
  await expect(row).toBeVisible();
  await expect(row).toContainText('Draussen');
  // a goal with a history opens its window, the window leads to the place where the goal lives
  await row.click();
  await expect(page.locator('[data-ziele-fenster="outdoor"] [data-ziele-zum-ziel]')).toHaveAttribute('href', '#/flow/challenges');
});

test('Ziele: without a goal the page says why it is empty and offers the next step', async ({ page, context }) => {
  await open(page, context, '#/flow/ziele', false);
  await expect(page.locator('[data-empty]')).toContainText('Noch kein Ziel mit Zeitraum');
  await expect(page.locator('[data-empty] a[href="#/flow/sports"]')).toBeVisible();
});

test('Heute: the card shows the sentence and leads to the page, and it stays away without goals', async ({ page, context }) => {
  await open(page, context, '#/');
  // an app in use: «Starte hier» of a brand-new app keeps the goal card away (Noah «1a» 07.12.2026), so this one answered the welcome window with «Tick off every day» only
  await seed(page, 'settings', [{ key: 'firstStart', value: { choice: 'empty', at: '2026-12-07T08:00:00.000Z', ids: {}, interests: ['active'] } }]);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ziele-karte]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-ziele-karte] [data-ziele-satz]')).toContainText(/Zielen? sind auf Kurs/);
  await page.locator('[data-ziele-alle]').click();
  await expect(page).toHaveURL(/#\/flow\/ziele/);
  await expect(page.locator('[data-ziele-seite]')).toBeVisible();
});

test('Heute: without goals no card', async ({ page, context }) => {
  await open(page, context, '#/', false);
  await expect(page.locator('[data-ziele-karte]')).toHaveCount(0);
});

test('Ziele: a goal with a history opens its window with the chart, going on like this and the way to the goal', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, '#/flow/ziele');
  const row = page.locator('[data-ziel="year:km"]');
  await expect(row).toHaveAttribute('data-detail', '');
  await row.click();
  const win = page.locator('[data-ziele-fenster="year:km"]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-chart="ziel-year"]')).toBeVisible();
  await expect(win.locator('[data-ziele-prognose]')).toContainText('Wenn es so weitergeht');
  await expect(win.locator('[data-ziele-zum-ziel]')).toHaveAttribute('href', '#/flow/sports');
  // the offer is a question, never a verdict
  await expect(win).not.toContainText('verpasst');
  await page.keyboard.press('Escape');
  await expect(win).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Ziele: a challenge opens its window with the days as a trail', async ({ page, context }) => {
  await open(page, context, '#/flow/ziele');
  await page.locator('[data-ziel="outdoor"]').click();
  const win = page.locator('[data-ziele-fenster="outdoor"]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-ziele-trail] li').first()).toBeVisible();
  expect(await win.locator('[data-ziele-trail] li[data-day-state="today"]').count()).toBe(1);
});

test('Ziele: the zone minutes of the year can be loaded from Fitbit with one tap, and nothing stored is overwritten', async ({ page, context }) => {
  const asked = [];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  const days = (from, to) => {
    const out = [];
    for (let d = new Date(`${from}T00:00:00Z`); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) out.push({ date: d.toISOString().slice(0, 10), azm: 22, steps: 999 });
    return out;
  };
  await open(page, context, '#/flow/ziele', true, async () => {
    await context.addInitScript(() => localStorage.setItem('pg.strava.key', 'test_data_gtp_key'));
    await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
      const req = route.request();
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      asked.push({ from: u.searchParams.get('from'), to: u.searchParams.get('to') });
      return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, days: days(u.searchParams.get('from'), u.searchParams.get('to')) }) });
    });
  });
  await seed(page, 'settings', [{ key: 'health', value: { connected: true, fetch: 'manual' } }]);
  // the invented data hold 60 days of zone minutes: from the start of the year until the end of February that is the WHOLE year, nothing is missing, the line and the
  // button are not there (red on 1 Jan 2027). So only the last three days are known here, at every time of the year; the older days are what Fitbit delivers.
  await clear(page, ['healthDays']);
  await seed(page, 'healthDays', [0, -1, -2].map((n) => ({ date: day(n), restingHr: 54, hrvMs: 48, azm: 30 })));
  await page.reload();
  const azm = page.locator('[data-ziel="year:azm"]');
  await expect(azm).toContainText('so weit bekannt');
  const knopf = page.locator('[data-ziele-azm-knopf]');
  await expect(knopf).toBeVisible();
  await knopf.click();
  await expect(page.locator('[data-ziele-azm-fertig]')).toContainText('dazugekommen');
  // one request per 30 days that hold a missing day, from 1 January up to three days before today (more than three only from the end of April on)
  const t = day(0);
  const missing = Math.round((Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) - Date.UTC(+t.slice(0, 4), 0, 1)) / 864e5) + 1 - 3;
  expect(asked.length).toBe(Math.ceil(missing / 30));
  // the days came in: the year is known now, the line and the offer are gone
  // the page recalculates the year after the write: wait for that state, with room for a slow runner
  await expect(azm).not.toContainText('so weit bekannt', { timeout: 30_000 });
  await expect(knopf).toHaveCount(0);
});
