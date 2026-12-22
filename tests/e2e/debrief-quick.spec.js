// v0.24.1 (Noah 3a and 4a): a finished day ride asks on Today "How was …?". "All good" saves the
// debrief at once (with Undo for a few seconds) and offers to keep the ride as a template, which then
// shows in New → Plan a trip. Fictional fixture plus one test_data_gtp_ trip; nothing leaves the preview.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { newButton } from './newbutton.js';
import { openData, settle } from './settle.js';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tr = (lang) => (en, vars) => {
  const text = (lang === 'de' ? DE[en] : null) ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`));
const TRIP = 'test_data_gtp_quick';

/** One finished day ride (yesterday) on a hardtail, nothing else planned. */
function fixture(path, title) {
  const data = structuredClone(base);
  data.tables.bikes[0].type = 'Hardtail';
  const entries = data.tables.items.slice(3, 7).map((i) => ({ itemId: i.id, slot: 'seat', qty: 1, packed: true }));
  data.tables.trips = [{ id: TRIP, domain: 'bikepacking', title, startDate: day(-1), days: 1, bikeId: 'bike-test', bike: data.tables.bikes[0].name, setup: data.tables.bikes[0].setup, entries, ready: [], status: 'planned', finished: day(-1) }];
  writeFileSync(path, JSON.stringify(data));
}

/** The stored debrief of the trip (or null), read straight from IndexedDB. */
const storedDebrief = (page) =>
  page.evaluate((id) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('debriefs').objectStore('debriefs').get(id);
      q.onsuccess = () => { r.result.close(); ok(q.result ?? null); };
    };
  }), TRIP);

for (const lang of ['en', 'de']) {
  test(`All good on Today, Undo and the template offer, ${lang}`, async ({ page, context }, info) => {
    const T = tr(lang);
    const title = `test_data_gtp_ Feierabend ${lang}`;
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const file = info.outputPath('debrief-quick-fixture.json');
    fixture(file, title);
    await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
    await context.addInitScript((l) => localStorage.setItem('lang', l), lang);
    page.on('dialog', (d) => d.accept());
    await page.goto('./');
    // the app opens this panel by itself on an empty start: openData waits for that, then opens it
    const data = await openData(page);
    await data.getByLabel(T('Import backup')).setInputFiles(file);
    await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
    await settle(page); // the tidy-up after the import done, Today decided
    await expect(data.getByText(/importiert|Imported/)).toBeVisible();
    await page.goto('./#/');

    // 1. Today asks how the trip was: "All good" and "Debrief" (v0.29.0: the tab's name; the one-page debrief of exactly this trip).
    const card = page.getByRole('region', { name: T('How was {trip}?', { trip: title }) });
    await expect(card).toBeVisible();
    await expect(card.getByRole('link', { name: T('Debrief'), exact: true })).toHaveAttribute('href', `#/debrief/${TRIP}`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw, 'no sideways scroll').toBeLessThanOrEqual(page.viewportSize().width);

    // 2. "All good" saves at once; Undo takes it back and the card returns.
    await card.getByRole('button', { name: T('All good') }).click();
    const saved = page.getByRole('status').filter({ hasText: T('Saved: {trip}.', { trip: title }) });
    await expect(saved).toBeVisible();
    await expect(card).toBeHidden();
    expect(await storedDebrief(page)).toMatchObject({ status: 'done', weather: 'planned', amount: 'right', bags: 'fine', items: {}, missing: [], applied: [] });
    await saved.getByRole('button', { name: T('Undo') }).click();
    await expect(card).toBeVisible();
    expect(await storedDebrief(page)).toBe(null);

    // 3. "All good" again, then keep the ride as a template ("MTB day ride", a hardtail).
    await card.getByRole('button', { name: T('All good') }).click();
    await expect(saved).toBeVisible();
    const name = T('{kind} day ride', { kind: 'MTB' });
    const offer = page.getByRole('form', { name: T('Save as template "{name}"?', { name }) });
    await expect(offer).toBeVisible();
    await expect(offer.getByLabel(T('Name'))).toHaveValue(name);
    const sw2 = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw2, 'no sideways scroll with the offer').toBeLessThanOrEqual(page.viewportSize().width);
    await offer.getByRole('button', { name: T('Save template') }).click();
    const done = page.getByRole('status').filter({ hasText: T('Template "{name}" saved.', { name }) });
    await expect(done).toBeVisible();
    await expect(done.getByRole('link', { name: T('Show templates') })).toHaveAttribute('href', '#/pack/templates');

    // 4. Past trips lists the trip under "Done", no longer under "Debrief open" (v0.40.0: one list of past trips).
    await page.goto('./#/pack/past');
    // v0.49.0 R1: one table; a done trip has no «Debrief open» badge.
    const row = page.locator('table.tt tbody tr').filter({ hasText: title });
    await expect(row).toBeVisible();
    await expect(row.locator('td.go .btn')).toHaveCount(0); // SN4: no «Bewerten» in the row

    // 5. The next day ride: New → Plan a trip → Start from a template → the template → Create (5 clicks, plus the name).
    // v0.30.0: the folded templates are in the New trip window.
    await page.goto('./#/');
    let clicks = 0;
    const click = async (loc) => {
      await loc.click();
      clicks++;
    };
    await click((await newButton(page, T('New'))));
    await click(page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Plan a trip') }));
    // v0.29.2 (Noah 7a): the templates are folded under "Start from a template" (one click more).
    const dlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
    // v0.102.0 Design-Refresh P4 (T2): the templates were cards in sight. v0.114.0 «Rahmenbedingungen» (1a): folded
    // under «Vorlage wählen» again, as buttons (one click more).
    await click(dlg.getByRole('button', { name: new RegExp(T('Choose a template')) }));
    await click(dlg.getByRole('group', { name: T('Your templates') }).getByRole('button', { name: new RegExp(`^${name}`) }));
    await dlg.getByLabel(T('Name')).fill(`test_data_gtp_ next ${lang}`);
    await click(dlg.getByRole('button', { name: T('Create trip') }));
    await expect(dlg).toBeHidden();
    await expect(page.locator('.trip-band h1')).toHaveText(`test_data_gtp_ next ${lang}`);
    expect(clicks).toBe(5);
    expect(errors).toEqual([]);
  });
}

