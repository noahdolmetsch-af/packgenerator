// «Woche planen» WP1–WP4 (Noah 15.10.2026 21:11 «1a 2a 3b 4a 5a»): the place «Woche», the Sunday
// planning, the holidays and «Diese Woche» on Heute. Fictional data (home0460-fixture.js, test_data_gtp_);
// the clock stands on Friday 9 October 2026, 09:00 (week of Monday 5 October).
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { BAR_PLACES } from '../../src/lib/nav.js';
import { KINDS } from '../../src/lib/woche/kinds.js';
import { flowSeeded } from './wall-fixture.js';
import { put } from './aktiv-fixture.js';

/** «Still to plan» is folded at first (Noah 2.11.2026): open it, it stays open. */
const openSg = async (page) => {
  const b = page.locator('[data-sg-toggle]');
  if ((await b.getAttribute('aria-expanded')) !== 'true') await b.click();
  await expect(b).toHaveAttribute('aria-expanded', 'true');
};

/** The fixture with a week: training sessions (one today, one last Tuesday as «like last week»), a date, two to-dos. */
function weekFixture() {
  const data = homeFixture();
  data.tables.settings.push(
    { key: 'training.plan', value: { sessions: [
      { id: 'test_data_gtp_s1', day: day(0), kind: 'bike', name: 'test_data_gtp_ Intervalle', mins: 60, zone: 4 },
      { id: 'test_data_gtp_s2', day: day(-10), kind: 'run', name: 'test_data_gtp_ Lauf', mins: 45, zone: 2 },
      { id: 'test_data_gtp_s3', day: day(2), kind: 'bike', name: 'test_data_gtp_ Lange Ausfahrt', mins: 180, zone: 2 },
    ] } },
    { key: 'week.items', value: [
      { id: 'test_data_gtp_d1', kind: 'date', title: 'test_data_gtp_ Zahnarzt', day: day(0), time: '07:45' },
      { id: 'test_data_gtp_t1', kind: 'todo', title: 'test_data_gtp_ Schlauch bestellen', day: day(0) },
      { id: 'test_data_gtp_t2', kind: 'todo', title: 'test_data_gtp_ Fotos sichern', day: null },
    ] },
  );
  return data;
}

