// Bereich: Heute
// «Immer so?» (Probe 5 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, docs/decisions/immerso.md): after the same thing three times one row in «Jetzt dran»
// asks once «Immer so?»; «Ja» makes it the rule, at most one question a day, the rules stand on «Was die App gelernt hat» and can be deleted.
// German UI, fictional data (home0460-fixture.js, the clock stands on Friday 9 October 2026). SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const SHOTS = process.env.SHOTS || '';
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};

// The row «Fahr-Idee für heute» was put off on three days, the wear outlook on three days too; no question about bags (all items on the list «do not ask again»)
// The chains of Scale and Spark were just lubed, so «Jetzt dran» has room for the question (the question never pushes a to-do behind «Alle zeigen»)
const fresh = (b) => (b.parts ? { ...b, parts: b.parts.map((p) => (p.key === 'chain' ? { ...p, history: p.history.map((h) => ({ ...h, km: b.km })) } : p)) } : b);
function data({ room = true } = {}) {
  const d = homeFixture();
  if (room) d.tables.bikes = d.tables.bikes.map(fresh);
  d.tables.settings.push(
    { key: 'immerSo', value: { seen: { 'later:idea': [day(-20), day(-10), day(-2)], 'later:wear': [day(-15), day(-8), day(-1)] } } },
    { key: 'bagLearnOff', value: d.tables.items.map((i) => i.id) },
  );
  return d;
}

test('Immer so: after three times later the row asks once, Yes keeps the rule, the list deletes it again', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  const row = page.locator('[data-row="immerso"]');
  await expect(row).toBeVisible({ timeout: 20_000 });
  await expect(row).toContainText('Immer so?');
  await expect(row).toContainText('«Fahr-Idee für heute» ganz weglassen'); // rows in their order: the idea was counted first
  await expect(row.getByRole('button', { name: 'Ja, immer so' })).toBeVisible();
  await expect(row.getByRole('button', { name: 'Nein, danke' })).toBeVisible();
  await shot(page, info, 'immerso-frage');

  await row.getByRole('button', { name: 'Ja, immer so' }).click();
  await expect(page.getByText('Ab jetzt immer so.')).toBeVisible();
  // at most one question a day: the second kind waits for tomorrow
  await expect(row).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-section="today"]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-row="immerso"]')).toHaveCount(0);

  await page.goto('./#/gelernt');
  const list = page.locator('[data-immerso-liste]');
  await expect(list).toBeVisible({ timeout: 20_000 });
  await expect(list.getByRole('heading', { level: 2 })).toHaveText('Immer so?');
  const rule = list.locator('[data-immerso-rule="later"]');
  await expect(rule).toHaveCount(1);
  await expect(rule).toContainText('«Fahr-Idee für heute» bleibt weg von «Jetzt dran»');
  await shot(page, info, 'immerso-liste');
  await rule.locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'Löschen' }).click();
  await expect(page.getByText('Vergessen. Es ist wieder wie vorher.')).toBeVisible();
  await expect(list.locator('[data-immerso-rule]')).toHaveCount(0);
  await expect(list).toContainText('Noch keine Regel.');
  expect(errors).toEqual([]);
});

test('Immer so: No never asks again; later waits a week', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data() });
  const row = page.locator('[data-row="immerso"]');
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.getByRole('button', { name: 'später' }).click();
  await expect(page.getByText('In einer Woche frage ich wieder.')).toBeVisible();
  // the other kind may ask now (put off is not an answer), but never the same one
  const first = await page.locator('[data-row="immerso"]').count();
  if (first) {
    await page.locator('[data-row="immerso"]').getByRole('button', { name: 'Nein, danke' }).click();
    await expect(page.getByText('Gut, die App fragt das nicht mehr.')).toBeVisible();
  }
  await expect(page.locator('[data-row="immerso"]')).toHaveCount(0);
});

test('Immer so: switched off, Today asks nothing and the list is gone', async ({ page, context }, info) => {
  await context.addInitScript(() => localStorage.setItem('ops.immerso', '0'));
  await openHome(page, context, info, { data: data() });
  await expect(page.locator('[data-section="today"]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-row="immerso"]')).toHaveCount(0);
  await page.goto('./#/gelernt');
  await expect(page.locator('main h1')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-immerso-liste]')).toHaveCount(0);
});

test('Immer so: on a full day the question waits, the to-dos stay in front', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: data({ room: false }) });
  const up = page.getByRole('region', { name: 'Jetzt dran' });
  // four to-dos: the idea, two chains and the quick check at the bike; the question would be the fifth row
  await expect(up).toContainText('Kurzcheck am Velo', { timeout: 20_000 });
  await expect(up.locator(':scope > ul > li')).toHaveCount(4);
  await expect(up.locator('button.more')).toHaveCount(0);
  await expect(page.locator('[data-row="immerso"]')).toHaveCount(0);
});

