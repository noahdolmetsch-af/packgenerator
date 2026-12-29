// Bereich: Rennen
// «Roadbook einlesen» (Noah «a) Alles einlesen» 29.12.2026, La Gloria): a road book as PDF or pasted text becomes checkpoints with cut-off times,
// stops with opening hours and warnings of the race; you see what was found first, then «Take over» (with Undo). Fictional road book «Testinsel»,
// the PDF is made in the test (so pdf.js really reads it). Musterrennen (erfundene Daten).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const LINES = [
  'ROAD BOOK',
  '200km · 5,000m+ · 40% unpaved',
  'km-0 Teststadt Start',
  'The route starts in a small town.',
  'km-50 Bergdorf CP1',
  'Check Point 1 is in front of a good restaurant (8:00 am–6:00 pm). CP1 closes at 12:00 pm.',
  'km 60-65 // Descent on steep exposed road',
  'km-80 Talhafen',
  'Small hotel, hostel, apts, bars & rest, supermarket (7:00 am–10:00 pm). Resupply before the next section!',
  'Seeweg // long unpaved climb with no resupply. A short steep section may require a short hike.',
  'km-120 Hochstadt CP2',
  'Small hotel, bars & rest (9:00 am–11:00 pm) grocery (9:00 am–1:00 pm). CP2 closes at 6:00 pm.',
  'km 130, Passhoehe // Hotels, bar & rest (9:00 am–8:30 pm)',
  'km 165–168 // Hike-a-bike on exposed singletrack (20 minutes)',
  'km-200 Hafenstadt Finish',
  'Hotels & apts, bars & rest., supermarket.',
  'Cut-off time: Sunday, 12:00 pm.',
];

const stored = (page) =>
  page.evaluate(
    () =>
      new Promise((ok, fail) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => fail(r.error);
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get('races');
          g.onsuccess = () => ok(g.result?.value?.races?.['race-sample'] ?? null);
          g.onerror = () => fail(g.error);
        };
      }),
  );

test('Road book: a PDF is read, you see what was found, take it over with Undo, remove it again', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  // the PDF, made here from the lines (pdf.js reads its text layer)
  const maker = await context.newPage();
  await maker.setContent(`<body style="font: 12px sans-serif">${LINES.map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('')}</body>`);
  const pdf = await maker.pdf();
  await maker.close();

  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.goto('./#/race/race-sample/prepare');
  await expect(page.locator('[data-race-roadbook]')).toBeVisible();
  await page.locator('[data-race-roadbook-file] input').setInputFiles({ name: 'testinsel.pdf', mimeType: 'application/pdf', buffer: pdf });
  const plan = page.locator('[data-race-roadbook-plan]');
  await expect(plan).toBeVisible({ timeout: 30000 });
  await expect(plan).toContainText('Bergdorf (CP1)');
  await expect(plan).toContainText('Hochstadt (CP2)');
  await expect(plan).toContainText('Talhafen');
  await expect(plan).toContainText('Descent on steep exposed road');
  await expect(plan).toContainText('Seeweg'); // no km in the book: listed, not placed
  await expect(plan).toContainText(T('Cut-off {when}', { when: '' }).trim().replace(/\s+$/, ''));

  await page.locator('[data-race-roadbook-take]').click();
  await expect(page.locator('[data-race-roadbook-kept]')).toBeVisible();
  let s = await stored(page);
  const cp = s.checkpoints.filter((c) => c.id.startsWith('rb-'));
  expect(cp.map((c) => c.name)).toEqual(['Bergdorf (CP1)', 'Hochstadt (CP2)', 'Hafenstadt']);
  expect(cp[0].cutoff).toMatch(/T12:00$/);
  expect(cp[1].cutoff).toMatch(/T18:00$/);
  expect(cp[2].cutoff).toMatch(/T12:00$/);
  expect(cp[2].cutoff.slice(0, 10) > cp[0].cutoff.slice(0, 10)).toBe(true); // Sunday after the start day
  const shop = s.pois.find((p) => p.id.startsWith('rb-') && p.name === 'Passhoehe' && p.kind === 'sleep');
  expect(shop.hours).toBe('Mo-Su 09:00-20:30');
  expect(typeof shop.lat).toBe('number');
  expect(s.pois.filter((p) => p.sym === 'warning').map((p) => p.name)).toEqual(['Descent on steep exposed road', 'Hike-a-bike on exposed singletrack (20 minutes)']);
  expect(s.roadbook.checkpoints).toBe(3);

  // Undo puts it all back
  await page.getByRole('button', { name: T('Undo') }).first().click();
  s = await stored(page);
  expect((s?.checkpoints ?? []).filter((c) => c.id.startsWith('rb-'))).toHaveLength(0);
  expect(s?.roadbook).toBeUndefined();
});

test('Road book: pasted text, a km typed for a line without km, and a text that is no road book', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.goto('./#/race/race-sample/prepare');
  await page.locator('[data-race-roadbook] summary').click();
  await page.locator('[data-race-roadbook-text]').fill('Hello, this is no road book at all.');
  await page.locator('[data-race-roadbook-read]').click();
  await expect(page.locator('[data-race-roadbook-msg]')).toBeVisible();
  await page.locator('[data-race-roadbook-text]').fill(LINES.join('\n'));
  await page.locator('[data-race-roadbook-read]').click();
  const plan = page.locator('[data-race-roadbook-plan]');
  await expect(plan).toBeVisible();
  const km = plan.locator('.rb-km input');
  await km.fill('100');
  await km.dispatchEvent('change');
  await page.locator('[data-race-roadbook-take]').click();
  await expect(page.locator('[data-race-roadbook-kept]')).toBeVisible();
  const s = await stored(page);
  const seeweg = s.pois.find((p) => p.name.startsWith('Seeweg'));
  expect(seeweg.km).toBe(100);
  expect(seeweg.sym).toBe('warning');
});