test('Woche: the days with their kinds, chips hide a kind, a to-do is ticked, a date added', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: weekFixture() });
  const phone = info.project.name === 'phone';
  // the phone bar keeps five places (Noah 1a); N1 (Noah 20.10.2026 «2a»): Material sits with Velos (its link on Velos)
  if (phone) {
    const bar = page.locator('nav.bottom a[data-place]');
    await expect(bar).toHaveCount(BAR_PLACES.length);
    for (const [i, p] of BAR_PLACES.entries()) await expect(bar.nth(i)).toContainText(T(p.label));
    await page.goto('./#/bikes');
    await expect(page.locator('a[data-gear-link][href="#/gear"]')).toBeVisible();
    await page.locator('nav.bottom a[data-place="week"]').click();
  } else {
    await page.locator('.side li[data-place="week"] > a.pa').click();
  }
  await expect(page).toHaveURL(/#\/week$/);
  await expect(page.locator('h1')).toHaveText(T('This week'));
  const fri = page.locator(`[data-day="${day(0)}"]`);
  await expect(fri.locator('[data-entry]')).toHaveCount(4); // the session, the dentist, the to-do and the fixture's test trip
  await expect(fri.locator('[data-entry]').first()).toContainText('07:45');
  await expect(page.locator('[data-filter]')).toHaveCount(KINDS.length);
  // the filter chips sit in a fold (Impeccable P5)
  await page.locator('[data-week-filters] > summary').click();
  // «Still to plan» is folded with its count; a tap opens it and the phone remembers it
  await expect(page.locator('[data-sg-toggle]')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('[data-sugg]')).toHaveCount(0);
  await expect(page.locator('[data-sg-toggle]')).toContainText(/\d/);
  await openSg(page);
  await page.reload();
  await expect(page.locator('[data-sg-toggle]')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('[data-week-filters] > summary').click(); // the reload closed the filter fold again
  // the to-do without a day waits under «Still to plan»
  await expect(page.locator('[data-sugg="todo:test_data_gtp_t2"]')).toBeVisible();
  // hide the to-dos, show them again
  await page.locator('[data-filter="todo"]').click();
  await expect(fri.locator('[data-kind="todo"]')).toHaveCount(0);
  await expect(page.locator('[data-sugg="todo:test_data_gtp_t2"]')).toHaveCount(0);
  await page.locator('[data-filter="todo"]').click();
  // «Where do the suggestions come from?» (Noah 2.11.2026 «a»): a source off, its suggestion goes; Undo brings it back
  await page.locator('[data-sg-sources] > summary').click();
  await page.locator('[data-sg-source="todo"]').uncheck();
  await expect(page.locator('[data-sugg="todo:test_data_gtp_t2"]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(page.locator('[data-sugg="todo:test_data_gtp_t2"]')).toBeVisible();
  // Warteliste F3: an own to-do without a day is no app idea: it says so and has «Remove» instead of «Never suggest»
  const own = page.locator('[data-sugg="todo:test_data_gtp_t2"]');
  await expect(own.locator('small')).toContainText(T('Your to-do, no day yet · fits {day}', { day: '' }).split(' · ')[0]);
  await expect(own.locator('[data-sg-never]')).toHaveCount(0);
  // Warteliste F4: removing asks first; «Cancel» keeps it, «Delete» removes it with Undo
  await own.locator('[data-sg-remove]').click();
  await page.getByTestId('ask-delete').getByRole('button', { name: T('Cancel'), exact: true }).click();
  await expect(own).toBeVisible();
  await own.locator('[data-sg-remove]').click();
  await page.getByTestId('ask-delete').getByRole('button', { name: T('Delete'), exact: true }).click();
  await expect(own).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(own).toBeVisible();
  // «Change season ideas» (Noah 2.11.2026 «c»): add an own idea for October; it shows as a suggestion; delete asks and has Undo
  await page.locator('[data-sg-ideas] > summary').click();
  await page.locator('[data-season-add]').click();
  await page.locator('[data-season-form] input[type="text"]').fill('test_data_gtp_ Zelt prüfen');
  const sel = page.locator('[data-season-form] select');
  await sel.nth(0).selectOption('10');
  await sel.nth(1).selectOption('10');
  await page.locator('[data-season-form]').getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('[data-season-row^="own"]')).toHaveCount(1);
  await expect.poll(async () => { // a phone shows five suggestions first
    if (await page.locator('[data-sugg-more]').count()) await page.locator('[data-sugg-more]').click();
    return page.locator('[data-sugg^="season:own"]').count();
  }).toBe(1);
  await expect(page.locator('[data-sugg^="season:own"]')).toContainText('test_data_gtp_ Zelt prüfen');
  // «Never suggest» (Noah 2.11.2026 «b»): away for good, back with «Show again» (an app idea, not an own to-do)
  const ref = await page.locator('[data-sugg^="season:own"]').getAttribute('data-sugg');
  await page.locator(`[data-sugg="${ref}"] [data-sg-never]`).click();
  await expect(page.locator(`[data-sugg="${ref}"]`)).toHaveCount(0);
  await page.locator('[data-sg-never-list] > summary').click();
  await page.locator(`[data-sg-again="${ref}"]`).click();
  await expect(page.locator(`[data-sugg="${ref}"]`)).toBeVisible();
  await page.locator('[data-season-row^="own"] [data-season-del]').click();
  await page.getByTestId('ask-delete').getByRole('button', { name: T('Delete'), exact: true }).click();
  await expect(page.locator('[data-sugg^="season:own"]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(async () => {
    if (await page.locator('[data-sugg-more]').count()) await page.locator('[data-sugg-more]').click();
    return page.locator('[data-sugg^="season:own"]').count();
  }).toBe(1);
  // tick the to-do
  const todo = fri.locator('[data-entry="test_data_gtp_t1"]');
  await todo.getByRole('button', { name: T('Done: {title}', { title: 'test_data_gtp_ Schlauch bestellen' }) }).click();
  await expect(todo).toHaveClass(/done/);
  // add a date for tomorrow
  await page.locator('[data-add="date"]').click();
  const form = page.locator('[data-week-form]');
  await form.getByLabel(T('Date|week')).fill('test_data_gtp_ Tennis');
  await form.getByLabel(T('Day')).fill(day(1));
  await form.getByLabel(T('Time')).fill('18:00');
  await form.getByRole('button', { name: T('Save') }).click();
  await expect(page.locator(`[data-day="${day(1)}"] [data-kind="date"]`)).toContainText('test_data_gtp_ Tennis');
  // «Planen als verbindende Mitte» 3a: «Add to plan» in a day opens the form with that day
  const planBtn = page.locator(`[data-day-add="${day(2)}"]`);
  if (await planBtn.count()) {
    if (!(await planBtn.isVisible())) await page.locator(`[data-day="${day(2)}"] > summary`).click();
    await planBtn.click();
    await expect(form.getByLabel(T('Day'))).toHaveValue(day(2));
    await form.getByRole('button', { name: T('Cancel') }).click();
  }
  // take the suggestion: the to-do gets a day
  // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «3b»): «Take» opens the window with the proposed day; «Plan it» writes
  await page.locator('[data-sugg="todo:test_data_gtp_t2"]').getByRole('button', { name: T('Take') }).click();
  const planSheet = page.locator('[data-plan-sheet]');
  await expect(planSheet).toBeVisible();
  await expect(planSheet.locator('[data-plan-day].on')).toHaveCount(1);
  await planSheet.locator('[data-plan-save]').click();
  await expect(page.locator('[data-entry="test_data_gtp_t2"]')).toHaveCount(1);
});

test('Heute: the week card shows the dots of the plan, today by the plan and the way to the week', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: weekFixture() });
  const card = page.locator('[data-section="week"]');
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('[data-today-plan]')).toContainText(T('Today by the plan'));
  // «Tour nur einmal» (Noah «3a» 08.12.2026): the trips of today and tomorrow stand in «My tour»; here only their number, with a link
  await expect(card.locator('[data-today-plan] [data-entry]')).toHaveCount(3);
  await expect(card.locator(`li[data-day="${day(0)}"] [data-plan-dots] i`)).toHaveCount(4); // sport, date, to-do, trip
  await expect(card.locator('[data-week-tours]')).toContainText(/1 Tour heute · 1 Tour morgen/);
  await expect(card.locator('[data-tomorrow]')).toHaveCount(0);
  await card.locator('[data-to-week]').click();
  await expect(page).toHaveURL(/#\/week$/);
});

