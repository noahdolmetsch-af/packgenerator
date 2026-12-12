// Bereich: Heute
// «Letzte Aktivität» ganz oben auf Heute (Noah 06.12.2026): the newest thing done, every sport, as a calm card with the way to all its evaluations and to the
// list of everything done (Training › Aktivitäten, also the sports that were only ticked). Fictional data only; everything outside the preview server is blocked.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';
import { P, ZONES, day, seedActivities } from './leistung-data.js';

const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name, sel = '[data-letzte]') => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // the new part gets its frame, like on every picture for Noah (Block 5)
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el) el.style.setProperty('outline', '3px solid #e8590c', 'important');
  }, sel);
  if (info.project.name === 'phone') {
    await page.screenshot({ path: `${SHOTS}/${name}-390.png`, fullPage: false });
    return;
  }
  // computer 1440×900 (the project size) and laptop 1440×800
  await page.screenshot({ path: `${SHOTS}/${name}-1440x900.png`, fullPage: false });
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.screenshot({ path: `${SHOTS}/${name}-1440x800.png`, fullPage: false });
  await page.setViewportSize({ width: 1440, height: 900 });
};

async function start(page, withTick = false, withWatch = false) {
  await page.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await seedActivities(page);
  await page.evaluate(
    ({ zones, tick, watch }) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['settings', 'flowLog', 'healthDays'], 'readwrite');
          for (const w of watch) tx.objectStore('healthDays').put(w);
          tx.objectStore('settings').put({ key: 'strava.zones', value: { hr: zones, at: new Date().toISOString() } });
          if (tick) tx.objectStore('flowLog').put(tick);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    {
      zones: ZONES,
      tick: withTick ? { id: 'test_gym_today', actId: 'gym', day: day(0), at: `${day(0)}T06:30:00.000Z`, n: 1, min: 45 } : null,
      watch: withWatch
        ? [
            { date: day(0), exercises: [{ type: 'WEIGHTS', name: 'Sport', start: '00:30', end: '01:22', min: 52, hr: 118 }], src: 'google', at: `${day(0)}T08:00:00Z` },
            { date: day(-4), exercises: [{ type: 'WEIGHTS', name: 'Sport', start: '18:00', end: '18:45', min: 45, hr: 112 }], src: 'google', at: `${day(-4)}T20:00:00Z` },
            { date: day(-2), exercises: [{ type: 'SPINNING', name: 'Spinning', start: '18:00', end: '18:40', min: 40, hr: 125 }], src: 'google', at: `${day(-2)}T20:00:00Z` },
          ]
        : [],
    },
  );
  await page.reload();
  await ready(page);
  await page.goto('./#/');
  await ready(page);
}

