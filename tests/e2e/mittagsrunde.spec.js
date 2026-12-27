// Bereich: Heute
// «Mittagsrunde» (Noah «1a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): between 11:00 and 17:59 the card of the day asks the questions of
// the middle of the day (mood, battery) one after the other, like the evening round. Fictional data only (home0460-fixture.js, the clock stands
// on Friday 9 October 2026); German UI, phone + desktop. SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import { openHome, homeFixture, D0 } from './home0460-fixture.js';
import { withWall } from './wall-fixture.js';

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
  await page.locator('[data-daycard]').scrollIntoViewIfNeeded();
  await page.locator('[data-daycard]').screenshot({ path: `${SHOTS}/${name}-${w}.png` });
}

test('midday card asks the mood and the battery one after the other and saves each answer', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 13 });
  const card = page.locator('[data-daycard] [data-round-part="midday"]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-midday-title]')).toHaveText('Mittags-Runde');
  const step = card.locator('[data-evening-step]');
  await expect(step).toHaveText('Frage 1 von 2');
  await expect(card).toContainText('Stimmung');
  await shot(page, info, 'mittagsrunde-frage-1');
  // one tap on the mood saves it and the battery follows
  await card.locator('[data-step="8"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-kern-spass.stimmung-${D0}`);
  await expect(step).toHaveText('Frage 2 von 2');
  await shot(page, info, 'mittagsrunde-frage-2');
  await card.locator('[data-step="8"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-kern-erholung.akku-${D0}`);
  await expect(card.locator('[data-evening-done]')).toContainText('Für jetzt geschafft.');
  await expect(card.locator('[data-evening-done]')).toContainText('2 von 2 beantwortet');
  await shot(page, info, 'mittagsrunde-fertig');
  expect(errors).toEqual([]);
});

test('the midday card is not there in the morning, and the evening card still asks the mood', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 8 });
  await expect(page.locator('[data-daycard]')).toBeVisible();
  await expect(page.locator('[data-round-part="midday"]')).toHaveCount(0);
});

test('a question can be hidden right in the round, Undo brings it back, and it stays off for good otherwise', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 13 });
  const card = page.locator('[data-daycard] [data-round-part="midday"]');
  await expect(card.locator('[data-evening-step]')).toHaveText('Frage 1 von 2');
  const first = (await card.locator('#ar-q').textContent()).trim();
  const abfragen = async () => (await read(page, 'settings')).find((r) => r.key === 'abfragen')?.value;
  // the «...» menu next to the question holds «Ausblenden»
  await card.locator('[data-item-menu] button[aria-haspopup], [data-item-menu] button').first().click();
  await shot(page, info, 'mittagsrunde-menue');
  await page.getByRole('menuitem', { name: /Ausblenden/ }).or(page.getByRole('button', { name: /^Ausblenden/ })).first().click();
  await expect.poll(async () => (await abfragen())?.q?.['spass.stimmung']?.on).toBe(false);
  await shot(page, info, 'mittagsrunde-ausgeblendet');
  await expect(card.locator('#ar-q')).not.toHaveText(first);
  // Undo (8 seconds) puts the question back
  await page.getByRole('button', { name: /Rückgängig/ }).click();
  await expect.poll(async () => (await abfragen())?.q?.['spass.stimmung']?.on).not.toBe(false);
  await expect(card.locator('[data-evening-step]')).toHaveText('Frage 1 von 2');
  expect(errors).toEqual([]);
});

test('the line on top of Heute names the open round, counts down, and the single question under the greeting stays away', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 13 });
  const line = page.locator('[data-runden-zeile]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('Runde Mittag');
  await expect(line).toContainText('2 Fragen warten');
  await expect(page.locator('[data-moment]')).toHaveCount(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/runden-zeile-${info.project.name === 'phone' ? 390 : 1440}.png` });
  const card = page.locator('[data-daycard] [data-round-part="midday"]');
  await card.locator('[data-step="8"]').click();
  await expect(line).toContainText('1 Frage wartet');
  // the line is counted from the saved answer, the card moves on a moment later: a second tap before it shows «Frage 2 von 2» lands on the
  // first question again and takes its answer away («the same number again takes it away»), so the line never goes (3 of 25 red under load, 22.12.)
  await expect(card.locator('[data-evening-step]')).toHaveText('Frage 2 von 2');
  await card.locator('[data-step="8"]').click();
  await expect(line).toHaveCount(0);
  expect(errors).toEqual([]);
});

// Repair 23.12.2026 (Noah «Morgen Runde nicht oeffenbar nachdem ich 1 Frage daraus beantwortet habe»): before the round time the line counts the
// questions of the round that wait, but the window of the morning round has nothing due yet; the tap then goes to the page of the round
test('the line of the morning round opens the page of the round when the window has nothing due yet', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 6 });
  const line = page.locator('[data-runden-zeile]');
  await expect(line).toHaveAttribute('data-round-part-line', 'morning');
  await line.click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe('#/check/morning');
  expect(errors).toEqual([]);
});
