// AB «Deine Abfragen» (Noah 14.10.2026 «freigabe», mockups design/deine-abfragen AB1–AB5), German UI,
// phone 390 and desktop 1440, fictional data (home0460-fixture.js; the clock on Friday 9 October 2026, 09:00):
// AB1/AB5 Ich › Deine Abfragen: 54 questions in 10 areas (Paket P: 4 evening questions), 35 on, Erholung open with its 6 questions, a
//         switch, an interval chosen in its window, «Alle aufklappen»;
// AB2     «Eigene Frage anlegen»: Kaffee, number with «Tassen», twice a day; it shows under «Eigene»;
// AB3     the card on Heute with what is due (a battery 1–10, the weight with «zuletzt»), «Speichern» and
//         «Jetzt nicht»; since Noah 19.10.2026 its own window (Morgen-Check) with «Später» and «Heute nicht»;
// AB4     Ich › Daten › Verlauf: the answers and an old daily check, filter by area and source, change an answer.
import { test, expect } from './clock.js';
import { viaTab } from './placetab.js'; // UI-Ziele #6: the pages that were rows under Ich are tabs now
import { mkdirSync } from 'node:fs';
import { openHome, homeFixture, D0, day } from './home0460-fixture.js';
import { QUESTIONS, QUESTION, ON_AT_START } from '../../src/lib/abfragen.js';
import { askVariant } from '../../src/lib/abfragen/varianten.js';
import { openRound } from './runde-fixture.js';

const SHOTS = '/tmp/claude-0/sn-shots/ab';
const shot = async (page, info, name, fullPage = true) => {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage });
};
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

const KEEP = ['erholung.akku', 'koerper.waage', 'spass.emoji'];
/** The fixture with «Deine Abfragen» started yesterday at 19:00, only three questions on, an old daily check and a weight. */
function data({ keep = KEEP } = {}) {
  const d = homeFixture();
  const q = { ...Object.fromEntries(QUESTIONS.filter((x) => ON_AT_START.has(x.id) && !keep.includes(x.id)).map((x) => [x.id, { on: false }])), ...Object.fromEntries(keep.filter((id) => !ON_AT_START.has(id)).map((id) => [id, { on: true }])) }; // a kept question that is off at the start (merged, MERGED_INTO) is switched on
  d.tables.settings.push({ key: 'abfragen', value: { since: `${day(-1)}T19:00`, q, own: [] } });
  d.tables.settings.push({ key: 'datenfragen', value: { zufall: { off: true } } }); // this spec counts the questions of the window: no random one (04.11.2026)
  d.tables.flowChecks = [{ day: day(-1), sleep: 6, energy: 5, mood: 7, q: 'food', extra: 8 }];
  d.tables.abAnswers = [{ id: 'test_data_gtp_w1', qid: 'koerper.waage', area: 'koerper', day: day(-7), at: `${day(-7)}T08:10`, slot: `${day(-7)}T08:00`, kind: 'number', value: 72.4, note: null, unit: 'kg', src: 'hand' }];
  return d;
}

