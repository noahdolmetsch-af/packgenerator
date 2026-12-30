// Gesamttest: der Zahlen-Wächter, Teil 2, mit einem erfundenen Datensatz in der Form von Noahs Daten.
// Bereich: Ganze App
// Noah 06.12.2026 «ja» (Gesamtklicktest, Funde B1 bis B4): dieselbe Zahl muss an jedem Ort gleich sein, auch bei Daten, wie Noah sie wirklich hat:
//   - eine kurze Zwift-Fahrt (2 km) neben einer abgehakten Einheit,
//   - ein Wochenplan mit Einheiten vom Plan, von TrainingPeaks und vom Team,
//   - geplante Touren mit Datum in der Vergangenheit, Touren mit «Test» im Namen,
//   - eine HFV- und Schlaf-Reihe über mehr als ein Jahr.
// Alles erfunden (Namen mit Vorsilbe `zw_`), nichts aus Noahs Backup. Die Erwartung steht hier im Text (von Hand gezählt), nicht im App-Code.
// Läuft nur im Nachtlauf (Ordner gesamttest). Was sich noch nicht deckt, steht in KNOWN mit Grund (nie gelockert, Zahlen-Wächter-Regel in docs/regeln.md, Block 7).
import { test, expect } from '@playwright/test';
import { start, table, day } from './lib.js';
import { flowSeeded, putWall } from '../wall-fixture.js';
import { put } from '../aktiv-fixture.js';
import { settle } from '../settle.js';
import { seedAll, ziele } from '../ziele-data.js';
import { mondayOf, addDays, first, minsOf, zahlenWaechter } from './zahlen-lib.js';

/** Bekannte, noch offene Widersprüche: Schlüssel → Grund (und wer ihn behebt). Leer = alles muss stimmen. */
const KNOWN = {};
const { same } = zahlenWaechter(KNOWN);

const P = 'zw_';
const strava = (id, dayStr, kind, type, km, movingS, extra = {}) => ({
  id: `${P}${id}`, day: dayStr, time: '07:10', start: `${dayStr}T05:10:00Z`, name: `${P}${id}`, type, kind, km, hm: 300, movingS, elapsedS: movingS + 300, gearId: null,
  hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
  tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6), ...extra,
});
const tp = (id, dayStr, mins, name, kind = 'bike') => ({ id, day: dayStr, kind, name, mins, zone: 2, src: 'tp', time: '07:30' });

/** Den Text eines Orts lesen: erst wenn er da ist (die Seiten laden ihre Zahlen nach) und zweimal hintereinander gleich lautet. */
async function textOf(page, selector, pattern) {
  const loc = page.locator(selector).first();
  await expect(loc).toBeVisible({ timeout: 20_000 });
  await expect(loc).toContainText(pattern, { timeout: 20_000 });
  let prev = null;
  await expect.poll(async () => {
    const now = (await loc.innerText()).replace(/\s+/g, ' ').trim();
    const same = now === prev;
    prev = now;
    return same;
  }, { intervals: [600], timeout: 20_000, message: `${selector} hat sich nicht beruhigt` }).toBe(true);
  return prev;
}

