// Bereich: Heute
// «HFV in den Vordergrund» (Noah 29.11.2026 «1a 3a»): the HFV is the first field of «Dein Körper heute», a high value says it in one
// quiet line, and the limit can be changed or switched off. German UI, fictional data written straight into the database.
import { test, expect } from './clock.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

/** A year of fictional days: HFV between 55 and 74, today `today` ms. */
const year = (today, high = false) =>
  Array.from({ length: 400 }, (_, i) => ({
    date: addDays(TODAY, -i),
    restingHr: 50 + (i % 3),
    // high: every 10th day of the year is a high day of 90 and more
    hrvMs: i === 0 ? today : high && i % 10 === 0 ? 90 + (i % 7) : 55 + ((i * 7) % 20),
    azm: 20,
    sleep: { asleepMin: 440, efficiency: 91 },
    at: `${addDays(TODAY, -i)}T07:00:00Z`,
  }));

async function open(page, context, hrv, extra = [], rows = {}, high = false) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/');
  await ready(page);
  await put(page, {
    healthDays: year(hrv, high),
    ...rows,
    settings: [{ key: 'health', value: { connected: true, values: ['sleep', 'steps', 'azm', 'restingHr', 'hrvMs'], fetch: 'manual', lastSync: `${TODAY}T05:42:00.000Z` } }, ...extra],
  });
  await page.reload();
  await ready(page);
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return page.locator('[data-section="body"]');
}

test('HF1: the HFV comes first with its line, a high value says it quietly, «Heute nicht» hides it for the day', async ({ page, context }, info) => {
  const body = await open(page, context, 96);
  await expect(body.locator('[data-body]').first()).toHaveAttribute('data-body', 'hrv');
  await expect(body.locator('[data-body="hrv"] .num').first()).toHaveText('96');
  await expect(body.locator('[data-body-spark] svg')).toBeVisible();
  const note = body.locator('[data-body-note="hfv"]');
  await expect(note).toHaveCount(1);
  await expect(note).toContainText('Deine HFV ist heute 96 ms');
  await expect(note).toContainText('Ein guter Tag, etwas Forderndes zu planen');
  await expect(body).not.toContainText('HRV');
  if (process.env.SHOTS) await body.scrollIntoViewIfNeeded(), await body.screenshot({ path: `${process.env.SHOTS}/hfv-hinweis-${info.project.name}.png` });
  await note.locator('[data-body-note-no]').click();
  await expect(body.locator('[data-body-note]')).toHaveCount(0);
});

test('HF2: a normal value says nothing, and the HFV still stands first', async ({ page, context }) => {
  const body = await open(page, context, 66);
  await expect(body.locator('[data-body]').first()).toHaveAttribute('data-body', 'hrv');
  await expect(body.locator('[data-body-note]')).toHaveCount(0);
});

test('HF3: the limit can be changed under «Was auffällt», the hint can be switched off', async ({ page, context }) => {
  const body = await open(page, context, 96);
  await expect(body.locator('[data-body-note="hfv"]')).toHaveCount(1);
  await page.goto('./#/flow/form');
  await ready(page);
  const how = page.locator('[data-hfv-how]');
  await how.scrollIntoViewIfNeeded();
  await how.locator('summary').click();
  await expect(how.locator('[data-hfv-min]')).toHaveValue('80');
  await how.locator('[data-hfv-min]').fill('120');
  await how.locator('[data-hfv-min]').press('Tab');
  await how.locator('[data-hfv-top]').uncheck();
  await expect(how.locator('[data-hfv-reset]')).toBeVisible();
  await page.goto('./#/');
  await ready(page);
  await expect(page.locator('[data-section="body"] [data-body-note]')).toHaveCount(0);
  // back to the usual values: the hint is there again
  await page.goto('./#/flow/form');
  await ready(page);
  await page.locator('[data-hfv-how] summary').click();
  await page.locator('[data-hfv-reset]').click();
  await page.goto('./#/');
  await ready(page);
  await expect(page.locator('[data-section="body"] [data-body-note="hfv"]')).toHaveCount(1);
});