test('Woche planen: one mask, as usual from your ticks, change a proposal, to-dos and bike without a day, done', async ({ page, context }, info) => {
  // «Woche planen einfacher» (Noah «1-6a» 07.12.2026): Yoga ticked on four Saturdays in a row at 08:00 (90 minutes) is proposed for the coming Saturday, at 08:00
  const T = await openHome(page, context, info, { data: weekFixture() });
  await flowSeeded(page);
  // the proposals count what the plan holds already (Noah «alle lösen» 02.01.2027): the plan of 4 h fits the usual week only when the last weeks held about as much,
  // so one 5 h tick on a weekday of its own in each of the four weeks (never two on the same weekday: no second proposal) lifts the usual week
  await put(page, { flowLog: [-6, -13, -20, -27].map((n) => ({ id: `test_data_gtp_yoga${n}`, actId: 'yoga', day: day(n), at: `${day(n)}T09:30:00+02:00`, min: 90, n: 1 })).concat([-10, -16, -22, -28].map((n) => ({ id: `test_data_gtp_more${n}`, actId: 'yoga', day: day(n), at: `${day(n)}T09:30:00+02:00`, min: 300, n: 1 }))) });
  await page.goto('./#/week/plan');
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('Plan the week'));
  // one mask: the days, the one line of the week and the dates are all there at once, no steps
  await expect(page.locator('[data-plan-days] [data-plan-day]')).toHaveCount(7);
  await expect(page.locator('[data-week-line]')).toBeVisible();
  await expect(page.locator('[data-plan-day]').filter({ hasText: 'test_data_gtp_ Zahnarzt' })).toHaveCount(1);
  await expect(page.locator('[data-plan-start]')).toHaveAttribute('data-plan-start', 'usual');
  // the proposal: Yoga on the coming Saturday at the usual time, with the minutes you usually take
  const prop = page.locator('[data-proposal]');
  await expect(prop).toHaveCount(1);
  await expect(page.locator(`[data-plan-day="${day(1)}"] [data-proposal]`)).toContainText('08:00');
  await expect(prop).not.toContainText(T('in {n} of 4 weeks', { n: 4 })); // said only below three of four weeks
  await expect(page.locator('[data-plan-key]')).toBeVisible();
  // «Leer» shows no proposal, «Wie meistens» brings it back
  await page.locator('[data-plan-start-btn="empty"]').click();
  await expect(prop).toHaveCount(0);
  await page.locator('[data-plan-start-btn="usual"]').click();
  await expect(prop).toHaveCount(1);
  // a proposal is changed in the window (day stays, time 07:15) and written into the training plan
  await prop.locator('button.tx').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('#pl-time').fill('07:15');
  await sheet.locator('[data-plan-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(prop).toHaveCount(0);
  await expect(page.locator(`[data-plan-day="${day(1)}"] [data-session]`)).toContainText('07:15');
  // «Planen als verbindende Mitte» 1a: a session is added right on its day
  await page.locator(`[data-add-training="${day(2)}"]`).click();
  await page.locator(`[data-add-pick="${day(2)}"] [data-add-own]`).click();
  await page.locator('[data-plan-training] input[type="text"]').fill('test_data_gtp_ Neue Einheit');
  await page.locator('[data-plan-training] button[type="submit"]').click();
  await expect(page.locator(`[data-plan-day="${day(2)}"]`)).toContainText('test_data_gtp_ Neue Einheit');
  // «Noch ohne Tag»: the to-do without a day is taken, the bike service too
  const todo = page.locator('[data-plan-open] [data-sugg="todo:test_data_gtp_t2"]');
  await todo.getByRole('button', { name: T('Take {name}', { name: 'test_data_gtp_ Fotos sichern' }) }).click();
  await expect(todo).toHaveCount(0);
  const bike = page.locator('[data-plan-open] [data-sugg^="bike:bike-test:"]').first();
  await expect(bike).toBeVisible();
  await bike.getByRole('button', { name: /übernehmen|^Take/ }).click();
  await page.locator('[data-finish]').click();
  await expect(page.locator('[data-plan-done]')).toContainText(T('Your week is planned'));
  await expect(page.locator('[data-plan-done-sum]')).toContainText(/\d/); // the number of sessions and the hours
  await page.locator('[data-plan-done-week]').click();
  await expect(page.locator('[data-kind="bike"]')).not.toHaveCount(0);
  await expect(page.locator('[data-plan-week]')).toHaveText(T('Plan the week again'));
});

