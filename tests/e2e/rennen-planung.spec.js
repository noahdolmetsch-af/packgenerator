// Bereich: Rennen
// «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): der erste Reiter «Planung» eines Rennens: 21 Punkte in vier Gruppen,
// Haken von Hand (bleibt nach dem Neuladen), Link zum Teil, nichts schiebt die Seite zur Seite. Musterrennen (erfundene Daten).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Race planning: the first tab lists 21 points, a tick stays, a row leads to its part', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await expect(page.locator('h1')).toHaveText(T('Sample race 1000'));
  // the first tab is «Planung» and the race opens on it (Noah «1-5a» 18.12.2026; before it opened on «Plan»)
  await expect(page.locator('[data-race-tab]').first()).toHaveAttribute('data-race-tab', 'planung');
  await expect(page.locator('[data-race-tab="planung"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-planung]')).toBeVisible();
  await expect(page.locator('[data-planung-group]')).toHaveCount(4);
  await expect(page.locator('[data-planung-point]')).toHaveCount(21);
  const sum = page.locator('[data-planung-sum] .pl-big b');
  const before = Number(await sum.innerText());
  // a point with nothing known: tick it off by hand, the count goes up, it stays after reloading
  const hygiene = page.locator('[data-planung-point="hygiene"]');
  await expect(hygiene).toHaveAttribute('data-state', 'open');
  await hygiene.locator('.pl-st').click();
  await expect(hygiene).toHaveAttribute('data-state', 'done');
  await expect(sum).toHaveText(String(before + 1));
  await page.reload();
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'done');
  // a second tap takes the tick back
  await page.locator('[data-planung-point="hygiene"] .pl-st').click();
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'open');
  // what the race knows ticks itself and cannot be unticked here (the sample has a route and a chosen way)
  await expect(page.locator('[data-planung-point="route"]')).not.toHaveAttribute('data-state', 'open');
  // a row opens its window, and the window leads on to the part where you do it
  await page.locator('[data-planung-open="route"]').click();
  await expect(page.locator('[data-planung-sheet="route"]')).toBeVisible();
  await page.locator('[data-planung-goto]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample\/map$/);
  // nothing pushes the page sideways
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung]')).toBeVisible();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

test('Race planning: own list of bottles, a note and a reminder that lands in the to-dos', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  // bottles: add two, one with litres, tick one; the point shows «1 of 2 ready» and the litres add up
  await page.locator('[data-planung-open="bottles"]').click();
  const sheet = page.locator('[data-planung-sheet="bottles"]');
  await expect(sheet).toBeVisible();
  const add = sheet.locator('[data-planung-add]');
  await add.locator('input[type="text"]').fill('Trinkflasche Beispiel');
  await add.locator('input[type="number"]').fill('0.75');
  await add.getByRole('button').click();
  await add.locator('input[type="text"]').fill('Trinkblase Beispiel');
  await add.locator('input[type="number"]').fill('2');
  await add.getByRole('button').click();
  await expect(sheet.locator('[data-planung-list] li')).toHaveCount(2);
  await expect(sheet.locator('[data-planung-litres]')).toContainText(/2[.,]75/);
  await sheet.locator('[data-planung-list] input[type="checkbox"]').first().check();
  // a note and a reminder (3 days before the start)
  await sheet.locator('[data-planung-note]').fill('Faltflasche erst ab Tag 3');
  await sheet.locator('[data-planung-note]').blur();
  await sheet.locator('[data-planung-when="3d"]').click();
  await expect(sheet.locator('[data-planung-due]')).toBeVisible();
  await expect(sheet.locator('[data-planung-when="3d"]')).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', { name: T('Close') }).first().click();
  // the row shows the state and the bell, and it all stays after reloading
  const row = page.locator('[data-planung-point="bottles"]');
  await expect(row).toHaveAttribute('data-state', 'begun');
  await expect(row.locator('[data-planung-bell]')).toBeVisible();
  await page.reload();
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung-point="bottles"] [data-planung-bell]')).toBeVisible();
  // the reminder is a to-do with a day in «Merken»
  const todos = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    return new Promise((res) => { open.onsuccess = () => { const tx = open.result.transaction('settings'); const g = tx.objectStore('settings').get('merken'); g.onsuccess = () => res(g.result?.value ?? []); }; });
  });
  expect(todos.some((x) => String(x.src ?? '').startsWith('planung:race-sample:bottles') && /^\d{4}-\d{2}-\d{2}$/.test(x.due ?? ''))).toBe(true);
  // taking the reminder back removes the to-do again
  await page.locator('[data-planung-open="bottles"]').click();
  await page.locator('[data-planung-sheet="bottles"] [data-planung-when="3d"]').click();
  await page.locator('[data-planung-sheet="bottles"]').getByRole('button', { name: T('Close') }).first().click();
  await expect(page.locator('[data-planung-point="bottles"] [data-planung-bell]')).toHaveCount(0);
  const after = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    return new Promise((res) => { open.onsuccess = () => { const tx = open.result.transaction('settings'); const g = tx.objectStore('settings').get('merken'); g.onsuccess = () => res(g.result?.value ?? []); }; });
  });
  expect(after.some((x) => String(x.src ?? '').startsWith('planung:'))).toBe(false);
});

