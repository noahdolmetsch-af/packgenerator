// «Training» TR1–TR4 (Noah 13.10.2026 «1-5a», «tr1-4 ok»): the tile «Letzte Aktivität» on Today, Aktiv ›
// Training with every Strava activity and its zones, one activity, own zones. The server
// (packgen-three.vercel.app/api/strava) and the Strava login are answered by the test; everything else
// outside the preview server is blocked. Fictional activities only.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { DETAIL_V } from '../../src/lib/training.js';
import { localDay } from '../../src/lib/localday.js';

const P = 'test_data_gtp_';
const shot = async (page, info, name) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
};
// calendar days in Zurich (never now + n × 24 h)
const zurichToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${zurichToday()}T12:00:00Z`));

const gear = [{ id: 'g1', name: `${P}Gravel Blau`, km: 6142, primary: true, retired: false }];
const act = (id, f) => ({ id, name: `${P}Runde ${id}`, type: 'GravelRide', start: `${f.d}T06:00:00Z`, startLocal: `${f.d}T${f.at ?? '08:00'}:00Z`, km: 42.3, hm: 680, movingS: 6120, elapsedS: 6500, gearId: 'g1', device: '', commute: false, trainer: false, hrAvg: 138, hrMax: 171, ...f });
const ACTS = [
  act('2001', { d: day(-1), at: '17:05', name: `${P}Abendrunde`, wAvg: 188, wMax: 612, wDevice: true }),
  act('2002', { d: day(-3), name: `${P}Lauf am See`, type: 'Run', km: 9.1, hm: 85, movingS: 2880, elapsedS: 2900, gearId: null, hrAvg: 149 }),
  act('2003', { d: day(-5), name: `${P}Wanderung`, type: 'Hike', km: 14.2, hm: 980, movingS: 14700, gearId: null, hrAvg: null, hrMax: null }),
  act('2004', { d: day(-20), name: `${P}Abendrunde`, movingS: 6500, hrAvg: 141 }),
];
// Z1 10 min, Z2 30, Z3 15, Z4 5, Z5 1 with Strava's zones 115 / 135 / 150 / 165
const HIST = { 100: 600, 120: 1800, 140: 900, 155: 300, 170: 60 };
const ZONES = [{ min: 0, max: 115 }, { min: 115, max: 135 }, { min: 135, max: 150 }, { min: 150, max: 165 }, { min: 165, max: -1 }];

async function start(page, context, server) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/strava/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(req.url());
    const step = url.searchParams.get('step');
    server.log.push({ step, id: url.searchParams.get('id') });
    const body = (b) => route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, ...b }) });
    if (step === 'start') return body({ url: 'https://www.strava.com/oauth/authorize?client_id=1&state=x' });
    if (step === 'status') return body({ connected: true, athlete: { firstname: 'Beispiel' } });
    if (step === 'gear') return body({ bikes: gear });
    if (step === 'activities') return body({ page: 1, more: false, activities: ACTS });
    if (step === 'zones') return body({ hr: ZONES, custom: false });
    if (step === 'detail') return body({ id: url.searchParams.get('id'), kcal: 890, hist: HIST, curve: [[0, 110], [20, 128], [40, 141], [60, 150], [80, 166], [102, 131]], w20: 231, dv: DETAIL_V });
    return route.fulfill({ status: 400, headers: cors, body: '{}' });
  });
  await context.route(/www\.strava\.com\/oauth\/authorize/, (route) =>
    route.fulfill({ status: 302, headers: { location: `${server.app}#/bikes?tab=care&view=strava&strava=connected&key=${P}key` } }),
  );
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await page.evaluate((b) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('bikes', 'readwrite');
      tx.objectStore('bikes').put(b);
      tx.oncomplete = () => (r.result.close(), ok());
    };
  }), { id: `${P}gb`, name: `${P}Gravel Blau`, type: 'Gravel bike', slots: [], setup: {}, fixtures: [], km: 6000 });
  await page.reload();
  await ready(page);
  await page.goto('./#/bikes?tab=care&view=strava');
  await page.getByRole('button', { name: 'Mit Strava verbinden' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alle Fahrten geholt' })).toBeVisible();
}

test('Training: the card Last activity on Heute, every activity with its zones, one activity, own zones', async ({ page, context, baseURL }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const server = { log: [], app: baseURL };
  await start(page, context, server);
  // the zones once, the heart rate of the newest activities with heart rate first; then (19.10.2026 «4a») the others,
  // like the hike without heart rate, for its laps, splits and climbs
  expect(server.log.filter((x) => x.step === 'zones').length).toBe(1);
  expect(server.log.filter((x) => x.step === 'detail').map((x) => x.id)).toEqual(['2001', '2002', '2004', '2003']);

  // TR1: on Today, at the top, the newest activity (card «Letzte Aktivität», since 06.12.2026), its numbers and its zones
  await page.goto('./#/');
  const card = page.locator('[data-letzte]');
  await expect(card).toContainText('Letzte Aktivität');
  await expect(card).toContainText(`${P}Abendrunde`);
  await expect(card).toContainText(`Gestern 17:05 · ${P}Gravel Blau`);
  await expect(card.locator('[data-letzte-values]')).toContainText('1 h 42');
  await expect(card.locator('[data-letzte-values]')).toContainText('42.3');
  await expect(card.locator('[data-letzte-values]')).toContainText('680');
  await expect(card.locator('[data-letzte-values]')).toContainText('138');
  await expect(card.locator('[data-zones]')).toHaveAttribute('aria-label', /Z1 10 min, Z2 30 min, Z3 15 min, Z4 5 min, Z5 1 min/);
  await expect(card).toContainText(/Z2 \d+ min \(\d+ %\)/);
  await expect(card.locator('[data-letzte-list]')).toHaveAttribute('href', '#/flow/alle');
  // the tile «Strava» (under «Mehr») no longer draws the activity a second time: it keeps the fetch and the way to the Strava page
  const tile = page.locator('[data-section="strava"]');
  await expect(tile.locator('[data-last-activity]')).toHaveCount(0);
  await expect(tile.locator('[data-strava-page]')).toHaveAttribute('href', '#/bikes?tab=care&view=strava');
  await shot(page, info, 'TR1');
  // release analysis P2: after a fetch with new rides the km per bike stay under the activity (a fictional last fetch)
  await expect(tile.locator('[data-fetch-km]')).toHaveCount(0); // the first fetch only counts what was there
  await page.evaluate((v) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'strava.last', value: v });
      tx.oncomplete = () => (r.result.close(), ok());
    };
  }), { at: new Date().toISOString(), n: 3, km: 118.4, perBike: { [`${P}gb`]: { km: 80.2 } }, counts: {}, assigned: 3, check: 0, changes: 0 });
  await page.reload();
  await ready(page);
  await expect(tile).toContainText('+118 km');
  await expect(tile.locator('[data-fetch-km]')).toHaveText(`${P}Gravel Blau +80`);

  // TR3: a tap on «Alle Auswertungen» opens the activity
  await card.locator('[data-letzte-main]').click();
  await expect(page.getByRole('heading', { level: 1, name: `${P}Abendrunde` })).toBeVisible();
  const values = page.locator('[data-section="values"]');
  await expect(values.locator('[data-val="moving"]')).toContainText('1 h 42');
  await expect(values.locator('[data-val="moving"]')).toContainText('Dauer in Bewegung');
  await expect(values.locator('[data-val="elapsed"]')).toContainText('1:48');
  await expect(values).toContainText('890');
  await expect(values).toContainText('171');
  // TR5: with a power meter the power values are in their own card «Leistung»
  await expect(values.locator('[data-power]')).toHaveCount(0);
  const power = page.locator('[data-section="power"]');
  await expect(power.locator('[data-power="avg"]')).toContainText('188 W');
  await expect(power.locator('[data-power="max"]')).toContainText('612 W');
  await expect(power.locator('[data-power="w20"]')).toContainText('231 W');
  await expect(power.locator('[data-power="w20"]')).toContainText('beste 20 min');
  const zt = page.locator('[data-section="zone-time"]');
  await expect(zt.locator('li[data-zone]')).toHaveCount(5);
  await expect(zt.locator('li[data-zone="2"]')).toContainText('Grundlage');
  await expect(zt.locator('li[data-zone="2"]')).toContainText('115–134 Schläge');
  await expect(zt.locator('li[data-zone="2"]')).toContainText('30 min');
  await expect(zt.locator('li[data-zone="2"]')).toContainText('49 %');
  await expect(zt).toContainText('Locker (Z1–Z2) 65 % · Tempo (Z3) 25 % · Hart (Z4–Z5) 10 %');
  await expect(page.locator('[data-section="curve"] svg')).toBeVisible();
  const same = page.locator('[data-section="same-route"]');
  await expect(same.locator('li')).toHaveCount(2);
  await expect(same.locator('li').first()).toContainText('schnellste');
  await page.locator('[data-note]').fill('Beine gut, Wind am Pass');
  await page.locator('[data-note]').blur();
  await expect(page.getByRole('link', { name: 'In Strava öffnen' })).toHaveAttribute('href', 'https://www.strava.com/activities/2001');
  await shot(page, info, 'TR3');

  // TR2: Aktiv › Training, every activity (the run and the hike too); a chip filters
  await page.goto('./#/flow/alle');
  await expect(page.getByRole('heading', { level: 1, name: 'Aktivitäten', exact: true })).toBeVisible();
  const rows = page.locator('[data-section="activities"] a[data-activity]');
  // four rows: the four of Strava (ride, run, the walk, older ride); the ticked quiet entry stays out until «Mit Ruhe» is on (Noah «1a» 29.12.2026)
  await expect(rows).toHaveCount(4);
  await expect(rows.first()).toContainText(`${P}Abendrunde`);
  await expect(page.locator('a[data-activity="2002"]')).toContainText('Laufen');
  await expect(page.locator('a[data-activity="2003"]')).toContainText('Spaziergang');
  await page.locator('[data-chip-ruhe]').click();
  await expect(rows).toHaveCount(5);
  await page.getByRole('button', { name: /Laufen 1/ }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole('button', { name: /^Alle \d/ }).click();
  await expect(rows).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await shot(page, info, 'TR2');

  // 3a: the zones from Strava, changeable; the minutes follow without a new call (tab «Analysen»)
  await page.goto('./#/flow/training?view=ana');
  const zs = page.locator('[data-section="zones"]');
  await expect(page.getByText('deine Zonen aus Strava')).toBeVisible();
  // the heart rate zones (the FTP below has its own «ändern» since the Strava check 21.10.2026)
  await page.getByLabel('Pulszonen', { exact: true }).getByRole('button', { name: 'ändern' }).click();
  for (const [i, v] of [125, 145, 160, 175].entries()) await zs.locator(`[data-bound="${i}"]`).fill(String(v));
  await zs.getByRole('button', { name: 'Speichern' }).click();
  await expect(page.getByText('deine eigenen Zonen')).toBeVisible();
  const details = server.log.filter((x) => x.step === 'detail').length;
  await page.goto('./#/flow/alle');
  await page.locator('a[data-activity="2001"]').click();
  await expect(page.locator('[data-section="zone-time"] li[data-zone="1"]')).toContainText('40 min');
  await expect(page.locator('[data-note]')).toHaveValue('Beine gut, Wind am Pass');
  expect(server.log.filter((x) => x.step === 'detail').length).toBe(details);
  expect(errors).toEqual([]);
});

