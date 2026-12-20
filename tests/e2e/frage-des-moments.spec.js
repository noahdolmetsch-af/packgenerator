// Bereich: Heute
// «Frage des Moments» (Noah 30.11.2026 «1-5a», Thread «Wie geht's-Fragen täglich sichtbar machen»): under the greeting on Heute ONE question,
// answered with one tap and saved at once; the answer stays as a line with «Ändern»; «Heute nicht» puts the questions away.
// Fictional data only (home0460-fixture.js, the clock stands on Friday 9 October 2026); German UI, phone + desktop.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from './clock.js';
import { openHome, homeFixture, D0 } from './home0460-fixture.js';
import { unfoldMoment } from './runde-fixture.js';

const SHOTS = process.env.SHOTS || '';
const read = (page, store) =>
  page.evaluate(
    (s) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction(s).objectStore(s).getAll();
          q.onsuccess = () => (r.result.close(), ok(q.result));
        };
      }),
    store,
  );
async function shot(page, info, name) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png` });
}

test('morning: one question, one tap saves it, the next follows, then thanks and More questions', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { stripOnly: true, data: homeFixture(), hour: 9 });
  // phone: nothing answered yet, so the question stands open at once, above «Letzte Aktivität» (Noah «1» 07.12.2026)
  await expect(page.locator('[data-moment-fold]')).toHaveCount(0);
  const strip = page.locator('section[data-moment]');
  await expect(strip).toBeVisible();
  await expect(strip).toHaveAttribute('data-moment', 'morning');
  await expect(strip).toContainText(T('Morning question|moment'));
  await expect(strip.locator('[data-quick-scale]')).toHaveCount(1); // one question at a time
  // «Frage am Abend unter Heute abhaken» (Noah «4a» 08.12.2026): the MORNING question stays above «Heute abhaken»
  const hakenTop = (await page.locator('[data-haken-top]').boundingBox())?.y;
  expect((await strip.boundingBox()).y).toBeLessThan(hakenTop);
  await shot(page, info, 'frage-moment-morgen');

  // 1. sleep: one tap on a step
  await strip.locator('[data-step="8"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-kern-erholung.schlaf-${D0}`);
  const done = strip.locator('[data-moment-done] li');
  await expect(done).toHaveCount(1);
  await expect(done.first()).toContainText(`${T('Sleep|short')} 8`);
  // 2. battery follows (phone: once one is answered the next question is the thin line again, «Frage am Handy nicht übersehen» 07.12.2026)
  await unfoldMoment(page);
  await expect(strip.locator('[data-quick-scale]')).toHaveCount(1);
  await strip.locator('[data-step="6"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-kern-erholung.akku-${D0}`);
  // 2b. «Sofort sehen, was die Antwort bringt»: one quiet line names the link that is waiting for days, and opens Zusammenhänge
  const wait = strip.locator('[data-moment-wait]');
  await expect(wait).toBeVisible();
  await expect(wait).toContainText(/Noch \d+ Tage? bis .+ gegen .+/);
  await expect(wait).toHaveAttribute('href', '#/me/insights');
  await shot(page, info, 'frage-moment-wirkung');
  // 3. thanks and the way to the round
  await expect(strip).toHaveAttribute('data-moment-state', 'done');
  await expect(strip.locator('[data-moment-thanks]')).toBeVisible();
  // 3b. «Antworten überall nutzen»: the thanks line says where the answers count and opens «Was die App über dich weiss»
  await expect(strip.locator('[data-moment-wohin]')).toContainText('Zählt in');
  await expect(strip.locator('[data-moment-wohin]')).toHaveAttribute('href', '#/me/weiss');
  await shot(page, info, 'frage-moment-danke');
  await expect(strip.locator('[data-moment-more]')).toBeVisible();
  await expect(strip.locator('[data-quick-scale]')).toHaveCount(0);
  await shot(page, info, 'frage-moment-fertig');

  // 4. «Change» opens the question again; a new answer replaces the old one (one row per question and day)
  await strip.locator('[data-moment-change]').first().click();
  await strip.locator('[data-step="4"]').click();
  await expect(strip.locator('[data-moment-done] li').first()).toContainText(`${T('Sleep|short')} 4`);
  const rows = (await read(page, 'abAnswers')).filter((r) => r.qid === 'erholung.schlaf' && r.day === D0);
  expect(rows).toHaveLength(1);
  expect(rows[0].value).toBe(4);
  expect(errors).toEqual([]);
});