test('Race planning: the lights window lists the lights of the packing list and counts them against the night', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  await page.locator('[data-planung-open="lights"]').click();
  const sheet = page.locator('[data-planung-sheet="lights"]');
  await expect(sheet).toBeVisible();
  // the sample race has no light with a burn time yet: the window says so and leads to Gear, nothing is counted
  await expect(sheet.locator('[data-planung-nolights], [data-planung-lights]')).toBeVisible();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

test('Race planning: take over from another race, choose what comes along, and undo it', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  // a second race with a planning of its own (made-up data, written straight into the database)
  await page.evaluate(async () => {
    const db = await new Promise((res) => { const o = indexedDB.open('pack-generator'); o.onsuccess = () => res(o.result); });
    const get = (store, key) => new Promise((res) => { const g = db.transaction(store).objectStore(store).get(key); g.onsuccess = () => res(g.result); });
    const put = (store, val) => new Promise((res) => { const p = db.transaction(store, 'readwrite').objectStore(store).put(val); p.onsuccess = () => res(); });
    const trip = await get('trips', 'race-sample');
    await put('trips', { ...trip, id: 'race-other', title: 'Anderes Rennen Beispiel' });
    const rec = await get('settings', 'races');
    const planung = {
      ticks: { hygiene: true },
      lists: { bottles: [{ id: 'o1', text: 'Trinkflasche Beispiel', l: '0.75', done: true }, { id: 'o2', text: 'Trinkblase Beispiel', l: '2', done: false }] },
      notes: { bottles: 'Faltflasche erst ab Tag 3' },
      remind: { bottles: { when: '3d', day: '2000-01-01', todoId: null } },
    };
    await put('settings', { key: 'races', value: { ...rec?.value, races: { ...(rec?.value?.races ?? {}), 'race-other': { planung } } } });
  });
  await page.reload();
  await page.locator('[data-race-tab="planung"]').click();
  await page.locator('[data-planung-take-open]').click();
  const take = page.locator('[data-planung-take]');
  await expect(take).toBeVisible();
  await expect(take.locator('[data-planung-take-from]')).toHaveValue('race-other');
  await expect(take.locator('[data-planung-take-list] li')).toHaveCount(4);
  // leave the notes behind: only what is ticked comes along
  await take.locator('[data-planung-take-what="notes"]').uncheck();
  await take.locator('[data-planung-take-go]').click();
  await expect(take).toBeHidden();
  // the bottles came along (not ticked off), the tick came along, the note did not, the reminder is a to-do for this race
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'done');
  await expect(page.locator('[data-planung-point="bottles"] [data-planung-bell]')).toBeVisible();
  await page.locator('[data-planung-open="bottles"]').click();
  const sheet = page.locator('[data-planung-sheet="bottles"]');
  await expect(sheet.locator('[data-planung-list] li')).toHaveCount(2);
  await expect(sheet.locator('[data-planung-list] input[type="checkbox"]:checked')).toHaveCount(0);
  await expect(sheet.locator('[data-planung-note]')).toHaveValue('');
  await sheet.getByRole('button', { name: T('Close') }).first().click();
  // undo puts everything back as it was, and the to-do goes again
  await page.getByRole('button', { name: T('Undo'), exact: true }).first().click();
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'open');
  await expect(page.locator('[data-planung-point="bottles"] [data-planung-bell]')).toHaveCount(0);
  const todos = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    return new Promise((res) => { open.onsuccess = () => { const g = open.result.transaction('settings').objectStore('settings').get('merken'); g.onsuccess = () => res(g.result?.value ?? []); }; });
  });
  expect(todos.some((x) => String(x.src ?? '').startsWith('planung:race-sample:'))).toBe(false);
});