test.describe('AB Deine Abfragen', () => {
  test('AB3: the card on Heute, answer, save, not now', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data() });
    const card = page.locator('[data-section="abfragen"]');
    // Noah 24.11.2026 (changed on purpose): the window does not open by itself; Heute says what waits, «Los» opens it
    await expect(card).toHaveJSProperty('open', false);
    await openRound(page);
    // Noah 19.10.2026 (changed on purpose): Heute no longer starts with the questions; they come as a window
    await expect(card.getByRole('heading', { name: T('Morning check') })).toBeVisible();
    await expect(card).toHaveJSProperty('open', true);
    // one question per screen (Noah 24.11.2026): «Question 1 of 2», «Weiter» goes on
    await expect(card.locator('[data-ab-step]')).toContainText(T('Question {n} of {m}', { n: 1, m: 2 }));
    // the battery 1–10 and the weight with the last value
    const akku = card.locator('[data-q="erholung.akku"]');
    await expect(akku.getByText(T(askVariant(QUESTION['erholung.akku'], D0)))).toBeVisible(); // the wording of the day (Wechsel-Varianten)
    // 17.11.2026 (changed on purpose, Noah «1-5a», question 2a): the window asks only about today. The battery question,
    // missed yesterday evening, does not come back as «Frage von Do., 8. Okt. 20:30»: it asks about today, at its time today.
    await expect(card.getByText(/Frage von/)).toHaveCount(0);
    await expect(akku.getByText(/Erholung · 07:00|Erholung · 7:00/)).toBeVisible();
    await expect(card.locator('[data-q="koerper.waage"]')).toHaveCount(0);
    await shot(page, info, 'AB3-abfrage-heute');
    await noSideways(page);
    await card.locator('[data-ab-next]').click();
    const w = card.locator('[data-q="koerper.waage"]');
    await expect(w.getByText(/zuletzt 72.4 kg am/)).toBeVisible();
    await expect(w.getByText(T('not checked yet · by hand until then'))).toBeVisible();
    const save = card.locator('[data-ab-save]');
    await expect(save).toBeDisabled();
    await card.locator('[data-ab-back]').click();
    // UI-Ziele #12 (Noah 20.10.2026 «freigabe», changed on purpose): 5 steps with words in the window, stored as 2 … 10
    await akku.getByRole('button', { name: T('okay|step'), exact: true }).click();
    await expect(akku.locator('[data-step="6"]')).toHaveAttribute('aria-pressed', 'true');
    await card.locator('[data-ab-next]').click();
    await w.getByRole('textbox').fill('72.0');
    await save.click();
    // both answered (17.11.2026: no third question from yesterday is left): the window is done; «Heute nicht» has its own test below
    await expect(card).toHaveCount(0);
    // a closed window takes its history entry away a moment later (backclose.js): a reload in that moment is cut off
    await expect.poll(() => page.evaluate(() => history.state?.pgDialog ?? null)).toBeNull();
    await page.reload();
    await expect(page.locator('[data-section="greeting"]')).toBeVisible();
    await expect(page.locator('[data-section="abfragen"]')).toHaveCount(0);
    // the answers are in the history, the weight also as the body weight
    const kg = await page.evaluate(() => new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const g = r.result.transaction('settings').objectStore('settings').get('riderWeightG');
        g.onsuccess = () => res(g.result?.value ?? null);
      };
    }));
    expect(kg).toBe(72000);
    await page.goto('./#/me/history');
    await expect(page.locator('[data-row="erholung.akku"]').first()).toContainText('6');
  });

  // Noah 24.11.2026 (screenshot «ganz leicht abgeschnitten», «Nie abgeschnitten»): the evening window never starts with a morning question
  // (the dream, a short night), it opens only when asked, shows one question per screen, keeps its head and foot in the screen on a
  // phone and on a laptop (1440 x 800), and the X only closes it
  test('AB-N: evening window: no morning questions, one per screen, head and foot always in the screen, the X only closes', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data({ keep: ['erholung.schlaf', 'erholung.akku', 'spass.emoji', 'erholung.traum'] }), hour: 21 });
    const card = page.locator('[data-section="abfragen"]');
    await expect(card).toHaveJSProperty('open', false);
    if (info.project.name !== 'phone') await page.setViewportSize({ width: 1440, height: 800 });
    await openRound(page);
    await expect(card).toHaveAttribute('data-round', 'evening');
    // the focus sits on the window, not on the X (a thick ring made it look like the main button)
    await expect(card.locator('.vd-x')).not.toBeFocused();
    const seen = [];
    for (let i = 0; i < 6; i++) {
      seen.push(await card.locator('[data-q]').getAttribute('data-q'));
      // head, the question and the foot with the main button are whole inside the screen
      const vp = page.viewportSize();
      for (const sel of ['.vd-head', '[data-q]', '.ft', '[data-ab-next], [data-ab-save]']) {
        // the window slides in: wait until it stands still
        await expect
          .poll(async () => {
            const box = await card.locator(sel).first().boundingBox();
            return box.y >= 0 && box.y + box.height <= vp.height + 1;
          }, { message: sel })
          .toBe(true);
      }
      if (!(await card.locator('[data-ab-next]').isVisible())) break;
      await card.locator('[data-ab-next]').click();
    }
    expect(seen).not.toContain('erholung.schlaf');
    expect(seen).not.toContain('erholung.traum');
    expect(seen).toContain('erholung.akku');
    expect(seen.length).toBeGreaterThanOrEqual(2);
    // back goes one question back
    await card.locator('[data-ab-back]').click();
    await expect(card.locator('[data-q]')).toHaveAttribute('data-q', seen.at(-2));
    // the X closes the window only: nothing is put away, the start is still there, a reload keeps it closed
    await card.locator('.vd-x').click();
    await expect(card).toBeHidden();
    await expect(page.locator('[data-row="check"] button, [data-body-check] button.btn').first()).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-section="greeting"]')).toBeVisible();
    await expect(card).toBeHidden();
  });

  // Noah 26.10.2026 «1a»: «Heute nicht» in the morning check waits only until the evening check
  test('AB3: Heute nicht in the morning, the evening check still comes', async ({ page, context }, info) => {
    const d = homeFixture();
    d.tables.settings.push({ key: 'abfragen', value: { since: `${day(-1)}T21:00`, q: {}, own: [] } });
    const T = await openHome(page, context, info, { data: d, hour: 7 });
    const at = async (hm) => {
      await page.clock.setFixedTime(new Date(`${D0}T${hm}:00+02:00`));
      await page.reload();
      await expect(page.locator('[data-section="greeting"]')).toBeVisible();
    };
    await at('07:30');
    const card = page.locator('[data-section="abfragen"]');
    await openRound(page);
    await expect(card).toHaveAttribute('data-round', 'morning');
    await expect(card).toHaveJSProperty('open', true);
    await card.locator('[data-ab-today]').click();
    await expect(card).toHaveCount(0);
    await at('19:10');
    await expect(page.locator('[data-section="abfragen"]')).toHaveCount(0);
    await at('20:40');
    await openRound(page);
    await expect(card).toHaveAttribute('data-round', 'evening');
    await expect(card).toHaveJSProperty('open', true);
    // in the evening «Heute nicht» means until tomorrow
    await card.locator('[data-ab-today]').click();
    await expect(card).toHaveCount(0);
    await at('22:00');
    await expect(page.locator('[data-section="abfragen"]')).toHaveCount(0);
  });

  test('AB1/AB5 and AB2: the questions by area, a switch, an interval, an own question', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data({ keep: [...ON_AT_START] }) });
    await viaTab(page, 'analysis', '#/me/abfragen'); // UI-Ziele #6: Auswerten › Wi gaht's?
    await expect(page).toHaveURL(/#\/me\/abfragen$/);
    await expect(page.getByRole('heading', { level: 1, name: T('Your questions') })).toBeVisible();
    // Impeccable Runde 2 (on purpose): the head says how often a day the app asks
    await expect(page.locator('.vhead .vsub')).toHaveText(/^19 Fragen an · etwa [0-9]+ Mal pro Tag gefragt, in 2 Runden [(]07:00 und 20:30[)]/);
    await expect(page.getByText('10 Bereiche · 106 Fragen · 19 an')).toBeVisible();
    const areas = page.locator('[data-area]');
    await expect(areas).toHaveCount(11); // 10 areas and «Eigene»
    const erholung = page.locator('[data-area="erholung"]');
    // 0.171 (on purpose): the 5 sample questions that are off wait folded behind «5 Musterfragen zeigen»
    await expect(erholung.locator('[data-q]')).toHaveCount(7);
    await erholung.locator('[data-samples-show]').click();
    await expect(erholung.locator('[data-q]')).toHaveCount(12);
    await expect(erholung.locator('[data-samples-show]')).toHaveCount(0);
    // Impeccable Runde 2 (on purpose): «bisher: …» only in the interval sheet of the question
    await expect(erholung.getByText('bisher: Wie viel Energie hast du?')).toHaveCount(0);
    await expect(page.locator('[data-area="spass"]').getByText('10 Fragen · 2 an')).toBeVisible();
    await expect(erholung.locator('[data-q="erholung.akku"]').getByRole('button', { name: /3× täglich · 8:00, 13:00, 20:00/ })).toBeVisible();
    await shot(page, info, 'AB5-fragen-bereiche');
    await noSideways(page);
    // a switch: «Sofa oder Sattel» on → 30 on
    const sofa = erholung.locator('[data-q="erholung.sofa"]');
    await sofa.getByRole('switch').check();
    await expect(page.getByText('10 Bereiche · 106 Fragen · 20 an')).toBeVisible();
    // the interval of «Akku»: twice a day
    await erholung.locator('[data-q="erholung.akku"]').getByRole('button', { name: /täglich/ }).click();
    const sheet = page.getByRole('dialog', { name: T('How often to ask?') });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText('bisher: Wie viel Energie hast du?')).toBeVisible();
    await sheet.getByRole('button', { name: '13:00 entfernen' }).click();
    await sheet.locator('[data-iv-save]').click();
    await expect(erholung.locator('[data-q="erholung.akku"]').getByRole('button', { name: /2× täglich · 8:00, 20:00/ })).toBeVisible();
    // «Alle aufklappen»
    await page.getByRole('button', { name: T('Expand all') }).click();
    await expect(page.locator('[data-q]')).toHaveCount(106);

    // AB2: an own question
    const addKaffee = async (info2) => {
      await page.locator('[data-own-add]').click();
      const own = page.getByRole('dialog', { name: T('Create your own question') });
      await expect(own).toBeVisible();
      await own.locator('[data-own-name]').fill('Kaffee');
      await own.locator('[data-own-kind="number"]').click();
      await own.locator('[data-own-unit]').fill('Tassen');
      await own.getByRole('button', { name: T('Several times a day') }).click();
      await expect(own.getByText(T('How Today asks'))).toBeVisible();
      if (info2) await shot(page, info, 'AB2-eigene-frage', false);
      await own.locator('[data-own-save]').click();
      await expect(own).toHaveCount(0);
    };
    const mine = page.locator('[data-area="eigene"]');
    // Noah 23.11.2026 «1-5a» (2a): the note says it is saved and when it comes; «Undo» takes the question away again
    await addKaffee(false);
    const note = page.locator('.rtoast');
    await expect(note).toContainText('Frage gespeichert. Sie kommt');
    // two buttons («Rückgängig», «Ansehen») must not squeeze the text into a thin column on a phone
    const box = await note.locator('span').first().boundingBox();
    expect(box.width).toBeGreaterThan(150);
    expect((await note.boundingBox()).height).toBeLessThan(160);
    await expect(mine.locator('[data-q] b').getByText('Kaffee')).toBeVisible();
    await note.getByRole('button', { name: T('Undo') }).click();
    await expect(mine.getByText('Kaffee')).toHaveCount(0);
    await addKaffee(true);
    // «Ansehen» jumps to the new question and lights it up for a moment
    await expect(note).toContainText('Frage gespeichert. Sie kommt');
    await note.locator('[data-toast-action]').click();
    await expect(mine.locator('[data-q].hl')).toHaveCount(1);
    await expect(mine.locator('[data-q] b').getByText('Kaffee')).toBeVisible();
    await expect(mine.getByText('Tassen')).toBeVisible();
    await expect(page.getByText('10 Bereiche · 107 Fragen · 21 an')).toBeVisible();
    // and away again
    await mine.getByRole('button', { name: /Kaffee/ }).click();
    await page.getByRole('dialog').locator('[data-own-delete]').click();
    // Noah 20.10.2026 (changed on purpose): deleting asks first in the app's own window, then offers Undo
    await page.getByTestId('ask-delete').getByRole('button', { name: T('Delete'), exact: true }).click();
    await expect(mine.getByText('Kaffee')).toHaveCount(0);
    await page.reload();
    await expect(page.getByText('10 Bereiche · 106 Fragen · 20 an')).toBeVisible();
  });

  // Noah 24.11.2026 «1-5a»: the page starts with what is open today, then what the answers show, then the questions;
  // «Die App fragt dich» is a closed line
  test('AB-O: open today and the analysis come first, the rules are a closed line', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data() });
    await viaTab(page, 'analysis', '#/me/abfragen');
    const today = page.locator('[data-ab-today]');
    await expect(today).toContainText(T('Still open today'));
    await expect(today).toContainText(T('Morning round · one tap per question'));
    await expect(today.locator('[data-check-start]')).toHaveAttribute('href', '#/check/morning');
    await expect(page.locator('[data-analysis]')).toBeVisible();
    const tops = await page.evaluate(() => ['[data-ab-today]', '[data-analysis]', '[data-ab-questions]', '[data-datenfragen]'].map((q) => document.querySelector(q).getBoundingClientRect().top + scrollY));
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    // the first screen of a phone shows «Still open today»
    if (info.project.name === 'phone') expect(tops[0]).toBeLessThan(page.viewportSize().height);
    // the two buttons moved under «Deine Fragen»
    await expect(page.locator('[data-ab-questions]')).toContainText(T('Your questions'));
    await expect(page.locator('[data-ab-edit]')).toBeVisible();
    // «Die App fragt dich»: closed, one tap opens the rules
    const rules = page.locator('[data-datenfragen]');
    await expect(rules).toContainText(T('The app asks you'));
    expect(await rules.evaluate((d) => d.open)).toBe(false);
    await expect(page.locator('[data-rule-add]')).toBeHidden();
    await noSideways(page);
    await shot(page, info, 'ab-reihenfolge');
    await rules.locator('> summary').click();
    await expect(page.locator('[data-rule-add]')).toBeVisible();
  });

  test('AB-O2: answered today shows the values and a way to change them', async ({ page, context }, info) => {
    const d = data();
    d.tables.flowChecks = [...d.tables.flowChecks, { day: day(0), sleep: 7, energy: 6, mood: 8 }];
    const T = await openHome(page, context, info, { data: d });
    await viaTab(page, 'analysis', '#/me/abfragen');
    const today = page.locator('[data-ab-today]');
    await expect(today).toContainText(T('Answered today'));
    await expect(today.locator('[data-check-start]')).toHaveCount(0);
    await expect(today.getByRole('link', { name: T('Change') })).toBeVisible();
  });

  test('AB4: the history with an old daily check, filters, change an answer', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data() });
    await page.goto('./#/me/history');
    await expect(page.getByRole('heading', { level: 1, name: T('All values|tab') })).toBeVisible();
    // the old daily check of yesterday stays readable, with its four answers
    const old = page.locator('[data-row="erholung.schlaf"]');
    await expect(old).toHaveCount(1);
    await expect(old.getByText(T('from the daily check'))).toBeVisible();
    await expect(page.locator('[data-row="koerper.essen"]')).toContainText('8');
    await expect(page.locator('[data-row="koerper.waage"]')).toContainText('72.4 kg');
    await shot(page, info, 'AB4-verlauf-daten');
    await noSideways(page);
    // filter by area and by source
    await page.getByRole('group', { name: T('Value') }).getByRole('button', { name: 'Körper und Werte' }).click();
    await expect(page.locator('[data-row]')).toHaveCount(2); // the weight and «Essen»
    await page.getByRole('button', { name: 'Fitbit', exact: true }).click();
    await expect(page.locator('[data-row]')).toHaveCount(0);
    await expect(page.getByText(T('No values from Fitbit yet. Connect Fitbit under Me › Fitbit; the values then come by themselves.'))).toBeVisible();
    await page.getByRole('group', { name: T('Source') }).getByRole('button', { name: 'Alle' }).click();
    // change the old «Schlaf»: an answer of the same day in front of it
    await page.getByRole('group', { name: T('Value') }).getByRole('button', { name: 'Alle' }).click();
    await page.locator('[data-row="erholung.schlaf"]').getByRole('button', { name: /ändern/ }).click();
    const dlg = page.getByRole('dialog', { name: T('Change the answer') });
    await dlg.getByRole('button', { name: '8', exact: true }).click();
    await dlg.locator('[data-edit-save]').click();
    await expect(page.locator('[data-row="erholung.schlaf"]')).toHaveCount(1);
    await expect(page.locator('[data-row="erholung.schlaf"]').getByText(T('from the daily check'))).toHaveCount(0);
    await expect(page.locator('[data-row="erholung.schlaf"]')).toContainText('8');
    expect(D0).toBe('2026-10-09');
  });

  test('AB6: the analysis under Ich Daten Auswertung and on Deine Abfragen (Noah 4ab)', async ({ page, context }, info) => {
    const d = data();
    // fictional answers of the last days: battery and satisfaction
    for (let n = 1; n <= 8; n++) {
      d.tables.abAnswers.push({ id: `test_data_gtp_a${n}`, qid: 'erholung.akku', area: 'erholung', day: day(-n), at: `${day(-n)}T13:00`, slot: null, kind: 'scale', value: 4 + (n % 4), note: null, unit: null, src: 'hand' });
    }
    const T = await openHome(page, context, info, { data: d });
    await page.goto('./#/me/analysis');
    await expect(page.getByRole('heading', { level: 1, name: T('How it is analysed') })).toBeVisible();
    for (const h of ['History and your own normal', 'With and without', 'Felt next to measured', 'Your week by area', 'An observation', 'Where the values come from']) {
      await expect(page.getByRole('heading', { level: 2, name: T(h) })).toBeVisible();
    }
    await expect(page.getByRole('img', { name: /die letzten 30 Tage mit deinem Normal/ })).toBeVisible();
    await expect(page.locator('[data-area-value]')).toHaveCount(10);
    await expect(page.getByText(T('Everything stays on the device and is in the backup. Nothing goes to a service.'))).toBeVisible();
    await shot(page, info, 'AB6-auswertung');
    await noSideways(page);
    await page.goto('./#/me/abfragen');
    const part = page.locator('[data-analysis]');
    await expect(part.getByRole('heading', { name: T('History and your own normal') })).toBeVisible();
    await part.getByRole('link', { name: T('The whole analysis') }).click();
    await expect(page).toHaveURL(/#\/me\/analysis$/);
  });
});
