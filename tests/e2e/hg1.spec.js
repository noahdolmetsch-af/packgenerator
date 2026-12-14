// HG1 «Begrüssung auf Heute» (approved 14.10.2026; answers 1a 2b 3 4b and 1a 2a): the Swiss greeting is
// the first thing on Today (also the evening before a trip, the Vorabend line right under it), the night
// text, the name asked once («Nicht jetzt»), the name in Ich › Darstellung, and the sheet behind the
// greeting whose answer lands in the one history of «Deine Abfragen». Fictional data only (the name
// «Lena»); the clock stands on Friday 9 October 2026. The greeting words come from the app source.
// (test titles stay plain ASCII: the upload of the fixture fails from an output folder with «» in its name)
import { test, expect } from './clock.js';
import { day, homeFixture, openHome } from './home0460-fixture.js';
import { greetFor, helloTitle, HELLO_NIGHT, HELLO_TAP, HELLO_MOOD, HELLO_PLAN } from '../../src/lib/home/hallo.js';

const NAME = 'Lena';
const withName = () => {
  const data = homeFixture();
  data.tables.settings.push({ key: 'userName', value: NAME });
  return data;
};

async function shot(page, info, name) {
  if (!process.env.SHOTS) return;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
}
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
// the first section of Today in the order of the page
const firstSection = (page) => page.locator('div.home [data-section]').first();

test('HG1a: the greeting first on Today, with the name; the greeting itself opens the two questions', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withName(), hour: 9 });
  const hello = page.locator('#hello-h');
  await expect(hello).toHaveText(greetFor(9, NAME));
  await expect(firstSection(page)).toHaveAttribute('data-section', 'greeting');
  // UI-Ziele #15 (Noah 20.10.2026 «freigabe», changed on purpose): no «antippen» line, the greeting is the button
  await expect(page.locator('[data-hello-tap]')).toHaveText(greetFor(9, NAME));
  await expect(page.locator('#hello-h [data-hello-tap]')).toHaveAttribute('aria-description', HELLO_TAP);
  await expect(page.locator('[data-name-ask]')).toHaveCount(0); // a name is there: nothing asked
  await noSideways(page);
  await shot(page, info, 'hg1a-heute');
  expect(errors).toEqual([]);
});

test('HG1 2a: the evening before a trip the greeting stays on top, the Vorabend line right under it', async ({ page, context }, info) => {
  // the fixture's next trip starts tomorrow; 19:00 is the evening before
  const T = await openHome(page, context, info, { data: withName(), hour: 19 });
  const hello = page.locator('#hello-h');
  await expect(hello).toHaveText(greetFor(19, NAME));
  const eve = page.locator('[data-row="eve"]');
  await expect(eve).toContainText(T('Tomorrow it starts: {trip}', { trip: 'test_data_gtp_ Herbstrunde' }));
  await expect(firstSection(page)).toHaveAttribute('data-section', 'greeting');
  const order = await page.locator('div.home [data-section]').evaluateAll((els) => els.map((e) => e.dataset.section));
  expect(order.indexOf('greeting')).toBe(0);
  expect(order.indexOf('continue')).toBe(1);
  expect((await hello.boundingBox()).y).toBeLessThan((await eve.boundingBox()).y);
  await shot(page, info, 'hg1-vorabend');
});

test('HG1e: at night only the night text, no name, no tap line, no name question', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), hour: 23 });
  await expect(page.locator('#hello-h')).toHaveText(HELLO_NIGHT);
  await expect(page.locator('[data-hello-tap]')).toHaveCount(0);
  await expect(page.locator('[data-name-ask]')).toHaveCount(0);
  await shot(page, info, 'hg1e-nacht');
});

// «Neuer Schwung» (Noah 26.10.2026 «das soll unter daten-ich verschwinden, nicht mehr auf der home seite», changed on
// purpose): Heute no longer asks for the name; it is set under Ich › Darstellung (HG1c)
test('HG1b: without a name the greeting has none, and Heute does not ask for it', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), hour: 14 });
  await expect(page.locator('#hello-h')).toHaveText(greetFor(14, ''));
  await expect(page.locator('[data-hello-tap]')).toBeVisible();
  await expect(page.locator('[data-name-ask]')).toHaveCount(0);
  await noSideways(page);
});