test('Training › Woche: an optional goal, plan the week, «Wie letzte Woche», the look back', async ({ page, context, baseURL }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const server = { log: [], app: baseURL };
  await start(page, context, server);
  await page.goto('./#/flow/training');
  await expect(page.getByRole('button', { name: 'Woche', exact: true })).toHaveAttribute('aria-pressed', 'true');

  // the goal: all optional (behind «Details» of the card «Diese Woche»)
  await page.locator('[data-ws-details]').click();
  const goal = page.locator('[data-section="goal"]');
  // Impeccable runde 2: an hour goal, said apart from «Ziele»; «Woche planen» explains the + above the days
  await expect(goal).toContainText('Ein Stundenziel für dein Training?');
  await expect(goal).toContainText('Anders als unter «Ziele» zählt hier die Zeit');
  await expect(page.locator('#plan-h').locator('..')).toContainText('Tippe den freien Slot eines Tages, um eine Einheit zu planen.');
  await goal.getByRole('button', { name: 'Ziel setzen' }).click();
  await goal.locator('[data-goal-name]').fill(`${P}Jura im Juni`);
  await goal.locator('[data-goal-hours]').fill('8');
  await goal.getByRole('button', { name: 'Speichern' }).click();
  await expect(goal).toContainText(`Ziel: ${P}Jura im Juni`);
  await expect(goal).toContainText('8 h pro Woche · 80 % in Z1–Z2');

  // plan a session today: dashed, with duration and zone
  const plan = page.locator('[data-section="week-plan"]');
  await plan.locator(`[data-add="${day(0)}"]`).click();
  const form = plan.locator('[data-session-form]');
  await form.locator('[data-session-name]').fill(`${P}Intervalle`);
  await form.locator('[data-session-mins]').fill('75');
  await form.locator('[data-session-zone]').selectOption('4');
  await form.getByRole('button', { name: 'Speichern' }).click();
  const chip = plan.locator('[data-planned]').filter({ hasText: `${P}Intervalle` });
  await expect(chip).toContainText('1 h 15');
  await expect(chip).toContainText('Z4');
  await expect(page.locator('[data-ws-planned]')).toContainText(/1 h \d\d/); // the card «Diese Woche» (29.11.2026): Planned
  await expect(page.locator('[data-ws-done]')).toContainText('von 8 h Ziel'); // Impeccable Training 29.12.2026: the goal stands in the first row, against what is done
  await shot(page, info, 'TR4');

  // the look back: six weeks, this week with the goal
  const back = page.locator('[data-section="look-back"]');
  await expect(back.locator('[data-chart="lookback"] [data-plot]')).toHaveAttribute('data-n', '6');
  await expect(back.locator('[data-this-week]')).toContainText('von 8 h');
  // «Diagramme überall verbessern»: the hour goal you typed is a dashed line in the six weeks
  await expect(back.locator('[data-chart="lookback"] [data-goal-text]')).toHaveText('Ziel pro Woche: 8 h');
  await expect(back).toContainText('mit Fitbit');

  // next week: «Wie letzte Woche» takes the plan over, a tap changes or removes a session
  await page.getByRole('button', { name: 'Woche danach' }).click();
  await expect(plan.locator('[data-planned]')).toHaveCount(0);
  await plan.getByRole('button', { name: 'Wie letzte Woche (1 Einheit)' }).click();
  await expect(plan.locator('[data-planned]')).toHaveCount(1);
  await plan.locator('[data-planned]').click();
  await plan.locator('[data-session-form]').getByRole('button', { name: 'Entfernen' }).click();
  await expect(plan.locator('[data-planned]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Diese Woche', exact: true }).click();
  await expect(plan.locator('[data-planned]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});

// «Training verbessern» 1 (Noah 2.11.2026): a session of an own sport; a new sport can be added; ticking it in Aktiv ticks the plan
test('Training › Woche: plan a sport of Aktiv, add a new one, tick it', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  const plan = page.locator('[data-section="week-plan"]');
  await plan.locator(`[data-add="${day(0)}"]`).click();
  const form = plan.locator('[data-session-form]');
  await form.getByRole('button', { name: 'Andere', exact: true }).click();
  await form.locator('[data-sport-new]').click();
  await form.locator('[data-sport-name]').fill(`${P}Rudern`);
  await form.locator('[data-sport-save]').click();
  await expect(form.locator('[data-sport-chip][aria-pressed="true"]')).toHaveText(`${P}Rudern`);
  await form.locator('[data-session-mins]').fill('45');
  await form.getByRole('button', { name: 'Speichern' }).click();
  const chip = plan.locator('[data-planned]').filter({ hasText: `${P}Rudern` });
  await expect(chip).toContainText('45 min');
  await expect(chip).not.toHaveClass(/ok/);
  // several sports on one day (Noah 3.11.2026): a second session on the same day
  await plan.locator(`[data-add="${day(0)}"]`).click();
  await plan.locator('[data-session-form]').locator('[data-session-mins]').fill('30');
  await plan.locator('[data-session-form]').getByRole('button', { name: 'Speichern' }).click();
  await expect(plan.locator(`[data-day="${day(0)}"] [data-planned]`)).toHaveCount(2);
  // ticked in Aktiv: the same day turns the planned session green
  await page.evaluate(
    ([d, name]) => new Promise((ok) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const db = r.result;
        const rows = db.transaction('flowActs').objectStore('flowActs').getAll();
        rows.onsuccess = () => {
          const a = rows.result.find((x) => x.name === name);
          const tx = db.transaction('flowLog', 'readwrite');
          tx.objectStore('flowLog').put({ id: 'test-e1', actId: a.id, day: d, at: `${d}T08:00:00Z`, n: 1 });
          tx.oncomplete = () => ok();
        };
      };
    }),
    [day(0), `${P}Rudern`],
  );
  // a write outside Dexie is not seen by the open page: reload
  await page.reload();
  await expect(plan.locator('[data-planned]').filter({ hasText: `${P}Rudern` })).toHaveClass(/ok/);
  expect(errors).toEqual([]);
});

// «Training verbessern» 2 (Noah 2.11.2026): a suggestion for the week with its reasons; another layout; take over; Undo
test('Training › Woche: a suggestion for the week, another one, take over, undo', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  const plan = page.locator('[data-section="week-plan"]');
  await expect(plan.locator('[data-planned]')).toHaveCount(0);
  await plan.locator('[data-suggest-open]').click();
  const sug = plan.locator('[data-suggest]');
  await expect(sug).toContainText('Etwa');
  await expect(sug).toContainText('in Z1–Z2');
  const first = await sug.locator('.sugw-list').innerText();
  await sug.locator('[data-suggest-more]').click();
  expect(await sug.locator('.sugw-list').innerText()).not.toBe(first);
  // the hours per week can be set with + and −; the hint about sports and passed days is gone
  const hrs = sug.locator('[data-sug-hours] b');
  const h0 = Number((await hrs.innerText()).replace(',', '.'));
  await sug.locator('[data-sug-plus]').click();
  expect(Number((await hrs.innerText()).replace(',', '.'))).toBe(h0 + 0.5);
  await expect(sug).not.toContainText('Deine Sportarten');
  await expect(sug).not.toContainText('Vergangene Tage');
  // harder / easier and a focus: the week recalculates
  await sug.locator('[data-sug-push-btn="1"]').click();
  await expect(sug.locator('[data-sug-push-btn="1"]')).toHaveAttribute('aria-pressed', 'true');
  await sug.locator('[data-sug-focus-btn="hit"]').click();
  await expect(sug.locator('[data-sug-row]').filter({ hasText: 'Intervall-Einheit' })).toHaveCount(2);
  await sug.locator('[data-sug-focus-btn="ruhe"]').click();
  await expect(sug.locator('[data-sug-row]').filter({ hasText: 'Intervall-Einheit' })).toHaveCount(0);
  // every row can be changed here: swap the session for another sport, change minutes, add a second session on a day, remove one
  const rows = sug.locator('[data-sug-row]');
  const n0 = await rows.count();
  await rows.first().locator('[data-sug-edit]').click();
  await sug.locator('[data-sug-act]').selectOption('kind:run');
  await sug.locator('[data-sug-mins]').fill('35');
  await sug.locator('[data-sug-save]').click();
  await expect(rows.first()).toContainText('0:35');
  await sug.locator('[data-sug-add]').click();
  await sug.locator('[data-sug-save]').click();
  await expect(rows).toHaveCount(n0 + 1);
  await rows.last().locator('[data-sug-drop]').click();
  await expect(rows).toHaveCount(n0);
  await sug.locator('[data-suggest-take]').click();
  await expect(sug).toHaveCount(0);
  // the plan is saved after the suggestion closes: wait for the rows (a count() right away can still see none)
  await expect(plan.locator('[data-planned]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Rückgängig' }).first().click();
  await expect(plan.locator('[data-planned]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Training › Woche: free days and time per day in the suggestion are remembered', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  const plan = page.locator('[data-section="week-plan"]');
  await plan.locator('[data-suggest-open]').click();
  const sug = plan.locator('[data-suggest]');
  const day = (i) => sug.locator(`[data-sug-day-btn="${i}"]`);
  await expect(day(6)).toContainText('beliebig');
  // the word fits inside every day button (on a phone seven in a row cut «beliebig» off)
  for (let i = 0; i < 7; i++) {
    const fits = await day(i).evaluate((b) => b.querySelector('small').getBoundingClientRect().right <= b.getBoundingClientRect().right + 1);
    expect(fits, `day ${i}`).toBe(true);
  }
  await day(6).click();
  await expect(day(6)).toContainText('≤1h');
  await day(6).click();
  await expect(day(6)).toContainText('≤30m');
  await day(6).click();
  await expect(day(6)).toContainText('frei');
  // all days free: no session is left, the buttons stay to undo it
  for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) await day(i).click();
  await expect(sug.locator('[data-sug-row]')).toHaveCount(0);
  await expect(day(0)).toContainText('frei');
  // remembered after a reload
  await page.reload();
  await plan.locator('[data-suggest-open]').click();
  await expect(sug.locator('[data-sug-day-btn="6"]')).toContainText('frei');
  await sug.locator('[data-sug-day-btn="6"]').click();
  await expect(sug.locator('[data-sug-day-btn="6"]')).toContainText('beliebig');
  expect(errors).toEqual([]);
});

test('Training › Woche: rain from the home place weather shows an indoor hint in the suggestion', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  // twenty days of rain around today (calendar-day arithmetic in Europe/Zurich)
  const time = Array.from({ length: 20 }, (_, n) => localDay(new Date(Date.now() + (n - 3) * 86400000 + 3600000)));
  const fill = (v) => time.map(() => v);
  await context.route(/api\.open-meteo\.com/, (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ daily: { time, temperature_2m_min: fill(8), temperature_2m_max: fill(14), precipitation_sum: fill(12), precipitation_probability_max: fill(90) } }) }),
  );
  await page.goto('./#/flow/training');
  await ready(page);
  await page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'homePlace', value: { name: 'test_data_gtp_ Heimort', lat: 47.39, lon: 8.04 } });
      tx.oncomplete = () => (r.result.close(), ok());
    };
  }));
  await page.reload();
  await ready(page);
  const plan = page.locator('[data-section="week-plan"]');
  await plan.locator('[data-suggest-open]').click();
  const sug = plan.locator('[data-suggest]');
  await expect(sug.locator('[data-sug-rain]').first()).toContainText('Regen: drinnen?');
  await expect(sug).toContainText('kein trockenerer Tag');
  expect(errors).toEqual([]);
});