test('Heute: the last activity stands at the top, with its numbers, its zones and the way to all evaluations', async ({ page }, info) => {
  await start(page);
  const card = page.locator('[data-letzte]');
  await expect(card).toHaveAttribute('data-letzte-mode', 'card');
  await expect(card).toContainText('Letzte Aktivität');
  await expect(card).toContainText(`${P}Abendrunde Hügel`);
  await expect(card).toContainText('Gestern 17:05');
  const vals = card.locator('[data-letzte-values]');
  await expect(vals).toContainText('1 h 36');
  await expect(vals).toContainText('42.3 km');
  await expect(vals).toContainText('680');
  await expect(vals).toContainText('138');
  await expect(card.locator('[data-zones]')).toBeVisible();
  await expect(card).toContainText(/Max \d+ · Z2 \d+ Min \(\d+ %\)/);
  // the time before: the same ride, the first of the earlier ones
  await expect(card.locator('[data-letzte-before]')).toContainText('Letztes Mal');
  // nothing was counted for this ride (no tick in the log): the card says no sentence of its own
  // (Schritt 3: a record of the ride's own numbers may stand there, but no sentence about a tick: nothing was ticked)
  const own = card.locator('[data-letzte-rueckmeldung]');
  if (await own.count()) expect(['rekord', 'satz', 'neu']).toContain(await own.getAttribute('data-kind'));
  // it is the first block under the greeting (above «Frage des Moments» and «Heute abhaken»)
  expect(await card.evaluate((el) => el.previousElementSibling?.classList.contains('ghead'))).toBe(true);
  await shot(page, info, 'heute-karte');
  await expect(card.locator('[data-letzte-list]')).toHaveAttribute('href', '#/flow/training?view=list');
  await card.locator('[data-letzte-main]').click();
  await expect(page).toHaveURL(/#\/flow\/training\/a\/3001/);
  await expect(page.locator('[data-section="values"]')).toBeVisible();
});

test('Heute: «Nicht jetzt» puts the card away', async ({ page }) => {
  await start(page);
  await page.locator('[data-letzte] [data-nj="letzte"]').click();
  await page.locator('[data-letzte] [data-nj-today]').click();
  await expect(page.locator('[data-letzte]')).toHaveCount(0);
});

test('A sport that was only ticked is the last activity too, and the list holds it', async ({ page }, info) => {
  await start(page, true);
  const card = page.locator('[data-letzte]');
  await expect(card).toContainText('Gym');
  await expect(card).toContainText('Abgehakt');
  await expect(card.locator('[data-letzte-values]')).toContainText('45 min');
  await expect(card.locator('[data-zones]')).toHaveCount(0);
  await shot(page, info, 'heute-abgehakt');
  await card.locator('[data-letzte-main]').click();
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=test_gym_today/);
  await page.goto('./#/flow/training?view=list');
  const row = page.locator('[data-activity="test_gym_today"]');
  await expect(row).toContainText('Gym');
  await expect(row).toContainText('Abgehakt');
  await expect(row).toHaveAttribute('href', '#/flow/geschafft?e=test_gym_today');
  // the Strava rides stand in the same list
  await expect(page.locator('[data-activity="3001"]')).toBeVisible();
  await expect(page.locator('[data-activity="3900"]')).toBeVisible();
  await shot(page, info, 'liste', '[data-section="activities"]');
});

test('Heute: a workout of the watch shows «Letztes Mal» with the workout of the same kind before', async ({ page }, info) => {
  await start(page, false, true);
  const card = page.locator('[data-letzte]');
  await expect(card).toHaveAttribute('data-letzte-mode', 'card');
  await expect(card).toContainText('Von deiner Fitbit-Uhr');
  // the Gym of today next to the Gym of four days ago (0:45, pulse 112); the Spinning in between is no Gym
  const before = card.locator('[data-letzte-before]');
  await expect(before).toContainText('Letztes Mal');
  await expect(before).toContainText('45 min');
  await expect(before).toContainText('Ø 112');
  await shot(page, info, 'heute-uhr-letztes-mal');
});

// «Eine ruhige Rückmeldung pro Ereignis» (Noah «1a 2a» 07.12.2026): a ride that Strava counted by itself says the same sentence as a tick by hand
test('Heute: a Strava ride that counted by itself gets one sentence on the card', async ({ page }, info) => {
  await start(page);
  await page.evaluate(
    ({ ticks }) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['flowLog'], 'readwrite');
          for (const t of ticks) tx.objectStore('flowLog').put(t);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    {
      ticks: [
        { id: 'test_bike_m3', actId: 'bike', day: day(-3), at: `${day(-3)}T16:00:00.000Z`, n: 1, min: 60 },
        { id: 'test_bike_m2', actId: 'bike', day: day(-2), at: `${day(-2)}T16:00:00.000Z`, n: 1, min: 60 },
        { id: 'fl-strava-3001', actId: 'bike', day: day(-1), at: `${day(-1)}T16:05:00.000Z`, n: 1, min: 96, via: 'strava', stravaId: '3001' },
      ],
    },
  );
  await page.reload();
  await ready(page);
  const card = page.locator('[data-letzte]');
  const line = card.locator('[data-letzte-rueckmeldung]');
  await expect(line).toHaveCount(1);
  await expect(line).toContainText('3. Tag in Folge');
  await expect(line).toHaveAttribute('data-kind', 'serie');
  // the line stands in the card, once, between the numbers and the zones
  if (SHOTS) {
    // «Vorher» for the pictures: the same day without the new line (hidden), then the day with it, the new part framed
    const hide = await page.addStyleTag({ content: '[data-letzte-rueckmeldung]{display:none}' });
    await shot(page, info, 'heute-vorher', '[data-nothing]');
    await hide.evaluate((el) => el.remove());
  }
  await shot(page, info, 'heute-rueckmeldung', '[data-letzte-rueckmeldung]');
});

