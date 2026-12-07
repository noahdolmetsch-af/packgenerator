// Bereich: Training, Woche und Challenge
// B-02 (better-interface 07.12.2026): the search field «Aktivität suchen» under Aktiv › Meine Aktivitäten shows a focus frame
// for keyboard users, as the search field in Auswerten does. Fictional fixture.
import { test, expect } from './clock.js';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const FIXTURE = fileURLToPath(new URL('./fixture.json', import.meta.url));

test('Meine Aktivitaeten: the search field shows a focus frame when it has the focus', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(FIXTURE);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await page.goto('./#/flow/sports');
  const field = page.locator('[data-find-sport]');
  await expect(field).toBeVisible();
  const frame = () => page.locator('label.srch').evaluate((el) => {
    const c = getComputedStyle(el);
    return { style: c.outlineStyle, width: parseFloat(c.outlineWidth) };
  });
  expect((await frame()).style).toBe('none');
  await field.focus();
  const on = await frame();
  expect(on.style).not.toBe('none');
  expect(on.width).toBeGreaterThan(0);
});