test('Training › Woche: a goal per sport («Mal pro Woche») in the suggestion is remembered', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  const plan = page.locator('[data-section="week-plan"]');
  // a sport of Aktiv without a goal (made in the plan form)
  await plan.locator(`[data-add="${day(0)}"]`).click();
  const form = plan.locator('[data-session-form]');
  await form.getByRole('button', { name: 'Andere', exact: true }).click();
  await form.locator('[data-sport-new]').click();
  await form.locator('[data-sport-name]').fill(`${P}Rudern`);
  await form.locator('[data-sport-save]').click();
  await expect(form.locator('[data-sport-chip][aria-pressed="true"]')).toHaveText(`${P}Rudern`);
  await plan.locator('[data-suggest-open]').click();
  const sug = plan.locator('[data-suggest]');
  const row = sug.locator('[data-sug-sport]').filter({ hasText: `${P}Rudern` });
  await expect(row.locator('b')).toHaveText('0×');
  await expect(sug.locator('[data-sug-row]').filter({ hasText: `${P}Rudern` })).toHaveCount(0);
  await row.locator('[data-sug-sport-plus]').click();
  await expect(row.locator('b')).toHaveText('1×');
  await expect(sug.locator('[data-sug-row]').filter({ hasText: `${P}Rudern` })).toHaveCount(1);
  // remembered after a reload
  await page.reload();
  await plan.locator('[data-suggest-open]').click();
  await expect(sug.locator('[data-sug-sport]').filter({ hasText: `${P}Rudern` }).locator('b')).toHaveText('1×');
  expect(errors).toEqual([]);
});