test('Zahlen-Waechter: Woche, Training, Wochenplan und Ziele zaehlen eine Woche gleich', async ({ page, context }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, context, info);
  const today = day();
  const mon = mondayOf(today);
  expect(new Date(`${today}T12:00:00Z`).getUTCDay()).toBeGreaterThanOrEqual(3);
  await flowSeeded(page);
  // Noahs Form: ein Lauf (45 Min), eine Radfahrt draussen (2 h) und eine kurze Zwift-Fahrt (2 km, 15 Min) heute; dazu zwei TrainingPeaks-Einheiten dieser Woche
  const gym = (id, dayStr, min) => ({ id: `${P}${id}`, actId: 'gym', day: dayStr, at: `${dayStr}T18:00:00+01:00`, min, n: 1 });
  const flowLog = [gym('gym_mon', mon, 60), gym('gym_tue', addDays(mon, 1), 40)];
  const activities = [
    strava('run', mon, 'run', 'Run', 8, 2700),
    strava('ride', addDays(mon, 1), 'bike', 'Ride', 40, 7200),
    strava('zwift', today, 'bike', 'VirtualRide', 2, 900, { trainer: true }),
  ];
  await put(page, { flowLog, activities, settings: [{ key: 'training.plan', value: { sessions: [tp('zw-tp-a', addDays(mon, 3), 120, `${P}Ausdauer`), tp('zw-tp-b', addDays(mon, 5), 240, `${P}Langer Tag`)] } }] });
  await putWall(page);

  // der Wochenplan von Hand anlegen lassen (wie Noah: «Plan anlegen»)
  await page.goto('./#/flow/wochenplan');
  await settle(page);
  const make = page.locator('[data-wochenplan] [data-empty] button').first();
  if (await make.count()) await make.click();
  await expect(page.locator('[data-wp-hvalue]')).toBeVisible();

  // ---- die Orte
  const read = {};
  await page.goto('./#/flow');
  await settle(page);
  read.kopf = await textOf(page, '[data-week-glance] .wgl', /\d+ von \d+ geplanten Einheiten|\d+ Einheiten? erledigt/);
  await page.goto('./#/week');
  await settle(page);
  read.woche = await textOf(page, '[data-week-units]', /Einheiten? erledigt/);
  await page.goto('./#/flow/training');
  await settle(page);
  read.trainingAlles = await textOf(page, 'main', /\d+ von \d+ geplanten Einheiten/);
  await page.goto('./#/flow/wochenplan');
  await settle(page);
  read.wochenplan = await textOf(page, 'main', /Plan: \d+ (?:h|min)(?: \d\d)? von/);
  await page.goto('./#/flow/ziele');
  await settle(page);
  read.ziele = await textOf(page, 'main', /\d+ von \d+ geplanten Einheiten/);
  await page.goto('./#/auswerten/woche');
  await settle(page);
  await expect(page.locator('[data-woche-report] .kpis li b.num').first()).toBeVisible();
  read.auswerten = (await page.locator('[data-woche-report] .kpis li b.num').allTextContents()).join(' | ');

  // ---- die Zahlen aus dem Text lesen (Schreibweise seit Noahs «2a» 07.12.2026: «7 h 40», «2 h», «34 min»); was nicht da steht, ist NaN und fällt auf
  const m = (txt, re, i = 1) => {
    const r = String(txt).match(re);
    return r ? r[i] : null;
  };
  // «x von y geplanten Einheiten + n weitere» (Noah «a» 14.12.2026): erledigt ist x plus die weiteren; ohne Plan «n Einheiten erledigt»
  const doneOf = (txt) => {
    const share = String(txt).match(/(\d+) von \d+ geplanten Einheiten(?: erledigt)?(?: \+ (\d+) weitere)?/);
    if (share) return Number(share[1]) + Number(share[2] ?? 0);
    const plain = String(txt).match(/(\d+) Einheiten? erledigt/);
    return plain ? Number(plain[1]) : NaN;
  };
  const kopfDone = doneOf(read.kopf);
  const wocheDone = doneOf(read.woche);
  const wocheMins = minsOf(m(read.woche, /(?:erledigt|weitere) · (\d+ h(?: \d+)?)/));
  const wochePlanMins = minsOf(m(read.woche, /\(Plan: ([^)]+)\)/));
  const trGeplant = minsOf(m(read.trainingAlles, /Geplant (\d+ h(?: \d\d)?|\d+ min)/));
  // seit PR 2751: «Erledigt 58 min von 6 h Ziel»; vor der Woche (noch nichts erledigt) bleibt die alte Zeile «Geplant … Ziel 6 h»
  const trZiel = minsOf(m(read.trainingAlles, /von (\d+ h(?: \d\d)?|\d+ min) Ziel/) ?? m(read.trainingAlles, /Ziel (\d+ h(?: \d\d)?|\d+ min)/));
  const trErledigt = minsOf(m(read.trainingAlles, /Erledigt (\d+ h(?: \d\d)?|\d+ min)/));
  const trAbgehakt = [Number(m(read.trainingAlles, /(\d+) von \d+ geplanten Einheiten/) ?? NaN), Number(m(read.trainingAlles, /\d+ von (\d+) geplanten Einheiten/) ?? NaN)];
  const trFehlt = minsOf(m(read.trainingAlles, /Dir fehlen noch (\d+ h(?: \d\d)?|\d+ min)/));
  const wpPlan = minsOf(m(read.wochenplan, /Plan: (\d+ h(?: \d\d)?|\d+ min) von/));
  const wpZiel = minsOf(m(read.wochenplan, /Plan: .+? von (\d+ h(?: \d\d)?|\d+ min)/));
  const zlFehlt = minsOf(m(read.ziele, /Noch (\d+ h(?: \d\d)?|\d+ min) bis Sonntag/));
  const zlAbgehakt = [Number(m(read.ziele, /(\d+) von \d+ geplanten Einheiten/) ?? NaN), Number(m(read.ziele, /\d+ von (\d+) geplanten Einheiten/) ?? NaN)];
  const [auH, auU] = read.auswerten.split(' | ');
  const auMins = minsOf(auH);
  const auUnits = Number(auU);
  info.annotations.push({ type: 'gelesen', description: JSON.stringify({ kopfDone, wocheDone, wocheMins, wochePlanMins, trGeplant, trZiel, trErledigt, trAbgehakt, trFehlt, wpPlan, wpZiel, zlFehlt, zlAbgehakt, auMins, auUnits }) });

  // Von Hand gezählt: Haken Gym 60 + 40, Lauf 45, Fahrt draussen 120, Zwift-Fahrt 15 = 280 Minuten in 5 Einheiten (die Zwift-Fahrt ist kurz, zählt aber)
  const HAND = 60 + 40 + 45 + 120 + 15;
  const HAND_UNITS = 5;
  const GOAL = 15 * 60;
  const wo = 'Rohdaten (von Hand gezählt)';
  // Erledigt, Zeit
  same('erledigt-zeit-auswerten', 'Erledigt (Zeit) dieser Woche', { [wo]: HAND, 'Auswerten › Woche': auMins });
  same('erledigt-zeit-training', 'Erledigt (Zeit) dieser Woche', { [wo]: HAND, 'Training «Erledigt»': trErledigt });
  same('erledigt-zeit-woche', 'Erledigt (Zeit) dieser Woche', { [wo]: HAND, 'Woche (#/week)': wocheMins });
  // Erledigt, Einheiten
  same('erledigt-einheiten-auswerten', 'Erledigte Einheiten dieser Woche', { [wo]: HAND_UNITS, 'Auswerten › Woche': auUnits });
  same('erledigt-einheiten-woche', 'Erledigte Einheiten dieser Woche', { [wo]: HAND_UNITS, 'Woche (#/week)': wocheDone });
  same('erledigt-einheiten-kopf', 'Erledigte Einheiten dieser Woche', { [wo]: HAND_UNITS, 'Training (Kopf)': kopfDone });
  // Fehlt bis zum Ziel = Ziel minus Erledigt (Training «Dir fehlen noch» und Ziele «Noch … bis Sonntag»)
  same('fehlt-training', 'Es fehlen bis zum Wochenziel', { 'Ziel minus von Hand gezählt': GOAL - HAND, 'Training «Dir fehlen noch»': trFehlt });
  same('fehlt-ziele', 'Es fehlen bis zum Wochenziel', { 'Ziel minus von Hand gezählt': GOAL - HAND, 'Ziele «Noch … bis Sonntag»': zlFehlt });
  // Geplant (Stunden der Woche im Plan): eine Zahl, die drei Seiten nennen
  same('geplant-wochenplan', 'Geplante Stunden dieser Woche', { 'Training «Geplant»': trGeplant, 'Wochenplan «Plan: … von …»': wpPlan });
  same('geplant-woche', 'Geplante Stunden dieser Woche', { 'Training «Geplant»': trGeplant, 'Woche (#/week) «Plan:»': wochePlanMins });
  same('ziel-wochenplan', 'Ziel der Woche (Stunden)', { 'Training «Ziel»': trZiel, 'Wochenplan «… von 15 h»': wpZiel });
  // «x von y geplanten Einheiten» (Noah «a» 14.12.2026): Training und Ziele sagen dasselbe wie Woche und Kopf
  same('plan-einheiten-ziele', 'Einheiten des Plans (abgehakt, im Plan)', { 'Training «a von b geplanten Einheiten»': trAbgehakt.join(' von '), 'Ziele «a von b geplanten Einheiten»': zlAbgehakt.join(' von ') });
  expect(errors).toEqual([]);
});

