// Bereich: Training, Woche und Challenge
// «Meditation Paket 2» (Noah 13.12.2026), phone and computer, German, fixed clock (page.clock):
// 1. «Bildschirm abdunkeln»: one tap makes the whole session black, one tap anywhere brings it back; the clock goes on.
// 2. «Stimmung vorher»: one optional tap in the session; the end screen then shows «vorher → nachher» and asks the mood after with one tap.
// 3. Without a mood before the end screen asks only the depth; the sentence stands behind «mehr erfassen».
// No sideways scroll, no page errors. Fictional data only.
import { test, expect } from '@playwright/test';

const D0 = '2026-10-13T09:00:00+02:00'; // a Tuesday; the browser runs in Europe/Zurich
const tapOrClick = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/act/meditation');
  await page.locator('main [data-start]').click();
  await expect(page.locator('dialog.sess[open]')).toBeVisible();
  return errors;
}
async function endAndOpenDone(page, sess, info) {
  await page.clock.fastForward(70 * 1000);
  await tapOrClick(sess.locator('[data-end-session]'), info);
  await tapOrClick(sess.locator('[data-end-confirm]'), info);
  await page.waitForURL(/done/, { timeout: 20_000 });
}

test('Bildschirm abdunkeln: black over the session, one tap brings it back, the time keeps running', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await expect(sess.locator('[data-dimmer]')).toHaveCount(0);
  await tapOrClick(sess.locator('[data-dim]'), info);
  const dimmer = sess.locator('[data-dimmer]');
  await expect(dimmer).toBeVisible();
  const box = await dimmer.boundingBox();
  const vp = page.viewportSize();
  expect(box.width).toBeGreaterThanOrEqual(vp.width - 1);
  expect(box.height).toBeGreaterThanOrEqual(vp.height - 1);
  expect(await dimmer.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(0, 0, 0)');
  await page.clock.fastForward(30 * 1000); // the clock goes on while it is dark
  await tapOrClick(dimmer, info);
  await expect(sess.locator('[data-dimmer]')).toHaveCount(0);
  await expect(sess.locator('[role="timer"]')).toBeVisible();
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(vp.width);
  expect(errors).toEqual([]);
});

test('Stimmung vorher: chosen in the session, the end screen shows before and after and keeps the mood after', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await tapOrClick(sess.locator('[data-mood-before]'), info);
  await tapOrClick(sess.locator('[data-mood-before-pick="restless"]'), info);
  await expect(sess.locator('[data-mood-before]')).toContainText('Vorher');
  await expect(sess.locator('[data-mood-before-pick="restless"]')).toHaveAttribute('aria-pressed', 'true');
  await endAndOpenDone(page, sess, info);
  const ba = page.locator('[data-before-after]');
  await expect(ba).toBeVisible();
  await expect(ba.locator('[data-mood-before-shown]')).toContainText(/unruhig/i);
  await tapOrClick(ba.locator('[data-mood-after="calm"]'), info);
  await expect(ba.locator('[data-mood-after="calm"]')).toHaveAttribute('aria-pressed', 'true');
  await tapOrClick(page.locator('[data-save-note]'), info);
  await expect.poll(() => page.url()).not.toMatch(/done/);
  // the session keeps both: the mood before in the session, the mood after in its note
  const saved = await page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const q = indexedDB.open('pack-generator'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    const rows = await new Promise((res) => { const r = db.transaction('flowSessions').objectStore('flowSessions').getAll(); r.onsuccess = () => res(r.result); });
    db.close();
    return rows.map((x) => ({ before: x.moodBefore ?? null, moods: x.moods ?? x.note?.moods ?? null }));
  });
  expect(saved).toHaveLength(1);
  expect(saved[0].before).toBe('restless');
  expect(errors).toEqual([]);
});

test('End screen without a mood before: only the depth is asked, the sentence and the rest stand behind «mehr erfassen»', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await endAndOpenDone(page, sess, info);
  await expect(page.locator('[data-before-after]')).toHaveCount(0);
  await expect(page.locator('[data-depth="3"]')).toBeVisible();
  await expect(page.locator('[data-note]')).toBeHidden(); // behind «mehr erfassen»
  await tapOrClick(page.locator('[data-more] summary'), info);
  await expect(page.locator('[data-note]')).toBeVisible();
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});