test('Training › Woche: a session removed twice stays out of the next suggestion until «Vergessen»', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  const plan = page.locator('[data-section="week-plan"]');
  const sug = plan.locator('[data-suggest]');
  const rows = () => sug.locator('[data-sug-row]').filter({ hasText: /Ausdauer-Einheit|Tempo-Einheit/, hasNotText: 'Lange' });
  await plan.locator('[data-suggest-open]').click();
  const name = (await rows().first().locator('span').first().innerText()).trim();
  const same = () => sug.locator('[data-sug-row]').filter({ hasText: name });
  for (let i = 0; i < 2; i++) {
    if (i) await plan.locator('[data-suggest-open]').click();
    await expect(same().first()).toBeVisible();
    await same().first().locator('[data-sug-drop]').click();
    await sug.locator('[data-suggest-take]').click();
    await expect(sug).toHaveCount(0);
  }
  await plan.locator('[data-suggest-open]').click();
  await expect(same()).toHaveCount(0);
  await expect(sug).toContainText('zweimal entfernt');
  await sug.locator('[data-sug-forget]').click();
  await expect(same().first()).toBeVisible();
  await expect(sug.locator('[data-sug-habits]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Training › Heute passt: a tired day offers a lighter session, Undo, Keep it', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const today = localDay();
  await page.evaluate(
    (day) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['settings', 'flowChecks'], 'readwrite');
          tx.objectStore('settings').put({ key: 'training.plan', value: { sessions: [{ id: 'hp1', day, kind: 'bike', name: 'Beispielrunde', mins: 90, zone: 4 }] } });
          tx.objectStore('flowChecks').put({ day, sleep: 1, energy: 1 });
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    today,
  );
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="today-fits"]');
  await expect(card).toBeVisible();
  await expect(card).toContainText('Beispielrunde');
  await card.locator('[data-today-lighter]').click();
  await expect(card).toHaveCount(0);
  await expect(page.locator('[data-section="week-plan"]')).toContainText('45 min');
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(page.locator('[data-section="week-plan"]')).toContainText('1 h 30');
  await expect(card).toBeVisible();
  await card.locator('[data-today-keep]').click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(card).toHaveCount(0);
  expect(errors).toEqual([]);
});