/**
 * «Letzte Woche: 9 von 1 Einheiten» (Zahlen-Abgleich 13.12.2026, Noah «a» 14.12.2026): die Zeile sagt «x von y geplanten Einheiten» und nennt, was darüber
 * hinaus gemacht wurde, dahinter («+ n weitere»). Nie mehr erledigt als geplant. Von Hand gezählt: vier Aufzeichnungen der Uhr in der Woche davor (Mo bis Do),
 * dazu eine TrainingPeaks-Einheit vom Samstag ohne Aufzeichnung = geplant 1, erledigt 4 → «1 von 1 geplanten Einheiten + 3 weitere».
 */
test('Zahlen-Waechter: Letzte Woche sagt x von y geplanten Einheiten, nie mehr erledigt als geplant', async ({ page, context }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, context, info);
  const today = day();
  const prev = addDays(mondayOf(today), -7);
  await flowSeeded(page);
  const runs = [0, 1, 2, 3].map((i) => strava(`lw_${i}`, addDays(prev, i), 'run', 'Run', 8, 2700));
  await put(page, { activities: runs, settings: [{ key: 'training.plan', value: { sessions: [tp('zw-tp-lw', addDays(prev, 5), 90, `${P}Ausdauer`)] } }] });
  await putWall(page);
  await page.goto('./#/week');
  await settle(page);
  const line = await textOf(page, '[data-review]', /Letzte Woche:/);
  const m = line.match(/(\d+) von (\d+) geplanten Einheiten(?: \+ (\d+) weitere)?/);
  const got = { erledigtImPlan: Number(m?.[1] ?? NaN), geplant: Number(m?.[2] ?? NaN), weitere: Number(m?.[3] ?? 0) };
  info.annotations.push({ type: 'gelesen', description: JSON.stringify({ line, ...got }) });
  same('letzte-woche-im-plan', 'Letzte Woche: erledigte Einheiten des Plans', { 'von Hand gezählt': 1, 'Woche «Letzte Woche»': got.erledigtImPlan });
  same('letzte-woche-geplant', 'Letzte Woche: geplante Einheiten', { 'von Hand gezählt': 1, 'Woche «Letzte Woche»': got.geplant });
  same('letzte-woche-weitere', 'Letzte Woche: Einheiten ohne Plan («+ n weitere»)', { 'von Hand gezählt': 3, 'Woche «Letzte Woche»': got.weitere });
  expect(got.erledigtImPlan, 'nie mehr erledigt als geplant').toBeLessThanOrEqual(got.geplant);
  // «x von y geplanten Einheiten» im Wochenrückblick (Auswerten › Woche, Noah «4a» 16.12.2026): derselbe Satz für dieselbe Woche
  await page.addInitScript(() => {
    globalThis.__pgCardsOpen = true;
  });
  await page.goto('./#/auswerten/woche');
  await settle(page);
  await page.locator('main [data-period-prev]').click();
  await page.locator('main [data-wr="notes"] [data-note^="plan-"]').waitFor();
  const rb = (await page.locator('main [data-wr="notes"] [data-note^="plan-"]').first().innerText()).replace(/\s+/g, ' ');
  const r = rb.match(/(\d+) von (\d+) geplanten Einheiten(?: \+ (\d+) weitere)?/);
  info.annotations.push({ type: 'gelesen', description: JSON.stringify({ rb }) });
  same('letzte-woche-rueckblick', 'Wochenrückblick: «x von y geplanten Einheiten + n weitere»', { 'Woche «Letzte Woche»': `${got.erledigtImPlan} von ${got.geplant} + ${got.weitere}`, 'Wochenrückblick in Auswerten': `${r?.[1]} von ${r?.[2]} + ${r?.[3] ?? 0}` });
  expect(errors).toEqual([]);
});

