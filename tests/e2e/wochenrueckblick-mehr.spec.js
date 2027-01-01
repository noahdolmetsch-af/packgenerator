// «Wochenrückblick verbessern» (Noah 01.11.2026 «1a 2a 3c 4a 5c»): on a Sunday with no Strava ride yet, the week in
// review counts the minutes of Aktiv, shows the observations live, opens «Alle Zahlen dahinter», shows the new
// tiles (body, weather and appointments) and keeps a note and a goal with Undo. Fictional data written straight into
// IndexedDB; the browser runs in Europe/Zurich with a fixed clock. SHOTS=<dir> saves pictures (SCENARIO=full adds a ride).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const P = 'test_data_gtp_';
const TODAY = '2026-11-01'; // a Sunday
const MON = '2026-10-26';
const NOW = `${TODAY}T20:00:00+01:00`;
const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const HIST = { 105: 2400, 125: 2400, 145: 600, 160: 120 };
const ride = (id, day, f = {}) => ({ id: `${P}${id}`, day, time: '08:00', start: `${day}T06:00:00Z`, name: `${P}Runde ${id}`, type: 'GravelRide', kind: 'bike', km: 42.3, hm: 610, movingS: 5400, elapsedS: 5700, gearId: 'g1', hrAvg: 132, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, effort: 60, hist: HIST, ...f });

function rows() {
  const activities = [];
  for (let w = 1; w <= 5; w++) {
    activities.push(ride(`p${w}a`, addDays(MON, -7 * w + 1)), ride(`p${w}b`, addDays(MON, -7 * w + 5), { km: 61.5, movingS: 8100 }));
  }
  if (process.env.SCENARIO === 'full') activities.push(ride('w1', addDays(MON, 0), { km: 38.4, hm: 420, movingS: 4800 }), ride('w2', addDays(MON, 2), { km: 55, movingS: 7000 }));
  const log = (id, actId, day, f = {}) => ({ id: `${P}${id}`, actId, day, at: `${day}T10:00:00.000Z`, n: 1, ...f });
  const flowLog = [log('m1', 'meditation', addDays(MON, 1), { min: 10 }), log('m2', 'meditation', addDays(MON, 3), { min: 15 }), log('m0', 'meditation', addDays(MON, -5), { min: 20 }), log('l1', 'yoga', addDays(MON, 2), { min: 45 }), log('l2', 'stretch', addDays(MON, 5), { min: 20 }), log('l3', 'sauna', addDays(MON, 4)), log('l4', 'sauna', addDays(MON, 5))];
  const healthDays = [];
  for (let i = -35; i <= 6; i++) {
    const date = addDays(MON, i);
    healthDays.push({ date, restingHr: i >= 0 ? 55 : 51, hrvMs: 62, sleep: { asleepMin: 410 + (i % 3) * 10, deepMin: i >= 0 ? 70 : 60, remMin: 95, lightMin: 245, awakeMin: 30 }, weightKg: i >= 0 ? 79.6 : 80.4, steps: 7000 + i * 20, azm: i >= 0 ? 8 : 14, src: 'test', at: NOW });
  }
  const days = {};
  for (let i = -30; i <= 5; i++) days[addDays(MON, i)] = { tmax: 12 + (i % 5), rainMm: i % 3 === 0 ? 4.2 : 0, sunH: i % 3 === 0 ? 1.5 : 5.5, lightH: 9.5 };
  const events = {};
  for (let i = 0; i <= 5; i++) events[addDays(MON, i)] = i % 2 ? 1 : 3;
  return {
    activities,
    flowLog,
    trips: [{ id: `${P}tour1`, title: 'Seenrunde (Beispiel)', startDate: addDays(MON, 5), days: 2, status: 'planned' }],
    healthDays,
    settings: [{ key: 'strava', value: { gear: [{ id: 'g1', name: 'Gravel (Beispiel)', km: 100, primary: true, retired: false }] } }],
    meta: [{ key: 'dayWeather', fetchedDay: TODAY, place: { lat: 47, lon: 8 }, days }, { key: 'dayEvents', days: events }],
  };
}

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    globalThis.__pgCardsOpen = true; // Auswerten › Woche: the cards after the first start as one line (01.12.2026); this spec looks at them
    localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(NOW) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await expect(page.locator('main [data-week-glance]')).toBeVisible();
  return errors;
}
const put = (page, data) =>
  page.evaluate(async (data) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(data), 'readwrite');
      for (const [t, list] of Object.entries(data)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, data);