const seedPlan = (page, sessions) =>
  page.evaluate(
    (list) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'training.plan', value: { sessions: list } });
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    sessions,
  );

test('Training › Verpasst: a missed session gets a suggestion, another day or is let go with a reason, all with Undo', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const today = localDay();
  const yesterday = localDay(new Date(Date.now() - 86400000 + 3600000));
  await seedPlan(page, [{ id: 'vp1', day: yesterday, kind: 'run', name: 'Verpasste Runde', mins: 45, zone: 2 }, { id: 'vp2', day: today, kind: 'bike', name: 'Heutige Runde', mins: 60, zone: 2 }]);
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="missed"]');
  // yesterday is only «missed» when it is still in this week (Monday: no card)
  if (!(await card.count())) test.skip(true, 'Monday: nothing earlier in this week');
  // on a phone the card is one closed line (Impeccable Training 01.01.2027 N4): open it, also after every Undo (the card is drawn again, closed)
  const openCard = async () => {
    if ((await card.locator('[data-missed-fold]').count()) && !(await card.locator('details[open]').count())) await card.locator('[data-missed-sum]').click();
  };
  await openCard();
  await expect(card).toContainText('Verpasste Runde');
  await expect(card.locator('[data-missed="vp1"] .why')).not.toBeEmpty(); // it says why that day
  // the suggestion: the session moves (with a time), Undo brings the card back
  await card.locator('[data-missed-pick]').first().click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(card).toBeVisible();
  await openCard();
  // another day: today
  await card.locator('[data-missed-other]').click();
  await card.locator(`[data-missed-move="${today}"]`).click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(card).toBeVisible();
  await openCard();
  // let it go: it asks why, a reason is optional
  await card.locator('[data-missed-skip]').click();
  await expect(card.locator('[data-missed-reason="sick"]')).toBeVisible();
  await card.locator('[data-missed-reason="sick"]').click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(card).toBeVisible();
  await openCard();
  await card.locator('[data-missed-skip]').click();
  await card.locator('[data-missed-reason="none"]').click();
  await expect(card).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Training › Verpasst: one button spreads all missed sessions, Undo takes it back', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const yesterday = localDay(new Date(Date.now() - 86400000 + 3600000));
  await seedPlan(page, [
    { id: 'va1', day: yesterday, kind: 'run', name: 'Erste Verpasste', mins: 45, zone: 2 },
    { id: 'va2', day: yesterday, kind: 'run', name: 'Zweite Verpasste', mins: 90, zone: 4 },
  ]);
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="missed"]');
  if (!(await card.count())) test.skip(true, 'Monday: nothing earlier in this week');
  if (await card.locator('[data-missed-fold]').count()) await card.locator('[data-missed-sum]').click(); // on a phone the card is one closed line (Impeccable Training 01.01.2027 N4)
  await card.locator('[data-missed-all]').click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(card).toBeVisible();
  expect(errors).toEqual([]);
});

