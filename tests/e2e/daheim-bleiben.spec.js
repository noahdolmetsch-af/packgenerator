// Bereich: Gipfelbuch und Rückblick
// «Darf das zu Hause bleiben?» (Noah «3a 4a 5a» 19.12.2026, docs/decisions/daheim-bleiben.md): after 3 answered trips in a row
// without use the debrief asks under the tiles, with «Bleibt zu Hause», «Nur über Nacht» (or «Unter n °C») and «Bleibt dabei»;
// an answer is written at once, «Rückgängig» takes it back, the last line leads to Material › «Bleibt zu Hause».
// German UI, fictional data (sn2x-fixture.js, two earlier trips answered with the power bank unused), clock Friday 9 Oct 2026.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn2xData, P, D0 } from './sn2x-fixture.js';
import { openData, settle } from './settle.js';

const ABEND = `${P}abend`; // a past day ride without a saved debrief; the power bank EL02 is on it
function data() {
  const d = sn2xData();
  for (const id of ['herbst', 'see2']) {
    const x = d.tables.debriefs.find((b) => b.tripId === `${P}${id}`);
    x.items = { ...x.items, EL02: 'unused' };
    x.gearAnswer = 'tapped';
  }
  return d;
}

async function start(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/daheim-bleiben-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(data()));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  return errors;
}
const itemOf = (page, id) =>
  page.evaluate(
    (itemId) =>
      new Promise((ok, no) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => no(r.error);
        r.onsuccess = () => {
          const q = r.result.transaction('items').objectStore('items').get(itemId);
          q.onsuccess = () => (r.result.close(), ok(q.result ?? null));
        };
      }),
    id,
  );

test('the debrief asks after the third trip without use and every answer can be taken back', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const plain = (i) => ({ ...i, updatedAt: null });
  const orig = plain(await itemOf(page, 'EL02'));
  const same = async () => JSON.stringify(plain(await itemOf(page, 'EL02'))) === JSON.stringify(orig);
  await page.goto(`./#/debrief/${encodeURIComponent(ABEND)}`);
  const sec = page.locator('section.unneeded');
  await expect(sec.locator('[data-home-ask]')).toHaveCount(0);

  // the third time without use asks
  await sec.locator('[data-gear-tile="EL02"]').click();
  const card = sec.locator('[data-home-ask]');
  await expect(card).toBeVisible();
  await expect(card.locator('h3')).toHaveText('Darf das zu Hause bleiben?');
  const row = card.locator('[data-home-row="EL02"]');
  await expect(row).toContainText('3-mal in Folge dabei und nie gebraucht');
  await expect(row.locator('[data-home-answer]')).toHaveCount(3);
  // never about tools
  await sec.locator('[data-gear-tile="TO01"]').click();
  await expect(card.locator('[data-home-row="TO01"]')).toHaveCount(0);

  // «Bleibt zu Hause»: written at once, the head says «Leichter geworden», Undo takes it back
  await row.locator('[data-home-answer="home"]').click();
  await expect(row).toContainText('bleibt zu Hause');
  await expect(card.locator('h3')).toHaveText('Leichter geworden');
  await expect(card.locator('[data-home-total]')).toContainText('Bleibt jetzt zu Hause: 3 Teile');
  await expect.poll(async () => (await itemOf(page, 'EL02'))?.leaveHome).toBe(true);
  await row.locator('[data-home-undo]').click();
  await expect(row.locator('[data-home-answer]')).toHaveCount(3);
  await expect.poll(same).toBe(true);

  // «Nur über Nacht»: into the night blocks
  await row.locator('[data-home-answer="night"]').click();
  await expect(row).toContainText('nur noch über Nacht');
  await expect.poll(async () => (await itemOf(page, 'EL02'))?.sets).toEqual(expect.arrayContaining(['bivy', 'hotel']));
  await expect.poll(async () => (await itemOf(page, 'EL02'))?.sets?.includes('standard')).toBe(false);
  await row.locator('[data-home-undo]').click();
  await expect.poll(same).toBe(true);

  // «Bleibt dabei»: only the day
  await row.locator('[data-home-answer="keep"]').click();
  await expect(row).toContainText('bleibt dabei');
  await expect.poll(async () => (await itemOf(page, 'EL02'))?.keepAlong).toBe('2026-10-06');
  await row.locator('[data-home-undo]').click();
  await expect.poll(same).toBe(true);

  // the last line leads to the view «Bleibt zu Hause»
  await row.locator('[data-home-answer="home"]').click();
  await card.locator('[data-home-total] a').click();
  await expect(page).toHaveURL(/#\/gear\?view=home/);
  await expect(page.locator('main')).toContainText('Power bank 10000 mAh');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});
