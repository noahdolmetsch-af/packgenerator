// Bereich: Velos und Pflege
// «Pflege nach der Fahrt» (Noah 06.12.2026 «1a 2a 3a 4a 5a»), German UI, phone 390 and desktop 1440, fictional data
// (sn4plus-fixture.js, clock Friday 9 October 2026) plus one made-up tour of 120 km three days ago:
// a) the tour page says «Danach fürs Velo» with «Lang»; «Es war schmutzig» adds «Schmutzig» and takes it back again;
// b) «Gemacht: Velo gepflegt» writes a service of the chain and a wash after a dirty ride, the line says the chain is cared for,
//    Undo in the message takes both back;
// c) an old tour shows no line; the limit «lang» can be changed (200 km: the tour of 120 km plus another ride of 42 km that day is no longer long).
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { sn4plusData, P, D0, day } from './sn4plus-fixture.js';
import { importAndSettle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
const key = (k) => `#/tour/${encodeURIComponent(k)}`;
const DANACH = `${P}danach`;
const HERBST = `${P}herbst`;
const ALT = `${P}alt`;
const table = (page, name) =>
  page.evaluate(
    (n) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const all = req.result.transaction(n).objectStore(n).getAll();
          all.onsuccess = () => {
            req.result.close();
            resolve(all.result);
          };
          all.onerror = () => reject(all.error);
        };
      }),
    name,
  );

function data() {
  const d = sn4plusData();
  const T0 = d.tables;
  const herbst = T0.trips.find((x) => x.id === HERBST);
  T0.trips.push({ domain: 'bikepacking', bikeId: herbst.bikeId, bike: herbst.bike, setup: herbst.setup, ready: [], createdAt: `${day(-20)}T08:00:00.000Z`, id: DANACH, title: 'Danach Jura', startDate: day(-3), days: 1, entries: herbst.entries.slice(0, 6), status: 'done', route: { km: 120 } });
  // an old tour: a long ride a month ago, far outside the two weeks
  T0.trips.push({ domain: 'bikepacking', bikeId: herbst.bikeId, bike: herbst.bike, setup: herbst.setup, ready: [], createdAt: `${day(-40)}T08:00:00.000Z`, id: ALT, title: 'Alte Runde', startDate: day(-30), days: 1, entries: herbst.entries.slice(0, 6), status: 'done', route: { km: 150 } });
  T0.kmBook = [
    ...(T0.kmBook ?? []),
    { id: `${P}kma`, bikeId: herbst.bikeId, date: day(-30), time: null, km: 150, kind: 'ride', source: 'fit', name: 'Alte Runde', device: '', serial: null, profile: '', sensors: [], gear: '', stravaId: null, by: 'user', sure: 'user', state: 'counted', reason: null, note: '', importId: null, inclusive: false, span: null, tripId: ALT, at: `${day(-30)}T18:00:00.000Z` },
    { id: `${P}kmd`, bikeId: herbst.bikeId, date: day(-3), time: null, km: 120, kind: 'ride', source: 'fit', name: 'Danach Jura', device: '', serial: null, profile: '', sensors: [], gear: '', stravaId: null, by: 'user', sure: 'user', state: 'counted', reason: null, note: '', importId: null, inclusive: false, span: null, tripId: DANACH, at: `${day(-3)}T18:00:00.000Z` },
  ];
  return { d, bikeId: herbst.bikeId };
}

async function start(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/danach-${info.testId}.json`;
  const { d, bikeId } = data();
  writeFileSync(file, JSON.stringify(d));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  await importAndSettle(page, file);
  return { errors, bikeId };
}

test('a) a long tour says «Lang»; «Es war schmutzig» adds «Schmutzig» and takes it back', async ({ page, context }, info) => {
  const { errors } = await start(page, context, info);
  await page.goto(`./${key(`t:${DANACH}`)}`);
  const line = page.locator('[data-after-ride]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(T('For the bike afterwards'));
  await expect(line.locator('[data-after-reason="long"]')).toHaveText(T('Long: oil the chain, take a short look at tyres and bolts.'));
  await expect(line.locator('[data-after-reason="dirty"]')).toHaveCount(0);
  const dirty = line.locator('[data-after-dirty]');
  await expect(dirty).toHaveAttribute('aria-pressed', 'false');
  await dirty.click();
  await expect(line.locator('[data-after-reason="dirty"]')).toHaveText(T('Dirty: wash the bike, clean and oil the chain.'));
  await expect(dirty).toHaveAttribute('aria-pressed', 'true');
  await dirty.click();
  await expect(line.locator('[data-after-reason="dirty"]')).toHaveCount(0);
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('b) «Gemacht» writes the chain service and a wash after a dirty ride; Undo takes both back', async ({ page, context }, info) => {
  const { errors, bikeId } = await start(page, context, info);
  await page.goto(`./${key(`t:${DANACH}`)}`);
  const line = page.locator('[data-after-ride]');
  await line.locator('[data-after-dirty]').click();
  await expect(line.locator('[data-after-reason="dirty"]')).toBeVisible();
  await line.locator('[data-after-done]').click();
  await expect(line.locator('[data-after-cared]')).toHaveText(T('The chain has been cared for since this ride.'));
  await expect(line.locator('[data-after-done]')).toHaveCount(0);
  const chain = async () => ((await table(page, 'bikes')).find((b) => b.id === bikeId)?.parts ?? []).find((p) => p.key === 'chain')?.history ?? [];
  await expect.poll(async () => (await chain()).filter((h) => h.date === day(0) && h.action === 'service').length).toBe(1);
  expect(((await table(page, 'bikes')).find((b) => b.id === bikeId)?.washes ?? []).filter((w) => w.date === day(0)).length).toBe(1);
  // Undo in the message takes the care and the wash back
  await page.locator('.rtoast').getByRole('button', { name: T('Undo') }).click();
  await expect.poll(async () => (await chain()).filter((h) => h.date === day(0) && h.action === 'service').length).toBe(0);
  expect(((await table(page, 'bikes')).find((b) => b.id === bikeId)?.washes ?? []).filter((w) => w.date === day(0)).length).toBe(0);
  await expect(line.locator('[data-after-reason="long"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('c) an old tour shows no line; the limit «lang» can be changed', async ({ page, context }, info) => {
  const { errors, bikeId } = await start(page, context, info);
  await page.goto(`./${key(`t:${ALT}`)}`);
  await expect(page.locator('main')).toContainText('Alte Runde');
  await expect(page.locator('main')).toContainText('150');
  await expect(page.locator('[data-after-ride]')).toHaveCount(0);
  await page.goto(`./#/bikes?tab=care&view=wear&bike=${encodeURIComponent(bikeId)}`);
  // «Verschleiss ruhiger» (01.01.2027): the reminder settings sit in the closed line «Mehr zum Verschleiss»
  await page.locator('[data-morefold="wear-more"] summary').click();
  const pref = page.locator('[data-pref-long]');
  await expect(pref).toBeVisible();
  await pref.locator('input').first().fill('200');
  await pref.locator('input').first().blur();
  await expect.poll(async () => (await table(page, 'settings')).find((s) => s.key === 'griff.prefs')?.value?.longKm).toBe(200);
  await page.goto(`./${key(`t:${DANACH}`)}`);
  await expect(page.locator('[data-after-ride]')).toBeVisible();
  await expect(page.locator('[data-after-reason]')).toHaveCount(0);
  await expect(page.locator('[data-after-none]')).toHaveText(T('Dry and short: nothing needed.'));
  expect(errors).toEqual([]);
});