/** Tourenzahlen von jeder Seite, die sie nennt (nach Zeitraum «Alle», sonst zählt jede Seite andere Touren). */
async function readTours(page) {
  const out = {};
  const main = async (url, wait) => {
    await page.goto(url);
    await settle(page);
    return textOf(page, 'main', wait);
  };
  const num = (txt, re) => {
    const m = txt.match(re);
    return m ? Number(m[1] ?? m[2]) : 0;
  };
  const trips = await main('./#/trips', /\d+ geplant · \d+ Touren? gefahren/);
  const ridden12 = /(\d+) Touren? gefahren in 12 Monaten/;
  out['Touren «gefahren in 12 Monaten»'] = num(trips, ridden12);
  out['Touren «warten auf deinen Rückblick»'] = num(trips, /(\d+) (?:Touren? )?(?:warten|wartet) auf deinen Rückblick|(\d+) Touren? noch ohne Rückblick/);
  const review = await main('./#/review', /Abgeschlossen\s*·?\s*\d+[\s\S]*Bewertet\s*·?\s*\d+/);
  out['Rückblick «Abgeschlossen»'] = num(review, /Abgeschlossen\s*·?\s*(\d+)/);
  out['Rückblick «gefahren in 12 Monaten»'] = num(review, ridden12);
  out['Rückblick «Bewertet»'] = num(review, /Bewertet\s*·?\s*(\d+)/);
  const past = await main('./#/pack/past', /in 12 Monaten/);
  out['Vergangene Touren «ohne Rückblick»'] = num(past, /(\d+) ohne Rückblick/);
  out['Vergangene Touren «gefahren in 12 Monaten»'] = num(past, ridden12);
  const log = await main('./#/debrief/logbook', /\d+ Einträge?/);
  out['Tourenbuch «Bewertet»'] = num(log, /Bewertet\s*·?\s*(\d+)/);
  out['Tourenbuch «Rückblicke fehlen»'] = num(log, /(\d+) ohne Rückblick/);
  return { out, trips, review, past, log };
}

