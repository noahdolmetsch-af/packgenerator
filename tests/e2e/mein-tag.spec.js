// «Mein Tag» (Noah 23.11.2026), step 1: one day as a timeline that only reads. Own dates and to-dos of a day with and
// without a time, the day chips, the way to the page from Woche, German texts, no sideways scroll, no page errors.
// Fictional data only; the browser runs in Europe/Zurich.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const TODAY = '2026-10-13'; // a Tuesday
const D0 = `${TODAY}T09:00:00+02:00`;
const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function open(page, context, hash, at = D0) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(at) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`./${hash}`);
  return errors;
}
const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

const ITEMS = [
  { id: 'wi1', kind: 'date', title: 'Zahnarzt', day: TODAY, time: '12:00', mins: 45 },
  { id: 'wi2', kind: 'todo', title: 'Einkaufen', day: TODAY, time: '17:30', mins: 30 },
  { id: 'wi3', kind: 'todo', title: 'Garage anrufen', day: TODAY, time: '' },
  { id: 'wi4', kind: 'date', title: 'Abendessen', day: addDays(TODAY, 1), time: '19:00', mins: 90 },
];

test('Mein Tag: the day as a timeline, with and without a time', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('My day'));
  await expect(page.locator('[data-entry="wi1"]')).toContainText('Zahnarzt');
  await expect(page.locator('[data-entry="wi1"]')).toContainText('12:00–12:45');
  await expect(page.locator('[data-entry="wi2"]')).toContainText('17:30');
  // without a time: above the timeline, not in it
  await expect(page.locator('.untimed')).toContainText('Garage anrufen');
  await expect(page.locator('.untimed')).toContainText(T('Without a time'));
  await expect(page.locator('.tl [data-entry="wi3"]')).toHaveCount(0);
  // the order of the day: dentist above shopping
  const a = await page.locator('[data-entry="wi1"]').boundingBox();
  const b = await page.locator('[data-entry="wi2"]').boundingBox();
  expect(a.y).toBeLessThan(b.y);
  // the day is today, said in words
  await expect(page.locator('.line')).toContainText(T('Today|day'));
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});

