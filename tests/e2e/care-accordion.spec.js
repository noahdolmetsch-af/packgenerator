// v0.31.0 (Velopflege redesign, answers 8a and 10a, mockup v3-pflege): one bike open, the others
// one row each; per part the last work with me / bike shop; the filter at the top; the trip as one
// folded row; "Done by: me / bike shop" in the dialog instead of the page head.
// Fictional data only (test_data_gtp_ names), built from tests/e2e/pf-fixture.json.
// CARE_SHOTS=<folder> saves screenshots (never into the repo).
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openData, settle } from './settle.js';

const P = 'test_data_gtp_';
const RAW = readFileSync(fileURLToPath(new URL('./pf-fixture.json', import.meta.url)), 'utf8');
const day = (n = 0) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`));
const shown = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('de-CH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const SPARK = `${P}spark`;
const SCALE = `${P}scale`;
const SHOP = `${P} Velo shop`;

/** The PF fixture with a Spark that has a full history: my own work, three workshop visits, due things. */
function fixtureFile(info) {
  const fix = JSON.parse(RAW.replace(/"@([+-]\d+)"/g, (m, n) => `"${day(Number(n))}"`));
  const spark = fix.tables.bikes.find((b) => b.id === SPARK);
  const e = (n, km, over) => ({ date: day(n), km, value: null, action: 'check', result: 'ok', by: 'self', model: null, note: '', ...over });
  spark.tyreSetup = { front: 'tubeless', rear: 'tubeless' };
  spark.parts = [
    { key: 'chain', model: 'Shimano XT', history: [e(-30, 4700, { action: 'service', result: 'done' }), e(-9, 4950, { value: 0.4 })] },
    { key: 'padsF', model: '', history: [e(-9, 4950, { value: 55 })] },
    { key: 'padsR', model: '', history: [e(-9, 4950, { value: 70 })] },
    { key: 'rotorF', model: '', history: [e(-120, 4300, { value: 1.75 })] },
    { key: 'tyres', model: 'Maxxis Rekon', history: [e(-80, 4500, { action: 'service', result: 'done', sealantMl: 60 })] },
    { key: 'shifting', model: '', history: [e(-60, 4600, { result: 'needed', note: `${P} springt im 3. Gang` })] },
  ];
  fix.tables.visits = [
    { id: `${P}v1`, bikeId: SPARK, date: day(-200), km: 3900, shop: SHOP, totalChf: 129, parts: [{ part: 'cassette', action: 'replace', chf: 129, what: `${P} Kassette` }] },
    { id: `${P}v2`, bikeId: SPARK, date: day(-120), km: 4300, shop: SHOP, parts: [{ part: 'padsR', action: 'replace', chf: 68.5 }, { part: 'wheels', action: 'service', what: `${P} Hinterrad zentriert` }] },
    { id: `${P}v3`, bikeId: SPARK, date: day(-400), km: 2500, shop: SHOP, parts: [{ part: 'fork', action: 'service', chf: 180 }, { part: 'shock', action: 'service', chf: 150 }] },
  ];
  const path = info.outputPath('care-accordion-fixture.json');
  writeFileSync(path, JSON.stringify(fix));
  return path;
}

async function start(page, context, info) {
  const file = fixtureFile(info);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel('Backup importieren').setInputFiles(file);
  await data.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page); // the tidy-up after the import done, Today decided
  await expect(data.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
  return errors;
}

const stored = (page, id) =>
  page.evaluate(
    (id) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const get = req.result.transaction('bikes').objectStore('bikes').get(id);
          get.onsuccess = () => resolve(get.result);
          get.onerror = () => reject(get.error);
        };
      }),
    id,
  );

const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
const shot = async (page, info, name, fullPage = false) => {
  if (process.env.CARE_SHOTS) await page.screenshot({ path: `${process.env.CARE_SHOTS}/${name}-${info.project.name}.png`, fullPage });
};

test('accordion: one bike open, the others one row; last work per part with me / bike shop', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto(`./#/bikes?tab=care&bike=${SPARK}`);
  const spark = page.locator(`#care-${SPARK}`);
  const scale = page.locator(`#care-${SCALE}`);
  const sparkBtn = spark.getByRole('button', { name: `${P} Scott Spark 960`, exact: true });
  const scaleBtn = scale.getByRole('button', { name: `${P} Scott Scale 940`, exact: true });
  await expect(sparkBtn).toHaveAttribute('aria-expanded', 'true');
  await expect(scaleBtn).toHaveAttribute('aria-expanded', 'false');
  // The old switch at the top is gone (answer 10a).
  await expect(page.getByText('Arbeit gemacht von')).toHaveCount(0);
  // A closed bike: one row with km and a badge.
  await expect(scale).toContainText('3’200 km');
  await expect(scale.locator('.badge')).toHaveText(/fällig|keine Daten/);
  await expect(scale.locator('.parts')).toHaveCount(0);

  // v0.38.0 (Noah 5a): one list, what is due first (worst on top), with its button in the row:
  // my own job "Erledigt", the bike shop's with the shop sign.
  const row = (name) => spark.locator('li.pt').filter({ has: page.getByRole('button', { name: new RegExp(`^${name}`) }) });
  const due = spark.locator('li.pt.due');
  expect(await due.count()).toBeGreaterThan(3);
  await expect(due.first().locator('.st')).toHaveText(/Arbeit nötig|überfällig/);
  await expect(row('Gabel').locator('.act .who.mech')).toHaveText('Velomech');
  await expect(row('Kette').getByRole('button', { name: 'Erledigt' })).toBeVisible();
  // v0.48.0 «Teile pro Velo»: below the due cards every part in ONE table by area (no «n ok» fold
  // any more): the last work with its date, km since, the wear bar and what comes next.
  const prow = (name) => spark.locator('button.prow').filter({ has: page.locator('.nm').getByText(name, { exact: true }) });
  await expect(spark.locator('.ptable')).toBeVisible();
  // Gesamttest 20.10.2026 C11 (changed on purpose): on a phone the part table shows five rows, then «Noch n zeigen»
  await spark.locator('.ptable').waitFor();
  if (await spark.locator('[data-parts-more]').count()) await spark.locator('[data-parts-more]').click();
  await expect(prow('Kassette')).toContainText(`ersetzt ${shown(day(-200))}`);
  await expect(prow('Kassette')).toContainText('1’100 km');
  await expect(prow('Bremsbeläge vorne').locator('.pill')).toHaveText('bald');
  // The fork sits under «More» (its travel is a key value on top).
  await spark.locator('.morebtn').click();
  await expect(prow('Gabel').locator('.pill')).toHaveText('überfällig');
  // Tube or tubeless per wheel inside the opened tyre part (7a, now in its dialog).
  await prow('Reifen + Dichtmilch').click();
  const tyre = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: /^Reifen/ }) });
  await expect(tyre.getByRole('group', { name: 'Vorne: Schlauch oder tubeless' }).getByRole('button', { name: 'Tubeless' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(tyre).toBeHidden();
  // Folded: the 1000 km check. The log is part of the «Verlauf» since 29.12.2026 (Noah «4a»), no fold of its own.
  await expect(spark.locator('summary').filter({ hasText: '1’000-km-Check' })).toBeVisible();
  await expect(spark.locator('summary').filter({ hasText: 'Logbuch' })).toHaveCount(0);
  // For the bike shop and the year: one folded row "Velomech & 2026".
  // v0.117.0 «Knöpfe neu» (N4, changed on purpose): «Werkstattauftrag senden» is «Senden» with its explanation.
  await expect(spark.getByRole('button', { name: 'Senden', exact: true })).toHaveCount(0);
  await spark.locator('summary').filter({ hasText: /Velomech & \d{4}/ }).click();
  await expect(spark.getByRole('button', { name: 'Senden', exact: true })).toBeVisible();
  await expect(spark.getByRole('region', { name: /an diesem Velo/ })).toContainText('Velomech');
  await expect(spark).toContainText(SHOP);
  await noSideways(page);
  await shot(page, info, 'care-open');
  await shot(page, info, 'care-open-full', true);

  // Opening another bike closes the first.
  await scaleBtn.click();
  await expect(scaleBtn).toHaveAttribute('aria-expanded', 'true');
  await expect(sparkBtn).toHaveAttribute('aria-expanded', 'false');
  await expect(spark.locator('li.pt')).toHaveCount(0);
  await expect(spark.locator('.badge')).toContainText('fällig');
  // Closing it leaves all closed. Design-Refresh P7 (V6/V7): an open bike is its own page, so closing it
  // goes back to the care overview (the bikes are rows there, no accordion).
  await scaleBtn.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pflege', exact: true })).toBeVisible(); // Impeccable P1: the short tab name
  await expect(page.locator('section.acc')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('filter: all parts, only due, by me, by the bike shop; remembered', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto(`./#/bikes?tab=care&bike=${SPARK}`);
  const spark = page.locator(`#care-${SPARK}`);
  const chips = page.getByRole('group', { name: 'Teile zeigen' });
  // v0.48.0: «Alle» is the part table; the other filters keep the short list of rows.
  const names = () => spark.locator('li.pt .part-btn').allTextContents();
  const unfold = async () => {
    if (await spark.locator('.okfold[aria-expanded=false]').count()) await spark.locator('.okfold').click();
  };
  await expect(chips.getByRole('button', { name: 'Alle', exact: true })).toHaveAttribute('aria-pressed', 'true');
  // Gesamttest 20.10.2026 C11 (changed on purpose): on a phone the part table shows five rows, then «Noch n zeigen»
  await spark.locator('.ptable').waitFor();
  if (await spark.locator('[data-parts-more]').count()) await spark.locator('[data-parts-more]').click();
  expect(await spark.locator('button.prow').count()).toBeGreaterThanOrEqual(8);

  await chips.getByRole('button', { name: 'Velomech', exact: true }).click();
  await expect(spark.locator('.ptable')).toHaveCount(0);
  await unfold();
  const shop = await names();
  expect(shop.some((n) => n.startsWith('Kassette'))).toBe(true);
  expect(shop.some((n) => n.startsWith('Gabel'))).toBe(true);
  expect(shop.some((n) => n.startsWith('Kette'))).toBe(false);

  await chips.getByRole('button', { name: 'von mir' }).click();
  await unfold();
  await expect.poll(async () => (await names()).some((n) => n.startsWith('Kette'))).toBe(true);
  expect((await names()).some((n) => n.startsWith('Kassette'))).toBe(false);

  await chips.getByRole('button', { name: 'Fällig', exact: true }).click();
  await expect(spark.locator('.okfold')).toHaveCount(0);
  for (const st of await spark.locator('li.pt .st').allTextContents()) expect(['fällig', 'überfällig', 'Arbeit nötig']).toContain(st.trim());
  await noSideways(page);
  await shot(page, info, 'care-filter-due');

  await page.reload();
  await expect(page.getByRole('group', { name: 'Teile zeigen' }).getByRole('button', { name: 'Fällig', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('group', { name: 'Teile zeigen' }).getByRole('button', { name: 'Alle', exact: true }).click();
  expect(errors).toEqual([]);
});

test('the trip is one folded row; event preparation inside', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/bikes?tab=care');
  const trip = page.locator('details.block').filter({ hasText: `Vor ${P} Jura event` });
  await expect(trip).toBeVisible();
  await expect(trip.locator('summary .badge')).toContainText('fällig');
  await expect(trip.getByLabel(/Event \(Rennen oder organisierte Fahrt\)/)).toHaveCount(0);
  await trip.locator('summary').click();
  await expect(trip.getByLabel(/Event \(Rennen oder organisierte Fahrt\)/)).toBeChecked();
  await expect(trip).toContainText('Eventvorbereitung');
  await noSideways(page);
  // A link to the trip's preparation opens it.
  await page.goto(`./#/bikes?tab=care&trip=${P}event`);
  await expect(page.locator(`#before-${P}event`)).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('"Done by: me / bike shop" is chosen in the dialog, the last choice preselected and remembered', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto(`./#/bikes?tab=care&bike=${SPARK}`);
  const spark = page.locator(`#care-${SPARK}`);
  // v0.38.0: a tap on the part opens its row; "Record …" opens the dialog.
  await spark.locator('li.pt').getByRole('button', { name: /^Kette/ }).first().click();
  await spark.locator('li.pt.x').getByRole('button', { name: 'Eintragen …' }).click(); // v0.114.0 (N4): was «Erfassen …»
  const dlg = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Kette' }) });
  const who = dlg.getByRole('group', { name: 'Gemacht von' });
  await expect(who.getByRole('button', { name: 'ich' })).toHaveAttribute('aria-pressed', 'true');
  await expect(who.getByRole('button', { name: 'Velomech' })).toHaveAttribute('aria-pressed', 'false');
  await noSideways(page);
  await shot(page, info, 'care-dialog-who');
  await who.getByRole('button', { name: 'Velomech' }).click();
  await expect(who.getByRole('button', { name: 'Velomech' })).toHaveAttribute('aria-pressed', 'true');
  // SN7 «Seiten neu»: choose what you did, then «Eintragen».
  await dlg.locator('[data-did="service"]').click();
  await dlg.getByRole('button', { name: 'Eintragen', exact: true }).click();
  await expect(dlg).toBeHidden();
  await expect.poll(async () => (await stored(page, SPARK)).parts.find((p) => p.key === 'chain').history.at(-1)).toMatchObject({ date: day(0), km: 5000, action: 'service', result: 'done', by: 'shop' });
  // The row of the part table says it at once: waxed today.
  const chain = spark.locator('button.prow').filter({ has: page.locator('.nm').getByText('Kette', { exact: true }) });
  await expect(chain).toContainText(`gewachst ${shown(day(0))}`);
  expect(await page.evaluate(() => localStorage.getItem('care.by'))).toBe('shop');

  // After a reload the next dialog starts with the last choice.
  await page.reload();
  await page.locator(`#care-${SPARK} button.prow`).filter({ has: page.locator('.nm').getByText('Bremsbeläge vorne', { exact: true }) }).click();
  const pads = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Bremsbeläge vorne' }) });
  await expect(pads.getByRole('group', { name: 'Gemacht von' }).getByRole('button', { name: 'Velomech' })).toHaveAttribute('aria-pressed', 'true');
  await pads.getByRole('group', { name: 'Gemacht von' }).getByRole('button', { name: 'ich' }).click();
  await pads.locator('[data-did="ok"]').click();
  await pads.getByRole('button', { name: 'Eintragen', exact: true }).click();
  await expect(pads).toBeHidden();
  await expect.poll(async () => (await stored(page, SPARK)).parts.find((p) => p.key === 'padsF').history.at(-1)).toMatchObject({ action: 'check', result: 'ok', by: 'self' });
  expect(await page.evaluate(() => localStorage.getItem('care.by'))).toBe('self');
  expect(errors).toEqual([]);
});

test('no sideways scroll at 320 and 390 px with a bike open', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'phone widths');
  await start(page, context, info);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`./#/bikes?tab=care&bike=${SPARK}`);
    await expect(page.locator(`#care-${SPARK} button.prow`).first()).toBeVisible();
    if (await page.locator('[data-verlauf-open]').count()) await page.locator('[data-verlauf-open]').click(); // the log is part of the Verlauf (Noah «4a» 29.12.2026)
    await page.locator(`#care-${SPARK} summary`).filter({ hasText: 'Check' }).click();
    await page.locator('details.block summary').first().click();
    await noSideways(page);
    // Tap targets: the filter chips, the bike rows and the part names are 44 px high.
    for (const el of [page.getByRole('group', { name: 'Teile zeigen' }).getByRole('button').first(), page.locator(`#care-${SPARK} button.prow`).first(), page.locator(`#care-${SCALE} .ah`)]) {
      expect((await el.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    if (width === 320) await shot(page, info, 'care-320', true);
  }
});