test('Training › Wochenlast: a week far above the last three offers a lighter week, Undo, Keep it', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const today = localDay();
  // monday of this week, by calendar days at noon UTC
  const dt = new Date(`${today}T12:00:00Z`);
  const mon = new Date(dt.getTime() - ((dt.getUTCDay() + 6) % 7) * 86400000);
  const iso = (d) => d.toISOString().slice(0, 10);
  const back = (n) => iso(new Date(mon.getTime() - n * 7 * 86400000 + 86400000));
  await page.evaluate(
    ([mondayIso, w1, w2, w3, last]) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['settings', 'activities'], 'readwrite');
          const a = (id, day) => ({ id, day, kind: 'bike', type: 'Ride', name: 'test_data_gtp_ Wochenlast', movingS: 14400, elapsedS: 14400 });
          for (const [i, d] of [w1, w2, w3].entries()) tx.objectStore('activities').put(a(`wl${i}`, d));
          // 30 hours planned from the last day of the week: always far above the average
          tx.objectStore('settings').put({ key: 'training.plan', value: { sessions: [{ id: 'wl-a', day: last, kind: 'bike', name: 'Grosse Runde', mins: 900, zone: 2 }, { id: 'wl-b', day: last, kind: 'bike', name: 'Zweite Runde', mins: 900, zone: 2 }] } });
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    [iso(mon), back(3), back(2), back(1), iso(new Date(mon.getTime() + 6 * 86400000))],
  );
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="week-load"]');
  await expect(card).toBeVisible();
  await card.locator('[data-load-shorten]').click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(card).toBeVisible();
  await card.locator('[data-load-keep]').click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(card).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Training › Bibliothek: examples, keep, plan again, groups, most used first, rename, delete with Undo', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const plan = page.locator('[data-section="week-plan"]');
  const adds = plan.locator('[data-add]');
  await adds.nth(2).click();
  const form = plan.locator('[data-session-form]');
  // it starts with the 6 examples
  await expect(form.locator('[data-library-pick]')).toHaveCount(6);
  await form.locator('[data-session-name]').fill('Beispiel Intervalle');
  await form.locator('[data-session-mins]').fill('75');
  await form.locator('[data-library-save]').click();
  await expect(form.locator('[data-library-pick]')).toHaveCount(7);
  await form.getByRole('button', { name: 'Abbrechen' }).click();
  // another day: the kept session fills the form and counts as used, so it stands first
  await adds.nth(4).click();
  await plan.locator('[data-library-pick]', { hasText: 'Beispiel Intervalle' }).click();
  await expect(plan.locator('[data-session-name]')).toHaveValue('Beispiel Intervalle');
  await expect(plan.locator('[data-session-mins]')).toHaveValue('75');
  await expect(plan.locator('[data-library-pick]').first()).toContainText('Beispiel Intervalle');
  await expect(plan.locator('[data-library-pick]').first()).toContainText('1×');
  // manage: a new group for the kept session, rename it, then delete it (the session stays, without a group)
  await plan.locator('summary', { hasText: 'Bibliothek verwalten' }).click();
  const id = await plan.locator('[data-library-pick]', { hasText: 'Beispiel Intervalle' }).getAttribute('data-library-pick');
  await plan.locator(`[data-library-group="${id}"]`).selectOption('__new');
  await plan.locator('[data-library-newgroup]').fill('Berg');
  await plan.locator('[data-library-newgroup]').press('Enter');
  await expect(plan.locator('[data-library-block="Berg"]')).toBeVisible();
  await plan.locator('[data-library-group-delete]').click();
  await page.locator('dialog.gds button.del').click();
  await expect(plan.locator('[data-library-group-delete]')).toHaveCount(0);
  await expect(plan.locator(`[data-library-pick="${id}"]`)).toHaveCount(1);
  // rename and delete one with Undo
  const nameInput = plan.locator(`[data-library-name="${id}"]`);
  await nameInput.fill('Umbenannt');
  await nameInput.blur();
  await expect(plan.locator(`[data-library-pick="${id}"]`)).toContainText('Umbenannt');
  await plan.locator(`[data-library-delete="${id}"]`).click();
  await expect(plan.locator(`[data-library-pick="${id}"]`)).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(plan.locator(`[data-library-pick="${id}"]`)).toHaveCount(1);
  // remembered after a reload
  await page.reload();
  await ready(page);
  await adds.nth(1).click();
  await expect(plan.locator(`[data-library-pick="${id}"]`)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Training › Nächste Woche: the look back offers hours for next week and opens its suggestion', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // the card shows from Friday: the clock stands on the Friday of this week
  const wed = new Date(`${localDay()}T12:00:00Z`);
  const friDay = new Date(wed.getTime() + 2 * 86400000).toISOString().slice(0, 10);
  await page.clock.setFixedTime(new Date(`${friDay}T12:00:00+01:00`));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const today = friDay;
  const dt = new Date(`${today}T12:00:00Z`);
  const mon = new Date(dt.getTime() - ((dt.getUTCDay() + 6) % 7) * 86400000);
  const lastWed = new Date(mon.getTime() - 5 * 86400000).toISOString().slice(0, 10);
  const nextMon = new Date(mon.getTime() + 7 * 86400000).toISOString().slice(0, 10);
  await page.evaluate(
    (day) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('activities', 'readwrite');
          tx.objectStore('activities').put({ id: 'nw1', day, kind: 'bike', type: 'Ride', name: 'test_data_gtp_ Nächste Woche', movingS: 14400, elapsedS: 14400 });
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    lastWed,
  );
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="next-week"]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-next-reason]')).toBeVisible();
  // the fixture activities of last week count too: take the hours from the button
  // the hours on the button change while the rows of the week are still coming in (seen once under two workers, 23.12.2026: 5.5 h instead of 10 h): read them when two reads in a row agree
  let prevText = null;
  await expect
    .poll(async () => {
      const now = await card.locator('[data-next-pick="more"]').innerText();
      const stable = now === prevText;
      prevText = now;
      return stable;
    }, { intervals: [250] })
    .toBe(true);
  // the button says «10 h» or «10 h 30» (like the rest of the page, Impeccable Training 01.01.2027 N2); the suggestion below says the same hours as a decimal number
  const onButton = prevText.match(/· (\d+) h(?: (\d\d))?/);
  expect(onButton).toBeTruthy();
  const hoursOnButton = Number(onButton[1]) + Number(onButton[2] ?? 0) / 60;
  await card.locator('[data-next-pick="more"]').click();
  const sug = page.locator('[data-suggest]');
  await expect(sug).toBeVisible();
  await expect.poll(async () => Number((await sug.locator('[data-sug-hours] b.num').innerText()).replace(',', '.'))).toBeCloseTo(hoursOnButton, 1);
  // the shown week is next week: its Monday is the first day of the plan
  await expect(page.locator(`[data-add="${nextMon}"]`)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Training › Nächste Woche: not before Friday, «Jetzt nicht» puts it away for the week', async ({ page, context, baseURL }) => {
  const wed = new Date(`${localDay()}T12:00:00Z`);
  const friDay = new Date(wed.getTime() + 2 * 86400000).toISOString().slice(0, 10);
  await page.clock.setFixedTime(new Date(`${friDay}T12:00:00+01:00`));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const dt = new Date(`${friDay}T12:00:00Z`);
  const lastWed = new Date(dt.getTime() - 9 * 86400000).toISOString().slice(0, 10);
  await page.evaluate(
    (day) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('activities', 'readwrite');
          tx.objectStore('activities').put({ id: 'nw2', day, kind: 'bike', type: 'Ride', name: 'test_data_gtp_ Nächste Woche', movingS: 14400, elapsedS: 14400 });
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    lastWed,
  );
  await page.reload();
  await ready(page);
  const card = page.locator('[data-section="next-week"]');
  await expect(card).toBeVisible();
  await card.locator('[data-next-later]').click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-section="next-week"]')).toHaveCount(0);
});

