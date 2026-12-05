// LOCAL ONLY, never committed: pictures with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('gs pictures', async ({ page, context }, info) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const sizes = info.project.name === 'phone' ? [[390, 844]] : [[1440, 800]];
  const shots = [
    ['gestern', '#/', '[data-section="yesterday-card"]', null],
    ['dauer', '#/flow/sports', '[data-usual-list]', async (pg) => { await pg.locator('[data-usual-list] summary').first().click(); await pg.waitForTimeout(600); const r = pg.locator('[data-usual="cold"]').first(); if (await r.count()) await r.evaluate((e) => e.scrollIntoView({ block: 'center' })); }],
    ['bearbeiten', '#/flow/edit/cold', '#ed-usual', null],
    ['meilenstein', '#/flow/milestones', 'main', async (pg) => { const r = pg.getByText(/Stunden in Bewegung/).first(); if (await r.count()) await r.evaluate((e) => e.scrollIntoView({ block: 'center' })); }],
  ];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    for (const [nm, hash, sel, extra] of shots) {
      await page.goto(`./${hash}`);
      await ready(page);
      await page.waitForTimeout(3000);
      await page.getByRole('button', { name: 'Heute nicht' }).first().click({ timeout: 1500 }).catch(() => {});
      await page.locator(sel).first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const el = page.locator(sel).first();
      if (await el.count()) { await el.evaluate((e) => e.scrollIntoView({ block: 'start' })).catch(() => {}); await page.waitForTimeout(600); }
      if (extra) await extra(page).catch(() => {});
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT}/${nm}-${w}x${h}.png` });
      const txt = await page.locator(sel).first().innerText().catch(() => '');
      if (nm === 'gestern') console.log('GESTERN-TEXT', txt.replace(/\n+/g, ' | ').slice(0, 1200));
    }
  }
});