test('HG1c: the name set in Ich › Darstellung (the first section) greets on Today; empty takes it away', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: homeFixture(), hour: 9 });
  await page.goto('./#/me/look');
  const sec = page.locator('[data-look-name]');
  await expect(page.locator('.look .sets > section').first()).toHaveAttribute('data-look-name', '');
  await expect(sec.getByRole('heading', { level: 2 })).toHaveText(T('Your name'));
  const field = sec.getByRole('textbox', { name: T('Your name') });
  await field.fill(NAME);
  await expect(sec).toContainText(T('On Today: «{text}»', { text: greetFor(9, NAME) }));
  await sec.getByRole('button', { name: T('Save') }).click();
  await expect(sec.getByRole('status')).toHaveText(T('Saved|name'));
  await noSideways(page);
  await shot(page, info, 'hg1c-name-aendern');
  await page.goto('./#/');
  await expect(page.locator('#hello-h')).toHaveText(greetFor(9, NAME));
  // empty: the greeting without a name
  await page.goto('./#/me/look');
  await expect(page.locator('[data-look-name]').getByRole('textbox')).toHaveValue(NAME); // the stored name has loaded
  await page.locator('[data-look-name]').getByRole('textbox').fill('');
  await page.locator('[data-look-name]').getByRole('button', { name: T('Save') }).click();
  await page.goto('./#/');
  await expect(page.locator('#hello-h')).toHaveText(greetFor(9, ''));
  await expect(page.locator('[data-name-ask]')).toHaveCount(0);
});

test('HG1d (2b): the tap opens the two questions; the answer lands in the history of Deine Abfragen', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { data: withName(), hour: 9 });
  const phone = info.project.name === 'phone';

  // «Fertig» without a tap saves nothing
  await page.locator('[data-hello-tap]').click();
  const sheet = page.locator('dialog[data-hello-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: T('Done|hello') }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-hello-saved]')).toHaveCount(0);

  await page.locator('[data-hello-tap]').click();
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('heading', { level: 2 })).toHaveText(helloTitle(NAME));
  const moods = sheet.getByRole('group', { name: HELLO_MOOD });
  await expect(moods.getByRole('button')).toHaveCount(5);
  // one neutral colour for all five (observation only)
  const colours = await moods.getByRole('button').evaluateAll((els) => [...new Set(els.map((e) => getComputedStyle(e).color + getComputedStyle(e).borderColor))]);
  expect(colours).toHaveLength(1);
  await moods.getByRole('button', { name: 'Guet' }).click();
  await expect(moods.getByRole('button', { name: 'Guet' })).toHaveAttribute('aria-pressed', 'true');
  // Gruss A: «Mehr» opens more buttons in groups; several at once; each tap is saved at once
  await expect(sheet.locator('[data-hello-feel]')).toHaveCount(0);
  await sheet.locator('[data-hello-more]').click();
  await expect(sheet.locator('[data-feel-group="energy"]')).toBeVisible();
  await expect(sheet.locator('[data-feel-group="feeling"]')).toBeVisible();
  await sheet.locator('[data-feel="ruehig"]').click();
  await sheet.locator('[data-feel="dankbar"]').click();
  await expect(sheet.locator('[data-feel="ruehig"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(sheet.locator('[data-feel="dankbar"]')).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => page.evaluate(() => new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const g = r.result.transaction('abAnswers').objectStore('abAnswers').getAll();
        g.onsuccess = () => (res(g.result.filter((x) => x.qid === 'hallo.gefuehl').map((x) => x.value)), r.result.close());
      };
    })))
    .toEqual([['ruehig', 'dankbar']]);
  await sheet.getByRole('textbox', { name: HELLO_PLAN }).fill('Kurze Runde, dann ins Büro');
  const plans = sheet.getByRole('group', { name: HELLO_PLAN });
  await plans.getByRole('button', { name: 'Training' }).click();
  await plans.getByRole('button', { name: 'Arbeit' }).click();
  // a sheet from below on a phone, a window in the middle on a computer
  const box = await sheet.boundingBox();
  const vp = page.viewportSize();
  if (phone) expect(Math.abs(box.y + box.height - vp.height)).toBeLessThan(2);
  else expect(Math.abs(box.x + box.width / 2 - vp.width / 2)).toBeLessThan(2);
  await shot(page, info, 'hg1d-antippen');
  await sheet.getByRole('button', { name: T('Done|hello') }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-hello-saved]')).toHaveText(T('Saved in the history of «Your questions».'));

  // the one history (Ich › Daten › Verlauf)
  await page.goto('./#/me/history');
  // since 22.11.2026 a face is an answer of the scale question «spass.stimmung» (Guet = 8 of 10)
  await expect(page.locator('[data-row="spass.stimmung"]').first()).toContainText('8');
  const vor = page.locator('[data-row="hallo.vor"]');
  await expect(vor).toContainText(HELLO_PLAN);
  await expect(vor).toContainText('Training · Arbeit');
  await expect(vor).toContainText('Kurze Runde, dann ins Büro');
  await expect(page.locator('[data-row="hallo.gefuehl"]')).toContainText('Ruhig · Dankbar');
  await shot(page, info, 'hg1d-verlauf');
  expect(errors).toEqual([]);
});