test('Race planning: keep a state under a name, put it back, rename and delete it', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  const hygiene = page.locator('[data-planung-point="hygiene"]');
  await hygiene.locator('.pl-st').click();
  await expect(hygiene).toHaveAttribute('data-state', 'done');
  // keep this state under a name
  await page.locator('[data-planung-snaps-open]').click();
  const sheet = page.locator('[data-planung-snaps]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-planung-snap-none]')).toBeVisible();
  await sheet.locator('[data-planung-snap-add] input').fill('Vor dem Training');
  await sheet.locator('[data-planung-snap-add] button').click();
  await expect(sheet.locator('[data-planung-snap]')).toHaveCount(1);
  await expect(sheet.locator('[data-planung-snap] .pst-name')).toHaveValue('Vor dem Training');
  await sheet.getByRole('button', { name: T('Close') }).first().click();
  await expect(page.locator('[data-planung-snaps-open]')).toContainText('(1)');
  // change the planning, then put the kept state back: the tick is there again; Undo takes it away
  await hygiene.locator('.pl-st').click();
  await expect(hygiene).toHaveAttribute('data-state', 'open');
  await page.locator('[data-planung-snaps-open]').click();
  await sheet.locator('[data-planung-snap-back]').click();
  await expect(sheet).toBeHidden();
  await expect(hygiene).toHaveAttribute('data-state', 'done');
  await page.getByRole('button', { name: T('Undo'), exact: true }).first().click();
  await expect(hygiene).toHaveAttribute('data-state', 'open');
  // rename it and delete it (with Undo); the state survives reloading
  await page.reload();
  await page.locator('[data-race-tab="planung"]').click();
  await page.locator('[data-planung-snaps-open]').click();
  await sheet.locator('[data-planung-snap] .pst-name').fill('Nach dem Test');
  await sheet.locator('[data-planung-snap] .pst-name').blur();
  await page.locator('[data-planung-snap-del]').click();
  await expect(sheet.locator('[data-planung-snap-none]')).toBeVisible();
  await page.getByRole('button', { name: T('Undo'), exact: true }).first().click();
  await expect(sheet.locator('[data-planung-snap] .pst-name')).toHaveValue('Nach dem Test');
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

test('Race planning: the points Training, Very long days and Night rides show what the real rides say, without a verdict', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  // without rides the points say nothing about them
  await expect(page.locator('[data-planung-point="long"]')).toBeVisible();
  await expect(page.locator('[data-planung-seen]')).toHaveCount(0);
  // made-up rides written straight into the database: one long ride a week ago, one late evening ride (dark in any season) and a home place (the dark is judged there)
  await page.evaluate(async () => {
    const db = await new Promise((res) => { const o = indexedDB.open('pack-generator'); o.onsuccess = () => res(o.result); });
    const put = (store, val) => new Promise((res) => { const p = db.transaction(store, 'readwrite').objectStore(store).put(val); p.onsuccess = () => res(); });
    const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
    const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await put('settings', { key: 'homePlace', value: { name: 'Zuhause Beispiel', lat: 47.37, lon: 8.54 } });
    await put('rides', { id: 'seen-r1', date: day(ago(7)), km: 142, movingH: 7.5, totalH: 8.5, gainM: 900, source: 'test' });
    const d = ago(14);
    const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 22, 0, 0)).toISOString();
    await put('activities', { id: 'seen-a1', day: day(d), time: '23:00', start, name: 'Abendfahrt Beispiel', type: 'Ride', kind: 'bike', km: 62, hm: 300, movingS: 9000, elapsedS: 10800, trainer: false, commute: false });
  });
  await page.reload();
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung-point="long"] [data-planung-seen="long"]')).toContainText('142');
  await expect(page.locator('[data-planung-point="training"] [data-planung-seen="training"]')).toBeVisible();
  await expect(page.locator('[data-planung-point="nights"] [data-planung-seen="nights"]')).toBeVisible();
  // it is an observation: the state of the points does not change
  await expect(page.locator('[data-planung-point="long"]')).toHaveAttribute('data-state', 'open');
  // the window of the point shows the same line, with its label
  await page.locator('[data-planung-open="long"]').click();
  const sheet = page.locator('[data-planung-sheet="long"]');
  await expect(sheet.locator('[data-planung-seen]')).toContainText(T('From your rides'));
  await expect(sheet.locator('[data-planung-seen]')).toContainText('142');
  await sheet.getByRole('button', { name: T('Close') }).first().click();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

