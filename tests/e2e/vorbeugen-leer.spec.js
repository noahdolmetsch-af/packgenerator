// Bereich: Ich, Daten und Sicherung
// «Das darf nicht wieder passieren» (Noah «1a 2a» 19.12.2026): the start window shows «Mit Code koppeln» and «Backup laden» also on a
// device without a mark; after pairing the app offers the code as a file, and «Code-Datei wählen» reads that file again.
// Two browser contexts are two devices; the server is the real handler (api/sync.js) with a fake Redis. Fictional data only.
import { test, expect } from './clock.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle, settle, openFolds } from './settle.js';
import { makeHandler } from '../../api/sync.js';
import { fakeRedis } from '../fakeredis.js';

const T = (en) => DE[en] ?? en;
const shot = (page, name) => (process.env.MOCK_OUT ? page.screenshot({ path: `${process.env.MOCK_OUT}/${name}.png` }) : null);
const fixture = fileURLToPath(new URL('./fixture.json', import.meta.url));

/** One fake server per test, shared by both devices. */
function syncServer() {
  const r = fakeRedis();
  const handler = makeHandler({ env: () => ({ redisUrl: 'https://redis.test', redisToken: 'r' }), doFetch: async (url, init) => Response.json({ result: r.run(...((a) => [a[0], a.slice(1)])(JSON.parse(init.body))) }) });
  const call = async (step, body) => (await handler(new Request(`https://packgen.test/api/sync?step=${step}`, { method: 'POST', body: JSON.stringify(body) }))).json();
  const attach = async (context) =>
    context.route(/packgen-three\.vercel\.app\/api\/sync/, async (route) => {
      const req = route.request();
      const res = await handler(new Request(req.url(), { method: req.method(), body: req.method() === 'POST' ? req.postData() : undefined, headers: { origin: new URL(req.frame().url()).origin, 'content-type': 'application/json' } }));
      await route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: res.status === 204 ? '' : await res.text() });
    });
  return { call, attach };
}

async function device(browser, info, server) {
  const context = await browser.newContext({ ...info.project.use, baseURL: info.project.use.baseURL ?? test.info().project.use.baseURL });
  await context.route(/^https?:\/\/(?!localhost[:/])(?!packgen-three\.vercel\.app\/api\/sync)/, (route) => route.abort());
  await server.attach(context);
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { context, page, errors };
}


const syncBox = (page) => page.locator('[data-sync-panel]');

test('the start window shows both ways back, and the code file brings the second device in', async ({ browser }, info) => {
  const server = syncServer();
  const a = await device(browser, info, server);
  await a.page.goto('./');
  await importAndSettle(a.page, fixture);
  await a.page.goto('./#/me/data');
  await openFolds(a.page);
  await syncBox(a.page).scrollIntoViewIfNeeded();
  await syncBox(a.page).getByRole('button', { name: T('Switch on sync') }).click();
  await expect(syncBox(a.page).locator('[data-sync-state="ok"]')).toBeVisible();
  const code = (await syncBox(a.page).locator('[data-sync-code]').textContent()).trim();
  // the first device offers the file right in the pairing view (as before)
  await expect(syncBox(a.page).locator('[data-sync-savecode]')).toBeVisible();

  // a new device without any mark: the usual start window, both ways first
  const c = await device(browser, info, server);
  await c.context.addInitScript(() => localStorage.setItem('firstStart.ask', '1'));
  await c.page.goto('./');
  const win = c.page.getByTestId('first-start');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-ways]')).toBeVisible();
  await expect(win.locator('[data-ways] [data-choice="connect"]')).toHaveText(T('Connect with a code'));
  await expect(win.locator('[data-ways] [data-choice="load"]')).toContainText(T('Load backup'));
  await expect(win.locator('[data-lost]')).toHaveCount(0);
  await shot(c.page, `willkommen-${info.project.name}`);
  // Runde 2 (Noah «1-5a» 01.01.2027): the way back is one quiet line of links at the top of step 1; the window has three steps, each fits the screen
  const next = win.locator('[data-step-next="2"]');
  await expect(next).toBeVisible();
  expect(await c.page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(c.page.viewportSize().width);
  const box = await next.boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(c.page.viewportSize().height);

  await win.locator('[data-ways] [data-choice="connect"]').click();
  await expect(c.page.locator('#sync-code')).toBeVisible();
  // the file the first device saved: its text holds the code between other lines
  const fileText = `Pack Generator\n\n${code}\n\nKeep this file to yourself.\n`;
  await shot(c.page, `code-feld-${info.project.name}`);
  await c.page.locator('[data-sync-codefile] input').setInputFiles({ name: 'pack-generator-code.txt', mimeType: 'text/plain', buffer: Buffer.from(fileText) });
  await expect(c.page.locator('#sync-code')).toHaveValue(code);
  await syncBox(c.page).getByRole('button', { name: T('Pair') }).click();
  await expect(syncBox(c.page).getByRole('status')).toContainText(T('Paired. From now on both devices keep the same data.'));
  await settle(c.page);

  // after pairing: the offer to keep the code outside the app, and the file holds the code
  const offer = syncBox(c.page).locator('[data-sync-offercode]');
  await expect(offer).toBeVisible();
  await offer.scrollIntoViewIfNeeded();
  await shot(c.page, `code-datei-${info.project.name}`);
  const [download] = await Promise.all([c.page.waitForEvent('download'), offer.locator('[data-sync-savecode]').click()]);
  expect(download.suggestedFilename()).toBe('pack-generator-code.txt');
  const saved = readFileSync(await download.path(), 'utf8');
  expect(saved).toContain(code);
  await expect(offer).toHaveCount(0);
  expect([...a.errors, ...c.errors]).toEqual([]);
  await a.context.close();
  await c.context.close();
});

test('a file without a code says so and fills nothing', async ({ browser }, info) => {
  const server = syncServer();
  const c = await device(browser, info, server);
  await c.page.goto('./#/me/data');
  await openFolds(c.page);
  await syncBox(c.page).scrollIntoViewIfNeeded();
  await syncBox(c.page).getByRole('button', { name: T('I have a code') }).click();
  await c.page.locator('[data-sync-codefile] input').setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('hello, no code here') });
  await expect(syncBox(c.page).getByRole('status')).toContainText(T('No code found in this file.'));
  await expect(c.page.locator('#sync-code')).toHaveValue('');
  expect(c.errors).toEqual([]);
  await c.context.close();
});