test('Woche planen: any activity is pulled onto a day, or tapped, and the window asks day and time', async ({ page, context }, info) => {
  // «Meine Aktivitäten» (Noah «6a» 07.12.2026): Yoga is in the list; pulled onto Sunday it opens the window with Sunday chosen; Undo takes it back
  const T = await openHome(page, context, info, { data: weekFixture() });
  await flowSeeded(page);
  await put(page, { flowLog: [-6, -13].map((n) => ({ id: `test_data_gtp_yoga${n}`, actId: 'yoga', day: day(n), at: `${day(n)}T19:00:00+02:00`, min: 45, n: 1 })) });
  await page.goto('./#/week/plan');
  await page.reload();
  const chip = page.locator('[data-palette-act="yoga"]');
  await chip.scrollIntoViewIfNeeded();
  await expect(chip).toBeVisible();
  // tapped: the window opens with the first day to come
  await chip.click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-day].on')).toHaveAttribute('data-plan-day', day(0));
  await sheet.getByRole('button', { name: T('Close') }).click();
  await expect(sheet).toHaveCount(0);
  // pulled onto Sunday (on the computer the activities stand beside the days; on a phone the days are far below the list, so the way there is the tap)
  if (info.project.name === 'desktop') {
    const target = page.locator(`[data-plan-day="${day(2)}"]`);
    await target.scrollIntoViewIfNeeded();
    const from = await chip.boundingBox();
    const to = await target.boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 12, from.y + from.height / 2 + 12, { steps: 3 });
    await page.mouse.move(to.x + to.width / 2, to.y + 20, { steps: 8 });
    await page.mouse.up();
  } else {
    await chip.click();
    await sheet.locator(`[data-plan-day="${day(2)}"]`).click();
  }
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-day].on')).toHaveAttribute('data-plan-day', day(2));
  await expect(sheet.locator('#pl-time')).toHaveValue('18:15'); // your usual start of Yoga: ticked at 19:00 after 45 minutes
  await sheet.locator('[data-plan-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator(`[data-plan-day="${day(2)}"] [data-session]`).filter({ hasText: 'Yoga' })).toContainText('18:15');
});

