// Bereich: Gipfelbuch und Rückblick
// «Hast du alles gebraucht?» (Noah «1a 2a» 19.12.2026, docs/decisions/alles-gebraucht-frage.md): the debrief asks once whether
// everything was used, shows a tile per item (photo or category symbol), a tap marks «not used», and only an answer counts.
// German UI, fictional data (sn2x-fixture.js), clock Friday 9 Oct 2026.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn2xData, P, D0 } from './sn2x-fixture.js';
import { openData, settle } from './settle.js';

const DATA = sn2xData();
const ABEND = `${P}abend`; // a past day ride without a saved debrief (9 entries)

async function start(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/alles-gebraucht-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(DATA));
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
const debriefOf = (page, tripId) =>
  page.evaluate(
    (id) =>
      new Promise((ok, no) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => no(r.error);
        r.onsuccess = () => {
          const q = r.result.transaction('debriefs').objectStore('debriefs').get(id);
          q.onsuccess = () => (r.result.close(), ok(q.result ?? null));
        };
      }),
    tripId,
  );
const setPhoto = (page, id) =>
  page.evaluate(
    (itemId) =>
      new Promise((ok, no) => {
        const c = document.createElement('canvas');
        c.width = 120;
        c.height = 120;
        const x = c.getContext('2d');
        x.fillStyle = 'hsl(200 60% 50%)';
        x.fillRect(0, 0, 120, 120);
        const photo = c.toDataURL('image/jpeg', 0.8);
        const r = indexedDB.open('pack-generator');
        r.onerror = () => no(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('items', 'readwrite');
          const st = tx.objectStore('items');
          const g = st.get(itemId);
          g.onsuccess = () => st.put({ ...g.result, photo });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => no(tx.error);
        };
      }),
    id,
  );

test('the debrief asks once, shows a tile per item and keeps the answer', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await setPhoto(page, 'EL02');
  await page.goto(`./#/debrief/${encodeURIComponent(ABEND)}`);
  const sec = page.locator('section.unneeded');
  const ask = sec.locator('[data-gear-ask]');
  await expect(ask).toBeVisible();
  await expect(ask).toContainText('Hast du alles gebraucht?');
  await expect(sec.getByRole('status')).toHaveText('Noch nicht beantwortet: Diese Tour zählt nicht für das, was du brauchst.');

  // a tile per item: the photo where there is one, the category symbol otherwise
  const tiles = sec.locator('button.chip.tile');
  await expect(tiles).toHaveCount(9);
  await expect(sec.locator('[data-gear-tile="EL02"] img')).toHaveCount(1);
  await expect(sec.locator('[data-gear-tile="RA01"] img')).toHaveCount(0);
  await expect(sec.locator('[data-gear-tile="RA01"] svg').first()).toBeVisible();

  // «Ja, alles»: pressed, the trip counts, kept in the debrief
  await ask.locator('[data-gear-answer="all"]').click();
  await expect(ask.locator('[data-gear-answer="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(sec.getByRole('status')).toHaveText('Alles gebraucht. Die App lernt das fürs nächste Mal.');
  await expect.poll(async () => (await debriefOf(page, ABEND))?.gearAnswer).toBe('all');

  // a tap on a tile is the answer «Nein, ich tippe an»
  const pb = sec.locator('[data-gear-tile="EL02"]');
  await pb.click();
  await expect(pb).toHaveAttribute('aria-pressed', 'true');
  await expect(ask.locator('[data-gear-answer="tapped"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(sec.getByRole('status')).toContainText('1 nicht gebraucht');
  await expect.poll(async () => {
    const d = await debriefOf(page, ABEND);
    return [d?.gearAnswer, d?.items?.EL02];
  }).toEqual(['tapped', 'unused']);

  // «Ja, alles» again takes the mark back and offers Undo
  await ask.locator('[data-gear-answer="all"]').click();
  await expect(pb).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => {
    const d = await debriefOf(page, ABEND);
    return [d?.gearAnswer, d?.items?.EL02 ?? null];
  }).toEqual(['all', null]);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(pb).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => {
    const d = await debriefOf(page, ABEND);
    return [d?.gearAnswer, d?.items?.EL02];
  }).toEqual(['tapped', 'unused']);

  // the page keeps its width at every size
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});
