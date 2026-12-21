// Gesamttest round 1, part 3: the same number in every place. With the big fictional data set:
// - things due per bike: Today (the bike cards "N due" and the rows of "Important today"; v0.46.0
//   replaced "Bikes ready?"), Bike care, the trip's Plan ("Before the trip") and the count on the
//   Bikes place in the bar,
// - open notes: the "More" button, Today's "N notes to sort", the Inbox page and the stored notes,
// - inventory and wishlist: Today's "Your data" and "Weigh" counts and the Gear page (v0.46.0 has no
//   Gear tile any more),
// - trips: Today's "Last 12 months" and the Review page; open debriefs on Past trips and Debrief
//   (v0.46.0 has no Trips tile with "Past trips (n)" any more).
import { test, expect } from '@playwright/test';
import { start, table, fixture, tr, esc, openData } from './lib.js';
import { flowSeeded, putWall, withoutMeineTour } from '../wall-fixture.js';
import { openViews } from '../gearmenu.js';

const T = tr('de');
const num = (s) => {
  const m = String(s ?? '').replace(/[’']/g, '').match(/\d+/);
  return m ? Number(m[0]) : 0;
};

test('due counts: Today, Plan, Bike care and the bar agree', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const { summary } = fixture();
  const bikes = await table(page, 'bikes');
  const nameOf = Object.fromEntries(bikes.map((b) => [b.id, b.name]));

  // Today (v0.46.0): one card per bike, "12'800 km · 5 due" when something is due
  await page.goto('./#/');
  await page.reload();
  const today = {};
  const cards = page.locator('[data-section="bikes"] a.bk[data-bike]');
  await expect(cards).toHaveCount(summary.bikeIds.length);
  const dueWord = esc(T('{n} due', { n: '' }).trim());
  for (const card of await cards.all()) {
    const id = await card.getAttribute('data-bike');
    const line = (await card.locator('.ln').textContent()).trim();
    const m = line.match(new RegExp(`(\\d+) ${dueWord}$`));
    today[nameOf[id]] = (await card.getAttribute('data-tone')) === 'due' && m ? Number(m[1]) : 0;
  }
  // … and "Important today" names each bike with something due (the same number, or one job
  // "lube the chain" / "top up the sealant" with its own button)
  // v0.155.0 «Heute neu geordnet» (2a, changed on purpose): one line with two rows; the rows arrive one source
  // after the other, so open «Show all» whenever it is there and closed, until a row per due bike shows
  const more = page.locator('[data-section="today"] button.more');
  const careRows = page.locator('[data-section="today"] li[data-row="care"]');
  const dueBikes = Object.values(today).filter((n) => n > 0).length;
  await expect(async () => {
    if ((await more.count()) && (await more.getAttribute('aria-expanded')) === 'false') await more.click();
    await expect(careRows).toHaveCount(dueBikes, { timeout: 1000 });
  }).toPass({ timeout: 15000 });
  const fromRows = {};
  for (const row of await careRows.all()) {
    const text = (await row.locator('.tx').textContent()).trim();
    const name = Object.values(nameOf).find((n) => text.startsWith(`${n}:`));
    expect(name, `Important today row "${text}" names a bike`).toBeTruthy();
    const m = text.slice(name.length).match(/(\d+)/);
    fromRows[name] = m ? Number(m[1]) : 1;
    // v0.137.0 (Durchklick H2, Noah «4a»): a count says «{n} due», the same short word as the bike cards
    if (m) expect.soft(text, 'Important today says «{n} due»').toMatch(new RegExp(`^${esc(name)}: \\d+ ${dueWord}$`));
  }
  expect(fromRows, 'Important today = the bike cards (bikes with something due)').toEqual(Object.fromEntries(Object.entries(today).filter(([, n]) => n > 0)));

  // Bike care (v0.105.0 Design-Refresh P7, V6/V7: the overview lists the bikes as rows; each bike's
  // care page carries its section with the count)
  const care = {};
  for (const id of summary.bikeIds) {
    await page.goto(`./#/bikes?tab=care&bike=${id}`);
    await page.reload();
    const sec = page.locator(`section.acc[id="care-${id}"]`);
    await expect(sec).toBeVisible();
    care[nameOf[id]] = num(await sec.locator('.ah .r .badge').first().textContent());
  }
  expect(care, 'Bike care per bike = Today per bike').toEqual(today);

  // the bar: no number badge on «Velos» any more (Noah 09.12.2026 «Jetzt weg (zahlen)»); the open points show on the pages
  await expect(page.locator('a[href="#/bikes"] .due')).toHaveCount(0);

  // Plan, "Before the trip": the bike's count (short day rides show none, on purpose)
  for (const tripId of [summary.tripIds.runningDay, summary.tripIds.event, summary.tripIds.day, summary.tripIds.tent]) {
    const trip = (await table(page, 'trips')).find((t) => t.id === tripId);
    await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), tripId);
    await page.goto('./#/pack');
    await page.reload();
    const line = page.locator('summary, button, a').filter({ hasText: T('Before the trip') }).first();
    await expect(line).toBeVisible();
    const planOf = async () => {
      const text = (await line.textContent()).replace(/\s+/g, ' ');
      const m = text.match(new RegExp(`${esc(T('Bike care'))}[^·]*?(\\d+) ${esc(T('{n} due', { n: '' }).trim())}`)) ?? text.match(/Velopflege[^·]*?(\d+)\s*fällig/);
      return { text, plan: m ? Number(m[1]) : /nichts fällig|nothing due/.test(text) ? 0 : null };
    };
    // the line of the Plan counts what is due once the trip page has read its data (a first look can show one point less):
    // wait until it says the number of Bike care; if it never does, the check below still fails with both numbers
    if (Number(trip.days) > 1 || trip.event || care[nameOf[trip.bikeId]]) await expect.poll(async () => (await planOf()).plan, { timeout: 8000 }).toBe(care[nameOf[trip.bikeId]]).catch(() => {});
    const { text, plan } = await planOf();
    // v0.25.0: a short ride (1 day, no event) shows no bike care list in the Plan (it stays in Bikes);
    // v0.45.1 (G013a): but when something is due, one quiet line with the same count and a link.
    const short = !(Number(trip.days) > 1) && !trip.event;
    const want = care[nameOf[trip.bikeId]];
    if (short && !want) expect.soft(text, `Plan of short ride ${trip.title} shows no bike care`).not.toMatch(/Velopflege|Bike care/);
    else expect.soft(plan, `Plan of ${trip.title}: "${text}" vs Bike care ${want}`).toBe(want);
    if (short && want) {
      await line.click();
      const link = page.locator('details[open] a.care-more').filter({ hasText: T('Bike care') }).first();
      await expect(link).toHaveAttribute('href', /#\/bikes\?.*tab=care/);
      // only the fold «Before the trip» itself: since the trip page has more open folds («Charge the evening before», 0/3), any `details[open]` is too wide
      await expect(line.locator('xpath=ancestor::details[1]').locator('.in ul:not(.prep-rows) li')).toHaveCount(0);
    }
  }
  expect(errors).toEqual([]);
});