test('Wochenrückblick: Aktiv minutes count, observations live on Sunday, the numbers behind them, new tiles, note and goal', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await put(page, rows());
  await page.goto('./#/auswerten/woche');
  await page.reload();
  const main = page.locator('main');
  await expect(main.locator('[data-week]')).toHaveAttribute('data-week', MON);

  // the hours are the Aktiv minutes (45 + 20 min), not 0:00, plus the two meditations (10 + 15 min, Noah «Ja» 01.01.2027); the change names the same days
  const five = main.locator('[data-wr="five"]');
  await expect(five.locator('[data-five="hours"]')).toContainText('1 h 30');
  await expect(five.locator('[data-five="n"]')).toContainText('2');
  await expect(five).toContainText(T('Change against the same days of the week before.'));

  // «Rhythmus und Vergleich»: days as dots, one sentence, the week next to the usual week (the mean of the weeks before)
  const rhythm = main.locator('[data-wr="rhythm"]');
  await expect(rhythm.locator('[data-rhythm-day]')).toHaveCount(7);
  await expect(rhythm.locator('[data-rhythm-day][data-on="1"]')).toHaveCount(2);
  await expect(rhythm.locator('[data-rhythm-say]')).toContainText('In Bewegung an 2 von');
  await expect(rhythm.locator('[data-rhythm-usual-h]')).toContainText(T('Your usual week'));
  await expect(rhythm.locator('[data-rhythm-row="km"]')).toContainText('103.8'); // 42.3 + 61.5 per week

  // Pausenwochen: mark the week as a break, the mark is saved and can be taken back
  await rhythm.locator('[data-rhythm-pause]').click();
  await expect(rhythm.locator('[data-rhythm-pause-line]')).toContainText(T('This week is marked as a break: it does not count in your usual week.'));
  await page.reload();
  await expect(main.locator('[data-wr="rhythm"] [data-rhythm-pause-line]')).toContainText(T('This week is marked as a break: it does not count in your usual week.'));
  await main.locator('[data-wr="rhythm"] [data-rhythm-pause]').click();
  await expect(main.locator('[data-wr="rhythm"] [data-rhythm-pause]')).toHaveText(T('Mark as a break'));

  // «Woher?»: one tap opens the sources of the numbers (sessions with their time, rides with their km)
  await five.locator('[data-wr-where-open]').click();
  const where = page.locator('[data-wr-where]');
  await expect(where).toBeVisible();
  await expect(where.locator('[data-where="sessions"] li')).toHaveCount(2);
  await expect(where).toContainText(T('Where the numbers come from'));
  await page.keyboard.press('Escape');
  await expect(where).toHaveCount(0);

  // Sunday: shown from today's data, not frozen yet; each bar has its value
  await expect(main.locator('[data-obs-live]')).toBeVisible();
  const cards = main.locator('[data-obs]');
  expect(await cards.count()).toBeGreaterThan(0);
  await expect(main.locator('[data-wr="obs"]')).not.toContainText('100 % weniger');

  // looking ahead: the week is running, no «quiet week»
  await expect(main.locator('[data-wr="ahead"]')).toContainText(T('This week is still running. Your usual week has about {h} h.', { h: '' }).slice(0, 25));

  // the new tiles
  const body = main.locator('[data-wr="body"]');
  await expect(body.locator('[data-body="restingHr"]')).toContainText('55');
  await expect(body.locator('[data-body="restingHr"]')).toContainText('+4');
  // the usual range of the same values stands in the same tile (one block, one calculation; Noah 05.12.2026 «1a»)
  await expect(body.locator('[data-body="restingHr"] [data-usual]')).toContainText('Üblich');
  await expect(body.locator('[data-body="steps"]')).toBeVisible();
  // Schritt K: the active zone minutes next to your own usual week (median of the weeks before: 7 days × 14 = 98); the guideline of the watch only as a line
  await expect(body.locator('[data-azm-normal]')).toContainText('98');
  await expect(body.locator('[data-azm-year]')).toHaveCount(0);
  await expect(body.locator('[data-azm-ref]')).toContainText('150');
  if (process.env.SHOTS) await body.locator('[data-body="azm"]').screenshot({ path: `${process.env.SHOTS}/zonenminuten-${info.project.name === 'phone' ? 390 : 1440}.png` });
  await expect(main.locator('[data-wr="outdoor"] [data-out-day]')).toHaveCount(7);
  if (process.env.SCENARIO === 'full') {
    await expect(main.locator('[data-wr="zones"] [data-zone]')).toHaveCount(5);
    await expect(main.locator('[data-wr="bikes"]')).toContainText('Gravel (Beispiel)');
  }

  // weight, meditation, tours and sleep phases
  const mine = main.locator('[data-wr="mine"]');
  await expect(mine.locator('[data-mine="weight"]')).toContainText('79.6');
  await expect(mine.locator('[data-mine="weight"]')).toContainText('0.8');
  await expect(mine.locator('[data-mine="meditation"]')).toContainText('25 min');
  await expect(mine.locator('[data-mine="tours"]')).toContainText('Seenrunde');
  const phases = main.locator('[data-wr="phases"]');
  await expect(phases.locator('[data-phase="deep"]')).toContainText('1 h 10');
  await expect(phases.locator('[data-phase="rem"]')).toBeVisible();
  await mine.locator('[data-tile-detail="weight"]').click();
  await expect(page.locator('[data-wd-week]')).toHaveCount(8);
  await expect(page.locator('[data-wd-head]')).toContainText('79.6 kg');
  await page.locator('[data-wd-how] a', { hasText: T('Back to the week in review') }).click();

  // older weeks: the five numbers of the 8 weeks before, a week opens, the course of the hours
  const older = main.locator('[data-wr="older"]');
  await expect(older.locator('[data-older]')).toHaveCount(8);
  await expect(older.locator('[data-older="2026-10-19"]')).toContainText('4 h 05'); // 3 h 45 of sport + the meditation of that week (20 min)
  await older.locator('[data-older="2026-10-19"] [data-older-open]').click();
  await expect(page).toHaveURL(/#\/auswerten\/woche\?w=2026-10-19$/);
  await page.goBack();
  await expect(main.locator('[data-wr="older"]')).toBeVisible();
  await older.locator('[data-older-course]').click();
  await expect(page).toHaveURL(/#\/flow\/review\/tile\?k=hours&w=2026-10-26$/);
  await expect(page.locator('[data-wd-week]')).toHaveCount(8);
  await page.goBack();
  await expect(main.locator('[data-wr="older"]')).toBeVisible();

  // the course behind a tile: eight weeks, every value written out, each week opens that week
  await body.locator('[data-tile-detail="restingHr"]').click();
  await expect(page).toHaveURL(/#\/flow\/review\/tile\?k=restingHr&w=2026-10-26$/);
  await expect(page.locator('[data-wd-week]')).toHaveCount(8);
  await expect(page.locator(`[data-wd-week="${MON}"]`)).toContainText('55 bpm');
  await expect(page.locator('[data-wd-head]')).toContainText('55 bpm');
  await expect(page.locator('[data-wd-table] tbody tr')).toHaveCount(8);
  await page.locator('[data-wd-how] a', { hasText: T('Back to the week in review') }).click();
  await expect(page).toHaveURL(/#\/auswerten\/woche\?w=2026-10-26$/);

  // the numbers behind an observation
  await main.locator('[data-obs-detail]').first().click();
  await expect(page).toHaveURL(/#\/flow\/review\/obs\?kind=\w+&w=2026-10-26$/);
  await expect(page.locator('[data-od-table] tbody tr').first()).toBeVisible();
  await expect(page.locator('[data-od-how]')).toContainText(T('How it was worked out'));
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/wochenrueckblick-detail-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  await page.locator('[data-od-how] a', { hasText: T('Back to the week in review') }).click();
  await expect(page).toHaveURL(/#\/auswerten\/woche\?w=2026-10-26$/);

  // note and goal: kept after a reload, removable with Undo
  const note = main.locator('[data-wn-note]');
  // the page writes on «change» (blur) and builds the next record from its live view of the stored one: wait until each
  // text is really stored before the next one and before the reload, or the reload cuts the write off
  const stored = () => page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('weeknotes');
      q.onsuccess = () => { r.result.close(); ok(JSON.stringify(q.result?.value ?? null)); };
    };
  }));
  await note.fill('Gute Woche, Beine müde.');
  await note.blur();
  await expect.poll(stored).toContain('Gute Woche, Beine müde.');
  await main.locator('[data-wn-next]').fill('Zwei Fahrten, eine lang');
  await main.locator('[data-wn-next]').blur();
  await expect.poll(stored).toContain('Zwei Fahrten, eine lang');
  await page.reload();
  await expect(main.locator('[data-wn-note]')).toHaveValue('Gute Woche, Beine müde.');
  await expect(main.locator('[data-wn-next]')).toHaveValue('Zwei Fahrten, eine lang');
  await main.locator('[data-wn-note-del]').click();
  await expect(main.locator('[data-wn-note]')).toHaveValue('');
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(main.locator('[data-wn-note]')).toHaveValue('Gute Woche, Beine müde.');

  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/wochenrueckblick-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, 'no sideways scroll').toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});

