// Bereich: Rennen
// Wächter «Die Rennen-Reiter stimmen überein» (Noah 14.12.2026 «1-5a», Paket 4): the start day of a race is ONE value (the trip). When it
// moves by a week, every tab of the race says it (header «startet in N Tagen»: N grows by 7 on all ten tabs) and the tabs that name
// dates (Plan, Strategy, Along the route) name the new day and no longer the old one. Invented sample race; German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { settle } from './settle.js';

const PARTS = ['planung', 'plan', 'map', 'climbs', 'strategy', 'prepare', 'route', 'routenbuch', 'ride', 'after'];
const WITH_DATES = ['plan', 'strategy', 'route'];
const START = '2027-06-12';
const iso = (d, n) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
const dm = (d) => `${Number(d.slice(8, 10))}.${Number(d.slice(5, 7))}.`;

const getTrip = (page) =>
  page.evaluate(
    () =>
      new Promise((done, fail) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = fail;
        req.onsuccess = () => {
          const db = req.result;
          db.transaction('trips').objectStore('trips').get('race-sample').onsuccess = (e) => {
            done({ startDate: e.target.result.startDate, days: e.target.result.days });
            db.close();
          };
        };
      }),
  );

async function setStart(page, day, days) {
  await page.goto('./#/race/race-sample/strategy');
  const f = page.locator('[data-race-start-day]');
  await expect(f).toBeVisible();
  await f.fill(day);
  await f.blur();
  const g = page.locator('[data-race-target]');
  await g.fill(String(days));
  await g.blur();
  await expect.poll(() => getTrip(page)).toEqual({ startDate: day, days });
}

/** Per tab: the number in «startet in N Tagen» of the race header and the text of the page. */
async function readParts(page, day) {
  const out = {};
  for (const part of PARTS) {
    await page.goto(`./#/race/race-sample/${part}`);
    const intro = page.locator('.rc-intro').first();
    await expect(intro).toContainText(/\d+ (Tagen|Tag)/);
    const n = Number(/(\d+) (Tagen|Tag)/.exec(await intro.innerText())[1]);
    const body = page.locator('main, body').first();
    // the dated tabs fill in a moment later: wait until they name the first day
    if (WITH_DATES.includes(part)) await expect(body).toContainText(dm(day));
    out[part] = { n, text: await body.innerText() };
  }
  return out;
}

test('Moving the start of a race by a week: every tab follows, the dated tabs name the new day and not the old one', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await settle(page);

  await setStart(page, START, 9);
  const before = await readParts(page, START);
  const later = iso(START, 7);
  await setStart(page, later, 6);
  const after = await readParts(page, later);

  for (const part of PARTS) expect(after[part].n - before[part].n, `the header on «${part}» moves by 7 days`).toBe(7);
  const counts = new Set(PARTS.map((p) => after[p].n));
  expect(counts.size, 'all tabs say the same number of days').toBe(1);
  for (const part of WITH_DATES) {
    expect(before[part].text, `«${part}» names the first day before`).toContain(dm(START));
    expect(after[part].text, `«${part}» names the new first day`).toContain(dm(later));
    expect(after[part].text, `«${part}» no longer names the old first day`).not.toContain(dm(START));
  }
  expect(errors).toEqual([]);
});