test('notes, gear and past trips: the same counts everywhere', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const notes = await table(page, 'notes');
  const open = notes.filter((n) => n.status === 'open').length;
  await page.goto('./#/');
  await page.reload();
  // «Heute neu» A (0.165.0, changed on purpose): «Weigh» and the 12 months left the ready wall (they stay in the
  // catalog); a wall with them
  await flowSeeded(page);
  await putWall(page);
  // "Me, Inbox: n to sort" (v0.76.0: «Ich» took the place of «More»)
  // (since 21.11.2026 the label may end with the state of the sync: «. Sync is off»)
  await expect(page.locator('a.me')).toHaveAttribute('aria-label', new RegExp(`^${T('Me, Inbox: {n} to sort', { n: open }).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\. .+)?$`));
  // Heute entdoppeln (Noah 30.11.2026 «3a»): the notes to sort are an app hint; they wait under Me, «Waiting for you»,
  // not in «Important today». Today says each thing once, so the row is not there.
  await expect(page.locator('[data-section="today"] li[data-row="inbox"]')).toHaveCount(0);
  await page.goto('./#/me');
  if (open) {
    await expect(page.locator('[data-section="waiting"] li[data-wait="inbox"] b')).toHaveText(T(open === 1 ? 'Inbox: {n} note to file' : 'Inbox: {n} notes to file', { n: open }));
  }
  await page.goto('./#/');

  // Today's "Your data" and "Weigh" (what waits to be weighed) vs the stored data and the Gear page
  const items = await table(page, 'items');
  const trips = await table(page, 'trips');
  const owned = items.filter((i) => i.ownership === 'owned' || i.ownership === 'unclear').length;
  const wish = items.filter((i) => i.ownership === 'wishlist' || i.ownership === 'to-buy').length;
  // v0.94.0 «Kachel-Wand»: «Weigh» is a small tile on Today's wall, «Data and backup» lives under Me
  const weighToday = num(await page.locator('.wall [data-fn="weigh"] .bd').textContent());
  const data = await openData(page);
  await expect(data.locator('.csum')).toContainText(T('{n} items', { n: items.length }));
  await expect(data.locator('.csum')).toContainText(T('{n} trips', { n: trips.length }));
  await page.goto('./#/gear');
  await page.reload();
  // v0.47.2: the views carry the counts; what waits for the scale is on "Record weights" in •••
  // Material aufräumen (Noah 23.11.2026): the views sit in the menu «Ansicht» (closed at the start)
  await openViews(page);
  const views = page.getByRole('group', { name: T('Views') });
  await expect(views.locator('[data-view="all"] small')).toHaveText(String(owned));
  // Impeccable (18.10.2026): the wishlist is the tab «Einkauf»; its count is in the head there
  await page.goto('./#/gear?view=wish');
  await expect(page.locator('.page-sub')).toContainText(wish === 1 ? T('{n} wish', { n: wish }) : T('{n} wishes', { n: wish }));
  await page.goto('./#/gear?view=all');
  await page.getByLabel(T('More for Gear')).click();
  // changed on purpose (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4): «Record weights» is part of the helper «Put gear in order»;
  // its badge counts weights AND categories, so the number to compare is «{n} without weight» in the line of the helper
  await page.locator('[data-gear-quick-item="tidy"]').click();
  const counts = page.locator('[data-tidy-counts]');
  await expect(counts).toBeVisible();
  const withoutWeight = (await counts.textContent()).match(new RegExp(T('{n} without weight', { n: '(\\d+)' })));
  const weighGear = withoutWeight ? Number(withoutWeight[1]) : 0;
  expect(weighToday, `Today "Weigh" (${weighToday}) vs Gear "Put gear in order": ${await counts.textContent()}`).toBe(weighGear);

  // Today's "Last 12 months" vs the Rückblick page (v0.49.0 R1: #/review leads to its part «Letzte 12 Monate»)
  await page.goto('./#/');
  await page.reload();
  const year = page.locator('[data-year-row] dl > div');
  await expect(year.first()).toBeVisible();
  const yTrips = num(await year.nth(0).locator('dd').textContent());
  const yKm = num((await year.nth(1).locator('dd').textContent()).replace(/[’'\s]/g, ''));
  await page.goto('./#/review');
  await page.reload();
  const per = page.locator('main section.period');
  await expect(per).toBeVisible();
  // SN2 «Seiten neu» answer 2b: the long table under «Alle Kennzahlen» is open on a computer; UI-Regeln Teil 2
  // (Noah 14.10.2026 «a», changed on purpose): on a phone it starts closed, one tap opens it
  const allFig = per.getByRole('button', { name: T('All figures') });
  if (info.project.name === 'phone') {
    await expect(allFig).toHaveAttribute('aria-expanded', 'false');
    await allFig.click();
  }
  await expect(allFig).toHaveAttribute('aria-expanded', 'true');
  const rvVal = async (label) => num((await per.getByRole('row').filter({ has: page.getByRole('rowheader', { name: label, exact: true }) }).locator('td').first().textContent()).replace(/[’'\s]/g, ''));
  expect(await rvVal(T('Trips')), 'Today "Last 12 months" trips = Rückblick').toBe(yTrips);
  expect(await rvVal(T('Distance')), 'Today "Last 12 months" km = Rückblick').toBe(yKm);

  // Past trips: the open debriefs there = the open debriefs on the Rückblick page
  // (SN2/SN4 «Seiten neu»: each is a «Bewerten» button, in its row there and on top of the Rückblick)
  const rateName = new RegExp(`^${esc(T('Rate|debrief'))}: `);
  await page.goto('./#/pack/past');
  await page.reload();
  await expect(page.locator('main table.tt a').filter({ hasText: 'test_data_gtp_' }).first()).toBeVisible();
  // the Rückblick lists every open debrief, Vergangene Touren those of its period: show all years
  await page.getByRole('group', { name: T('Period') }).getByRole('button', { name: T('All|period') }).click();
  const openPast = await page.locator('main table.tt').getByRole('link', { name: rateName }).count();
  await page.goto('./#/debrief');
  await page.reload();
  // Impeccable Rückblick 2: on the Rückblick the button says «Rückblick schreiben» or «Rückblick weiterschreiben»
  const writeName = new RegExp(`^(${esc(T('Write the debrief'))}|${esc(T('Continue the debrief'))}): `);
  const openOf = () => page.locator('main [data-open-debrief]').getByRole('link', { name: writeName }).count();
  await expect.poll(openOf, { message: `Past trips (${openPast} open) vs Rückblick` }).toBe(openPast);
  info.annotations.push({ type: 'past', description: `year ${yTrips} trips ${yKm} km, ${openPast} open debriefs, weigh ${weighToday}` });

  // Inbox page
  await page.goto('./#/inbox');
  await page.reload();
  // Impeccable Runde 2 (changed on purpose): «Earlier · n notes» starts folded; open it to count every note
  const earlier = page.locator('main details.older');
  await expect(page.locator('main li').filter({ hasText: 'test_data_gtp_ note' }).first()).toBeVisible();
  if (await earlier.count()) {
    await earlier.locator('summary').click();
    await expect(earlier).toHaveAttribute('open', '');
  }
  // the fold's `open` attribute comes first, the rows follow after its toggle event (`bind:open` + `{#if olderOpen}`): wait for them, never read once
  await expect
    .poll(() => page.locator('main li').filter({ hasText: 'test_data_gtp_ note' }).count(), { message: 'Inbox shows every open note' })
    .toBeGreaterThanOrEqual(open);
  expect(errors).toEqual([]);
});

// v0.137.0 (Durchklick H1, Noah «3a»): the next trip on Today keeps its weight line and adds a small
// line with the whole weight (food, water and worn items), the same number as the trip head.
test('trip weight: the small line on Today = the trip head', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/');
  await page.reload();
  await withoutMeineTour(page); // the big trip card stands without «My tour» (Noah 30.11.2026 «2a»)
  const card = page.locator('section[data-section="trip"]');
  await expect(card).toBeVisible();
  const line = card.locator('[data-pack-weight]');
  await expect(line).toBeVisible();
  const text = (await line.textContent()).trim();
  expect(text.startsWith(T('with food, water and worn items {w}', { w: '' }).trim())).toBe(true);
  const weight = (s) => s.match(/\d+(?:[.,]\d+)?\s*k?g/)?.[0].replace(/\s+/g, '');
  const id = await card.getAttribute('data-trip');
  await page.evaluate((v) => localStorage.setItem('pack.currentTrip', v), id);
  await page.goto('./#/pack');
  await page.reload();
  const head = page.locator('section.trip-band span.num b').first();
  await expect(head).toBeVisible();
  expect(weight(text), `Today «${text}» vs trip head`).toBe(weight(await head.textContent()));
  expect(errors).toEqual([]);
});