/** Raw rows into the app's tables (fictional; the curve lives in db.meta like the page of a workout keeps it). */
const putRows = (page, rows) =>
  page.evaluate(
    (rows) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(Object.keys(rows), 'readwrite');
          for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    rows,
  );
const CURVE = (min) => ({ curve: Array.from({ length: 14 }, (_, i) => [Math.round(((i + 0.5) * min) / 14 * 10) / 10, 110 + (i % 5) * 12 + (i > 8 ? 10 : 0)]), stepS: Math.round((min * 60) / 14), n: 400, avg: 138, max: 172 });

test('Heute: a workout of the watch shows its pulse, the time in the zones and a small curve (Noah 07.12.2026 «1a»)', async ({ page }, info) => {
  await start(page, false, true);
  await putRows(page, { meta: [{ key: `watch.curve.${day(0)}|00:30|WEIGHTS`, ...CURVE(52), at: new Date().toISOString() }] });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-letzte]');
  await expect(card).toContainText('Von deiner Fitbit-Uhr');
  const puls = card.locator('[data-letzte-uhrpuls]');
  await expect(puls.locator('[data-zones]')).toBeVisible();
  await expect(puls).toContainText(/Max \d+ · Z2 \d+ Min \(\d+ %\)/);
  await expect(puls).not.toContainText('Puls von der Uhr'); // it is the watch's own workout: no extra word
  await expect(puls.locator('[data-letzte-kurve]')).toBeVisible();
  // the chart has a scale and a readout; a tap on the curve says the exact value (Noah 07.12.2026 «anklickbar … Werte ableiten»)
  const wert = puls.locator('[data-letzte-wert]');
  await expect(wert).toContainText('Max 172');
  await puls.locator('[data-letzte-kurve] .plot').click({ position: { x: 120, y: 30 } });
  await expect(wert).toContainText('Minute');
  await expect(wert).toContainText('Puls');
  await expect(wert).toContainText('Zone');
  await expect(puls.locator('[data-letzte-zonen]')).toContainText('Min');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await shot(page, info, 'heute-uhr-puls');
});

test('Heute: a Strava ride without a pulse takes the pulse of the watch that recorded the same session, said in one small line (Noah 07.12.2026 «4a»)', async ({ page }, info) => {
  await start(page);
  await putRows(page, {
    activities: [{ id: 'test_zw1', day: day(0), time: '23:00', start: `${day(0)}T22:00:00Z`, name: `${P}Zwift fiction`, type: 'VirtualRide', kind: 'bike', km: 0, hm: 0, movingS: 2400, elapsedS: 2400, hrAvg: null, hist: null, device: '', commute: false, trainer: true }],
    healthDays: [{ date: day(0), exercises: [{ type: 'SPINNING', name: 'Spinning', start: '23:01', end: '23:41', min: 40, hr: 138 }], src: 'google', at: `${day(0)}T22:50:00Z` }],
    meta: [{ key: `watch.curve.${day(0)}|23:01|SPINNING`, ...CURVE(40), at: new Date().toISOString() }],
  });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-letzte]');
  await expect(card).toContainText(`${P}Zwift fiction`);
  const puls = card.locator('[data-letzte-uhrpuls]');
  await expect(puls.locator('[data-zones]')).toBeVisible();
  await expect(puls).toContainText('Puls: Fitbit');
  await shot(page, info, 'heute-strava-uhr-puls');
});

