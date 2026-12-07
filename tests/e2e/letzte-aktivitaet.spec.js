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
    if (el) el.style.outline = '3px solid #e8590c';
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
  await expect(vals).toContainText('1:36');
  await expect(vals).toContainText('42.3 km');
  await expect(vals).toContainText('680');
  await expect(vals).toContainText('138');
  await expect(card.locator('[data-zones]')).toBeVisible();
  await expect(card).toContainText('Die meiste Zeit in Zone 2');
  // the time before: the same ride, the first of the earlier ones
  await expect(card.locator('[data-letzte-before]')).toContainText('Letztes Mal');
  // nothing was counted for this ride (no tick in the log): the card says no sentence of its own
  await expect(card.locator('[data-letzte-rueckmeldung]')).toHaveCount(0);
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
  await expect(card.locator('[data-letzte-values]')).toContainText('0:45');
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
  await expect(before).toContainText('0:45');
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