test('Zahlen-Waechter: Touren zaehlen wartet-auf-Rueckblick und bewertet ueberall gleich', async ({ page, context }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, context, info);
  const today = day();
  await flowSeeded(page);
  await putWall(page);
  const before = await readTours(page);
  // Noahs Form: geplante Touren mit Datum in der Vergangenheit (das Datum ist vorbei, die Tour wurde nie abgeschlossen), Touren mit «Test» im Namen,
  // dazu Touren, die älter als zwölf Monate sind (Noahs Tourenbuch reicht weiter zurück als der Rückblick)
  const trips = await table(page, 'trips');
  const debriefs = await table(page, 'debriefs');
  const model = trips.find((x) => !x.skipped && !x.archivedAt && !x.finished && x.status === 'planned' && x.startDate < today);
  const rated = debriefs.find((d) => d.status === 'done' && trips.some((x) => x.id === d.tripId));
  expect(model, 'der Datensatz hat eine geplante Tour mit Datum in der Vergangenheit').toBeTruthy();
  expect(rated, 'der Datensatz hat einen bewerteten Rückblick').toBeTruthy();
  const copy = (src, id, title, daysAgo) => ({ ...src, id, title, startDate: addDays(today, -daysAgo), days: 1, entries: [], reopened: false, finished: addDays(today, -daysAgo) });
  const recent = [20, 35, 50].map((n, i) => copy(model, `${P}test_tour_${i}`, `${P}Test ${i + 1}`, n));
  const oldOpen = copy(model, `${P}test_alt_offen`, `${P}Test alt offen`, 400);
  const oldRated = copy(trips.find((x) => x.id === rated.tripId), `${P}test_alt_bewertet`, `${P}Test alt bewertet`, 420);
  await put(page, { trips: [...recent, oldOpen, oldRated], debriefs: [{ ...rated, id: `${P}deb_alt`, tripId: oldRated.id }] });
  const after = await readTours(page);
  const d = (key) => after.out[key] - before.out[key];
  const WAIT = 'Touren «warten auf deinen Rückblick»';
  info.annotations.push({ type: 'vorher', description: JSON.stringify(before.out) }, { type: 'nachher', description: JSON.stringify(after.out) });
  // von Hand: drei geplante Touren mit vergangenem Datum in den letzten zwölf Monaten warten auf ihren Rückblick: jede Seite mit Zeitraum «12 Monate» zählt +3
  same('touren-warten-alle', 'Touren, die auf den Rückblick warten (drei neue in den letzten 12 Monaten)', { 'von Hand: +3': 3, Touren: d(WAIT), 'Rückblick «Abgeschlossen»': d('Rückblick «Abgeschlossen»'), 'Vergangene Touren «ohne Rückblick»': d('Vergangene Touren «ohne Rückblick»') });
  // Zahlen-Abgleich 20.12.2026 (Noah «ja»): «Touren gefahren in 12 Monaten» heisst auf Touren, Rückblick und Vergangene Touren dasselbe (nur Touren, ohne hochgeladene Fahrten, ohne die Beispiel-Touren)
  same('touren-gefahren-12m', 'Touren «gefahren in 12 Monaten»', { Touren: after.out['Touren «gefahren in 12 Monaten»'], Rückblick: after.out['Rückblick «gefahren in 12 Monaten»'], 'Vergangene Touren': after.out['Vergangene Touren «gefahren in 12 Monaten»'] });
  // Tourenbuch zaehlt alle Jahre, Touren und Rueckblick die letzten 12 Monate (Noah «1a» 07.12.2026): beide Zeitraeume sind verschieden und die Seite nennt ihren.
  // Eine Zahl ohne Zeitraum waere der Fund; darum: das Tourenbuch sagt «in allen Jahren», und seine Zahlen sind nie kleiner als die der 12 Monate.
  expect(after.log, 'Tourenbuch nennt den Zeitraum seiner Zahlen').toMatch(/\d+ Einträge? in allen Jahren/);
  expect(after.out['Tourenbuch «Rückblicke fehlen»'], 'Tourenbuch (alle Jahre) zaehlt mindestens so viele wartende Touren wie Touren (12 Monate)').toBeGreaterThanOrEqual(after.out[WAIT]);
  expect(after.out['Tourenbuch «Bewertet»'], 'Tourenbuch (alle Jahre) zaehlt mindestens so viele bewertete Touren wie der Rueckblick (12 Monate)').toBeGreaterThanOrEqual(after.out['Rückblick «Bewertet»']);
  expect(errors).toEqual([]);
});