test('Not today puts the questions away and the strip is gone', async ({ page, context }, info) => {
  await openHome(page, context, info, { stripOnly: true, data: homeFixture(), hour: 9 });
  const strip = page.locator('[data-moment]');
  await expect(strip).toBeVisible();
  await strip.locator('[data-moment-not]').click();
  await expect(strip).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-moment]')).toHaveCount(0);
});

test('evening: mood first, saved with one tap', async ({ page, context }, info) => {
  await openHome(page, context, info, { stripOnly: true, data: homeFixture(), hour: 19 });
  // the evening sheet «Bereit für morgen?» opens once at this hour and stands in front of the page: put it away first
  const prep = page.getByRole('dialog');
  await prep.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await prep.isVisible()) {
    await page.keyboard.press('Escape');
    await expect(prep).toBeHidden();
  }
  const strip = page.locator('[data-moment]');
  await expect(strip).toHaveAttribute('data-moment', 'evening');
  await expect(strip).toContainText('Frage am Abend');
  // «Frage am Abend unter Heute abhaken» (Noah «4a» 08.12.2026): on a phone «Heute abhaken» comes first and the question follows right under it,
  // so «Heute abhaken» is on the first screen; at the computer the question stays beside «Für heute», above «Heute abhaken»
  const haken = page.locator('[data-haken-top]');
  await expect(haken).toBeVisible();
  const hy = (await haken.boundingBox()).y;
  const qy = (await strip.boundingBox()).y;
  if (info.project.name === 'phone') {
    expect(qy).toBeGreaterThan(hy);
    expect(hy).toBeLessThan(page.viewportSize().height * 0.6);
  } else {
    expect(qy).toBeLessThan(hy);
  }
  await shot(page, info, 'frage-moment-abend');
  await strip.locator('[data-step="8"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-kern-spass.stimmung-${D0}`);
  await expect(strip.locator('[data-moment-done] li').first()).toContainText('Stimmung 8');
});

// Teil D «Eine freiwillige Erinnerung»: after three evenings with an answer the strip offers one message a day, once.
test('evening: after three evenings the strip offers a reminder, No thanks puts it away', async ({ page, context }, info) => {
  const data = homeFixture();
  const row = (qid, n, hm) => ({ id: `ab-kern-${qid}-${D0}-${n}`, qid, area: 'x', day: `2026-10-0${n}`, at: `2026-10-0${n}T${hm}`, slot: null, kind: 'scale', value: 6, note: null, unit: null });
  data.tables.abAnswers = [row('spass.stimmung', 5, '20:40'), row('spass.stimmung', 6, '20:50'), row('spass.stimmung', 7, '21:10')];
  await openHome(page, context, info, { stripOnly: true, data, hour: 19 });
  const prep = page.getByRole('dialog');
  await prep.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await prep.isVisible()) {
    await page.keyboard.press('Escape');
    await expect(prep).toBeHidden();
  }
  const strip = page.locator('[data-moment]');
  await expect(strip).toHaveAttribute('data-moment', 'evening');
  // the offer comes only when the evening questions are answered
  await expect(page.locator('[data-moment-remind]')).toHaveCount(0);
  await strip.getByRole('group').getByRole('button').nth(3).click(); // mood: «Gut»
  await expect(strip.locator('[data-moment-done] li')).toHaveCount(1);
  await unfoldMoment(page); // phone: after the first answer the next question is the thin line
  await strip.getByRole('group').getByRole('button').nth(3).click(); // satisfaction
  await expect(strip.locator('[data-moment-thanks]')).toBeVisible();
  const offer = page.locator('[data-moment-remind]');
  await expect(offer).toContainText('jeden Abend um 20:30');
  await shot(page, info, 'frage-moment-erinnerung');
  await offer.locator('[data-moment-remind-no]').click();
  await expect(offer).toHaveCount(0);
  const rec = (await read(page, 'settings')).find((r) => r.key === 'momentRemind');
  expect(rec.value.no).toBe(D0);
});
