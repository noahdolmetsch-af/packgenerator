// «Neueste Version» in Ich (Noah 27.10.2026 «1-5 a», questions 1 and 2): the row shows this device's version and
// the one online (version.json), and «Neueste laden» is always there. Fictional state only, German UI.
// SHOTS=<folder> saves the screenshots (1440 and 390, light).
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const phone = (info) => info.project.name === 'phone';

async function openMe(page, context, live, waiting = 0, { auto = false, held = false } = {}) {
  // the row now loads a newer version by itself (29.12.2026); the other tests keep the page still
  if (held) await context.addInitScript(() => { window.__PG_HELD__ = true; });
  if (!auto) await context.addInitScript(() => { window.__PG_NO_AUTOLOAD__ = true; });
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.route(/version\.json/, (route) => (live ? route.fulfill({ contentType: 'application/json', body: JSON.stringify({ version: live }) }) : route.abort()));
  // question 5: GitHub's public API, answered here (the tests never ask the real one)
  await page.route(/api\.github\.com\/.*\/runs\?/, (route) => route.fulfill({ json: { workflow_runs: [{ head_sha: 'abc' }] } }));
  await page.route(/api\.github\.com\/.*\/compare\//, (route) =>
    route.fulfill({ json: { commits: Array.from({ length: waiting }, (_, i) => ({ commit: { message: `Merge pull request #${i + 1} from x` } })) } }),
  );
  await page.goto('./#/me');
  const row = page.locator('[data-version-row]');
  await row.scrollIntoViewIfNeeded();
  return row;
}

async function shot(page, info, name) {
  if (!process.env.SHOTS) return;
  mkdirSync(process.env.SHOTS, { recursive: true });
  await page.locator('[data-version-row]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${phone(info) ? 390 : 1440}.png` });
}

test('Neueste Version: a newer version online says it is loading', async ({ page, context }, info) => {
  const row = await openMe(page, context, '9.0.0');
  await expect(row).toHaveAttribute('data-version-state', 'newer');
  await expect(row).toContainText(T('Online: {v} · the new version is loading …').replace('{v}', '9.0.0'));
  await expect(row.getByRole('button', { name: T('Load newest|update') })).toBeVisible();
  await shot(page, info, 'NV1-neuer-online');
});

// 29.12.2026 (Noah: «neuste Versionen sollen immer automatisch geladen werden»): the row says «the new version is loading …», and it does
test('Neueste Version: a newer version online is loaded by itself, once, and a second time says what to do', async ({ page, context }) => {
  let starts = 0;
  page.on('load', () => starts++);
  await openMe(page, context, '9.0.0', 0, { auto: true });
  await expect.poll(() => starts, { timeout: 20_000 }).toBeGreaterThan(1); // the first start, then the fresh one
  // after the fresh start the same version is not tried again (no loop); the row says what to do
  await expect(page.locator('[data-version-row] [data-fresh-stuck]')).toBeVisible({ timeout: 20_000 });
  const after = starts;
  await expect(page.locator('[data-version-row]')).toContainText(T('Loading did not work. Close the app completely (swipe it away in the app overview) and open it again. Your data stays on this device.'));
  expect(starts, 'no second loading for the same version').toBe(after);
});

// 31.12.2026: loading held back on purpose (something plays, a ride is recorded) is said, not «loading …» for ever
test('Neueste Version: a new version that waits for a ride or for playing says so', async ({ page, context }, info) => {
  const row = await openMe(page, context, '9.0.0', 0, { auto: true, held: true });
  await expect(row.locator('[data-fresh-held]')).toHaveText(T('The new version comes as soon as the playing or the ride has stopped. Or tap «Load newest».'), { timeout: 15_000 });
  await expect(row).toContainText(T('Online: {v} · a new version is ready').replace('{v}', '9.0.0'));
  await expect(row).not.toContainText(T('Online: {v} · the new version is loading …').replace('{v}', '9.0.0'));
  await expect(row.locator('[data-fresh-stuck]')).toHaveCount(0);
  await shot(page, info, 'NV3-wartet-auf-fahrt');
});

test('Neueste Version: the same version online says up to date', async ({ page, context }, info) => {
  const row = await openMe(page, context, '0.0.1');
  await expect(row).toHaveAttribute('data-version-state', 'current');
  await expect(row).toContainText(T('Online: {v} · this device is up to date').replace('{v}', '0.0.1'));
  await shot(page, info, 'NV2-aktuell');
});

test('Neueste Version: offline the row says the online version is not known, the button stays', async ({ page, context }) => {
  const row = await openMe(page, context, null);
  await expect(row).toHaveAttribute('data-version-state', 'unknown');
  await expect(row).toContainText(T('Online version not known right now (offline?)'));
  await expect(row.getByRole('button', { name: T('Load newest|update') })).toBeVisible();
});

test('Neueste Version: «Neueste laden» loads the page anew', async ({ page, context }) => {
  const row = await openMe(page, context, '0.0.1');
  const loaded = page.waitForEvent('load');
  await row.getByRole('button', { name: T('Load newest|update') }).click();
  await loaded;
  await expect(page.locator('[data-version-row]')).toBeVisible();
});

test('Neueste Version: merged changes that are not online yet are counted', async ({ page, context }, info) => {
  const row = await openMe(page, context, '0.0.1', 2);
  await expect(row.locator('[data-not-online]')).toHaveText(T('{n} finished changes are not online yet (usually about 5 minutes)').replace('{n}', '2'));
  await shot(page, info, 'NV4-noch-nicht-online');
});

test('Neueste Version: nothing waiting, no extra line', async ({ page, context }) => {
  const row = await openMe(page, context, '0.0.1', 0);
  await expect(row).toHaveAttribute('data-version-state', 'current');
  await expect(row.locator('[data-not-online]')).toHaveCount(0);
});