test('Mein Tag: another day through the chips, back to today', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  await page.locator(`a.chip[href="#/day/${addDays(TODAY, 1)}"]`).click();
  await expect(page.locator('[data-entry="wi4"]')).toContainText('Abendessen');
  await expect(page.locator('.line')).toContainText(T('Tomorrow|day'));
  await expect(page.locator('[data-entry="wi1"]')).toHaveCount(0);
  await page.locator('.today-link').click();
  await expect(page.locator('[data-entry="wi1"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Mein Tag: an empty day says why and where to plan', async ({ page, context }) => {
  const errors = await open(page, context, `#/day/${addDays(TODAY, 3)}`);
  await expect(page.locator('h1')).toHaveText(T('My day'));
  await expect(page.getByText(T('Nothing planned on this day'))).toBeVisible();
  await expect(page.getByRole('link', { name: T('Open Woche') })).toBeVisible();
  // the empty hours stay folded until asked for; the help sentence belongs to the tab «Day» only
  await expect(page.locator('.tl')).toBeHidden();
  await page.locator('[data-tl-fold] summary').click();
  await expect(page.locator('.tl')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Mein Tag: the page opens with the tab used last', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await page.getByRole('button', { name: T('Tick off|tab') }).click();
  await expect(page).toHaveURL(/#\/day\/abhaken$/);
  await page.goto('./#/week');
  await page.waitForSelector('h1');
  await page.locator('a[href="#/day"]').first().click();
  await expect(page).toHaveURL(/#\/day\/abhaken$/);
  // «Day» is remembered the same way, and a day address always shows the day
  await page.getByRole('button', { name: T('Day') }).click();
  await page.goto('./#/week');
  await page.locator('a[href="#/day"]').first().click();
  await expect(page.locator('.tl, [data-tl-fold]').first()).toBeAttached();
  expect(errors).toEqual([]);
});

test('Mein Tag: the chip stands next to Woche', async ({ page, context }) => {
  const errors = await open(page, context, '#/week');
  await page.waitForSelector('h1');
  await page.locator('a[href="#/day"]').first().click();
  await expect(page.locator('h1')).toHaveText(T('My day'));
  expect(errors).toEqual([]);
});

test('Mein Tag: add, change and delete an own entry (with Undo)', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  await expect(page.locator('[data-entry="wi1"]')).toContainText('Zahnarzt');
  // add
  await page.locator('[data-add-entry]').click();
  const sheet = page.locator('[data-entry-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('#es-title').fill('Bibliothek');
  await sheet.locator('#es-time').fill('14:00');
  await sheet.locator('#es-mins').fill('60');
  await sheet.getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('.tl')).toContainText('Bibliothek');
  await expect(page.locator('.tl')).toContainText('14:00–15:00');
  // change: a tap on an own entry opens the window instead of leaving the page
  await page.locator('[data-entry="wi1"]').click();
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('#es-title')).toHaveValue('Zahnarzt');
  await sheet.locator('#es-time').fill('13:30');
  await sheet.getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('[data-entry="wi1"]')).toContainText('13:30–14:15');
  // delete with Undo
  await page.locator('[data-entry="wi1"]').click();
  await sheet.getByRole('button', { name: T('Delete') }).click();
  await expect(page.locator('[data-entry="wi1"]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(page.locator('[data-entry="wi1"]')).toContainText('Zahnarzt');
  expect(errors).toEqual([]);
});

test('Mein Tag: drag an own entry to another time, to another day, stretch it, Undo', async ({ page, context }) => {
  await page.setViewportSize({ width: page.viewportSize().width, height: 2000 }); // the chips and the entry in view together
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  const blk = page.locator('[data-entry="wi1"]'); // Zahnarzt 12:00, 45 min
  await expect(blk).toContainText('12:00–12:45');
  const drag = async (sel, dy, to) => {
    // the entry still moves for a moment after a drop or an Undo (the text is back before the box is): grab it only when its box has
    // stood still for three frames, else the mouse goes down beside the handle and nothing is dragged (12:00–12:45 stayed, 1 run in 18 under load)
    await page.locator(sel).evaluate((el) => new Promise((done) => {
      let last = '';
      let still = 0;
      const look = () => {
        const r = el.getBoundingClientRect();
        const now = `${r.x},${r.y},${r.width},${r.height}`;
        still = now === last ? still + 1 : 0;
        last = now;
        if (still >= 3) done();
        else requestAnimationFrame(look);
      };
      look();
    }));
    const g = await page.locator(sel).boundingBox();
    const x = g.x + g.width / 2;
    const y = g.y + g.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + dy / 2, { steps: 4 });
    await page.mouse.move(to?.x ?? x, to?.y ?? y + dy, { steps: 6 });
    await page.mouse.up();
  };
  // an hour with an entry is 72 px: 72 px later = one hour later (empty hours are only 36 px)
  await drag('[data-grip="wi1"]', 72);
  await expect(blk).toContainText('13:00–13:45');
  // Undo
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(blk).toContainText('12:00–12:45');
  // the length: lower edge, 18 px to 13:00 (end of the busy hour) + 9 px of the empty hour = 15 minutes more
  await drag('[data-size="wi1"]', 27);
  await expect(blk).toContainText('12:00–13:15');
  // onto the chip of tomorrow
  const chip = await page.locator(`[data-day="${addDays(TODAY, 1)}"]`).boundingBox();
  await drag('[data-grip="wi1"]', 0, { x: chip.x + chip.width / 2, y: chip.y + chip.height / 2 });
  await expect(blk).toHaveCount(0);
  await page.locator(`[data-day="${addDays(TODAY, 1)}"]`).click();
  await expect(page.locator('[data-entry="wi1"]')).toContainText('12:00');
  expect(errors).toEqual([]);
});

test('Mein Tag: the tab «To-dos» lists Merken and day to-dos, adds, moves to today and ticks off', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, {
    settings: [
      { key: 'week.items', value: [{ id: 'wi5', kind: 'todo', title: 'Steuern ordnen', day: addDays(TODAY, 2), time: '09:30' }] },
      { key: 'merken', value: [{ id: 'td-1', text: 'Kette ölen', due: addDays(TODAY, -1), created: D0 }, { id: 'td-2', text: 'Velo putzen', due: null, created: D0 }] },
    ],
  });
  await page.reload();
  await page.getByRole('button', { name: T('To-dos') }).click();
  await expect(page).toHaveURL(/#\/day\/todos$/);
  await expect(page.locator('[data-todo-group="late"]')).toContainText('Kette ölen');
  await expect(page.locator('[data-todo-group="week"]')).toContainText('Steuern ordnen');
  // the time of a to-do on a day stands under its title
  await expect(page.locator('[data-todo="w:wi5"]')).toContainText('09:30');
  await expect(page.locator('[data-todo-group="none"]')).toContainText('Velo putzen');
  // write a new one with Enter
  await page.locator('[data-todo-new]').fill('Garage anrufen');
  await page.locator('[data-todo-new]').press('Enter');
  await expect(page.locator('[data-todo-group="none"]')).toContainText('Garage anrufen');
  // «Today» moves it to today
  await page.getByRole('button', { name: T('Move «{name}» to today').replace('{name}', 'Garage anrufen') }).click();
  await expect(page.locator('[data-todo-group="today"]')).toContainText('Garage anrufen');
  await expect(page.locator('[data-todo-group="none"]')).not.toContainText('Garage anrufen');
  // the group «Today» says the day already: no «Heute» again under the title
  await expect(page.locator('[data-todo-group="today"] .what small')).toHaveCount(0);
  // tick it off: it leaves the list, Undo is offered
  await page.getByRole('button', { name: T('Tick off «{name}»').replace('{name}', 'Garage anrufen') }).click();
  await expect(page.locator('[data-todo-group="today"]')).toHaveCount(0);
  // a to-do of the day is ticked in week.items
  await page.getByRole('button', { name: T('Tick off «{name}»').replace('{name}', 'Steuern ordnen') }).click();
  await expect(page.locator('[data-todo-group="week"]')).toHaveCount(0);
  // change and delete one in the small window
  await page.locator('[data-todo="m:td-2"]').click();
  await page.locator('#ts-text').fill('Velo waschen');
  await page.getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('[data-todo-group="none"]')).toContainText('Velo waschen');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('Mein Tag: open points of notes become to-dos only on a tap, once', async ({ page, context }) => {
  const errors = await open(page, context, '#/day/todos');
  await page.waitForSelector('h1');
  await put(page, { notes: [{ id: 'n1', kind: 'note', status: 'kept', title: 'Packliste Herbst', text: '', at: D0, editedAt: D0, checklist: [{ text: 'Gas', done: false }, { text: 'Riegel', done: true }] }] });
  await page.reload();
  const fold = page.locator('[data-todo-notes]');
  await expect(fold).toContainText(T('Open points in your notes'));
  await fold.locator('summary').click();
  await expect(fold).toContainText('Gas');
  await expect(fold).not.toContainText('Riegel');
  // nothing is a to-do yet
  await expect(page.locator('[data-todo-group]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Make a to-do of «{name}»').replace('{name}', 'Gas') }).click();
  await expect(page.locator('[data-todo-group="none"]')).toContainText('Gas');
  // offered once: the fold is gone
  await expect(page.locator('[data-todo-notes]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Mein Tag: the tab «Tick off» ticks a sport on one tap, the same tick as Aktiv', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await page.getByRole('button', { name: T('Tick off|tab') }).click();
  await expect(page).toHaveURL(/#\/day\/abhaken$/);
  await expect(page.locator('h1')).toHaveText(T('Tick off today'));
  const tile = page.locator('[data-tag-abhaken] button.tile').first();
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute('aria-pressed', 'false');
  const act = await tile.getAttribute('data-act');
  await tile.click();
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
  // still on Mein Tag (no jump to another page)
  await expect(page).toHaveURL(/#\/day\/abhaken$/);
  // the same tick stands on Aktiv
  await page.goto('./#/flow');
  await expect(page.locator(`button.tile[data-act="${act}"]`).first()).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('Mein Tag: «Plan my day» proposes times for entries without a time and takes them over', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  await page.locator('[data-plan-open]').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toContainText(T('Plan my day'));
  await expect(sheet.locator('[data-plan-pick="wi3"]')).toBeChecked();
  // the clock is 09:00: the first free gap with a quarter hour of air is 09:00 itself (the dentist is at 12:00)
  await expect(sheet).toContainText('09:00');
  await sheet.locator('[data-plan-apply]').click();
  await expect(page.locator('.tl [data-entry="wi3"]')).toContainText('09:00');
  // planning stays possible on every day from today on
  await expect(page.locator('[data-plan-open]')).toBeVisible();
  // Undo gives the entry its empty time back
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(page.locator('.untimed')).toContainText('Garage anrufen');
  expect(errors).toEqual([]);
});

test('Mein Tag: «Plan my day» works on tomorrow too and gives a calendar date a time only when ticked', async ({ page, context }) => {
  const errors = await open(page, context, `#/day/${addDays(TODAY, 1)}`);
  await page.waitForSelector('h1');
  const tomorrow = addDays(TODAY, 1);
  await put(page, { settings: [{ key: 'week.calendar', value: [{ id: 'k1', title: 'Rundfahrt', day: tomorrow, time: '', src: 'calendar' }, { id: 'k2', title: 'Kino', day: tomorrow, time: '20:00', src: 'calendar' }] }, { key: 'week.items', value: [{ id: 'wi9', kind: 'todo', title: 'Reifen prüfen', day: tomorrow, time: '' }] }] });
  await page.reload();
  await page.locator('[data-plan-open]').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet.locator('[data-plan-pick="wi9"]')).toBeChecked();
  await expect(sheet.locator('[data-plan-pick="cal:k1"]')).not.toBeChecked();
  await sheet.locator('[data-plan-pick="cal:k1"]').check();
  await sheet.locator('[data-plan-apply]').click();
  // the calendar date got its time as a layer and now stands in the timeline
  await expect(page.locator('.tl [data-entry="cal:k1"]')).toBeVisible();
  await expect(page.locator('.tl [data-entry="wi9"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('.tl [data-entry="cal:k1"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Mein Tag: empty hours take half the room and a dot stands only under a day with something on it', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  // «now» is 09:00: 08:00 is empty (36 px), 09:00 has «now» in it (72 px), 10:00 and 11:00 are empty, 12:00 holds the dentist
  const y = async (h) => (await page.locator('.tl .hr', { hasText: h }).boundingBox()).y;
  expect((await y('09:00')) - (await y('08:00'))).toBeCloseTo(36, 0);
  expect((await y('10:00')) - (await y('09:00'))).toBeCloseTo(72, 0);
  expect((await y('12:00')) - (await y('11:00'))).toBeCloseTo(36, 0);
  expect((await y('13:00')) - (await y('12:00'))).toBeCloseTo(72, 0);
  await expect(page.locator('.tl .hr.empty').first()).toBeVisible();
  // dots: today and tomorrow have entries, the day after tomorrow has none
  await expect(page.locator(`[data-day="${TODAY}"] .dot`)).toHaveCount(1);
  await expect(page.locator(`[data-day="${addDays(TODAY, 1)}"] .dot`)).toHaveCount(1);
  await expect(page.locator(`[data-day="${addDays(TODAY, 2)}"] .dot`)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Mein Tag: a free dry window for the daily goal of the challenge, planned on one tap, with Undo', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  const base = Date.parse(`${TODAY}T00:00:00+02:00`);
  const hours = Array.from({ length: 24 }, (_, h) => ({ ms: base + h * 36e5, temp: 12, feels: 12, rainP: 5, rainMm: 0, code: 3, wind: 8, gust: 14, cape: 0 }));
  const core = { key: 'wx-core:46.95,7.45', at: Date.parse(D0), place: { lat: 46.95, lon: 7.45, name: 'Testort' }, offset: 7200, hours, days: [{ date: TODAY, rise: base + 7.5 * 36e5, set: base + 18.5 * 36e5, uv: 2 }] };
  const rec = { name: 'Outdoors', goalMin: 90, from: addDays(TODAY, -3), until: addDays(TODAY, 22), hand: { [TODAY]: [30] }, stopped: false, closed: false, no: null };
  await put(page, { meta: [core], settings: [{ key: 'week.items', value: ITEMS }, { key: 'homePlace', value: { lat: 46.95, lon: 7.45, name: 'Testort' } }, { key: 'outdoor', value: rec }] });
  await page.reload();
  // 30 of 90 minutes are done, 60 are missing; «now» is 09:00 plus the seconds the page took, so the window starts at 09:30 or 09:45
  const ghost = page.locator('[data-draussen]');
  await expect(ghost).toContainText(T('Outdoors'));
  await expect(ghost).toContainText(/09:(30|45)–10:(30|45)/);
  const range = (await ghost.innerText()).match(/\d\d:\d\d–\d\d:\d\d/)[0];
  await ghost.locator('[data-draussen-plan]').click();
  await expect(ghost).toHaveCount(0);
  const planned = page.locator('.tl .blk', { hasText: T('Outdoors') });
  await expect(planned).toContainText(range);
  // Undo takes it back and the suggestion returns
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(planned).toHaveCount(0);
  await expect(page.locator('[data-draussen]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Mein Tag: in the evening a closed line counts what is open; tick off, to tomorrow, drop, all to tomorrow, each with Undo', async ({ page, context }) => {
  const errors = await open(page, context, '#/day', `${TODAY}T19:30:00+02:00`);
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  const line = page.locator('[data-evening]');
  // the dentist (12:00), the shopping (17:30) and the call without a time are open; the dinner is tomorrow
  await expect(line.locator('summary')).toContainText(`3 ${T('{n} things are still open|evening').replace('{n} ', '')}`);
  await line.locator('summary').click();
  await expect(line.locator('[data-evening-entry]')).toHaveCount(3);
  // tick off: the point leaves the list, Undo brings it back
  await line.locator('li', { hasText: 'Garage anrufen' }).locator('[data-evening-done]').click();
  await expect(line.locator('[data-evening-entry]')).toHaveCount(2);
  await page.getByRole('button', { name: T('Undo') }).last().click(); // the newest offer: an older one may still be showing
  await expect(line.locator('[data-evening-entry]')).toHaveCount(3);
  // to tomorrow
  await line.locator('li', { hasText: 'Zahnarzt' }).locator('[data-evening-later]').click();
  await expect(line.locator('[data-evening-entry]')).toHaveCount(2);
  // drop with Undo
  await line.locator('li', { hasText: 'Einkaufen' }).locator('[data-evening-drop]').click();
  await expect(line.locator('[data-evening-entry]')).toHaveCount(1);
  await page.getByRole('button', { name: T('Undo') }).last().click(); // the newest offer: an older one may still be showing
  await expect(line.locator('[data-evening-entry]')).toHaveCount(2);
  // all to tomorrow: the line is gone, tomorrow holds them
  await line.locator('[data-evening-all]').click();
  await expect(page.locator('[data-evening]')).toHaveCount(0);
  await page.locator(`[data-day="${addDays(TODAY, 1)}"]`).click();
  await expect(page.locator('[data-entry="wi1"]')).toContainText('Zahnarzt');
  await expect(page.locator('[data-entry="wi2"]')).toContainText('Einkaufen');
  await expect(page.locator('[data-evening]')).toHaveCount(0); // tomorrow has no review
  expect(errors).toEqual([]);
});

test('Mein Tag: keep a day as a template, put it on two days, repeat an entry every week, each with Undo', async ({ page, context }) => {
  const errors = await open(page, context, '#/day');
  await page.waitForSelector('h1');
  await put(page, { settings: [{ key: 'week.items', value: ITEMS }] });
  await page.reload();
  // keep today: the dentist, the shopping and the call are the pattern
  await page.locator('[data-plan-open]').click();
  await page.locator('[data-plan-templates]').click();
  const sheet = page.locator('[data-vorlage-sheet]');
  await expect(sheet.locator('[data-vorlage-empty]')).toBeVisible();
  await sheet.locator('[data-vorlage-name]').fill('Arbeitstag');
  await sheet.locator('[data-vorlage-save]').click();
  const tpl = sheet.locator('[data-vorlage]');
  await expect(tpl).toContainText('Arbeitstag');
  // on two later days
  await tpl.locator('[data-vorlage-more]').click();
  await sheet.locator(`[data-vorlage-day="${addDays(TODAY, 2)}"]`).check({ force: true });
  await sheet.locator(`[data-vorlage-day="${addDays(TODAY, 3)}"]`).check({ force: true });
  await sheet.locator('[data-vorlage-apply]').click();
  await expect(page.locator('[data-vorlage-sheet]')).toHaveCount(0);
  await page.locator(`[data-day="${addDays(TODAY, 2)}"]`).click();
  await expect(page.locator('.tl [data-entry]').first()).toBeVisible();
  await expect(page.locator('main')).toContainText('Zahnarzt');
  await expect(page.locator('main')).toContainText('Einkaufen');
  // Undo took everything back
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('main')).not.toContainText('Einkaufen');
  // repeat: change the dinner of tomorrow to repeat for 4 weeks
  await page.locator(`[data-day="${addDays(TODAY, 1)}"]`).click();
  await page.locator('[data-entry="wi4"]').click();
  await page.locator('label', { hasText: T('4 more weeks|repeat') }).click();
  await page.getByRole('button', { name: T('Save') }).click();
  for (const n of [8, 15, 22, 29]) {
    await page.goto(`./#/day/${addDays(TODAY, n)}`);
    await expect(page.locator('main')).toContainText('Abendessen');
  }
  expect(errors, errors.join(" | ")).toEqual([]);
});