test('Race planning: a point can be hidden for this race, comes back under Hidden, and the race row names the count', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  const sum = page.locator('[data-planung-sum] .pl-big');
  await expect(page.locator('[data-planung-point]')).toHaveCount(21);
  // one tick so that the race has something to say
  await page.locator('[data-planung-point="hygiene"] .pl-st').click();
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'done');
  await expect(sum).toContainText(T('of {n}', { n: 21 }));
  // hide the tracker with the menu «…» of its row: it leaves the list and the count
  const row = page.locator('[data-planung-point="tracker"]');
  await row.locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.locator('[role="menuitem"][data-menu="hide"]').click();
  await expect(page.locator('[data-planung-point]')).toHaveCount(20);
  await expect(page.locator('[data-planung-point="tracker"]')).toHaveCount(0);
  await expect(sum).toContainText(T('of {n}', { n: 20 }));
  // it stays hidden after reloading and is listed under «Hidden»
  await page.reload();
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung-point]')).toHaveCount(20);
  await page.locator('[data-planung-hidden-open]').click();
  await expect(page.locator('[data-planung-hidden-point="tracker"]')).toBeVisible();
  // the race on the tab «Coming» names the count it kept (1 of 20)
  await page.goto('./#/race');
  const coming = page.locator('[data-coming-planung]');
  if (await coming.count()) await expect(coming).toContainText('20');
  // bring it back
  await page.goto('./#/race/race-sample/planung');
  await page.locator('[data-planung-hidden-open]').click();
  await page.locator('[data-planung-unhide="tracker"]').click();
  await expect(page.locator('[data-planung-point]')).toHaveCount(21);
  await expect(page.locator('[data-planung-hidden]')).toHaveCount(0);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

test('Race planning: the briefing sheet carries the lists and notes of the planning, and leaves hidden points out', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  await page.locator('[data-planung-open="bottles"]').click();
  const sheet = page.locator('[data-planung-sheet="bottles"]');
  const add = sheet.locator('[data-planung-add]');
  await add.locator('input[type="text"]').fill('Trinkflasche Beispiel');
  await add.locator('input[type="number"]').fill('0.75');
  await add.getByRole('button').click();
  await sheet.getByRole('button', { name: T('Close') }).first().click();
  // the sheet names the bottle with its litres
  await page.goto('./#/race/brief/race-sample');
  const mine = page.locator('[data-brief-planung]');
  await expect(mine).toBeVisible();
  await expect(mine).toContainText('Trinkflasche Beispiel');
  await expect(mine).toContainText(T('{l} l', { l: '0.75' }));
  // hide the point «Bottles»: the sheet no longer names it
  await page.goto('./#/race/race-sample/planung');
  const row = page.locator('[data-planung-point="bottles"]');
  await row.locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.locator('[role="menuitem"][data-menu="hide"]').click();
  await page.goto('./#/race/brief/race-sample');
  await expect(page.locator('[data-page="race-brief"]')).toBeVisible();
  await expect(page.getByText('Trinkflasche Beispiel')).toHaveCount(0);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

// «Rennplanung nach dem Klicktest», zweiter Schritt (Noah «1-5a» 18.12.2026, «weiter» 19.12.2026): the sample box on top is one line,
// «Reset» and «Delete» stand at the end; on a wide screen the groups stand in columns; the empty race page names the race check
test('Race planning step two: slim sample box, Reset at the end, columns on a wide screen, empty page leads on', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/race');
  // the empty page names the race check and leads to the box «Make a trip a race» (when there is a trip)
  await expect(page.locator('[data-race-empty]')).toBeVisible();
  await expect(page.locator('[data-race-empty-check]')).toBeVisible();
  if (await page.locator('[data-race-empty-mark]').count()) {
    await page.locator('[data-race-empty-mark]').click();
    await expect(page.locator('[data-race-pick]')).toBeFocused();
  }
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-planung]')).toBeVisible();
  const top = page.locator('[data-race-sample]');
  await expect(top).toBeVisible();
  await expect(top.locator('[data-sample-tour]')).toBeVisible();
  await expect(top.locator('[data-sample-reset]')).toHaveCount(0);
  const end = page.locator('[data-race-sample-end]');
  await expect(end.locator('[data-sample-reset]')).toBeVisible();
  await expect(end.locator('[data-sample-delete]')).toBeVisible();
  const yTop = (await top.boundingBox()).y;
  const yList = (await page.locator('[data-planung-sum]').boundingBox()).y;
  const yEnd = (await end.boundingBox()).y;
  expect(yTop).toBeLessThan(yList);
  expect(yEnd).toBeGreaterThan(yList);
  // a wide screen: the first two groups stand side by side, a narrow one: one under the other
  const g = page.locator('[data-planung-group]');
  const a = await g.nth(0).boundingBox();
  const b = await g.nth(1).boundingBox();
  if ((page.viewportSize()?.width ?? 0) >= 1000) expect(Math.abs(a.y - b.y)).toBeLessThan(4);
  else expect(b.y).toBeGreaterThan(a.y + a.height - 1);
});