test('Gruss A: yesterday is marked quietly, a tap on the chosen button takes it back and the row goes', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = withName();
  const y = day(-1);
  data.tables.abAnswers = [
    { id: 'test_hg_y1', qid: 'hallo.gaht', area: 'spass', day: y, at: `${y}T08:10`, slot: null, kind: 'chips', value: 'guet', note: null, unit: null, src: 'hand' },
    { id: 'test_hg_y2', qid: 'hallo.gefuehl', area: 'spass', day: y, at: `${y}T08:10`, slot: null, kind: 'chips', value: ['stolz'], note: null, unit: null, src: 'hand' },
  ];
  const T = await openHome(page, context, info, { data, hour: 9 });
  await page.locator('[data-hello-tap]').click();
  const sheet = page.locator('dialog[data-hello-sheet]');
  await expect(sheet.locator('[data-mood="guet"]')).toHaveClass(/yd/);
  await expect(sheet.locator('[data-mood="guet"]')).toContainText(T('yesterday|hello'));
  await expect(sheet.locator('[data-mood="okay"]')).not.toHaveClass(/yd/);
  await sheet.locator('[data-hello-more]').click();
  await expect(sheet.locator('[data-feel="stolz"]')).toHaveClass(/yd/);
  await sheet.locator('[data-mood="super"]').click();
  await sheet.locator('[data-feel="wach"]').click();
  await sheet.locator('[data-feel="dankbar"]').click();
  await sheet.locator('[data-plan="tour"]').click();
  await shot(page, info, 'gruss-a-mehr');
  await sheet.locator('[data-plan="tour"]').click();
  await sheet.locator('[data-feel="wach"]').click();
  await sheet.locator('[data-feel="dankbar"]').click();
  await sheet.locator('[data-mood="super"]').click();
  const count = () =>
    page.evaluate(() => new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const g = r.result.transaction('abAnswers').objectStore('abAnswers').getAll();
        g.onsuccess = () => (res(g.result.filter((x) => x.qid === 'spass.stimmung' && !x.id.startsWith('test_')).length), r.result.close());
      };
    }));
  await sheet.locator('[data-mood="super"]').click();
  await expect.poll(count).toBe(1);
  await sheet.locator('[data-mood="super"]').click(); // second tap takes it back
  await expect.poll(count).toBe(0);
  expect(errors).toEqual([]);
});

test('Gruss C: the last 7 days as dots, today fills at the first tap; the weather in the head behind Mehr', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = withName();
  const row = (id, n, key) => ({ id, qid: 'hallo.gaht', area: 'spass', day: day(n), at: `${day(n)}T08:10`, slot: null, kind: 'chips', value: key, note: null, unit: null, src: 'hand' });
  data.tables.abAnswers = [row('test_hw1', -1, 'guet'), row('test_hw2', -2, 'muede'), row('test_hw3', -4, 'super')];
  const T = await openHome(page, context, info, { data, hour: 9 });
  await page.locator('[data-hello-tap]').click();
  const sheet = page.locator('dialog[data-hello-sheet]');
  const week = sheet.locator('[data-hello-week]');
  await expect(week).toBeVisible();
  await expect(week.locator('li')).toHaveCount(7);
  await expect(week.locator(`li[data-day="${day(-1)}"]`)).toHaveAttribute('data-key', 'guet');
  await expect(week.locator(`li[data-day="${day(-2)}"]`)).toHaveAttribute('data-key', 'muede');
  await expect(week.locator(`li[data-day="${day(-3)}"]`)).toHaveAttribute('data-key', '');
  await expect(week.locator(`li[data-day="${day(0)}"]`)).toHaveAttribute('data-key', '');
  await expect(sheet.locator('[data-hello-week-count]')).toContainText(T('{n} of 7 days answered', { n: 3 }));
  await sheet.locator('[data-mood="okay"]').click();
  await expect(week.locator(`li[data-day="${day(0)}"]`)).toHaveAttribute('data-key', 'okay');
  await expect(sheet.locator('[data-hello-week-count]')).toContainText(T('{n} of 7 days answered', { n: 4 }));
  await shot(page, info, 'gruss-c-woche');
  await sheet.locator('[data-hello-more]').click();
  const weather = sheet.locator('[data-feel-group="weather"]');
  await expect(weather).toContainText(T('Weather in my head|hello'));
  await weather.locator('[data-feel="naebel"]').click();
  await weather.locator('[data-feel="raegeboge"]').click();
  await expect(weather.locator('[aria-pressed="true"]')).toHaveCount(2);
  await shot(page, info, 'gruss-c-woche-wetter');
  await noSideways(page);
  expect(errors).toEqual([]);
});

