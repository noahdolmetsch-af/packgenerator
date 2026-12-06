// Gesamttest: der Zahlen-Wächter.
// Bereich: Ganze App
// Noah 30.11.2026 «ja» (Zahlen-Wächter): dieselbe Zahl muss an jedem Ort gleich sein. Der Test legt eine bekannte Woche in die Daten
// (Haken, Strava, Uhr, dazu die Fahrten des grossen erfundenen Datensatzes), rechnet jede Zahl EINMAL aus den Rohdaten nach
// (Erwartung steht hier im Text, nicht im App-Code) und liest sie dann an jedem Ort der App ab:
//   - Heute «Diese Woche»: Tage aktiv und Kilometer,
//   - Auswerten › Woche, Auswerten › Sportjahr: Stunden, Einheiten, Tage, Sportarten (selber Zeitraum, von Hand gesetzt),
//   - Auswerten › Woche: Haken-Verlauf (Anzahl Haken), Sportarten ohne Doppelte (kein «Gym» zweimal).
// Er läuft nur im Nachtlauf (Ordner gesamttest, nie in einem PR). Jeder Widerspruch nennt die Zahl, die Orte und die Werte.
// Ein bekannter, noch nicht behobener Widerspruch steht in KNOWN mit seinem Grund; er wird dann als «bekannt» gemeldet und der
// Test bleibt grün, bis jemand den Eintrag streicht (test.fail würde sonst den Reparatur-PR rot machen).
import { test, expect } from '@playwright/test';
import { start, table, day } from './lib.js';
import { flowSeeded, putWall } from '../wall-fixture.js';
import { put } from '../aktiv-fixture.js';
import { settle } from '../settle.js';

/** Bekannte, noch offene Widersprüche: Schlüssel der Prüfung → Grund. Leer = alles muss stimmen. */
const KNOWN = {
  'meilenstein-stunden': 'Meilensteine «Stunden in Bewegung» zählen nur Haken, Auswerten auch Strava und Uhr (Noah 30.11.: «zu wenige Stunden»); noch nicht entschieden',
};