test('Ferien: entered once, the training plan pauses and the packing list comes the day before', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: weekFixture() });
  await page.goto('./#/week/away');
  await expect(page.locator('h1')).toHaveText(T('Holidays and time away'));
  await page.locator('[data-add-away]').click();
  const form = page.locator('[data-away-form]');
  await form.getByLabel(T('From|away')).fill(day(1));
  await form.getByLabel(T('To|away')).fill(day(2));
  await form.getByLabel(T('Name')).fill('test_data_gtp_ Jura');
  for (const k of ['pause', 'service', 'pack']) await expect(form.locator(`[data-switch="${k}"]`)).toBeChecked();
  await expect(form.locator('[data-switch="shift"]')).not.toBeChecked();
  await form.getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('[data-away]')).toContainText('test_data_gtp_ Jura');
  await page.goto('./#/week');
  await openSg(page);
  // Sunday's long ride falls on the holidays: no entry, a suggestion to leave it out
  await expect(page.locator('[data-entry="tr:test_data_gtp_s3"]')).toHaveCount(0);
  await expect(page.locator('[data-sugg="drop:test_data_gtp_s3"]')).toBeVisible();
  // the packing list as a to-do today (the day before)
  await expect(page.locator(`[data-day="${day(0)}"] [data-kind="todo"]`).filter({ hasText: 'test_data_gtp_ Jura' })).toHaveCount(1);
  await expect(page.locator(`[data-day="${day(1)}"] [data-kind="away"]`).filter({ hasText: 'test_data_gtp_ Jura' })).toHaveCount(1);
});