test('Heute: one pulse source per workout, the strap of the bike computer counts, and a Strava pulse with values far too high gives way to the watch (Noah 08.12.2026)', async ({ page }, info) => {
  await start(page);
  const hist = (o) => ({ ...o });
  const ride = (id, d, device, h) => ({ id, day: d, time: '23:00', start: `${d}T22:00:00Z`, name: `${P}Zwift fiction`, type: 'Ride', kind: 'bike', km: 40, hm: 300, movingS: 2400, elapsedS: 2400, hrAvg: 140, hrMax: 172, hist: hist(h), device, commute: false, trainer: false });
  // a good pulse from a bike computer with a chest strap: «Puls: Brustgurt», nothing from the watch is mixed in
  await putRows(page, { activities: [ride('test_gurt', day(0), 'Garmin Edge 1040', { 100: 600, 120: 900, 140: 600, 160: 300 })] });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-letzte]');
  await expect(card).toContainText(`${P}Zwift fiction`);
  await expect(card).toContainText('Puls: Brustgurt');
  await expect(card.locator('[data-letzte-uhrpuls]')).toHaveCount(0);
  // the same ride with values far above the maximum pulse, and the watch recorded it: the watch pulse stands in, with the reason
  await putRows(page, {
    activities: [ride('test_gurt', day(0), 'Garmin Edge 1040', { 100: 100, 215: 1500, 230: 800 })],
    healthDays: [{ date: day(0), exercises: [{ type: 'BIKING', name: 'Radfahren', start: '23:01', end: '23:41', min: 40, hr: 138 }], src: 'google', at: `${day(0)}T22:50:00Z` }],
    meta: [{ key: `watch.curve.${day(0)}|23:01|BIKING`, ...CURVE(40), at: new Date().toISOString() }],
  });
  await page.reload();
  await ready(page);
  const puls = page.locator('[data-letzte] [data-letzte-uhrpuls]');
  await expect(puls).toContainText('Puls: Fitbit');
  await expect(puls).toContainText('zu hohe Werte');
  await shot(page, info, 'heute-pulsquelle');
});

test('Heute: an indoor run that only the watch recorded shows its distance, its pulse zones and its curve (Noah 07.12.2026)', async ({ page }, info) => {
  await start(page);
  await putRows(page, {
    healthDays: [{ date: day(0), exercises: [{ type: 'TREADMILL', name: 'Laufband', start: '02:00', end: '02:11', min: 11, km: 1.88, hr: 150 }], src: 'google', at: `${day(0)}T09:00:00Z` }],
    meta: [{ key: `watch.curve.${day(0)}|02:00|TREADMILL`, ...CURVE(11), at: new Date().toISOString() }],
  });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-letzte]');
  await expect(card).toContainText('Von deiner Fitbit-Uhr');
  await expect(card).toContainText('1.88 km');
  await expect(card.locator('[data-letzte-uhrpuls] [data-zones]')).toBeVisible();
  await expect(card.locator('[data-letzte-uhrpuls] [data-letzte-kurve]')).toBeVisible();
  await card.locator('[data-letzte-kurve] .plot').click({ position: { x: 150, y: 40 } });
  await expect(card.locator('[data-letzte-wert]')).toContainText('Minute');
  await shot(page, info, 'heute-indoor-lauf');
});

// «Fast geschafft» (Noah «3a» 07.12.2026): the hours goal of the week is nearly reached with today's activity: the card says so, from the goals of «Ziele im Blick»
test('Heute: the card says «Fast geschafft» when today brought the goal of the week near', async ({ page }, info) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await page.evaluate(
    ({ today }) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['settings', 'flowLog'], 'readwrite');
          // 75 minutes of goal, 60 minutes ticked today: 80 % of the goal of the week
          tx.objectStore('settings').put({ key: 'training.goal', value: { name: 'Test', hours: 1.25 } });
          tx.objectStore('flowLog').put({ id: 'test_bike_today', actId: 'bike', day: today, at: `${today}T06:30:00.000Z`, n: 1, min: 60 });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    { today: day(0) },
  );
  await page.reload();
  await ready(page);
  const line = page.locator('[data-letzte-rueckmeldung]');
  await expect(line).toHaveAttribute('data-kind', 'fast');
  await expect(line).toContainText('Fast geschafft');
  await expect(line.locator('[data-letzte-rueckmeldung-link]')).toHaveAttribute('href', /#\/flow\//);
  await shot(page, info, 'heute-fast-geschafft', '[data-letzte-rueckmeldung]');
});