/** Montag der Woche von `today` (Kalendertage, nie «jetzt + n × 24 h»). */
const mondayOf = (today) => {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
const addDays = (dayStr, n) => {
  const d = new Date(`${dayStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** «6,6 h» / «1’234 km» / «3 Tage aktiv» → die erste Zahl darin. */
const first = (s) => {
  const m = String(s ?? '').replace(/[’'  ]/g, '').match(/\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace(',', '.')) : NaN;
};
const round1 = (n) => Math.round(n * 10) / 10;
/** Stunden aus «6,6 h» oder (seit Auswerten › Woche neu, 06.12.2026: eine Schreibweise wie im Wochenrückblick) «6:36 h» → 6.6 (wie `hoursShown`). */
const hoursOf = (s) => {
  const m = String(s ?? '').match(/(\d+):(\d{2})/);
  if (!m) return first(s);
  const h = Number(m[1]) + Number(m[2]) / 60;
  return h < 10 ? round1(h) : Math.round(h);
};
/** Stunden so, wie die App sie zeigt (unter 10 eine Stelle, sonst ganz). */
const hoursShown = (mins) => {
  const h = mins / 60;
  return h < 10 ? round1(h) : Math.round(h);
};

/** Die bekannte Woche. Alle Zeiten in Minuten, alle Namen erfunden. */
function seedWeek(today) {
  const mon = mondayOf(today);
  const tue = addDays(mon, 1);
  const wed = addDays(mon, 2);
  const P = 'zw_';
  const strava = (id, dayStr, kind, type, km, movingS) => ({
    id: `${P}${id}`, day: dayStr, time: '07:10', start: `${dayStr}T05:10:00Z`, name: `${P}${id}`, type, kind, km, hm: 300, movingS, elapsedS: movingS + 300, gearId: null,
    hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
    tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6),
  });
  const flowLog = [
    { id: `${P}gym_mon`, actId: 'gym', day: mon, at: `${mon}T18:00:00+01:00`, min: 60, n: 1 },
    { id: `${P}gym_tue`, actId: 'gym', day: tue, at: `${tue}T18:00:00+01:00`, min: 40, n: 1 },
  ];
  const activities = [
    strava('run_mon', mon, 'run', 'Run', 8, 2700), // 45 min
    strava('ride_tue', tue, 'bike', 'Ride', 40, 7200), // 120 min
    strava('ride_wed', wed, 'bike', 'Ride', 25, 4500), // 75 min
  ];
  // the watch: a tennis hour and a plain walk (a walk never counts); nothing else of it is on Strava
  const healthDays = [{ date: wed, azm: 25, src: 'google', at: `${wed}T08:00:00Z`, exercises: [{ type: 'TENNIS', name: 'Tennis', start: '17:06', end: '18:00', min: 54, hr: 130 }, { type: 'WALKING', name: 'Gehen', start: '08:00', end: '08:40', min: 40 }] }];
  return {
    rows: { flowLog, activities, healthDays },
    // the numbers, counted by hand from the rows above (not by the app)
    expect: {
      days: 3, // Mon, Tue, Wed
      units: 6, // gym, run, gym, ride, ride, tennis
      mins: 60 + 45 + 40 + 120 + 75 + 54, // 394
      sports: 4, // gym, run, bike, tennis
      ticks: 2,
      rideKmStrava: 40 + 25, // the run is no bike km
    },
    mon,
  };
}

/** Eine Prüfung: bei Abweichung mit Zahl, Orten und Werten melden (oder als «bekannt» durchlassen). */
const found = [];
function same(key, label, values) {
  const list = Object.entries(values);
  const [, want] = list[0];
  const bad = list.filter(([, v]) => !(typeof want === 'number' && typeof v === 'number' ? Math.abs(v - want) < 1e-9 : v === want));
  if (!bad.length) return;
  const line = `${label}: ${list.map(([where, v]) => `${where} = ${v}`).join(' · ')}`;
  if (KNOWN[key]) {
    test.info().annotations.push({ type: 'bekannt', description: `${key}: ${KNOWN[key]} (${line})` });
    return;
  }
  found.push(line);
}

test.beforeEach(() => {
  found.length = 0;
});
test.afterEach(() => {
  expect(found, `Zahlen-Wächter: dieselbe Zahl ist an zwei Orten verschieden\n${found.join('\n')}`).toEqual([]);
});

async function setPeriod(page, name, from, to) {
  await page.evaluate(([n, f, t]) => localStorage.setItem(`pg.period.${n}`, JSON.stringify({ mode: 'custom', from: f, to: t })), [name, from, to]);
}

test('Zahlen-Wächter: eine bekannte Woche zählt auf Heute, in Woche und im Sportjahr gleich', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const today = day();
  const w = seedWeek(today);
  // the test only means something from Wednesday on (Monday, Tuesday and today are all this week)
  expect(new Date(`${today}T12:00:00Z`).getUTCDay()).toBeGreaterThanOrEqual(3);
  await flowSeeded(page);
  await put(page, w.rows);
  await putWall(page); // reloads Heute

  // the rides of the big data set that fall in this week (read from the raw rows, not from a page)
  const trips = await table(page, 'rides');
  const tripKm = trips.filter((r) => String(r.date ?? '').slice(0, 10) >= w.mon && String(r.date ?? '').slice(0, 10) <= today).reduce((s, r) => s + (Number(r.km) || 0), 0);

  // ---- Heute: «Diese Woche»
  await page.goto('./#/');
  await settle(page);
  const week = page.locator('[data-section="week"]');
  await expect(week).toBeVisible();
  await expect(week.locator('[data-week-sub]')).toContainText(/\d/);
  const heuteDays = first(await week.locator('[data-week-sub]').textContent());
  const heuteKm = first(await week.locator('[data-week-values] .num').first().textContent());
  // the days with a ride of the big data set count too: read them from the same raw rows
  const rideDays = new Set(trips.filter((r) => String(r.date ?? '').slice(0, 10) >= w.mon && String(r.date ?? '').slice(0, 10) <= today).map((r) => String(r.date).slice(0, 10)));
  const wantDays = new Set([...[0, 1, 2].map((i) => addDays(w.mon, i)), ...rideDays]).size;
  same('heute-tage', 'Tage aktiv dieser Woche', { 'Rohdaten (von Hand gezählt)': wantDays, 'Heute «Diese Woche»': heuteDays });
  same('heute-km', 'Velo-Kilometer dieser Woche', { 'Rohdaten (Strava + Fahrten)': Math.round(w.expect.rideKmStrava + tripKm), 'Heute «Diese Woche»': heuteKm });

  // ---- Auswerten: the same period (Monday to today) on every page
  for (const name of ['woche', 'sportjahr']) await setPeriod(page, name, w.mon, today);
  await page.goto('./#/auswerten/woche');
  await settle(page);
  const kpi = async (root) => {
    const nums = await root.locator('.kpis li b.num').allTextContents();
    return { hours: hoursOf(nums[0]), units: first(nums[1]), days: first(nums[2]), sports: first(nums[3]) };
  };
  // the report comes after «This week» (the week in review loads first, the report follows): wait until its numbers are there, never read an empty page
  await expect(page.locator('[data-woche-report] .kpis li b.num').first()).toBeVisible();
  const wo = await kpi(page.locator('[data-woche-report]'));
  // «Auswerten» counts movement, the big data set adds no ticks or units: the hand count above is the whole truth
  same('woche-stunden', 'Zeit in Bewegung dieser Woche', { 'Rohdaten (von Hand gezählt)': hoursShown(w.expect.mins), 'Auswerten › Woche': wo.hours });
  same('woche-einheiten', 'Einheiten dieser Woche', { 'Rohdaten (von Hand gezählt)': w.expect.units, 'Auswerten › Woche': wo.units });
  same('woche-tage', 'Trainingstage dieser Woche', { 'Rohdaten (von Hand gezählt)': w.expect.days, 'Auswerten › Woche': wo.days });
  same('woche-sportarten', 'Sportarten dieser Woche', { 'Rohdaten (von Hand gezählt)': w.expect.sports, 'Auswerten › Woche': wo.sports });

  await page.goto('./#/auswerten/sportjahr');
  await settle(page);
  const sj = await kpi(page.locator('[data-sj-totals]'));
  same('sportjahr-stunden', 'Zeit in Bewegung dieser Woche', { 'Auswerten › Woche': wo.hours, 'Auswerten › Sportjahr': sj.hours });
  same('sportjahr-einheiten', 'Einheiten dieser Woche', { 'Auswerten › Woche': wo.units, 'Auswerten › Sportjahr': sj.units });
  same('sportjahr-tage', 'Trainingstage dieser Woche', { 'Auswerten › Woche': wo.days, 'Auswerten › Sportjahr': sj.days });
  same('sportjahr-sportarten', 'Sportarten dieser Woche', { 'Auswerten › Woche': wo.sports, 'Auswerten › Sportjahr': sj.sports });
  // Heute and Auswerten count the same days (no meditation or other non-movement tick is in the week)
  if (!rideDays.size) same('heute-gegen-woche-tage', 'Tage dieser Woche', { 'Auswerten › Woche': wo.days, 'Heute «Diese Woche»': heuteDays });

  // the sports are named once each on both pages (no «Gym» twice, Noah 30.11.2026)
  const names = async (loc) => (await loc.allTextContents()).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  await expect(page.locator('[data-sj-sport] .nm').first()).toBeVisible();
  const sjNames = await names(page.locator('[data-sj-sport] .nm'));
  same('sportarten-doppelt-sportjahr', 'Sportarten im Sportjahr ohne Doppelte', { 'Namen': sjNames.join(', '), 'ohne Doppelte': [...new Set(sjNames)].join(', ') });
  await page.goto('./#/auswerten/woche');
  await settle(page);
  await expect(page.locator('[data-woche-legend] li').first()).toBeVisible(); // the report is read from the data, wait until it is there
  const legend = await names(page.locator('[data-woche-legend] li'));
  same('sportarten-doppelt-woche', 'Sportarten in Auswerten › Woche ohne Doppelte', { 'Namen': legend.join(', '), 'ohne Doppelte': [...new Set(legend)].join(', ') });
  same('sportarten-woche-gegen-sportjahr', 'Namen der Sportarten dieser Woche', { 'Auswerten › Sportjahr': [...new Set(sjNames)].sort().join(', '), 'Auswerten › Woche': [...new Set(legend)].sort().join(', ') });

  // ---- Velo-Kilometer des Monats: Rohdaten, Heute «Velo in diesem Monat», Velos «Dein Stand in Zahlen» (Kachel und Monatsbalken)
  const month = today.slice(0, 7);
  const tripKmMonth = trips.filter((r) => String(r.date ?? '').slice(0, 7) === month && String(r.date).slice(0, 10) <= today).reduce((s, r) => s + (Number(r.km) || 0), 0);
  const wantMonthKm = Math.round(w.expect.rideKmStrava + tripKmMonth); // Strava rides of this week fall in this month (the test day is mid-month)
  await page.goto('./#/');
  await settle(page);
  // wait until the tile has read its rides (Strava, the km book, the files): before that it shows a short 0 (the race of the night of 05.12.2026)
  await expect(page.locator('[data-section="month"][data-month-ready]')).toBeVisible();
  const monthTile = page.locator('[data-section="month"] .big b');
  await expect(monthTile).toBeVisible();
  const heuteMonth = first(await monthTile.textContent());
  await page.goto('./#/bikes');
  await settle(page);
  const stand = page.locator('[data-stand="velos"]');
  await expect(stand).toBeVisible();
  const standKm = first(await stand.locator('[data-stand-tile="0"] .num').textContent());
  same('monat-km', 'Velo-Kilometer dieses Monats', { 'Rohdaten (Strava + Fahrten)': wantMonthKm, 'Heute «Velo in diesem Monat»': heuteMonth, 'Velos «Dein Stand in Zahlen»': standKm });

  // ---- Haken: Haken-Verlauf, Zeile «Gym» (Tage mit einem Haken) gegen die Rohdaten (2 Haken an 2 Tagen; Strava und Uhr sind keine Haken).
  // Der Satz oben («An {a} der letzten {n} Tage …») zählt auch die Tage der Velotouren des Datensatzes mit; er muss mindestens die 2 Hakentage haben.
  await page.goto('./#/auswerten/woche');
  await settle(page);
  const hv = page.locator('[data-haken-verlauf]');
  await expect(hv.locator('[data-hv-sentence]')).toBeVisible();
  const hvDays = first(await hv.locator('[data-hv-sentence]').textContent());
  const gymDays = first(await hv.locator('[data-hv-act="gym"] .sum').textContent());
  same('haken-tage', 'Tage mit einem Haken (Gym)', { 'Rohdaten (2 Haken an 2 Tagen)': w.expect.ticks, 'Haken-Verlauf, Zeile «Gym»': gymDays });
  same('haken-satz', 'Tage mit einem Haken, Satz oben (mindestens die Hakentage)', { 'Satz hat mindestens die Hakentage': true, 'Haken-Verlauf, Satz oben ≥ Rohdaten': hvDays >= w.expect.ticks });

  // ---- Meilensteine: «Stunden in Bewegung» zählt nur Haken (100 Min = 1,7 h), Auswerten zählt auch Strava und die Uhr (6,6 h)
  await page.goto('./#/flow/milestones?act=cross');
  await settle(page);
  await expect(page.locator('[data-ms]').first()).toBeVisible(); // the cards are read from the data, wait until they are there
  const more = page.locator('button[data-ms-all]');
  if (await more.count()) await more.click(); // a phone shows the first cards, the rest after «Alle n zeigen»
  const hours = page.locator('[data-ms^="x.hours"] .v b').first();
  await expect(hours).toBeVisible();
  same('meilenstein-stunden', 'Stunden in Bewegung (dasselbe Jahr)', { 'Auswerten › Woche (Zeit in Bewegung, Haken + Strava + Uhr)': wo.hours, 'Meilensteine «Stunden in Bewegung»': first(await hours.textContent()) });

  expect(errors).toEqual([]);
});
