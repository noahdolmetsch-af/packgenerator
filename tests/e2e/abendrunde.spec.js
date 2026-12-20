// Bereich: Heute
// «Abend-Runde in der Tageskarte» (Noah «1-5a» 11.12.2026, Thread «Wi gaht's + Datenanalyse»): from 18 o'clock the evening card asks the evening
// questions of «Wi gaht's?» one after the other, straight in the card; the strip «Frage am Abend» stays away while the card stands on Heute.
// Fictional data only (home0460-fixture.js, the clock stands on Friday 9 October 2026); German UI, phone + desktop.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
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
  const h = Number(process.env.SHOT_H || 0); // laptop 1440 x 800 for the pictures
  if (h && w === 1440) await page.setViewportSize({ width: 1440, height: h });
  await page.locator('[data-daycard]').scrollIntoViewIfNeeded();
  await page.locator('[data-daycard]').screenshot({ path: `${SHOTS}/${name}-${w}${h ? `x${h}` : ''}.png` }); // the whole card
}
async function away(page) {
  // the evening sheet «Bereit für morgen?» opens once at this hour and stands in front of the page: put it away first
  const prep = page.getByRole('dialog');
  await prep.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await prep.isVisible()) {
    await page.keyboard.press('Escape');
    await expect(prep).toBeHidden();
  }
}
// answer the open question of the card, whatever its kind (a question with a button «Weiter» needs it), and wait until the card has moved on
async function answerOne(card) {
  const step = card.locator('[data-evening-step]');
  const before = await step.textContent();
  const next = card.locator('[data-evening-next]');
  if (await card.locator('[data-quick-scale]').count()) await card.locator('[data-step="8"]').click();
  else {
    if (await card.locator('.ab-opt').count()) await card.locator('.ab-opt').first().click();
    else if (await card.locator('.ab-emo button').count()) await card.locator('.ab-emo button').first().click();
    else await card.locator('#ar-in').fill('2');
    if (await next.count()) {
      await expect(next).toBeEnabled();
      await next.click();
    }
  }
  await expect(card.locator('[data-evening-step]').or(card.locator('[data-evening-done]'))).not.toHaveText(before);
}

test('evening card asks the questions one after the other and saves each answer', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 19 });
  await away(page);
  const card = page.locator('[data-daycard] [data-evening-round]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-evening-state', 'open');
  // the card says «Abend-Runde», never «Morgen-Runde» (the bug between 18:00 and 20:30), and the strip is away: nothing is asked twice
  await expect(page.locator('[data-daycard]')).not.toContainText('Morgen-Runde');
  await expect(page.locator('[data-moment]')).toHaveCount(0);
  await expect(card.locator('[data-evening-page]')).toHaveAttribute('href', '#/check/evening');
  const step = card.locator('[data-evening-step]');
  await expect(step).toHaveText(/Frage 1 von \d+/);
  const total = Number((await step.textContent()).match(/von (\d+)/)[1]);
  expect(total).toBeGreaterThanOrEqual(4);
  await shot(page, info, 'abendrunde-frage-1');

  // 1. mood first: one tap saves it and the second question follows
  await card.locator('[data-step="8"]').click();
  await expect.poll(async () => (await read(page, 'abAnswers')).map((r) => r.id)).toContain(`ab-kern-spass.stimmung-${D0}`);
  await expect(step).toHaveText(new RegExp(`Frage 2 von ${total}`));
  // 2. skip the second: the third follows, the skipped one is not asked again today
  await card.locator('[data-evening-skip]').click();
  await expect(step).toHaveText(new RegExp(`Frage 3 von ${total}`));
  await shot(page, info, 'abendrunde-frage-3');
  // back goes to the one before and asks it again
  await card.locator('[data-evening-back]').click();
  await expect(step).toHaveText(new RegExp(`Frage 2 von ${total}`));
  await answerOne(card);
  await expect(step).toHaveText(new RegExp(`Frage 3 von ${total}`));

  // 3. answer the rest, whatever their kind: the end state says good night
  for (let i = 0; i < total; i++) {
    if (await card.locator('[data-evening-done]').count()) break;
    await answerOne(card);
  }
  await expect(card).toHaveAttribute('data-evening-state', 'done');
  await expect(card.locator('[data-evening-done]')).toContainText('Gute Nacht.');
  await expect(card.locator('[data-evening-done]')).toContainText(`von ${total} beantwortet`);
  await shot(page, info, 'abendrunde-fertig');
  // the answers are the same rows the strip and the window read
  const ids = (await read(page, 'abAnswers')).map((r) => r.id);
  expect(ids).toContain(`ab-kern-spass.stimmung-${D0}`);
  expect(ids.filter((id) => id.startsWith('ab-kern-') && id.endsWith(D0)).length).toBeGreaterThanOrEqual(total - 1);
  expect(errors).toEqual([]);
});

test('evening card: Not now puts the evening away, Ask the rest now brings it back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 19 });
  await away(page);
  const card = page.locator('[data-daycard] [data-evening-round]');
  await card.locator('[data-evening-not]').click();
  await expect(card).toHaveAttribute('data-evening-state', 'done');
  await expect(card.locator('[data-evening-done]')).toContainText('Heute Abend nicht gefragt.');
  await shot(page, info, 'abendrunde-nicht-jetzt');
  await page.reload();
  await expect(page.locator('[data-daycard] [data-evening-round]')).toHaveAttribute('data-evening-state', 'done');
  await page.locator('[data-evening-again]').click();
  await expect(page.locator('[data-daycard] [data-evening-round]')).toHaveAttribute('data-evening-state', 'open');
  expect(errors).toEqual([]);
});

test('morning: the card shows the morning round and the line on top stands for the strip', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 9 });
  await expect(page.locator('[data-daycard] [data-evening-round]')).toHaveCount(0);
  // «Runden-Zeile» (Noah «3a» 20.12.2026): while the morning round is open the line on top stands in place of the single question
  await expect(page.locator('[data-runden-zeile]')).toHaveAttribute('data-round-part-line', 'morning');
  await expect(page.locator('[data-moment]')).toHaveCount(0);
});

test('evening without the day card on Heute: the line of the evening round stands for the strip', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), hour: 19 });
  await away(page);
  await expect(page.locator('[data-daycard]')).toHaveCount(0);
  // «Runden-Zeile» (Noah «3a» 20.12.2026): the line of the open evening round replaces the single question
  await expect(page.locator('[data-runden-zeile]')).toHaveAttribute('data-round-part-line', 'evening');
  await expect(page.locator('[data-moment]')).toHaveCount(0);
});
