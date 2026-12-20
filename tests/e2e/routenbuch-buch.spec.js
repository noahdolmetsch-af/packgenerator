// Bereich: Rennen
// «Routenbuch» as a book (Noah 13.12.2026 «1a danach b 2a 3a»): choose the book file once, the book opens as a page of its own;
// the kilometre box, the time of arrival, the switch for far places, a star at a stop, info with removal and undo. Invented data; German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { settle } from './settle.js';
import { inventedBook } from './routenbuch-buch-fixture.js';

test('Book: load the file, find the next stops from a kilometre, star one, remove the data', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await settle(page);
  await page.goto('./#/race/race-sample/routenbuch');
  // without data the offer stands at the end of the old tab; a wrong file says so
  await expect(page.locator('[data-bk-offer]')).toBeVisible();
  await page.locator('[data-bk-file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await expect(page.locator('[data-bk-msg]')).toBeVisible();
  await expect(page.locator('[data-bk-page]')).toHaveCount(0);
  // the right file: the book opens as a page of its own
  await page.locator('[data-bk-file]').setInputFiles({ name: 'buch.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(inventedBook())) });
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  await expect(page.locator('[data-race-tab]')).toHaveCount(0);
  const km = page.locator('[data-bk-km-input]');
  await km.fill('100');
  await km.blur();
  const food = page.locator('[data-bk-sec="food"] [data-bk-stop]');
  await expect(food).toHaveCount(5);
  expect(Number(await food.first().getAttribute('data-bk-km'))).toBeGreaterThanOrEqual(99.9);
  await expect(page.locator('[data-bk-where]')).toContainText('m');
  // the buttons move the kilometre
  await page.locator('[data-bk-step="10"]').click();
  await expect(km).toHaveValue('110');
  await page.locator('[data-bk-step="-1"]').click();
  await expect(km).toHaveValue('109');
  // arriving early on a weekday keeps the places out that are surely closed
  const before = await page.locator('[data-bk-sec="food"] [data-bk-stop]').evaluateAll((l) => l.map((e) => e.getAttribute('data-bk-km')).join(','));
  await page.locator('[data-bk-slot]').selectOption('wf');
  await expect(page.locator('[data-bk-sec="food"] [data-bk-stop]').first()).toBeVisible();
  const after = await page.locator('[data-bk-sec="food"] [data-bk-stop]').evaluateAll((l) => l.map((e) => e.getAttribute('data-bk-km')).join(','));
  expect(after).not.toBe(before);
  await page.locator('[data-bk-slot]').selectOption('egal');
  // the far places come with the switch
  await km.fill('45');
  await km.blur();
  await expect(page.locator('[data-bk-sec="food"]')).toContainText('Kiosk Weit');
  await page.locator('[data-bk-wide]').uncheck();
  await expect(page.locator('[data-bk-sec="food"]')).not.toContainText('Kiosk Weit');
  // comfort hotels and the way out
  await expect(page.locator('[data-bk-sec="comfort"] [data-bk-stop]').first()).toBeVisible();
  await expect(page.locator('[data-bk-sec="out"] [data-bk-stop]')).toHaveCount(2);
  // a star at a bed
  const bed = page.locator('[data-bk-sec="sleep"] [data-bk-stop]').first();
  await bed.locator('[data-star]').click();
  await expect(bed.locator('[data-star]')).toHaveAttribute('aria-pressed', 'true');
  // on the phone nothing runs over the right edge
  if (info.project.name === 'phone') {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(1);
  }
  // time plan: no settings of its own any more, it reads the plan of the race (Strategie), so a change there shows here
  await page.locator('[data-bk-tab="plan"]').click();
  await expect(page.locator('[data-bk-plan-source]')).toBeVisible();
  await expect(page.locator('[data-bk-plan-field]')).toHaveCount(0);
  await expect(page.locator('[data-bk-plan-off]')).toBeVisible(); // the invented book (300 km) is not the route of the sample race
  expect(await page.locator('[data-bk-plan-day]').count()).toBeGreaterThanOrEqual(1);
  await expect(page.locator('[data-bk-plan-row]')).toHaveCount(13);
  await expect(page.locator('[data-bk-plan-row]').first()).toContainText(T('Daylight|buch'));
  const dayOne = await page.locator('[data-bk-plan-day]').first().innerText();
  expect(dayOne).not.toContain('07:30');
  await page.locator('[data-bk-plan-edit]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample\/strategy/);
  const time = page.locator('[data-race-start-time]');
  await time.fill('07:30');
  await time.blur();
  await settle(page);
  await page.goto('./#/race/race-sample/routenbuch');
  await page.locator('[data-bk-tab="plan"]').click();
  await expect(page.locator('[data-bk-plan-day]').first()).toContainText('07:30');
  // calls: the marked calls, the slip and a tick that stays
  await page.locator('[data-bk-tab="calls"]').click();
  await expect(page.locator('[data-bk-call]')).toHaveCount(2);
  const tick = page.locator('[data-bk-key] [data-bk-tick]').first();
  await expect(tick).not.toBeChecked();
  await tick.check();
  await expect(tick).toBeChecked();
  // the box ticks by itself at once; the tick is written a moment later, and a reload before that cuts the write off
  await expect.poll(() => page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('meta').objectStore('meta').getAll();
      q.onsuccess = () => (r.result.close(), ok(q.result.some((m) => m.key.startsWith('routenbuch-haken:') && Object.keys(m.data ?? {}).length > 0)));
    };
  }))).toBe(true);
  await page.reload();
  await page.locator('[data-bk-tab="calls"]').click();
  await expect(page.locator('[data-bk-key] [data-bk-tick]').first()).toBeChecked();
  // climbs: the list, sorted by metres; a tap sends the kilometre box to the foot of the climb
  await page.locator('[data-bk-tab="climbs"]').click();
  await expect(page.locator('[data-bk-climb]')).toHaveCount(3);
  await page.locator('[data-bk-climb-sort]').selectOption('gain');
  await expect(page.locator('[data-bk-climb]').first()).toContainText('Beispiel-Joch');
  await page.locator('[data-bk-climb] [data-bk-climb-go]').first().click();
  await expect(page.locator('[data-bk-km-input]')).toHaveValue('200');
  // gaps: the tables, longer at night when places are shut
  await page.locator('[data-bk-tab="gaps"]').click();
  await expect(page.locator('[data-bk-gap-sec="shop"] [data-bk-gap]')).toHaveCount(5);
  await expect(page.locator('[data-bk-gap-sec="any"] [data-bk-gap]')).toHaveCount(5);
  const first = async () => Number((await page.locator('[data-bk-gap-sec="shop"] [data-bk-gap] .bk-gd').first().innerText()).match(/\d+/)[0]);
  const day = await first();
  await page.locator('[data-bk-gap-slot]').selectOption('nt');
  await expect.poll(first).toBeGreaterThan(day);
  await expect(page.locator('[data-bk-gap-sec="shop"] [data-bk-gap]').first()).toContainText(T('Start|buch'));
  // book: a line every 5 km with sector marks, the directory by kind, a kilometre opens «Where am I?»
  await page.locator('[data-bk-tab="book"]').click();
  expect(await page.locator('[data-bk-brow]').count()).toBeGreaterThan(20);
  await expect(page.locator('[data-bk-sector]').first()).toBeVisible();
  const all = await page.locator('[data-bk-dir] .bk-note').innerText();
  await page.locator('[data-bk-dir-kind]').selectOption('water');
  await expect(page.locator('[data-bk-dir] .bk-note')).not.toHaveText(all);
  await expect(page.locator('[data-bk-drow]').first()).toBeVisible();
  await page.locator('[data-bk-brow] .bk-km').nth(4).click();
  await expect(page.locator('[data-bk-km-input]')).toHaveValue('20');
  // info: the data line, remove with undo
  await page.locator('[data-bk-tab="info"]').click();
  await expect(page.locator('[data-bk-data]')).toContainText(String(inventedBook().pois.length));
  await page.locator('[data-bk-remove]').click();
  await expect(page.locator('[data-bk-page]')).toHaveCount(0);
  await expect(page.locator('[data-bk-offer]')).toBeVisible();
  // the note of the removal, chosen by its words (an older note with an Undo would take something else back)
  await page.locator('.rtoast').filter({ hasText: T('Book data removed from this device.|buch') }).getByRole('button', { name: T('Undo') }).click();
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  expect(errors).toEqual([]);
});