/**
 * Die erfundene Körper-Reihe: 431 Tage, älter als ein Jahr (Noahs Fitbit-Daten reichen weiter zurück als zwölf Monate). Die letzten zwölf Monate liegen
 * bei 60 bis 90 ms (die letzten 28 Tage 12 ms höher, ihre Mitte ist 87), die älteren Tage höher (100 bis 130 ms): so zählt «an n von 100 Tagen tiefer» je nach Fenster anders. Heute: HFV 105 ms, Schlaf 7 h 01.
 */
function bodyRows(today) {
  const rows = [];
  for (let i = 0; i <= 430; i++) {
    const date = addDays(today, -i);
    const base = 60 + ((i * 37) % 31); // 60..90, vorhersehbar, nichts Zufälliges
    rows.push({
      date, restingHr: 50 + (i % 5), hrvMs: i === 0 ? 105 : i > 365 ? base + 40 : i <= 28 ? base + 12 : base, steps: 6000 + ((i * 131) % 4000),
      sleep: { asleepMin: i === 0 ? 421 : 400 + ((i * 17) % 40), deepMin: 70, remMin: 85, lightMin: 220, awakeMin: 20, start: '23:20', end: '06:50', efficiency: 90 },
      src: 'google', at: `${date}T08:00:00Z`,
    });
  }
  return rows;
}