test('Activity page: a long ride shows the rise of the pulse towards the end in one quiet line (Noah 08.12.2026 «Daten 1a»)', async ({ page }) => {
  await start(page);
  await page.goto('./#/flow/training/a/3001');
  await ready(page);
  // 3001 has two equally hard halves of 48 minutes: Ø 134 then Ø 140
  await expect(page.locator('[data-fakt="anstieg"]')).toContainText('Der Puls stieg gegen Ende um 4 % (Ø 134 → 140)');
});

test('Heute: the card says a calm sentence about the own numbers, and the switch in Bedienung turns it off', async ({ page }, info) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  // six earlier rides of 25 to 35 km, today a ride of 71.4 km: the longest distance of the window
  const rides = [-3, -9, -16, -23, -30, -40].map((n, i) => ({ id: `s${i}`, day: day(n), time: '17:00', start: `${day(n)}T16:00:00Z`, name: 'Feierabendrunde', type: 'Ride', kind: 'bike', km: 25 + i * 2, hm: 300, movingS: 5400, elapsedS: 5600, commute: false, trainer: false }));
  rides.push({ id: 's-today', day: day(0), time: '07:30', start: `${day(0)}T06:30:00Z`, name: 'Grosse Runde', type: 'Ride', kind: 'bike', km: 71.4, hm: 300, movingS: 5400, elapsedS: 5600, commute: false, trainer: false });
  await page.evaluate(
    (recs) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['activities'], 'readwrite');
          for (const x of recs) tx.objectStore('activities').put(x);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    rides,
  );
  await page.reload();
  await ready(page);
  const line = page.locator('[data-letzte-rueckmeldung]');
  await expect(line).toHaveAttribute('data-kind', 'rekord');
  await expect(line).toContainText(/71[.,]4/);
  await shot(page, info, 'heute-satz', '[data-letzte-rueckmeldung]');
  // the switch is device-only (localStorage): off, no sentence
  await page.evaluate(() => localStorage.setItem('ops.saetze', '0'));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-letzte]').first()).toBeVisible();
  await expect(line).toHaveCount(0);
});

test('Heute: «Neu für dich» says once that the usual range of the sport is known, stays for this activity and is gone for the next', async ({ page }, info) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  const rec = (id, n, time, km) => ({ id, day: day(n), time, start: `${day(n)}T${time}:00Z`, name: 'Feierabendrunde', type: 'Ride', kind: 'bike', km, hm: 300, movingS: 5400 + (n % 5) * 60, hrAvg: 128 + (n % 7), elapsedS: 5600, commute: false, trainer: false });
  const put = (recs) =>
    page.evaluate(
      (list) =>
        new Promise((ok, bad) => {
          const r = indexedDB.open('pack-generator');
          r.onsuccess = () => {
            const tx = r.result.transaction(['activities'], 'readwrite');
            for (const x of list) tx.objectStore('activities').put(x);
            tx.oncomplete = () => (r.result.close(), ok());
            tx.onerror = () => bad(tx.error);
          };
        }),
      recs,
    );
  // eight earlier rides (25 to 40 km), today a ride that is no record: nine activities in the last 12 months
  const earlier = [-3, -9, -16, -23, -30, -40, -50, -60].map((n, i) => rec(`nb${i}`, n, '17:00', 25 + ((i * 5) % 16)));
  await put([...earlier, rec('nb-today', 0, '07:30', 30)]);
  await page.reload();
  await ready(page);
  const line = page.locator('[data-letzte-rueckmeldung]');
  await expect(line).toHaveAttribute('data-kind', 'neu');
  await expect(line).toContainText('Beim Velo weiss die App jetzt, was bei dir üblich ist');
  await expect(line.locator('[data-letzte-rueckmeldung-link]')).toHaveAttribute('href', '#/auswerten/sportjahr/bike');
  await shot(page, info, 'heute-neu-fuer-dich', '[data-letzte-rueckmeldung]');
  // it stays for this activity after a reload (the device remembers it)
  await page.reload();
  await ready(page);
  await expect(line).toHaveAttribute('data-kind', 'neu');
  // the next activity does not say it again
  await put([rec('nb-next', 0, '09:00', 31)]);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-letzte]').first()).toBeVisible();
  await expect(page.locator('[data-letzte-rueckmeldung][data-kind="neu"]')).toHaveCount(0);
});