test('Wochenrückblick: recovery after one minute shows this week and the four weeks before from the kept pulse curves (Noah 08.12.2026)', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const curve = (dropTo) => Array.from({ length: 31 }, (_, i) => [i * 0.5, i * 0.5 <= 12 ? 150 : Math.round(150 - (150 - dropTo) * Math.min(1, (i * 0.5 - 12) / 1))]);
  const kept = (day, dropTo) => ({ key: `watch.curve.${day}|08:05|RUN`, value: { curve: curve(dropTo), stepS: 30, avg: 140, max: 160, n: 31, tailS: 180, endMin: 12 } });
  const r = rows();
  r.meta.push(kept(addDays(MON, 1), 126), kept(addDays(MON, 3), 130), kept(addDays(MON, -9), 134), kept(addDays(MON, -16), 136));
  await put(page, r);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  const card = page.locator('main [data-wr="recovery"]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-rec="week"]')).toContainText('22 Schläge');
  await expect(card.locator('[data-rec="week"]')).toContainText('2 Trainings');
  await expect(card.locator('[data-rec="before"]')).toContainText('15 Schläge');
  if (process.env.SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await card.screenshot({ path: `${process.env.SHOTS}/erholung-woche-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  expect(errors).toEqual([]);
});

test('Wochenrückblick: the card fetches the recovery of workouts whose pulse after the end was never fetched by itself (Noah 09.12.2026)', async ({ page, context }, info) => {
  await context.addInitScript(() => localStorage.setItem('pg.strava.key', 'test_data_rec_key'));
  const errors = await open(page, context);
  const asked = [];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    asked.push(new URL(route.request().url()).searchParams.get('tail'));
    const curve = Array.from({ length: 31 }, (_, i) => [i * 0.5, i * 0.5 <= 12 ? 150 : Math.round(150 - 24 * Math.min(1, (i * 0.5 - 12) / 1))]);
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, curve, stepS: 30, avg: 140, max: 160, n: 31, tailS: 180, endMin: 12 }) });
  });
  const r = rows();
  const ride = { type: 'OUTDOOR_BIKE', name: 'Radfahren', start: '07:05', end: '08:05', min: 60, hr: 130, km: 20 };
  for (const i of [1, 3]) r.healthDays.push({ date: addDays(MON, i), exercises: [ride], restingHr: 55, hrvMs: 62, steps: 7000 });
  await put(page, r);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  const card = page.locator('main [data-wr="recovery"]');
  // no tap: the card fetches the two missing curves by itself
  await expect(card.locator('[data-rec="week"]')).toContainText('24 Schläge');
  await expect(card.locator('[data-rec="week"]')).toContainText('2 Trainings');
  await expect(card.locator('[data-rec-missing]')).toHaveCount(0);
  expect(asked).toEqual(['180', '180']);
  if (process.env.SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: `${process.env.SHOTS}/erholung-automatisch-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  // the result stays after a reload without asking the server again
  await page.reload();
  await expect(card.locator('[data-rec="week"]')).toContainText('2 Trainings');
  expect(asked).toEqual(['180', '180']);
  expect(errors).toEqual([]);
});

test('Wochenrückblick: when the watch data cannot be reached the card says so and the button tries again (Noah 09.12.2026)', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('pg.strava.key', 'test_data_rec_key'));
  await open(page, context);
  let down = true;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (down) return route.fulfill({ status: 500, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: false }) });
    const curve = Array.from({ length: 31 }, (_, i) => [i * 0.5, i * 0.5 <= 12 ? 150 : Math.round(150 - 24 * Math.min(1, (i * 0.5 - 12) / 1))]);
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, curve, stepS: 30, avg: 140, max: 160, n: 31, tailS: 180, endMin: 12 }) });
  });
  const r = rows();
  const ride = { type: 'OUTDOOR_BIKE', name: 'Radfahren', start: '07:05', end: '08:05', min: 60, hr: 130, km: 20 };
  for (const i of [1, 3]) r.healthDays.push({ date: addDays(MON, i), exercises: [ride], restingHr: 55, hrvMs: 62, steps: 7000 });
  await put(page, r);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  const card = page.locator('main [data-wr="recovery"]');
  await expect(card.locator('[data-rec-result]')).toContainText('nicht erreichbar');
  await expect(card.locator('[data-rec-missing]')).toContainText('2 Trainings');
  down = false;
  await card.locator('[data-rec-load]').click();
  await expect(card.locator('[data-rec="week"]')).toContainText('24 Schläge');
  await expect(card.locator('[data-rec-missing]')).toHaveCount(0);
});

