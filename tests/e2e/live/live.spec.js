// Live-Check (Noah 20.10.2026 «2a»): after every going online, a robot opens the real app on GitHub
// Pages, as Noah's phone does: with the service worker on and empty browser data.
// It checks: Today opens without an error, Ich shows the version that just went online, and after
// one visit the app also starts without network (as on a tour without reception), Today and a
// second page alike. Only .github/workflows/live.yml runs it (LIVE=1); it reads nothing and writes
// nothing of Noah's: a fresh browser has its own empty data.
import { test, expect } from '@playwright/test';
import { appVersion } from '../../../scripts/news.mjs';
import { readFileSync } from 'node:fs';
import { isNewerOrSame, shownVersion } from './version.js';

const URL_LIVE = process.env.LIVE_URL || 'https://noahdolmetsch-af.github.io/packgenerator/';
const WANT = process.env.EXPECT_VERSION || appVersion(); // scripts/news.mjs (version at merge time)

test.use({ serviceWorkers: 'allow', baseURL: URL_LIVE });
test.setTimeout(15 * 60_000);

const watch = (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
};

// What the service worker install saw, for the failure message of the wait below: every answer that is not OK from the app's
// own address (one failed file makes the whole install fail, and then «ready» never comes) and the state of the registration.
// 30.11.2026: the Live-Check was red twice (09:28 and 10:06, 2 tries each, «ready» not after 3 minutes) and green again at 10:32 with the
// same app; the log said nothing about why. Now the next red says it.
const watchInstall = (context) => {
  const bad = [];
  const mine = (u) => u.startsWith(URL_LIVE);
  context.on('response', (r) => {
    if (mine(r.url()) && r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(URL_LIVE.length)}`);
  });
  context.on('requestfailed', (r) => {
    if (mine(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText ?? '')) bad.push(`${r.failure()?.errorText} ${r.url().slice(URL_LIVE.length)}`);
  });
  return bad;
};
const registrationState = (page) =>
  page
    .evaluate(async () => {
      const r = await navigator.serviceWorker?.getRegistration();
      return r ? { installing: r.installing?.state ?? null, waiting: r.waiting?.state ?? null, active: r.active?.state ?? null } : 'no registration';
    })
    .catch((e) => `unreadable: ${e.message}`);

/** Today (or any page) has content and no error page. */
async function opens(page, hash = '') {
  await page.goto(`./${hash}`);
  await page.locator('main').waitFor({ timeout: 30_000 });
  await expect.poll(() => page.locator('main').innerText().then((s) => s.trim().length), { timeout: 30_000 }).toBeGreaterThan(20);
  await expect(page.locator('[data-error-page]')).toHaveCount(0);
}

test('Live: Today opens, Ich shows the new version, and the app starts without network', async ({ page, context }) => {
  const errors = watch(page);
  const installBad = watchInstall(context);
  // GitHub Pages can take a few minutes until every copy shows the new version: try again for up to 10 minutes.
  let shown = '';
  for (let i = 0; i < 20; i++) {
    await opens(page, '#/me');
    shown = await page.locator('main').innerText();
    if (shown.includes(WANT) || (shownVersion(shown) && isNewerOrSame(shownVersion(shown), WANT))) break;
    await page.waitForTimeout(30_000);
    await context.clearCookies();
  }
  const live = shownVersion(shown);
  expect(shown.includes(WANT) || (live !== '' && isNewerOrSame(live, WANT)), `Ich zeigt die Version ${WANT} oder eine neuere (gezeigt: ${live || 'keine'})`).toBe(true);
  await opens(page);

  // the service worker has taken over this page: the app is kept for offline use. The first start stores the whole app
  // (about 1440 files, 27 MB) and took 27 to 48 s on the GitHub computer, so the old 60 s limit cut it off in 4 runs in a row
  // on 22.11.2026 (49dd8d4 to bcd274a, a false alarm: the app was fine). 3 minutes leave room.
  // 01.12.2026 (Noah: «jede rote Meldung kostet Aufmerksamkeit»): 6 of the 56 Live-Checks of 30.11. were red for one reason only: GitHub Pages answered ONE
  // of the 1700 files with 503 (or 404, a copy that is not yet fresh) while the first start stored the app. One file that fails makes the whole
  // install fail («no registration»), and the browser then tries again at the next start. The robot did not: it waited the 3 minutes in vain, twice
  // (6 minutes), and the run was red, with the next run green with the same app. Now it does what a person does: when the install has failed
  // after a not-OK answer, it visits the app again (3 times at most). The app must still become active and still start without network.
  let visits = 1;
  const isActive = () => page.evaluate(async () => !!(await navigator.serviceWorker?.getRegistration())?.active);
  await expect
    .poll(
      async () => {
        if (await isActive()) return true;
        if (visits < 3 && installBad.length > 0 && (await registrationState(page)) === 'no registration') {
          visits++;
          await opens(page);
        }
        return false;
      },
      {
        timeout: 180_000,
        message: 'the service worker did not become active within 3 minutes (see the state and the failed answers in the next line)',
      },
    )
    .toBe(true)
    .catch(async (e) => {
      throw new Error(`${e.message}\nregistration: ${JSON.stringify(await registrationState(page))}\nvisits: ${visits}\nanswers that were not OK (${installBad.length}): ${installBad.slice(0, 12).join(' | ') || 'none'}`);
    });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker?.controller), { timeout: 60_000 }).toBe(true);
  // a later page is loaded only when used: open it once with network, so it is kept too
  await opens(page, '#/trips');

  await context.setOffline(true);
  await opens(page);
  await opens(page, '#/trips');
  await context.setOffline(false);
  expect(errors).toEqual([]);
});
