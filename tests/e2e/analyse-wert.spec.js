// «Analyse» M6 (Noah 27.10.2026 «alle Mockups 1:1»): a tap on a tile opens the page of that value with
// ranges, boxes, the course (trip band, typical range, layers), per weekday and the days. German, phone +
// desktop; fictional Fitbit days and one fictional trip written straight into IndexedDB; the clock stands on
// Friday 9 October 2026 (aktiv-fixture.js).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';
import { tapMin } from './tapmin.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const H = (fill) => Array.from({ length: 24 }, (_, i) => fill(i));

function rows() {
  const healthDays = [];
  for (let i = 0; i < 120; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({
      date, restingHr: 48 + (i % 5) + (i >= 20 && i < 24 ? 6 : 0), steps: 6000 + (i % 7) * 900,
      sleep: { asleepMin: 380 + (i % 4) * 20, deepMin: 70, remMin: 85, lightMin: 220, awakeMin: 20, start: '23:20', end: '06:50', efficiency: 92 },
      vo2max: 55 + (i % 3) / 10, hrH: H((h) => 52 + Math.round(18 * Math.max(0, Math.sin((h - 6) / 5)))), stepH: H((h) => (h >= 7 && h <= 20 ? 300 + h * 20 : 0)),
      src: 'google', at: `${date}T08:00:00Z`,
    });
  }
  const trips = [{ id: 'e2e-wert-trip', name: 'Probefahrt Jura', domain: 'bike', status: 'done', startDate: addDays(TODAY, -23), days: 4 }];
  // Fitbit connected, last fetch today 05:42 UTC: the source line names it (A2)
  const settings = [{ key: 'health', value: { connected: true, values: ['sleep', 'steps', 'azm', 'restingHr', 'hrvMs'], fetch: 'manual', lastSync: `${TODAY}T05:42:00.000Z` } }];
  return { healthDays, trips, settings };
}

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows());
  await page.goto('./#/auswerten/analyse');
  await page.reload();
  await ready(page);
  await page.locator('[data-tab="werte"]').click(); // the tiles sit in the tab «Alle Werte»
  await page.locator('[data-groups-toggle]').click(); // the groups are closed until opened
  return errors;
}