test('Zahlen-Waechter: Koerperwerte (HFV, Schlaf) stimmen auf Heute und in Auswerten ueberein', async ({ page, context }, info) => {
  test.setTimeout(240_000);
  const errors = await start(page, context, info);
  const today = day();
  await flowSeeded(page);
  // gestern eine abgehakte Einheit, sonst zeigt die Gestern-Karte nichts (sie nennt "üblich" der HFV neben der von heute)
  const gestern = addDays(today, -1);
  await put(page, { healthDays: bodyRows(today), flowLog: [{ id: `${P}gym_gestern`, actId: 'gym', day: gestern, at: `${gestern}T18:00:00+01:00`, min: 45, n: 1 }] });
  await page.goto('./#/');
  await page.reload();
  const read = {};
  await page.goto('./#/');
  await settle(page);
  await expect(page.locator('[data-section="body"] [data-body="hrv"]')).toBeVisible();
  read.hfvKarte = await textOf(page, '[data-section="body"] [data-body="hrv"]', /\d/);
  read.schlafKarte = await textOf(page, '[data-section="body"] [data-body="sleep"]', /\d/);
  read.hinweis = await textOf(page, '[data-section="body"]', /von 100 Tagen/);
  read.gestern = await textOf(page, '[data-gk-hrv]', /üblich \d+–\d+/);
  await page.goto('./#/auswerten');
  await settle(page);
  read.hfv = await textOf(page, '[data-value="hrv"]', /von 100 Tagen/);
  read.schlaf = await textOf(page, '[data-value="sleep"]', /\d/);
  read.ruhe = await textOf(page, '[data-value="rhr"]', /Übliche Spanne: \d+ bis \d+/); // «Übliche Spanne» seit Noah «a» 14.12.2026 (WORD in auswerten/normal.js)
  await page.goto('./#/auswerten/fragen');
  await settle(page);
  read.frage = await textOf(page, '[data-frage="koerper"] [data-frage-antwort]', /\(\d+ bis \d+/);
  const n = (txt, re) => Number(txt.match(re)?.[1] ?? NaN);
  const hm = (txt) => minsOf(txt.match(/(\d+) h (\d+)/)?.[0]);
  const heute = {
    anteil: n(read.hinweis, /höher als an (\d+) von 100 Tagen/),
    // «üblich 68–84» (Noah «4a» 16.12.2026): the range of 12 months, the same two numbers as «Übliche Spanne» in Auswerten
    ueblichVon: n(read.hfvKarte, /üblich (\d+)–\d+/),
    ueblichBis: n(read.hfvKarte, /üblich \d+–(\d+)/),
    gesternVon: n(read.gestern, /üblich (\d+)–\d+/),
    gesternBis: n(read.gestern, /üblich \d+–(\d+)/),
    schlafMin: hm(read.schlafKarte),
  };
  const ausw = {
    anteil: n(read.hfv, /(\d+) von 100 Tagen waren tiefer/),
    von: n(read.hfv, /Übliche Spanne: (\d+) bis/),
    bis: n(read.hfv, /Übliche Spanne: \d+ bis (\d+)/),
    vier: n(read.hfv, /Schnitt der letzten 4 Wochen: (\d+)/),
    schlafMin: hm(read.schlaf.replace(/^Schlaf\s*/, '')),
  };
  // Von Hand gezählt (erfunden): die letzten 365 Tage liegen alle unter 105 ms (365 von 365, nie mehr als 99 gesagt), die 65 älteren Tage zu 40 % darunter;
  // das Fenster ist die Frage: «an n von 100 Tagen» meint an beiden Orten die letzten 12 Monate (Fund B3: 93 gegen 96; erledigt in der einen Rechenstelle auswerten/normal.js).
  expect(heute.anteil).toBe(99);
  same('hfv-anteil', 'HFV heute: an wie vielen von 100 Tagen war sie tiefer', { 'Auswerten › Heute «n von 100 Tagen waren tiefer»': ausw.anteil, 'Heute «höher als an n von 100 Tagen»': heute.anteil });
  // «üblich» heisst überall die mittlere Hälfte der letzten 12 Monate (namen.md Nr. 70, Noah «4a» 16.12.2026); von Hand gezählt: 60 + ((i * 37) % 31), die letzten 28 Tage
  // plus 12, für i = 1..365 (nächster Rang) liegt das untere Viertel bei 68 und das obere bei 84 (die 4 Wochen allein: 80 bis 94, ein zu kurzes Fenster fiele auf).
  // «Schnitt der letzten 4 Wochen» in Auswerten ist eine eigene, benannte Zahl und wird hier nicht mit «üblich» gleichgesetzt.
  same('ueblich-heute-gestern', 'HFV «üblich von–bis» in der Körper-Karte, in der Gestern-Karte und auf Stand', { 'von Hand (mittlere Hälfte der 12 Monate)': '68–84', 'Körper-Karte «üblich»': `${heute.ueblichVon}–${heute.ueblichBis}`, 'Gestern-Karte «üblich»': `${heute.gesternVon}–${heute.gesternBis}`, 'Auswerten › Stand «Übliche Spanne»': `${ausw.von}–${ausw.bis}` });
  // «üblich» beim Ruhepuls (Noah «4a» 13.12.2026): «Deine Fragen» nennt dieselbe mittlere Hälfte der 12 Monate wie «Stand». Von Hand: 50 + (i % 5) für i = 1..365 → 51 bis 53.
  const band = (txt, re) => (txt.match(re) ?? []).slice(1, 3).map(Number).join('–');
  same('ueblich-fragen-ruhepuls', 'Ruhepuls «üblich»: Bereich auf Stand und in «Deine Fragen»', { 'von Hand (mittlere Hälfte der 12 Monate)': '51–53', 'Auswerten › Stand «Üblich: a bis b»': band(read.ruhe, /Übliche Spanne: (\d+) bis (\d+)/), 'Auswerten › Fragen «(a bis b …)»': band(read.frage, /\((\d+) bis (\d+)/) });
  same('schlaf-minuten', 'Schlaf letzte Nacht (Minuten, 7 h 01 = 421)', { 'Rohdaten (von Hand)': 421, 'Auswerten › Heute': ausw.schlafMin, 'Heute «Dein Körper»': heute.schlafMin });
  expect(errors).toEqual([]);
});

test('Zahlen-Waechter: Ziele im Blick zaehlt jedes Ziel einmal, und Kopfzahl, Streifen und Zeilen gehen auf', async ({ page, context }, info) => {
  // Noah-Daten, Fund B5 (07.12.2026): «22 von 32 Zielen» bei 14 sichtbaren gruenen Zeilen, und dieselbe Sportart zweimal mit gegensaetzlichem Urteil
  // (die Sportart selbst «Etwas im Rückstand», ihr Wochenziel «Auf Kurs»). Die erfundenen Daten haben Yoga als Sportart mit eigenem Ziel UND als Wochenziel.
  test.setTimeout(240_000);
  const errors = await start(page, context, info);
  await seedAll(page, ziele());
  await page.goto('./#/flow/ziele');
  await settle(page);
  const seite = page.locator('[data-ziele-seite]');
  await expect(seite.locator('[data-ziele-satz]')).toBeVisible({ timeout: 30_000 });
  const kopf = (txt) => {
    const m = txt.match(/(\d+) von (\d+) Zielen/) ?? txt.match(/Alle (\d+) Ziele/);
    return m ? { n: Number(m[1]), m: Number(m[2] ?? m[1]) } : { n: NaN, m: NaN };
  };
  const read = {};
  read.satz = await textOf(page, '[data-ziele-seite] [data-ziele-satz]', /Ziel/);
  read.streifen = await page.locator('[data-ziele-segmente] i').count();
  // alle Zeilen der Zeitraeume Heute, Woche, Termin, Jahr (auch die in der zugeklappten Zeile) mit ihrem Urteil
  const zeilen = await page.evaluate(() =>
    ['today', 'week', 'until', 'year'].flatMap((h) => [...document.querySelectorAll(`[data-ziele-abschnitt="${h}"] [data-ziel]`)].map((e) => ({ id: e.dataset.ziel, state: e.dataset.state }))),
  );
  const gezaehlt = zeilen.filter((z) => ['ok', 'behind', 'done'].includes(z.state));
  const k = kopf(read.satz);
  same('ziele-kopf-streifen', 'Ziele im Blick: Zahl im Satz, Streifen und Zeilen', { 'Zeilen (alle Zeitraeume, auch zugeklappte)': gezaehlt.length, 'Satz «… von m Zielen»': k.m, 'Streifen': read.streifen });
  same('ziele-kopf-auf-kurs', 'Ziele im Blick: wie viele auf Kurs', { 'Zeilen ohne «Etwas im Rückstand»': gezaehlt.filter((z) => z.state !== 'behind').length, 'Satz «n von …»': k.n });
  // eine Sportart mit eigenem Wochenziel steht nur einmal da (Yoga von Hand gezaehlt: das Wochenziel; die Sportart faellt weg)
  const yoga = zeilen.filter((z) => z.id.endsWith(':yoga')).map((z) => z.id);
  same('ziele-eine-sportart', 'Ziele im Blick: Yoga steht einmal da', { 'Zeilen mit «yoga» (von Hand: 1)': 1, 'gefunden': yoga.length });
  const doppelt = zeilen.map((z) => z.id.replace(/^weekgoal:/, '')).filter((id, i, all) => all.indexOf(id) !== i);
  same('ziele-keine-doppelten', 'Ziele im Blick: kein Ziel zweimal', { 'doppelte Kennungen': 0, 'gefunden': doppelt.length });
  // dieselbe Zahl auf Heute
  await page.goto('./#/');
  const karte = await textOf(page, '[data-ziele-karte] [data-ziele-satz]', /Ziel/);
  const h = kopf(karte);
  same('ziele-heute-seite', 'Ziele im Blick: Satz auf der Seite und auf Heute', { 'Seite': `${k.n}/${k.m}`, 'Karte auf Heute': `${h.n}/${h.m}` });
  expect(errors).toEqual([]);
});
