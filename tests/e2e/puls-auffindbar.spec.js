// Bereich: Training, Woche und Challenge
// «Pulsverlauf einer Einheit auffindbar» (Noah 01.12.2026, Paket 2b): wer «Puls» sucht, kommt in zwei Tipps zur Kurve einer Einheit.
// Der erste Treffer der Suche führt zu Training › Aktivitäten, dort steht ein Satz darüber, und auf «Geschafft» führt ein Link
// zur Liste, wenn es Einheiten gibt. Erfundene Daten; Uhr auf Freitag 9. Oktober 2026; Deutsch, Handy und Computer.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, aktivRows, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';
import { seedActivities, activities } from './leistung-data.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

async function open(page, context, hash = './') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto(hash);
  await ready(page);
  return errors;
}

test('search for Puls: the first hit leads to Training Aktivitaeten, which names the curve', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await seedActivities(page, { acts: activities() });
  await page.reload();
  await ready(page);
  const glass = page.getByRole('button', { name: T('Search everything') });
  const field = page.getByRole('searchbox', { name: T('What do you want to do? Search or say an action') });
  await expect(glass.or(field).first()).toBeVisible();
  if (await glass.first().isVisible()) await press(glass.first(), info);
  await field.fill('Puls');
  const results = page.getByRole('region', { name: T('Search results') });
  await expect(results).toBeVisible();
  const first = results.locator('li button:visible, li a:visible').first();
  await expect(first).toContainText(T('Heart rate over time of an activity'));
  await press(first, info);
  await expect(page).toHaveURL(/#\/flow\/training\?view=list/);
  await expect(page.locator('main')).toContainText(T('Open any activity: heart rate over time, zones, route.'));
  expect(errors).toEqual([]);
});

test('Geschafft links to the activities when there are activities, and not without', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/flow');
  await page.clock.install({ time: new Date(D0) });
  await flowSeeded(page);
  await put(page, aktivRows());
  await page.reload();
  await ready(page);
  const push = page.locator('main [data-act="pushups"]').first();
  await expect(push).toBeVisible();
  await press(push, info);
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  // no activities yet: no link
  await expect(page.locator('[data-geschafft-review]')).toBeVisible();
  await expect(page.locator('[data-geschafft-activities]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Geschafft: with activities a link leads to the list of activities', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/flow');
  await page.clock.install({ time: new Date(D0) });
  await flowSeeded(page);
  await put(page, aktivRows());
  await seedActivities(page, { acts: activities() });
  await page.reload();
  await ready(page);
  const push = page.locator('main [data-act="pushups"]').first();
  await expect(push).toBeVisible();
  await press(push, info);
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  const link = page.locator('[data-geschafft-activities]');
  await expect(link).toBeVisible();
  await expect(link).toContainText(T('See all activities with heart rate'));
  await expect(link).toHaveAttribute('href', '#/flow/training?view=list');
  await press(link, info);
  await expect(page).toHaveURL(/#\/flow\/training\?view=list/);
  await expect(page.locator('main')).toContainText(T('Open any activity: heart rate over time, zones, route.'));
  expect(errors).toEqual([]);
});
