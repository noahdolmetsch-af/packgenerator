// Bereich: Heute
// Noah 1a, 7.10.2026: Good to know shows only cards with content, the most urgent first,
// each with one button. Fictional fixture plus test_data_gtp_ records; Open-Meteo is mocked.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const tr = (lang) => (en, vars) => {
  const text = (lang === 'de' ? DE[en] : null) ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** The fictional data: three finished trips on the bike, one older than a year, a wish with a price. */
function knowFixture() {
  const data = structuredClone(base);
  const d0 = today();
  const T = data.tables;
  T.bikes[0] = { ...T.bikes[0], type: 'Gravel', km: 2000, parts: [
    { key: 'chain', model: '', history: [{ date: addDays(d0, -30), km: 1900, action: 'service', result: 'done' }] },
    { key: 'padsF', model: '', history: [{ date: addDays(d0, -120), km: 1200, action: 'check', result: 'ok' }] },
  ] };
  const trip = (id, ago, ids, extra = {}) => ({
    id, title: `test_data_gtp_ ${id}`, domain: 'bikepacking', startDate: addDays(d0, -ago), days: 1, bikeId: 'bike-test', bike: 'Test gravel bike',
    setup: { seat: 'bag-TA01', frame: 'bag-TA02', top: 'bag-TA03' }, entries: ids.map((itemId) => ({ itemId, slot: 'seat', qty: 1, packed: true })), ready: [], status: 'done', ...extra,
  });
  T.trips.push(
    trip('Altjahr', 400, ['SL01', 'TO01']),
    trip('Jura', 120, ['TO01', 'TO02', 'TO03', 'RA01']),
    trip('Emmental', 60, ['TO01', 'TO02', 'RA01']),
    trip('Napf', 20, ['TO01', 'LX01']),
  );
  const done = (id, km) => ({ tripId: id, status: 'done', weather: 'planned', amount: 'right', bags: 'fine', note: '', items: {}, missing: [], applied: [], km, kmApplied: 0, doneAt: `${addDays(d0, -1)}T10:00:00.000Z` });
  T.debriefs.push(done('Jura', 80), done('Emmental', 60), done('Napf', 90));
  T.items.push({ id: 'SL90', name: 'test_data_gtp_ Leichter Schlafsack', category: 'sleep', weightG: 450, qty: 1, weightStatus: 'online', defaultBag: 'seat', ownership: 'wishlist', role: null, sets: [], kits: [], domains: ['bikepacking'], priceChf: 200, replaces: 'SL01' });
  T.visits.push({ id: 'test_data_gtp_visit', bikeId: 'bike-test', date: `${d0.slice(0, 4)}-01-15`, shop: 'test_data_gtp_ Werkstatt', totalChf: 85, km: 1500, parts: [] });
  T.notes.push({ id: 'test_data_gtp_note', text: 'test_data_gtp_ Notiz', status: 'open', at: `${d0}T07:00:00.000Z` });
  T.settings.push({ key: 'homePlace', value: { name: 'test_data_gtp_ Heimort, Aargau, Switzerland', lat: 47.392, lon: 8.044 } });
  return data;
}

/** The mocked forecast: 16 days from today; Saturday 18 °C dry, Sunday 12 °C with 7 mm of rain. */
async function mockWeather(context) {
  await context.route(/open-meteo\.com/, (route) => {
    const days = [...Array(16).keys()].map((n) => addDays(today(), n));
    const wd = (d) => new Date(`${d}T00:00:00Z`).getUTCDay();
    const v = (d, sat, sun, other) => (wd(d) === 6 ? sat : wd(d) === 0 ? sun : other);
    return route.fulfill({ json: { daily: {
      time: days,
      temperature_2m_min: days.map((d) => v(d, 8, 6, 7)),
      temperature_2m_max: days.map((d) => v(d, 18, 12, 15)),
      precipitation_sum: days.map((d) => v(d, 0, 7, 0)),
      precipitation_probability_max: days.map((d) => v(d, 10, 90, 10)),
    } } });
  });
}

async function start(page, context, info, lang, data) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await mockWeather(context);
  await context.addInitScript((l) => localStorage.setItem('lang', l), lang);
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  if (!data) return;
  const file = info.outputPath('know-fixture.json');
  writeFileSync(file, JSON.stringify(data));
  const panel = await openData(page);
  await panel.getByLabel(tr(lang)('Import backup')).setInputFiles(file);
  await panel.getByRole('button', { name: tr(lang)('Replace all data') }).press('Enter');
  await settle(page); // the tidy-up after the import done, Today decided
  await expect(panel.getByText(/importiert|Imported/)).toBeVisible();
}