test('A tile opens the page of its value: ranges, boxes, course, layers, weekdays, days', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await page.locator('[data-value="rhr"]').click();
  await expect(page).toHaveURL(/#\/auswerten\/analyse\/rhr$/);
  const wv = page.locator('[data-detail="rhr"]');
  await expect(wv.getByRole('heading', { level: 1 })).toHaveText(T('Resting pulse'));
  // the source is a way (A2): «Quelle: Fitbit ›» leads to the Fitbit page
  const src = wv.locator('[data-source="fitbit"]');
  await expect(src).toContainText('Fitbit');
  await expect(src.locator('a')).toHaveAttribute('href', '#/me/fitbit');
  await expect(src.locator('a')).toHaveCSS('min-height', `${await tapMin(page)}px`);
  // it looks like a way (Noah «1a»): underlined, with an arrow of 16 px
  await expect(src.locator('a')).toHaveCSS('text-decoration-line', 'underline');
  await expect(src.locator('a svg')).toHaveCSS('width', '16px');
  // one line for the source and its fetch (Noah «3a»): «Quelle Fitbit · Stand 07:42 ›»; the old second sentence is gone
  await expect(src).toContainText(/Stand \d\d[:.]\d\d/);
  await expect(wv.locator('.hint.src')).toHaveCount(0);
  // a past trip inside the period is a way to its tour page
  await expect(wv.locator('[data-trip-list] a[data-trip-row]')).toContainText('Probefahrt Jura');
  await expect(wv.locator('[data-trip-list] a[data-trip-row]')).toHaveAttribute('href', /#\/tour\/t%3Ae2e-wert-trip$/);
  // 3 months by default: four boxes, the highest day names the trip
  for (const b of ['avg', 'lo', 'hi', 'typ']) await expect(wv.locator(`[data-box="${b}"]`), b).toBeVisible();
  await expect(wv.locator('[data-box="hi"] span')).toContainText('Probefahrt Jura');
  // «deine übliche Spanne»: the middle half of 12 months, the same numbers as the signals band below (Noah «4a» 16.12.2026)
  await expect(wv.locator('[data-box="typ"]')).toContainText('49–51');
  await expect(wv.locator('[data-box="typ"]')).toContainText('deine übliche Spanne');
  await expect(wv.locator('svg rect.band')).toHaveCount(1);
  await expect(wv.locator('[data-wd-note]')).toBeVisible();
  // a layer: sleep, with its own axis on the right
  await wv.locator('[data-suggest="sleep"]').click();
  await expect(wv.locator('[data-layer="sleep"]')).toBeVisible();
  await expect(wv.locator('[data-yticks].right')).toContainText('h');
  if (process.env.ANALYSE_SHOTS) await page.screenshot({ path: `qa/analyse/wert-${info.project.name}.png`, fullPage: true });
  // a day in the table shows every value of that day
  await wv.locator('.days tbody button').first().click();
  await expect(wv.locator('[data-day]')).toHaveAttribute('data-day', TODAY);
  await expect(wv.locator('.dayall')).toContainText(T('VO₂max (cardio fitness)'));
  // the week, one back
  await wv.locator('.seg [data-key="w"]').click();
  await wv.locator('[data-back]').click();
  await expect(wv.locator('[data-range-text]')).toContainText('26');
  await expect(wv.locator('[data-fwd]')).toBeEnabled();
  // the choices stay for this value
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-layer="sleep"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('«Zurück zu Heute»: the page of a value remembers where you came from (A2, 4a)', async ({ page, context }) => {
  const errors = await open(page, context);
  // from Heute onto a value
  await page.evaluate(() => (location.hash = '#/'));
  await ready(page);
  await page.evaluate(() => (location.hash = '#/auswerten/analyse/rhr'));
  const wv = page.locator('[data-detail="rhr"]');
  await expect(wv).toBeVisible();
  const back = wv.locator('[data-crumb-back]');
  await expect(back).toContainText(T('Today|place'));
  await expect(back).toHaveAttribute('href', '#/');
  // moving on to another value inside Analyse keeps it
  await page.evaluate(() => (location.hash = '#/auswerten/analyse/sleep'));
  await expect(page.locator('[data-detail="sleep"] [data-crumb-back]')).toContainText(T('Today|place'));
  // from Aktiv onto a value
  await page.evaluate(() => (location.hash = '#/flow'));
  await ready(page);
  await page.evaluate(() => (location.hash = '#/auswerten/analyse/rhr'));
  await expect(page.locator('[data-detail="rhr"] [data-crumb-back]')).toContainText(T('Plan|place'));
  await page.locator('[data-detail="rhr"] [data-crumb-back]').click();
  await expect(page).toHaveURL(/#\/flow$/);
  expect(errors).toEqual([]);
});

test('«Zurück zu Heute» also on the old page of a value (5a)', async ({ page, context }) => {
  const errors = await open(page, context);
  await page.evaluate(() => (location.hash = '#/'));
  await ready(page);
  await page.evaluate(() => (location.hash = '#/flow/stats/hr'));
  const old = page.locator('[data-stats="hr"]');
  await expect(old).toBeVisible();
  const back = old.locator('[data-crumb-back]');
  await expect(back).toContainText(T('Today|place'));
  await expect(back).toHaveAttribute('href', '#/');
  // the word is small, its tap area is 44 px (PfadZeile): a point 20 px below the middle of the word still hits the link
  const bb = await back.boundingBox();
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-crumb-back]') !== null, [bb.x + bb.width / 2, bb.y + bb.height / 2 + 20]);
  expect(hit).toBe(true);
  // from Aktiv the crumb «‹ Aktiv» already leads back: no second button
  await page.evaluate(() => (location.hash = '#/flow'));
  await ready(page);
  await page.evaluate(() => (location.hash = '#/flow/stats/hr'));
  await expect(old).toBeVisible();
  await expect(old.locator('[data-crumb-back]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Pulse over the day: the day range shows the hours', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await page.goto('./#/auswerten/analyse/hrDay');
  const wv = page.locator('[data-detail="hrDay"]');
  await wv.locator('.seg [data-key="d"]').click();
  await expect(wv.locator('#wv-course')).toHaveText(T('Over the day|analyse'));
  await expect(wv.locator('svg path.ln')).toBeVisible();
  await expect(wv.locator('[data-box="lo"] span')).toContainText(':00');
  if (process.env.ANALYSE_SHOTS) await page.screenshot({ path: `qa/analyse/wert-tag-${info.project.name}.png`, fullPage: true });
  // hourly activity: 24 bars
  await page.goto('./#/auswerten/analyse/actHours');
  const ah = page.locator('[data-detail="actHours"]');
  await ah.locator('.seg [data-key="d"]').click();
  await expect(ah.locator('svg rect.b')).toHaveCount(24);
  // an unknown value says so and leads back
  await page.goto('./#/auswerten/analyse/gibtsnicht');
  await expect(page.getByText(T('This value is not there (any more).'))).toBeVisible();
  expect(errors).toEqual([]);
});

test('Gesundheitssignale: your range, the days that stand out, a link from the body values', async ({ page, context }) => {
  const errors = await open(page, context);
  // Körperwerte › Herz leads to the page of the value
  await page.goto('./#/flow/stats/hr');
  await ready(page);
  await page.locator('[data-signal-link] a').click();
  await expect(page).toHaveURL(/#\/auswerten\/analyse\/rhr$/);
  const sig = page.locator('[data-signals]');
  await expect(sig).toBeVisible();
  await expect(sig.locator('[data-sig-band]')).toContainText('49 bis 51'); // the middle half of 12 months like on Stand (Noah «4a» 13.12.2026; before the middle 80 %: 48)
  // the four elevated days (20 to 23 days back) and the 52 on each side of them (19 and 24 days back, above the middle half 49 to 51)
  // are one run of 6 days above the range; a tap opens its last day
  const run = sig.locator(`[data-sig-run="${addDays(TODAY, -24)}"]`);
  await expect(run).toContainText('6');
  await run.click();
  await expect(page.locator('[data-day]')).toHaveAttribute('data-day', addDays(TODAY, -19));
  // a sum has no signals block
  await page.goto('./#/auswerten/analyse/fitZones');
  await expect(page.locator('[data-detail="fitZones"]')).toBeVisible();
  await expect(page.locator('[data-signals]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