test('HF4: Auswerten › Verlauf names your highest days with what came before, and how they match your morning energy', async ({ page, context }) => {
  const flowChecks = Array.from({ length: 300 }, (_, i) => ({ day: addDays(TODAY, -(i + 1)), energy: (i + 1) % 10 === 0 ? 9 : 6, at: `${addDays(TODAY, -(i + 1))}T07:00:00Z` }));
  await open(page, context, 66, [], { flowChecks }, true);
  await page.goto('./#/auswerten/verlauf');
  await ready(page);
  await page.locator('[data-verlauf-mehr] > summary').click();
  const card = page.locator('[data-verlauf-hfv]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-hfv-top] li')).toHaveCount(5);
  await expect(card.locator('[data-hfv-top] li').first()).toContainText('Davor:');
  await expect(card.locator('[data-hfv-felt]')).toContainText('Energie am Morgen');
  await expect(card.getByRole('heading', { name: 'Deine höchsten HFV-Tage' })).toBeVisible();
  await expect(page.locator('[data-verlauf-chart="hrv"]')).toContainText('Hinweis ab');
});

test('HF4b: Auswerten › Verlauf says how many days the resting pulse needs after a ride of 3 hours (Noah 09.12.2026 «alle 1-12», Idee 12)', async ({ page, context }, info) => {
  // every 20th day from day 10 a 4-hour ride; the resting pulse is 60 on the two days after it, else 50 to 52 (usual: 51)
  const rides = [];
  for (let r = 10; r < 380; r += 20) rides.push(r);
  const health = year(66, true).map((d, i) => ({ ...d, restingHr: rides.some((r) => i === r - 1 || i === r - 2) ? 60 : 50 + (i % 3) }));
  const activities = rides.map((r) => {
    const day = addDays(TODAY, -r);
    return { id: `fx-rhr${r}`, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional ride', type: 'Ride', kind: 'bike', km: 90, hm: 500, movingS: 4 * 3600 };
  });
  await open(page, context, 66, [], { healthDays: health, activities }, true);
  await page.goto('./#/auswerten/verlauf');
  await ready(page);
  await page.locator('[data-verlauf-mehr] > summary').click();
  const card = page.locator('[data-verlauf-hfv]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-rhr-recovery]')).toContainText('brauchte dein Ruhepuls 3 Tage');
  if (process.env.SHOTS) await card.screenshot({ path: `${process.env.SHOTS}/ruhepuls-tage-${info.project.name === 'phone' ? 390 : 1440}.png` });
});

test('HF5: Auswerten offers a limit from your own feeling and takes it over with one button', async ({ page, context }) => {
  const flowChecks = Array.from({ length: 300 }, (_, i) => ({ day: addDays(TODAY, -(i + 1)), energy: (i + 1) % 10 === 0 ? 9 : 6, at: `${addDays(TODAY, -(i + 1))}T07:00:00Z` }));
  await open(page, context, 66, [], { flowChecks }, true);
  await page.goto('./#/auswerten/verlauf');
  await ready(page);
  await page.locator('[data-verlauf-mehr] > summary').click();
  const card = page.locator('[data-verlauf-hfv]');
  await expect(card.locator('[data-hfv-learn]')).toContainText('Energie von 8 oder mehr');
  await expect(page.locator('[data-verlauf-chart="hrv"]')).toContainText('Hinweis ab 74 ms');
  await card.locator('[data-hfv-adopt]').click();
  await expect(card.locator('[data-hfv-adopted]')).toContainText('Der Hinweis meldet sich jetzt ab');
  await expect(card.locator('[data-hfv-adopt]')).toHaveCount(0);
  // the new limit is the one of the setting (Form › Auffälliges) and of the chart
  await expect(page.locator('[data-verlauf-chart="hrv"]')).toContainText('Hinweis ab 90 ms');
});

