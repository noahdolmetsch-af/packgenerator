// Bereich: Auswerten und Analyse
// «Nicht gefahren» in Auswerten › Verlauf (Noah «1a 2a 3a 4a» 29.12.2026), German UI, phone 390 and desktop 1440,
// fictional data (sn4plus-fixture.js, clock Friday 9 October 2026):
// a) the closed line counts the cancelled tours of the shown period (not a future one, not a tidied test tour) and, from three
//    answers on, names the reason that came up most often; nothing shows while no tour was cancelled;
// b) a tap opens the list; a tour without a reason has «Warum nicht?»: one tap on a reason notes it (with Undo), the same one again takes it away.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { sn4plusData, P, D0, day } from './sn4plus-fixture.js';
import { importAndSettle } from './settle.js';

const SHOTS = '/tmp/claude-0/sn-shots/nicht-gefahren';
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const shot = async (page, info, name, el = null) => {
  if (el) await el.evaluate((n) => { n.scrollIntoView({ block: 'center' }); n.style.outline = '3px solid #d9822b'; n.style.outlineOffset = '2px'; });
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

function data(cancelled) {
  const d = sn4plusData();
  const T0 = d.tables;
  const herbst = T0.trips.find((x) => x.id === `${P}herbst`);
  const base = { domain: 'bikepacking', bikeId: herbst.bikeId, bike: herbst.bike, setup: herbst.setup, ready: [], days: 1, entries: herbst.entries.slice(0, 4), skipped: true, createdAt: `${day(-40)}T08:00:00.000Z` };
  const w = (reason) => ({ changeWhy: { kind: 'skipped', reason } });
  if (cancelled) {
    T0.trips.push(
      { ...base, id: `${P}ng-1`, title: 'Napf Runde', startDate: day(-3), ...w('weather') },
      { ...base, id: `${P}ng-2`, title: 'Seetal Tour', startDate: day(-9), ...w('weather') },
      { ...base, id: `${P}ng-3`, title: 'Hörnli Abend', startDate: day(-15), ...w('time') },
      { ...base, id: `${P}ng-4`, title: 'Albis Rast', startDate: day(-22) },
      // not counted: a tour that lies ahead, one without a start day, an old test tour that «Aufräumen» put away, and one before the period
      { ...base, id: `${P}ng-zukunft`, title: 'Kommt noch', startDate: day(4) },
      { ...base, id: `${P}ng-ohne`, title: 'Ohne Tag', startDate: '' },
      { ...base, id: `${P}ng-test`, title: 'Alte Testtour', startDate: day(-12), tidiedAt: `${day(-30)}T20:32:33`, archivedAt: `${day(-30)}T20:32:33` },
      { ...base, id: `${P}ng-alt`, title: 'Weit zurück', startDate: day(-200) },
    );
  }
  return d;
}

async function start(page, context, info, cancelled = true) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/nicht-gefahren-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(data(cancelled)));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
    localStorage.setItem('auswerten.verlauf.span', 'm3');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/auswerten/verlauf');
  return errors;
}

test('a) one closed line counts the cancelled tours of the period and names the most common reason', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const box = page.locator('[data-nicht-gefahren]');
  await expect(box).toBeVisible();
  await expect(box.locator('[data-ng-count]')).toHaveText(T('{n} tours not ridden', { n: '4' }));
  await expect(box.locator('[data-ng-top]')).toHaveText(T('Most often: {reason} ({a} of {b} answers)', { reason: T('Weather|reason'), a: '2', b: '3' }));
  // closed: the list is not shown yet
  await expect(box.locator('[data-ng-row]').first()).toBeHidden();
  await shot(page, info, 'N1-zeile-zu', box);
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('b) the list opens, «Warum nicht?» notes a reason with Undo, the same reason again takes it away', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const box = page.locator('[data-nicht-gefahren]');
  await box.locator('summary').click();
  const rows = box.locator('[data-ng-row]');
  await expect(rows).toHaveCount(4);
  // newest first; not the future tour, the tour without a day, the tidied test tour or the old one
  await expect(rows.first()).toContainText('Napf Runde');
  await expect(rows.last()).toContainText('Albis Rast');
  await expect(box).not.toContainText('Kommt noch');
  await expect(box).not.toContainText('Alte Testtour');
  await expect(box).not.toContainText('Weit zurück');
  await expect(rows.first().locator('[data-ng-why]')).toHaveText(T('Weather|reason'));
  const open = rows.last().locator('[data-ng-why]');
  await expect(open).toHaveText(T('Why not?'));
  await open.click();
  await shot(page, info, 'N2-liste-offen', box);
  await rows.last().locator('[data-ng-pick="legs"]').click();
  await expect(rows.last().locator('[data-ng-why]')).toHaveText(T('Tired legs|reason'));
  await expect(page.getByText(T('Noted: {reason}', { reason: T('Tired legs|reason') }))).toBeVisible();
  // four answers now: weather twice is still the most common
  await expect(box.locator('[data-ng-top]')).toContainText(T('Weather|reason'));
  // the same reason again takes it away
  await rows.last().locator('[data-ng-why]').click();
  await rows.last().locator('[data-ng-pick="legs"]').click();
  await expect(rows.last().locator('[data-ng-why]')).toHaveText(T('Why not?'));
  // a row opens the calm page of the cancelled tour
  await rows.first().getByRole('link', { name: 'Napf Runde' }).click();
  await expect(page.locator('[data-skipped-tour]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('c) nothing shows while no tour was cancelled', async ({ page, context }, info) => {
  const errors = await start(page, context, info, false);
  await expect(page.locator('[data-page="auswerten-verlauf"]')).toBeVisible();
  await expect(page.locator('[data-nicht-gefahren]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
