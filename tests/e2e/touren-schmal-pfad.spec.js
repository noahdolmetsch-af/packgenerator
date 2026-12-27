// Bereich: Touren
// Impeccable-Test «Touren» 24.12.2026: (1) bei 320 px ragt die Zeile «Sortieren» auf den Tourenvorschlägen nicht über den Rand;
// (2) auf «Was war dabei» am Handy bleiben «Touren» und das eigene Wort der Seite ganz, nur der lange Tourname vorne kürzt sich mit «…».
// German UI, fictional data (sn2x-fixture.js), clock Friday 9 Oct 2026, no network.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn2xData, D0, SEE } from './sn2x-fixture.js';
import { openData, settle, ready } from './settle.js';

async function prepare(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
}

test.describe('320 px', () => {
  test.use({ viewport: { width: 320, height: 700 } });
  test('Tourenvorschläge: die Zeile «Sortieren» liegt ganz im Bild und die Seite schiebt nicht seitwärts', async ({ page, context }) => {
    await prepare(page, context);
    await page.goto('./#/trips/vorschlaege');
    await ready(page);
    const sort = page.locator('[data-vs-sort]');
    await expect(sort).toBeVisible();
    const box = await sort.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320 + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});

test.describe('390 px', () => {
  test.use({ viewport: { width: 390, height: 800 } });
  test('Was war dabei: «Touren» und «Was war dabei» bleiben ganz, der lange Tourname kürzt sich zuerst', async ({ page, context }, info) => {
    await prepare(page, context);
    const data = sn2xData();
    data.tables.trips.find((x) => x.id === SEE).title = 'Seerunde mit sehr langem Namen rund um den ganzen Zürichsee';
    mkdirSync(info.project.outputDir, { recursive: true });
    const file = `${info.project.outputDir}/schmal-pfad-${info.testId}.json`;
    writeFileSync(file, JSON.stringify(data));
    await page.goto('./');
    const panel = await openData(page);
    await panel.getByLabel('Backup importieren').setInputFiles(file);
    await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
    await settle(page);
    await page.goto(`./#/dabei/${encodeURIComponent(SEE)}`);
    const nav = page.locator('[data-dabei] nav[data-pfadzeile]');
    await expect(nav).toBeVisible();
    const cut = await nav.evaluate((el) => {
      // the real width of the text against the width of its box (scrollWidth rounds, a hair of ellipsis would slip through)
      const clipped = (e) => {
        const r = document.createRange();
        r.selectNodeContents(e);
        return r.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.01;
      };
      const mid = el.querySelector('a.mid > span');
      return { first: clipped(el.querySelector('a.first > span')), here: clipped(el.querySelector('.here')), mid: mid ? clipped(mid) : null, navOver: el.scrollWidth > el.clientWidth + 1 };
    });
    expect(cut.first).toBe(false);
    expect(cut.here).toBe(false);
    expect(cut.mid).toBe(true); // the long trip name is the one that shortens
    expect(cut.navOver).toBe(false);
  });
});
