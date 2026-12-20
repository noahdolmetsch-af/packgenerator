// Bereich: Wi gaht's und Fragen
// «Und gestern Abend?» und die Knöpfe in der Morgen-Mitteilung (Noah «1-5a» 19.12.2026, Frage 2a, Thread «Lücken in meinen Daten erfassen»):
// in the morning the strip on Heute asks the evening questions of yesterday that stayed open, for yesterday; a tap on «Gut» in the morning
// message waits in a small inbox and becomes the battery of the day when the app opens. Fictional data only (home0460-fixture.js, Friday 9 October 2026).
import { test, expect } from './clock.js';
import { openHome, homeFixture, D0, day } from './home0460-fixture.js';
import { unfoldMoment } from './runde-fixture.js';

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
const answer = (qid, d, value) => ({ id: `test_data_gtp_${qid}-${d}`, qid, area: qid.split('.')[0], day: d, at: `${d}T21:00`, slot: null, kind: 'scale', value, note: null, unit: null, src: 'hand' });
const withEvenings = () => {
  const d = homeFixture();
  d.tables.abAnswers = [answer('spass.stimmung', day(-3), 6), answer('erreicht.zufrieden', day(-3), 7)];
  return d;
};

test('morning: after sleep and battery the strip asks yesterday evening, saved for yesterday; Nicht jetzt puts the rest away', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { stripOnly: true, data: withEvenings(), hour: 9 });
  const strip = page.locator('section[data-moment]');
  await expect(strip).toHaveAttribute('data-moment', 'morning');
  await strip.locator('[data-step="8"]').click();
  await unfoldMoment(page);
  await strip.locator('[data-step="6"]').click();
  const ga = strip.locator('[data-gestern="open"]');
  await expect(ga).toContainText('Und gestern Abend?');
  await expect(strip.locator('[data-moment-thanks]')).toHaveCount(0); // the thanks wait until yesterday is answered or put away
  await ga.locator('[data-step="6"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-gestern-spass.stimmung-${day(-1)}`);
  const row = (await read(page, 'abAnswers')).find((r) => r.id === `ab-gestern-spass.stimmung-${day(-1)}`);
  expect(row).toMatchObject({ day: day(-1), value: 6, at: null });
  // the mood also lands in yesterday's daily check (the rings and the analyses read it)
  await expect.poll(async () => (await read(page, 'flowChecks')).find((c) => c.day === day(-1))?.mood).toBe(6);
  await expect(strip.locator('[data-gestern-done] li')).toContainText('Stimmung gestern Abend: 6');
  // the second question: put away for today
  await strip.locator('[data-gestern-not]').click();
  await expect(strip.locator('[data-gestern="open"]')).toHaveCount(0);
  await expect(strip.locator('[data-moment-thanks]')).toBeVisible();
  expect((await read(page, 'abAnswers')).some((r) => r.qid === 'erreicht.zufrieden' && r.day === day(-1))).toBe(false);
  expect(errors).toEqual([]);
});

test('a tap on Gut in the morning message waits in the inbox and becomes the battery of the day', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { stripOnly: true, data: homeFixture(), hour: 9 });
  // what the worker (public/push-sw.js) writes after a tap on «Gut»
  await page.evaluate(
    (at) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pg-inbox', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('answers', { keyPath: 'id' });
        r.onsuccess = () => {
          const tx = r.result.transaction('answers', 'readwrite');
          tx.objectStore('answers').put({ id: `akku-${at.slice(0, 10)}`, qid: 'erholung.akku', value: 7, at });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    `${D0}T07:46`,
  );
  await page.reload();
  await expect.poll(async () => (await read(page, 'abAnswers')).find((r) => r.id === `ab-kern-erholung.akku-${D0}`)?.value, { timeout: 15_000 }).toBe(7);
  // the strip shows it as answered, the inbox is empty again
  await unfoldMoment(page);
  await expect(page.locator('section[data-moment] [data-moment-done]')).toContainText('Akku 7');
  const left = await page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('pg-inbox', 1);
        r.onsuccess = () => {
          const q = r.result.transaction('answers').objectStore('answers').count();
          q.onsuccess = () => (r.result.close(), ok(q.result));
        };
      }),
  );
  expect(left).toBe(0);
  expect(errors).toEqual([]);
});