test('Training › Ganze Wochen merken: keep a week, put it in another week (Undo), group, remove', async ({ page, context, baseURL }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, { log: [], app: baseURL });
  await page.goto('./#/flow/training');
  await ready(page);
  const plan = page.locator('[data-section="week-plan"]');
  await expect(plan.locator('[data-weeks-empty]')).toBeVisible(); // empty state says what to do
  await expect(plan.locator('[data-week-keep]')).toHaveCount(0); // nothing planned yet
  // plan two sessions in this week
  const adds = plan.locator('[data-add]');
  for (const [i, name] of [[1, 'Woche Eins'], [3, 'Woche Zwei']]) {
    await adds.nth(i).click();
    await plan.locator('[data-session-name]').fill(name);
    await plan.locator('[data-session-mins]').fill('60');
    await plan.locator('[data-session-form] button[type="submit"]').click();
  }
  await expect(plan.locator('[data-planned]')).toHaveCount(2);
  await plan.locator('[data-week-keep]').click();
  await plan.locator('[data-week-keep-name]').fill('Gute Aufbauwoche');
  await plan.locator('[data-week-keep-save]').click();
  await plan.locator('[data-weeks-open]').click();
  const saved = plan.locator('[data-week-saved]');
  await expect(saved).toHaveCount(1);
  await expect(saved).toContainText('2 Sitzungen');
  // next week: look at it, add it, Undo
  await page.getByRole('button', { name: 'Woche danach' }).click();
  await expect(plan.locator('[data-planned]')).toHaveCount(0);
  await saved.locator('[data-week-put]').click();
  await expect(plan.locator('[data-week-preview]')).toContainText('Woche Eins');
  await plan.locator('[data-week-add]').click();
  await expect(plan.locator('[data-planned]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(plan.locator('[data-planned]')).toHaveCount(0);
  // manage: a new group, then delete it (the week stays), then remove the week with Undo
  await plan.locator('summary', { hasText: 'Meine Wochen verwalten' }).click();
  const id = await saved.getAttribute('data-week-saved');
  await plan.locator(`[data-weeks-group="${id}"]`).selectOption('__new');
  await page.locator('#rn-in').fill('Aufbau');
  await page.locator('dialog.rename button[type="submit"]').click();
  await expect(plan.locator('[data-weeks-block="Aufbau"]')).toBeVisible();
  await plan.locator('[data-weeks-group-delete]').click();
  await page.locator('dialog.gds button.del').click();
  await expect(plan.locator('[data-weeks-group-delete]')).toHaveCount(0);
  await plan.locator(`[data-weeks-delete="${id}"]`).click();
  await expect(plan.locator('[data-week-saved]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(plan.locator('[data-week-saved]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