/**
 * v0.46.0 (Noah 34b): "Good to know" became rows of "Important today" (at most 3, the rest behind
 * "Show all {n}") beside "Tried it yet?" (one function never used, with one button).
 */
async function know(page, T) {
  const sec = page.getByRole('region', { name: T('Up now') });
  await expect(sec.locator('li').first()).toBeVisible();
  const more = sec.locator('button.more');
  if ((await more.count()) && (await more.getAttribute('aria-expanded')) === 'false') await more.click();
  return sec;
}

test('a fresh app: what is still open is a row of Important today, no Tried it yet? on Today', async ({ page, context }, info) => {
  const T = tr('de');
  await start(page, context, info, 'de', null);
  // 0.188.0 H32 (Noah 24.10.2026 «1a», changed on purpose): a fresh app shows the first steps; what is still open
  // (bike, GPX rides, first trip) stands there, so «Jetzt dran» holds no to-do row of its own
  await expect(page.getByRole('region', { name: T('Start here') })).toBeVisible();
  await expect(page.locator('[data-empty-wall]')).toBeVisible();
  await expect(page.locator('[data-row="todo"]')).toHaveCount(0);
  for (const gone of ['No learnings yet', 'Nothing to sort', 'No forecast loaded yet', 'Standard guess: 16 km/h', 'No backup yet'])
    await expect(page.getByText(T(gone))).toHaveCount(0);
  // v0.155.0 «Heute neu geordnet» (HN4 3a, changed on purpose): «Tried it yet?» left Today (it stays in the catalog)
  await expect(page.getByRole('region', { name: T('Tried it yet?') })).toHaveCount(0);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(page.viewportSize().width);
});

for (const lang of ['en', 'de']) {
  test(`a due backup leads, at most 3 data cards, the unused list from the overview, ${lang}`, async ({ page, context }, info) => {
    const T = tr(lang);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await start(page, context, info, lang, knowFixture());
    await page.goto('./#/');
    const k = await know(page, T);
    // Heute entdoppeln (Noah 30.11.2026 «3a»): the backup is due (never saved), but it is an app hint: no row among the important things,
    // one quiet line leads to Ich, where «Waiting for you» has the row with its button
    await expect(k.locator('[data-row="backup"]')).toHaveCount(0);
    await expect(page.locator('[data-app-wartet]')).toContainText(T('The app waits for you'));
    // the insights (best upgrade, long not used …) are quiet rows
    const keys = await k.locator('li').evaluateAll((els) => els.map((e) => e.dataset.row));
    expect(keys).toContain('unused');
    await page.goto('./#/me');
    await expect(page.locator('[data-wait="backup"]').getByRole('link', { name: T('Make a backup') })).toBeVisible();
    await page.goto('./#/');
    // v0.103.0 Design-Refresh P3: Gear shows the list first now (Noah «5a»); these checks count the cards
    await page.evaluate(() => localStorage.setItem('gear.display', 'cards'));
    // the overview lists everything; "Long not used" from there (Noah 3a)
    await page.goto('./#/features');
    // Long not used → Look through: Gear shows exactly those items
    // v0.96.0 «F1 Alles finden»: «Take me there» starts it; it may wait behind «All n» of its group.
    const unusedRow = page.locator('[data-feature="unused"]');
    if (!(await unusedRow.isVisible())) await page.locator('section[data-group="before"] .fall').click();
    await unusedRow.locator('.fmain').click(); // SN6 (changed on purpose): the row itself takes you there
    await expect(page).toHaveURL(/#\/gear\?unused=1/);
    await expect(page.getByText(T('Only items on no trip for 12 months'))).toBeVisible();
    // the sleeping bag (last on a trip 400 days ago) is one of them; standard items are not
    // v0.47.2: the items are cards now
    const list = page.locator('.cards');
    await expect(list.getByText('Sleeping bag', { exact: true })).toBeVisible();
    const n = await list.locator('.mcard').count();
    expect(n).toBeGreaterThan(0);
    await expect(list.getByText('Multi tool', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: T('Show all|filter') }).first().click();
    // all items again (on the phone the categories fold shut again, so count instead of looking)
    await expect(page.getByText(T('Only items on no trip for 12 months'))).toHaveCount(0);
    await expect(list.locator('.mcard')).not.toHaveCount(n);
    await expect(page).not.toHaveURL(/unused=1/);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(page.viewportSize().width);
    expect(errors).toEqual([]);
  });
}