test('No thanks is not asked again, and the one-page debrief offers the template too', async ({ page, context }, info) => {
  const T = tr('en');
  const title = 'test_data_gtp_ Runde';
  const file = info.outputPath('debrief-quick-fixture.json');
  fixture(file, title);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'en'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  // the app opens this panel by itself on an empty start: openData waits for that, then opens it
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(file);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page); // the tidy-up after the import done, Today decided
  await expect(data.getByText(/Imported/)).toBeVisible();

  // v0.29.0 (Noah 9a): one page, everything filled in → one tap on Save → the Saved screen offers the template.
  await page.goto(`./#/debrief/${TRIP}`);
  await page.getByRole('button', { name: T('Done|debrief') }).click();
  await expect(page.locator('[data-saved]')).toBeVisible();
  const name = T('{kind} day ride', { kind: 'MTB' });
  const offer = page.getByRole('form', { name: T('Save as template "{name}"?', { name }) });
  // tour critique 3b (Noah 21.10.2026): the question no longer stands on top; it waits under «…»
  await expect(offer).toHaveCount(0);
  await page.getByRole('button', { name: T('More for {what}', { what: title }) }).click();
  await page.getByRole('menuitem', { name: new RegExp(T('Save as a template')) }).click();
  await expect(offer).toBeVisible();
  await offer.getByRole('button', { name: T('No thanks') }).click();
  await expect(offer).toBeHidden();
  // Saving again (after "Change answers") does not ask again for this trip.
  await page.getByRole('button', { name: T('Change answers') }).click();
  await page.getByRole('button', { name: T('Done|debrief') }).click();
  await expect(page.locator('[data-saved]')).toBeVisible();
  await expect(page.getByRole('form', { name: /template/i })).toHaveCount(0);
  await expect(page.getByRole('button', { name: T('More for {what}', { what: title }) })).toHaveCount(0);
});
