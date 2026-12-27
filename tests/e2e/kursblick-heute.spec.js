// Bereich: Kurse und Bezahlen
// «Kursblick» ruhiger Wochensatz auf Heute (Noah «5b» 19.12.2026, Thread «Kursblick mit ruhigem Wochensatz»): on a Saturday the day card
// carries the sentence of the week as one line, only from the prices kept on the device (Heute asks no price service); a tap opens
// Kursblick. On another day the line stays away. Invented prices (kursblick-data.js), German UI, phone and desktop.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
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

// «5d» 27.12.2026: one line on Heute for the portfolio, only when it moved 2 % or more at the last close
// the invented series are calm (never 2 % in a day): this symbol answers with a last close that fell 5 %
const SPRUNG = 'BEW.SW';
const sprungAntwort = () => {
  const a = titelAnswer(`y:${SPRUNG}`);
  const p = a.points.map((x) => [...x]);
  p[p.length - 1][1] = Math.round(p[p.length - 2][1] * 0.95 * 100) / 100;
  return { ...a, points: p, last: { day: p[p.length - 1][0], close: p[p.length - 1][1] } };
};
const bewegung = (sym) => {
  const p = (sym === SPRUNG ? sprungAntwort() : titelAnswer(`y:${sym}`)).points;
  return (p[p.length - 1][1] / p[p.length - 2][1] - 1) * 100;
};
const RUHIG = 'ZZ1.SW';
async function depotMit(page, sym) {
  await page.evaluate((s) => new Promise((ok) => {
    const rq = indexedDB.open('pack-generator');
    rq.onsuccess = () => {
      const tx = rq.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'kurse.journal', value: { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: [{ id: 'k1', art: 'kauf', titel: s, tag: '2026-11-02', menge: 10, preis: 50, gebuehr: 0 }] }] } });
      tx.oncomplete = () => { rq.result.close(); ok(); };
    };
  }), sym);
  await page.goto('./#/kurse/anlagen/depot'); // Kursblick fetches the prices of the title and keeps them on the device
  await expect(page.locator('[data-positionen] [data-position]')).toHaveCount(1);
}

test('Kursblick Depot auf Heute: eine Zeile nur bei klarer Bewegung, nur aus den gespeicherten Kursen, Tipp oeffnet das Depot', async ({ page, context }, info) => {
  const sym = SPRUNG;
  expect(Math.abs(bewegung(sym))).toBeGreaterThanOrEqual(2);
  const { errors, anfragen } = await start(page, context);
  await context.route(/action=kurse&id=y%3A?BEW\.SW|action=kurse&id=y:BEW\.SW/, (route) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(sprungAntwort()) }));
  await depotMit(page, sym);
  await page.clock.setFixedTime(new Date('2026-11-20T18:00:00+01:00')); // Friday evening: the close of that day is the last one
  await page.goto('./#/');
  await putWall(page);
  const vorher = anfragen();
  const zeile = page.locator('[data-daycard] [data-kurs-depot-heute]');
  await expect(zeile).toBeVisible();
  await expect(zeile).toHaveAttribute('data-art', bewegung(sym) > 0 ? 'hoch' : 'tief');
  await expect(zeile).toContainText(bewegung(sym) > 0 ? 'zugelegt' : 'nachgegeben');
  expect(anfragen()).toBe(vorher); // Heute asked the price service nothing
  if (process.env.KURS_SHOTS) {
    // pictures for the pull request: KURS_SHOTS=<folder>
    mkdirSync(process.env.KURS_SHOTS, { recursive: true });
    await zeile.evaluate((el) => { el.style.outline = '3px solid #e8590c'; el.style.outlineOffset = '3px'; el.scrollIntoView({ block: 'center' }); });
    await page.screenshot({ path: `${process.env.KURS_SHOTS}/kursblick-heute-${info.project.name === 'desktop' ? '1440' : '390'}.png` });
  }
  await zeile.click();
  await expect(page).toHaveURL(/#\/kurse\/anlagen\/depot$/);
  expect(errors).toEqual([]);
});

test('Kursblick Depot auf Heute: an einem ruhigen Tag keine Zeile', async ({ page, context }) => {
  const sym = RUHIG;
  expect(Math.abs(bewegung(sym))).toBeLessThan(2);
  const { errors } = await start(page, context);
  await depotMit(page, sym);
  await page.clock.setFixedTime(new Date('2026-11-20T18:00:00+01:00'));
  await page.goto('./#/');
  await putWall(page);
  await expect(page.locator('[data-daycard] [data-clock]').first()).toBeVisible();
  await expect(page.locator('[data-kurs-depot-heute]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