test('HF6: the week card of Sunday evening says how the HFV of the week was against your usual', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2026-11-15T18:30:00+01:00') });
  await page.goto('./#/');
  await ready(page);
  // 400 days of 60, the week 9.–15. November around 70
  const days = Array.from({ length: 400 }, (_, i) => {
    const d = new Date(Date.parse('2026-11-15T12:00:00Z') - i * 864e5).toISOString().slice(0, 10);
    return { date: d, hrvMs: i < 7 ? 68 + (i % 5) : 60, restingHr: 51, at: `${d}T07:00:00Z` };
  });
  await put(page, { healthDays: days, activities: [{ id: 'test_hf6', day: '2026-11-11', kind: 'bike', name: 'Test ride', movingS: 5400, km: 45, hm: 300, hist: null }] });
  await page.reload();
  await ready(page);
  const line = page.locator('[data-section="week-card"] [data-wk-hfv]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('HFV diese Woche: im Mittel 70 ms, über deiner üblichen Spanne (60–60).'); // «üblich» = the middle half of 12 months (Noah «4a» 16.12.2026)
});

test('HF7: the push page has the switch «Hohe HFV am Morgen», off until you switch it on', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/');
  await ready(page);
  await put(page, { settings: [{ key: 'push', value: { on: true, kinds: {} } }] });
  await page.goto('./#/me/push');
  await ready(page);
  const row = page.locator('[data-push-kind="hfv"]');
  await page.locator('[data-push-group="day"]').evaluate((el) => (el.open = true));
  await expect(row).toBeVisible();
  await expect(row).toContainText('Hohe HFV am Morgen');
  await expect(row.locator('input[type="checkbox"]')).not.toBeChecked();
});

test('HF8: with a high HFV the suggestion for the week moves a hard session to today and says why', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2026-11-17T09:00:00+01:00') }); // a Tuesday (Monday has a strength session in the usual suggestion)
  await page.goto('./#/');
  await ready(page);
  const days = Array.from({ length: 400 }, (_, i) => {
    const d = new Date(Date.parse('2026-11-17T12:00:00Z') - i * 864e5).toISOString().slice(0, 10);
    return { date: d, hrvMs: i === 0 ? 96 : 55 + ((i * 7) % 20), restingHr: 51, sleep: { asleepMin: 440, efficiency: 90 }, at: `${d}T07:00:00Z` };
  });
  await put(page, { healthDays: days, settings: [{ key: 'health', value: { connected: true, values: ['sleep', 'steps', 'azm', 'restingHr', 'hrvMs'], fetch: 'manual', lastSync: '2026-11-17T05:42:00.000Z' } }] });
  await page.goto('./#/flow/training');
  await page.reload();
  await ready(page);
  const plan = page.locator('[data-section="week-plan"]');
  await plan.locator('[data-suggest-open]').click();
  const sug = page.locator('[data-suggest]');
  await expect(sug).toContainText('Deine HFV ist heute hoch: die harte Einheit rückt auf heute vor.');
});

test('HF9: a short night shows the calm line first, a high HFV waits behind «+ 1 weitere», each with «Heute nicht»', async ({ page, context }) => {
  // the usual nights are 6 h 30 to 7 h 45; last night 4 h 50, the HFV today is high
  const rows = year(96).map((r, i) => (i === 0 ? { ...r, sleep: { asleepMin: 290, efficiency: 88 } } : { ...r, sleep: { asleepMin: 390 + (i % 6) * 15, efficiency: 91 } }));
  const body = await open(page, context, 96);
  // 11:00: a short night of today counts from 11:00 (schlaf-vorlaeufig.js, Noah 17.12.2026)
  await page.clock.setFixedTime(new Date(`${TODAY}T11:00:00+02:00`));
  await put(page, { healthDays: rows });
  await page.reload();
  await ready(page);
  const line = body.locator('[data-body-note]').first();
  await expect(line).toHaveAttribute('data-body-note', 'recovery');
  await expect(line).toContainText('Dein Schlaf war 4 h 50');
  await expect(line).toContainText('Ein ruhigerer Tag passt.');
  await expect(body.locator('[data-body-note]')).toHaveCount(1);
  await body.locator('[data-body-note-more]').click();
  await expect(body.locator('[data-body-note="hfv"]')).toContainText('Deine HFV ist heute 96 ms');
  await body.locator('[data-body-note="recovery"] [data-body-note-no]').click();
  await expect(body.locator('[data-body-note="recovery"]')).toHaveCount(0);
  await expect(body.locator('[data-body-note="hfv"]')).toBeVisible();
});