const rowsOf = (page, qid) =>
  page.evaluate(
    (q) =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('abAnswers').objectStore('abAnswers').getAll();
          g.onsuccess = () => (res(g.result.filter((x) => x.qid === q && !x.id.startsWith('test_'))), r.result.close());
        };
      }),
    qid,
  );

test('Gruss D: Woran liegts, counted only; in the morning the plan, in the evening the day', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = withName();
  const grund = (id, n, value) => ({ id, qid: 'hallo.grund', area: 'spass', day: day(n), at: `${day(n)}T08:10`, slot: null, kind: 'chips', value, note: null, unit: null, src: 'hand' });
  data.tables.abAnswers = [grund('test_hd1', -1, ['r-schlaf', 'r-arbeit']), grund('test_hd2', -3, ['r-schlaf'])];
  const T = await openHome(page, context, info, { data, hour: 9 });
  await page.locator('[data-hello-tap]').click();
  const sheet = page.locator('dialog[data-hello-sheet]');
  await expect(sheet.locator('[data-hello-ask]')).toHaveAttribute('data-hello-ask', 'plan');
  await expect(sheet.locator('[data-dayword]')).toHaveCount(0);
  await expect(sheet.locator('[data-hello-why-box]')).toHaveCount(0);
  await sheet.locator('[data-hello-why]').click();
  await expect(sheet.locator('[data-why]')).toHaveCount(5);
  await expect(sheet.locator('[data-hello-named]')).toContainText(T('Named in the last 30 days: {list}', { list: 'Schlaf 2×, Arbeit 1×' }));
  await sheet.locator('[data-why="r-wetter"]').click();
  await sheet.locator('[data-why="r-koerper"]').click();
  await sheet.locator('[data-plan="tour"]').click();
  await expect.poll(async () => (await rowsOf(page, 'hallo.grund'))[0]?.value).toEqual(['r-wetter', 'r-koerper']);
  expect((await rowsOf(page, 'hallo.vor'))[0]?.value).toEqual(['tour']);
  await shot(page, info, 'gruss-d-woran');
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('Gruss D: in the evening the greeting asks Wie wars instead of the plan', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: withName(), hour: 19 });
  await page.locator('[data-hello-tap]').click();
  const sheet = page.locator('dialog[data-hello-sheet]');
  await expect(sheet.locator('[data-hello-ask]')).toHaveAttribute('data-hello-ask', 'day');
  await expect(sheet.locator('[data-plan]')).toHaveCount(0);
  await expect(sheet.locator('[data-dayword]')).toHaveCount(6);
  await sheet.locator('[data-dayword="streng"]').click();
  await sheet.locator('[data-dayword="schoen"]').click();
  await sheet.locator('#hs-plan').fill('Lange Sitzung');
  await expect.poll(async () => (await rowsOf(page, 'hallo.tag'))[0]?.value).toEqual(['streng', 'schoen']);
  expect((await rowsOf(page, 'hallo.tag'))[0]?.note).toBe('Lange Sitzung');
  expect(await rowsOf(page, 'hallo.vor')).toEqual([]);
  await shot(page, info, 'gruss-d-abend');
  await noSideways(page);
  expect(errors).toEqual([]);
});

