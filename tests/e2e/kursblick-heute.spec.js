// Bereich: Kurse und Bezahlen
// «Kursblick» ruhiger Wochensatz auf Heute (Noah «5b» 19.12.2026, Thread «Kursblick mit ruhigem Wochensatz»): on a Saturday the day card
// carries the sentence of the week as one line, only from the prices kept on the device (Heute asks no price service); a tap opens
// Kursblick. On another day the line stays away. Invented prices (kursblick-data.js), German UI, phone and desktop.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { answer, FIXTURE, titelAnswer } from './kursblick-data.js';
import { putWall } from './wall-fixture.js';
import { goldChfKg } from '../../src/lib/kurse/rechnen.js';
import { gemeinsamesEnde } from '../../src/lib/kurse/woche.js';
import { wochenKette } from '../../src/lib/kurse/wochensatz.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z0-9]+$/, '');

async function start(page, context) {
  let kursAnfragen = 0;
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.route('https://packgen-three.vercel.app/api/lake?action=kurse*', (route) => {
    kursAnfragen++;
    const id = new URL(route.request().url()).searchParams.get('id');
    const body = FIXTURE[id] ? answer(id) : id?.startsWith('y:') ? titelAnswer(id) : null;
    return body ? route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) }) : route.fulfill({ status: 404, body: '{}' });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Kursblick once: it fetches the prices and keeps them on the device
  await page.goto('./#/kurse');
  await expect(page.locator('[data-wochensatz]')).toBeVisible();
  await expect(page.locator('[data-wochenblick] [data-woche-zeile="palladium"] [data-woche-pct]')).toBeVisible();
  return { errors, anfragen: () => kursAnfragen };
}

// the sentence the rules give for the kept invented prices
function erwartet() {
  const punkte = { smi: FIXTURE.smi.points, usdchf: FIXTURE.usdchf.points, gold: goldChfKg(FIXTURE.gold.points, FIXTURE.usdchf.points) };
  for (const id of ['y:SWDA.SW', 'y:SI=F', 'y:PL=F', 'y:PA=F']) punkte[id] = titelAnswer(id).points;
  return wochenKette(punkte, gemeinsamesEnde(punkte), 0)[0] ?? null;
}

test('Kursblick Wochensatz auf Heute: am Samstag eine Zeile in der Tageskarte, nur aus den gespeicherten Kursen, Tipp oeffnet Kursblick', async ({ page, context }) => {
  const { errors, anfragen } = await start(page, context);
  await page.clock.setFixedTime(new Date('2026-11-21T10:00:00+01:00')); // Saturday morning
  await page.goto('./#/');
  await putWall(page);
  const vorher = anfragen();
  const zeile = page.locator('[data-daycard] [data-kurs-woche-heute]');
  await expect(zeile).toBeVisible();
  const s = erwartet();
  expect(s).not.toBeNull();
  await expect(zeile).toHaveAttribute('data-art', s.art);
  if (s.name) await expect(zeile).toContainText(T(s.name));
  await expect(zeile).toContainText('Kursblick');
  expect(anfragen()).toBe(vorher); // Heute asked the price service nothing
  await zeile.click();
  await expect(page).toHaveURL(/#\/kurse$/);
  await expect(page.locator('[data-wochensatz]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Kursblick Wochensatz auf Heute: an einem anderen Tag keine Zeile', async ({ page, context }) => {
  const { errors } = await start(page, context);
  await page.clock.setFixedTime(new Date('2026-11-18T10:00:00+01:00')); // a Wednesday
  await page.goto('./#/');
  await putWall(page);
  await expect(page.locator('[data-daycard]')).toBeVisible();
  await expect(page.locator('[data-daycard] [data-clock]').first()).toBeVisible();
  await expect(page.locator('[data-kurs-woche-heute]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
