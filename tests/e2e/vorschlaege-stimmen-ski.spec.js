// Bereich: Touren
// «Weitere Stimmen» on the ski route page (Noah 20.12.2026 «ich sehe weitere stimmen nicht»): two links in new tabs (Komoot for ski tours, the map)
// that carry only the rounded start of the route; the page of the suggestions itself stays as it was. German UI, fictional data.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const D0 = '2026-12-12';
import { importAndSettle } from './settle.js';

test('Ski route page: more voices are two links with a rounded start', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const file = info.outputPath('vs-stimmen-ski-fixture.json');
  writeFileSync(file, JSON.stringify(structuredClone(base)));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/trips/vorschlaege/ski');

  // the overview shows the route of the day and no voices (they belong to one route)
  const hero = page.locator('[data-sv-hero] h2 a');
  await expect(hero).toBeVisible({ timeout: 30000 });
  await expect(page.locator('[data-vs-stimmen]')).toHaveCount(0);
  await hero.click();

  const box = page.locator('[data-vs-stimmen]');
  await expect(box).toBeVisible();
  const links = box.locator('a[data-vs-stimme]');
  await expect(links).toHaveCount(2);
  for (const a of await links.all()) {
    expect(await a.getAttribute('target')).toBe('_blank');
    expect(await a.getAttribute('rel')).toContain('noopener');
    const href = await a.getAttribute('href');
    expect(href).toMatch(/^https:\/\//);
    expect(href).not.toMatch(/\d\.\d{3,}/);
  }
  await expect(box.locator('[data-vs-stimme="komoot"]')).toHaveAttribute('href', /sport=skitour/);
  await expect(box.locator('[data-vs-stimme="osmmap"]')).toContainText('OpenStreetMap');
  expect(errors).toEqual([]);
});
