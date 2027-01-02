// Bereich: Touren
// «Tour-Pfad» (Noah 08.11.2026 «1 go A») stands on the tour page since «Der Tour-Pfad fällt weg» (Noah 27.12.2026 «2b»): the link
// «Tour-Seite» opens the page of the tour; it shows one closed line «Step n of 4»; open, four phases, the current one open, each row a link;
// the old address #/trips/pfad leads to the page. Fictional data, German UI.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z ]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};
const plusDays = (n) => {
  const d = new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function put(page, store, rows) {
  await page.evaluate(
    ([name, list]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          for (const row of list) tx.objectStore(name).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rows],
  );
}

test('Tour page: the link opens the page, four phases, the current one open, one row leads on', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  const entries = Array.from({ length: 32 }, (_, k) => ({ itemId: `${P}i${k}`, slot: 'seat', qty: 1, packed: k < 24 }));
  await put(page, 'trips', [{ id: `${P}jura`, title: `${P}Jura-Überquerung`, domain: 'bikepacking', startDate: plusDays(6), days: 3, status: 'planned', entries, ready: [], route: { km: 312 }, wx: { min: 4, max: 12 }, arrival: 'train' }]);

  // the way in: «Schritt n von 4» on the tour page
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}jura`);
  await page.goto('./#/pack');
  await page.reload();
  await ready(page);
  const link = page.locator('[data-pfad-link]').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/#\/tour\/t%3A/);

  // the page: title, four phases, the current one open
  await expect(page.locator('h1').first()).toContainText(`${P}Jura-Überquerung`);
  await expect(page.locator('[data-tourpfad]')).toBeVisible();
  // closed at first (Content first): one line says the step; a tap opens the four phases
  await expect(page.locator('[data-pfad-phase="vorbereiten"]')).toBeHidden();
  await page.locator('[data-tourpfad-details] summary').click();
  await expect(page.locator('[data-pfad-phase]')).toHaveCount(4);
  const vorbereiten = page.locator('[data-pfad-phase="vorbereiten"]');
  await expect(vorbereiten).toHaveAttribute('data-state', 'now');
  await expect(vorbereiten.locator('[data-pfad-row="packen"]')).toContainText(T('{p} of {n} packed', { p: '24', n: '32' }));
  // «Vor der Abfahrt» (Noah «1-5a» 02.01.2027): a quiet hint row under Vorbereiten, later until the packing days, a link to the sheet of this tour
  const abfahrt = vorbereiten.locator('[data-pfad-row="abfahrt"]');
  await expect(abfahrt).toContainText(T('Before you leave|sheet'));
  await expect(abfahrt).toContainText(T('From the packing days'));
  await expect(abfahrt.locator('a')).toHaveAttribute('href', /#\/ride\/abfahrt/);
  await shot(page, info, 'pfad');

  // another phase folds open on a tap
  const planen = page.locator('[data-pfad-phase="planen"]');
  await expect(planen.locator('[data-pfad-row]')).toHaveCount(0);
  await planen.locator('.ph-head').click();
  await expect(planen.locator('[data-pfad-row="route"]')).toBeVisible();

  // the card above has the one main button; a row leads to the page where you do it
  await expect(page.locator('[data-pfad-next]')).toHaveCount(0);
  await vorbereiten.locator('[data-pfad-row="packen"]').click();
  await expect(page).not.toHaveURL(/#\/tour\//);
  expect(errors).toEqual([]);
});

test('Tour page: the old address of the path leads to the tour page, without a tour to the trips', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', [{ id: `${P}alt`, title: `${P}Alte-Adresse`, domain: 'bikepacking', startDate: plusDays(8), days: 2, status: 'planned', entries: [], ready: [], route: { km: 120 } }]);
  await page.goto(`./#/trips/pfad?t=${P}alt`);
  await page.reload();
  await ready(page);
  await expect(page).toHaveURL(/#\/tour\/t%3A/);
  await expect(page.locator('[data-tourpfad]')).toBeVisible();
  await page.goto('./#/trips/pfad');
  await ready(page);
  await expect(page).toHaveURL(/#\/trips$/);
});

test('Tour page: after the debrief is saved one sentence says what stood out, with «Why?»; before it nothing', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'trips', [{ id: `${P}fertig`, title: `${P}Seerunde`, domain: 'bikepacking', startDate: plusDays(-10), days: 3, status: 'planned', entries: [], ready: [], route: { km: 300 } }]);

  // debrief not saved yet: no sentence
  await page.goto(`./#/tour/${encodeURIComponent(`t:${P}fertig`)}`);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-tour-page]')).toBeVisible();
  await expect(page.locator('[data-tour-auffaellt]')).toHaveCount(0);

  // debrief saved with 200 of 300 km: the sentence appears, «Why?» opens the rule
  await put(page, 'debriefs', [{ tripId: `${P}fertig`, status: 'done', km: 200, items: {}, missing: [], weather: 'same', amount: 'right', bags: 'right', note: '', applied: [], doneAt: plusDays(-7) }]);
  await page.reload(); // the page reads the database through Dexie, which does not see a write made behind its back
  await ready(page);
  await expect(page.locator('[data-tour-auffaellt="km"]')).toBeVisible();
  await expect(page.locator('[data-tour-auffaellt-text]')).toHaveText(T('You rode {r} km, {p} km were planned: {d} % less.', { r: '200', p: '300', d: '33' }));
  await expect(page.locator('[data-tour-auffaellt-obs]')).toHaveCount(0);
  await page.locator('[data-tour-auffaellt-why]').click();
  await expect(page.locator('[data-tour-auffaellt-obs]')).toBeVisible();
  await shot(page, info, 'pfad-auffaellt');
  expect(errors).toEqual([]);
});