test('Ferien: deleting a stay waits in Recently deleted and comes back with Back', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: weekFixture() });
  await page.goto('./#/week/away');
  await page.locator('[data-add-away]').click();
  const form = page.locator('[data-away-form]');
  await form.getByLabel(T('From|away')).fill(day(1));
  await form.getByLabel(T('To|away')).fill(day(2));
  await form.getByLabel(T('Name')).fill('test_data_gtp_ Jura');
  await form.getByRole('button', { name: T('Save') }).click();
  const row = page.locator('[data-away]', { hasText: 'test_data_gtp_ Jura' });
  await expect(row).toHaveCount(1);
  await row.click();
  await page.locator('[data-away-form]').getByRole('button', { name: T('Delete'), exact: true }).click();
  await expect(row).toHaveCount(0);
  await page.goto('./#/me/trash');
  const rows = page.locator('[data-trash-row]');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('test_data_gtp_ Jura');
  await rows.first().locator('[data-trash-back]').click();
  await page.goto('./#/week/away');
  await expect(page.locator('[data-away]', { hasText: 'test_data_gtp_ Jura' })).toHaveCount(1);
});

test('Content: weather per day, the rainy long ride moves, last week, load hints and trip to-dos', async ({ page, context }, info) => {
  // the home forecast: rain on Sunday (the long ride), dry otherwise
  await page.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const days = [...Array(16).keys()].map((n) => day(n));
    return route.fulfill({ json: { daily: { time: days, temperature_2m_min: days.map(() => 6), temperature_2m_max: days.map((d, n) => 12 + n), precipitation_sum: days.map((d, n) => (n === 2 ? 12 : 0)), precipitation_probability_max: days.map((d, n) => (n === 2 ? 90 : 5)) } } });
  });
  const data = weekFixture();
  data.tables.settings.find((s) => s.key === 'training.plan').value.sessions.push({ id: 'test_data_gtp_s4', day: day(-1), kind: 'bike', name: 'test_data_gtp_ Schwellen', mins: 75, zone: 4 });
  data.tables.settings.find((s) => s.key === 'training.plan').value.sessions[0].zone = 4;
  const T = await openHome(page, context, info, { data });
  await page.goto('./#/week');
  await expect(page.locator(`[data-day="${day(2)}"] [data-wx="wet"]`)).toBeVisible();
  await expect(page.locator(`[data-day="${day(1)}"] [data-wx="dry"]`)).toBeVisible();
  // 3b last week in one line, 2a the hint on two hard days
  await expect(page.locator('[data-review]')).toContainText(T('Last week: {list}', { list: '' }).trim());
  await expect(page.locator('[data-load-hint="twoHard"]')).toBeVisible();
  // 5a the trip tomorrow: packing list, weather and bike check today
  await openSg(page);
  // «Handy kürzer» (Noah 20.10.2026 «4b»): a phone shows five suggestions first; open the rest
  if (await page.locator('[data-sugg-more]').count()) await page.locator('[data-sugg-more]').click();
  for (const what of ['pack', 'wx', 'bike']) await expect(page.locator(`[data-sugg="tour:test_data_gtp_Herbstrunde:${what}"]`)).toBeVisible();
  const pack = page.locator('[data-sugg="tour:test_data_gtp_Herbstrunde:pack"]');
  await pack.getByRole('button', { name: T('Take') }).click();
  await page.locator('[data-plan-sheet] [data-plan-save]').click(); // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «3b»): the window confirms the proposed day
  await expect(page.locator(`[data-day="${day(0)}"] [data-kind="todo"]`).filter({ hasText: T('Packing list: {trip}', { trip: 'test_data_gtp_ Herbstrunde' }) })).toHaveCount(1);
  await expect(pack).toHaveCount(0);
  // 1a the long ride on rainy Sunday moves to dry Saturday
  const wx = page.locator('[data-sugg="wx:test_data_gtp_s3"]');
  await wx.getByRole('button', { name: T('Move|week') }).click();
  await page.locator('[data-plan-sheet] [data-plan-save]').click();
  await expect(page.locator(`[data-day="${day(1)}"] [data-entry="tr:test_data_gtp_s3"]`)).toHaveCount(1);
  await expect(wx).toHaveCount(0);
});