test('Wochenrückblick: the zone card sums the week up in three parts that add up to 100 and marks zone 2 (Noah 08.12.2026)', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const r = rows();
  r.activities.push(ride('w1', addDays(MON, 0), { km: 38.4, hm: 420, movingS: 4800, hrMax: 171 }), ride('w2', addDays(MON, 2), { km: 55, movingS: 7000, hrMax: 158 }));
  await put(page, r);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  const card = page.locator('main [data-wr="zones"]');
  await expect(card.locator('[data-zone]')).toHaveCount(5);
  await expect(card.locator('[data-zone="2"]')).toHaveClass(/key/);
  const parts = (await card.locator('[data-zone-parts]').innerText()).match(/(\d+) %/g) ?? [];
  expect(parts.length).toBeGreaterThanOrEqual(4);
  expect(parts.slice(0, 3).map((x) => parseInt(x, 10)).reduce((s, x) => s + x, 0)).toBe(100);
  await expect(card.locator('[data-zone-parts]')).toContainText('Z2');
  if (process.env.SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await card.screenshot({ path: `${process.env.SHOTS}/zonen-woche-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  expect(errors).toEqual([]);
});

test('Wochenrückblick: your answers per area and each question, only from three answers', async ({ page, context }) => {
  const errors = await open(page, context);
  const ans = (qid, day, value) => ({ id: `${P}${qid}-${day}`, qid, area: qid.split('.')[0], day, at: `${day}T07:00`, slot: null, kind: 'scale', value, note: null, unit: null, src: 'hand' });
  await put(page, {
    ...rows(),
    abAnswers: [ans('erholung.schlaf', MON, 6), ans('erholung.schlaf', addDays(MON, 1), 8), ans('erholung.akku', addDays(MON, 2), 7), ans('spass.stimmung', MON, 7), ans('spass.stimmung', addDays(MON, 3), 9)],
  });
  await page.goto('./#/auswerten/woche');
  await page.reload();
  const a = page.locator('main [data-wr="answers"]');
  await expect(a.locator('[data-answers-days]')).toContainText('An 4 von 7 Tagen hast du mindestens eine Frage beantwortet');
  await expect(a.locator('[data-answer-area="erholung"]')).toContainText('Ø 7');
  await expect(a.locator('[data-answer-area="spass"]')).toHaveCount(0); // two answers: no line for the area
  await expect(a.locator('[data-answer-q="spass.stimmung"]')).toContainText('Zu wenig Antworten');
  await expect(a.locator('[data-answer-q="erholung.schlaf"]')).toBeVisible();
  expect(errors).toEqual([]);
});