test('Gruss B: adjust the buttons: add with an emoji, rename, hide, delete with Undo, groups; the window and the history follow', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { data: withName(), hour: 9 });
  await page.locator('[data-hello-tap]').click();
  const sheet = page.locator('dialog[data-hello-sheet]');
  await sheet.locator('[data-hello-adjust]').click();
  const edit = sheet.locator('[data-hello-edit]');
  await expect(edit).toBeVisible();
  // add an own feeling with an emoji
  const feeling = edit.locator('[data-hb-group="feeling"]');
  await feeling.locator('[data-hb-emoji]').fill('🎨');
  await feeling.locator('[data-hb-new="feeling"]').fill('Kreativ');
  await feeling.getByRole('button', { name: T('Add'), exact: true }).click();
  await expect(feeling.locator('[data-hb-list="feeling"] li').last()).toContainText('Kreativ');
  // rename a built-in one
  await feeling.locator('[data-hb="ruehig"] [data-hb-edit]').click();
  const bs = page.locator('dialog[data-button-sheet]');
  await bs.locator('[data-button-name]').fill('Gelassen');
  await bs.locator('[data-button-save]').click();
  await expect(feeling.locator('[data-hb="ruehig"]')).toContainText('Gelassen');
  // hide one in the energy group, delete another
  const energy = edit.locator('[data-hb-group="energy"]');
  await energy.locator('[data-hb="platt"] [data-hb-hide]').click();
  await expect(energy.locator('[data-hb="platt"]')).toContainText(T('hidden'));
  await energy.locator('[data-hb="wach"] [data-hb-del]').click();
  await page.getByTestId('ask-delete').getByRole('button', { name: T('Delete'), exact: true }).click();
  await expect(energy.locator('[data-hb="wach"]')).toHaveCount(0);
  // a plan of your own, a face renamed and hidden
  await edit.locator('[data-hb-new="plans"]').fill('Familie');
  await edit.locator('form:has([data-hb-new="plans"])').getByRole('button', { name: T('Add'), exact: true }).click();
  await expect(edit.locator('[data-hb-list="plans"] li').last()).toContainText('Familie');
  await edit.locator('[data-hb="gahtso"] [data-hb-edit]').click();
  await bs.locator('[data-button-name]').fill('Geht so');
  await bs.locator('[data-button-save]').click();
  // every change writes the whole record from the last copy the editor knows; the next tap before the new word stands would write the old one back
  await expect(edit.locator('[data-hb="gahtso"]')).toContainText('Geht so');
  await edit.locator('[data-hb="muede"] [data-hb-hide]').click();
  await expect(edit.locator('[data-hb="muede"]')).toContainText(T('hidden'));
  // the whole energy group goes: its buttons go to «Ohne Gruppe»
  await energy.locator('[data-hb-gdel]').click();
  await page.getByRole('dialog', { name: T('Delete «{name}»?', { name: T('Energy|hello') }) }).getByRole('button', { name: T('Delete'), exact: true }).click();
  await expect(edit.locator('[data-hb-group="none"]')).toContainText('Platt');
  await expect(edit.locator('[data-hb-group="energy"]')).toHaveCount(0);
  await shot(page, info, 'gruss-b-anpassen');
  // back to the window: it offers what is left
  await sheet.locator('[data-hello-back]').click();
  await expect(sheet.locator('[data-mood="muede"]')).toHaveCount(0);
  await expect(sheet.locator('[data-mood="gahtso"]')).toContainText('Geht so');
  await sheet.locator('[data-hello-more]').click();
  await expect(sheet.locator('[data-feel-group="energy"]')).toHaveCount(0);
  await expect(sheet.locator('[data-feel="wach"]')).toHaveCount(0);
  await expect(sheet.locator('[data-feel="platt"]')).toHaveCount(0); // hidden
  await expect(sheet.locator('[data-feel="ruehig"]')).toContainText('Gelassen');
  await sheet.locator('[data-feel-group="feeling"] [data-feel]').last().click(); // the own «Kreativ»
  await expect(sheet.locator('[data-feel-group="feeling"] [data-feel]').last()).toContainText('🎨');
  await expect(sheet.locator('[data-plan]').last()).toContainText('Familie');
  await sheet.locator('[data-feel="ruehig"]').click();
  await sheet.getByRole('button', { name: T('Done|hello'), exact: true }).click();
  // the history reads the own and renamed words; the same buttons stay after a reload
  await page.goto('./#/me/history');
  await expect(page.locator('[data-row="hallo.gefuehl"]')).toContainText('Gelassen');
  await expect(page.locator('[data-row="hallo.gefuehl"]')).toContainText('Kreativ');
  await page.reload();
  await page.goto('./#/me/abfragen');
  const section = page.locator('[data-hello-buttons]');
  await section.locator('summary').click();
  await expect(section.locator('[data-hb="own-nothing"]')).toHaveCount(0);
  await expect(section.locator('[data-hb-list="feeling"] li').last()).toContainText('Kreativ');
  await expect(section.locator('[data-hb="ruehig"]')).toContainText('Gelassen');
  expect(errors).toEqual([]);
});

test('HG1f: the greeting by time of day (Morge, Tag, Abig)', async ({ page, context }, info) => {
  for (const hour of [8, 14, 20]) {
    await openHome(page, context, info, { data: withName(), hour });
    await expect(page.locator('#hello-h')).toHaveText(greetFor(hour, NAME));
    await shot(page, info, `hg1f-${hour}`);
  }
});
