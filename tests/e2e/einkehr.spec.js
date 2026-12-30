// Bereich: Touren
// «Tourenvorschläge, eine Tour» (Noah 06.12.2026): der Link zur Originalroute, «Passt die Tour zu mir?» und «Eine Einkehr unterwegs» mit kurzer
// und langer Variante. Overpass wird nachgebaut (erfundene Orte auf der Linie einer echten Vorschlags-Tour); nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { daysOf } from '../../src/lib/vorschlaege/tage.js';
import { fileURLToPath } from 'node:url';
import { ready, importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const TOUR = FIRST200.find((x) => x.km >= 25 && x.km <= 60 && x.line.length > 40 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];

test('Tour page: link to the original, does it fit me, a stop on the way with a short variant', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  let asked = 0;
  const pieces = new Set();
  await context.route(/overpass/, (r) => {
    // the technique strip asks the same servers for the ground of the tour: only the question for the places counts here
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    asked++;
    pieces.add(r.request().postData()); // the places are asked in pieces of about 15 km (Noah 20.12.2026): every piece once
    const [a, b] = [at(0.5), at(0.25)];
    return r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ elements: [
        { type: 'node', id: 11, lat: a[0], lon: a[1], tags: { amenity: 'restaurant', name: 'Gasthaus Fiktiv', opening_hours: 'Mo-Su 09:00-18:00', phone: '+41 71 000 00 00' } },
        { type: 'node', id: 12, lat: b[0], lon: b[1], tags: { amenity: 'cafe', name: 'Café Beispiel' } },
      ] }),
    });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await expect(page.locator('[data-page="vorschlaege"] h1')).toContainText(TOUR.title.split(' ')[0]);

  // the link to the original: under the map (always) and as a button on a computer; a new tab, the route page of the source
  const original = page.locator('[data-vs-original-line]');
  await expect(original).toHaveAttribute('href', new RegExp(`/route-${TOUR.route}$`));
  await expect(original).toHaveAttribute('target', '_blank');
  await expect(original).toHaveAttribute('rel', /noopener/);
  if (await page.locator('[data-vs-original]').count()) await expect(page.locator('[data-vs-original]')).toHaveAttribute('href', await original.getAttribute('href'));

  // «Does the tour fit me?»: one card with the verdict, no rides here so it says what is missing (with the way to connect them), and the reasons
  const fit = page.locator('[data-vs-fit]');
  await expect(fit.locator('h2')).toHaveText(T('Does the tour fit me?'));
  await expect(fit.locator('[data-vs-fit-none]')).toBeVisible();
  await expect(fit.locator('[data-vs-fit-connect]')).toHaveAttribute('href', '#/me/connections');
  expect(await fit.locator('ul > li').count()).toBeGreaterThan(0);

  // «A stop on the way»: the two places of the fake server, by km, with hours and phone; the map shows them
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(2);
  const names = await ek.locator('[data-vs-ek-stop] b').allInnerTexts();
  expect(names).toEqual(['Café Beispiel', 'Gasthaus Fiktiv']);
  // open or closed when you get there: Gasthaus is open every day 09:00-18:00 (the start is tomorrow 09:00 without a forecast), the café has no hours
  await expect(ek.locator('[data-vs-ek-stop]').nth(1).locator('[data-vs-ek-state]')).toHaveAttribute('data-vs-ek-state', 'open');
  await expect(ek.locator('[data-vs-ek-stop]').nth(1)).toContainText('09:00-18:00');
  await expect(ek.locator('[data-vs-ek-stop]').nth(0).locator('[data-vs-ek-state]')).toHaveAttribute('data-vs-ek-state', 'unknown');
  await expect(ek.locator('[data-vs-ek-check]')).toHaveCount(2);
  // a start so early that the Gasthaus is still closed: it says so, and the summary counts it
  await ek.locator('[data-vs-ek-when] > summary').click(); // the start is one line: the days and the time come on a tap
  await ek.locator('[data-vs-ek-time]').fill('05:00');
  await expect(ek.locator('[data-vs-ek-stop]').nth(1).locator('[data-vs-ek-state]')).toHaveAttribute('data-vs-ek-state', 'closed');
  await expect(ek.locator('[data-vs-ek-open-sum]')).toContainText(T('{open} open, {closed} closed when you get there.').replace('{open}', '0').replace('{closed}', '1'));
  await ek.locator('[data-vs-ek-time]').fill('09:00');
  await expect(ek.locator('[data-vs-ek-stop]').nth(1).locator('[data-vs-ek-state]')).toHaveAttribute('data-vs-ek-state', 'open');
  await expect(ek.locator('a[href^="tel:"]')).toHaveCount(1);
  await expect(page.locator('[data-map-spot^="node/"]')).toHaveCount(2);
  expect(asked).toBe(pieces.size);
  expect(asked).toBeGreaterThan(0);
  const askedFirst = asked;

  // two ways: the short one turns round at the stop in the middle
  await expect(ek.locator('[data-vs-ek-variant]')).toHaveCount(2);
  await expect(ek.locator('[data-vs-ek-variant="short"]')).toContainText('Café Beispiel'); // the farthest stop that makes it clearly shorter than the tour
  await expect(ek.locator('[data-vs-ek-variant="long"]')).toContainText(`${TOUR.km}`.replace('.', ','));
  const [dl] = await Promise.all([page.waitForEvent('download'), ek.locator('[data-vs-ek-gpx="short"]').click()]);
  expect(dl.suggestedFilename()).toMatch(/\.gpx$/);

  // asked once: after a reload the kept answer is shown without a new question
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-vs-einkehr] [data-vs-ek-stop]')).toHaveCount(2);
  expect(asked).toBe(pieces.size); // no new question after the reload
  expect(asked).toBe(askedFirst);
  expect(errors).toEqual([]);
  await page.screenshot({ path: info.outputPath('einkehr.png'), fullPage: true });
});

test('Tour page: without internet only the huts of the app, with a way to search again', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  await expect(ek.locator('[data-vs-ek-retry]')).toBeVisible();
  await expect(ek).toContainText(T('No internet: only the huts of the app are shown.'));
  // either a hut of the list lies at the tour, or it says that no place is known and that food and water are needed
  await expect(ek.locator('[data-vs-ek-stop], [data-vs-ek-none]').first()).toBeVisible();
});

// Noah 06.12.2026 «1-4»: the short variant as a trip of its own, the stops and the word about food and water in its note
test('Tour page: plan the short variant as a trip, the note carries the stops', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const b = at(0.25);
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [{ type: 'node', id: 12, lat: b[0], lon: b[1], tags: { amenity: 'cafe', name: 'Café Beispiel' } }] }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await page.locator('[data-vs-ek-plan]').click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('input').first()).toHaveValue(new RegExp('Café Beispiel'));
  await sheet.getByRole('button', { name: T('Create the trip') }).click();
  await expect(page).toHaveURL(/#\/pack/);
  const trip = await page.evaluate(
    () =>
      new Promise((res, rej) => {
        const open = indexedDB.open('pack-generator');
        open.onerror = rej;
        open.onsuccess = () => {
          const all = open.result.transaction('trips').objectStore('trips').getAll();
          all.onsuccess = () => res(all.result.find((x) => x.fromVariant === 'short') ?? null);
        };
      }),
  );
  expect(trip).not.toBe(null);
  expect(trip.fromTour).toBe(TOUR.id);
  expect(trip.note).toContain(T('Stops on the way: {list}.').replace('{list}', '').trim().slice(0, 12));
  expect(trip.note).toContain('Café Beispiel');
  expect(trip.route.km).toBeLessThan(TOUR.km);
  expect(errors).toEqual([]);
});

// Noah 06.12.2026 «übernachtungsmöglichkeiten (start/ziel oder bei mehrtägigen touren)»: a tour of several days asks at once and lists the places by stage end
const STAGES = [...FIRST200, ...MORE];
// Klicktest Tour-Reise 2.6 (Noah 21.12.2026): «Wo schlafen» zeigt sich nur bei Touren von mindestens zwei Tagen (oder über 8 Stunden)
// a day of more than 8 hours at the standard pace (16 km/h, 600 m/h climbing) also gets the card, but waits for a tap
const DAYLONG = FIRST200.find((x) => !x.days && x.line?.length > 40 && x.km / 16 + x.up / 600 > 8.5);
const MULTI = daysOf(STAGES).find((x) => x.days >= 2 && x.cuts?.length && x.line.length > 40);
test('Tour page: where to sleep at the start, at the stage ends and at the end', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  const lineAt = (f) => MULTI.line[Math.round((MULTI.line.length - 1) * f)];
  await context.route(/overpass/, (r) => {
    const body = r.request().postData() ?? '';
    if (!body.includes('camp_site')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const els = [[0, 'hotel', 'Hotel Start'], [MULTI.cuts[0] / MULTI.km, 'guest_house', 'Gasthaus Etappe'], [1, 'camp_site', 'Camping Ziel']].map(([f, k, n], i) => ({ type: 'node', id: 50 + i, lat: lineAt(f)[0], lon: lineAt(f)[1], tags: { tourism: k, name: n, phone: '+41 71 000 00 0' + i } }));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${MULTI.id}`);
  await ready(page);
  const stay = page.locator('[data-vs-stay]');
  await expect(stay.locator('h2')).toHaveText(T('Where to sleep'));
  await expect(stay.locator('[data-vs-stay-place="start"] [data-vs-stay-item]').first()).toContainText('Hotel Start');
  await expect(stay.locator('[data-vs-stay-place="stage-1"] [data-vs-stay-item]').first()).toContainText('Gasthaus Etappe');
  await expect(stay.locator('[data-vs-stay-place="end"] [data-vs-stay-item]').first()).toContainText('Camping Ziel');
  await expect(stay.locator('[data-vs-stay-place="start"] a[href^="https://www.booking.com/"]').first()).toBeVisible();
  await expect(stay.locator('a[href^="tel:"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

// Noah 06.12.2026 «1, 2 und 5» (Wo schlafen): the kind chips, «More», the way beside the route, «Search up to 10 km»
test('Tour page: where to sleep with chips for the kind, more places, the way to the route and a wider search', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  const p0 = MULTI.line[0];
  const around = [];
  await context.route(/overpass/, (r) => {
    const body = decodeURIComponent(r.request().postData() ?? '');
    if (!body.includes('camp_site')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const wide = body.includes('around:10000');
    around.push(wide ? 'wide' : 'near');
    const els = [];
    for (let i = 0; i < 7; i++) els.push({ type: 'node', id: 100 + i, lat: p0[0] + i * 0.0006, lon: p0[1], tags: { tourism: 'hotel', name: `Hotel Nummer ${i + 1}` } });
    els.push({ type: 'node', id: 200, lat: p0[0] + 0.0003, lon: p0[1], tags: { tourism: 'camp_site', name: 'Camping Fiktiv', opening_hours: 'Jun-Sep' } });
    els.push({ type: 'node', id: 201, lat: p0[0] + 0.0004, lon: p0[1] + 0.02, tags: { tourism: 'wilderness_hut', name: 'Biwak Fiktiv', ele: '2400' } });
    if (wide) els.push({ type: 'node', id: 300, lat: p0[0] + 0.07, lon: p0[1], tags: { tourism: 'camp_site', name: 'Camping Weit' } });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${MULTI.id}`);
  await ready(page);
  const start = page.locator('[data-vs-stay-place="start"]');
  await expect(start.locator('[data-vs-stay-item]')).toHaveCount(5);
  // more: five further, one by one
  await start.locator('[data-vs-stay-more]').click();
  await expect(start.locator('[data-vs-stay-item]')).toHaveCount(9);
  // the chips: camping only
  await expect(page.locator('[data-vs-stay-kind="camp"]')).toBeVisible();
  await page.locator('[data-vs-stay-kind="camp"]').click();
  await expect(start.locator('[data-vs-stay-item]')).toHaveCount(1);
  await expect(start.locator('[data-vs-stay-item]').first()).toContainText('Camping Fiktiv');
  // the way to the route is told, a place 1.5 km aside says how long the detour is
  await expect(start.locator('[data-vs-stay-item]').first()).toContainText(/direkt an der Strecke|m neben der Strecke/);
  await page.locator('[data-vs-stay-kind="bivouac"]').click();
  await expect(start.locator('[data-vs-stay-item]').first()).toContainText('Biwak Fiktiv');
  await expect(start.locator('[data-vs-stay-item]').first()).toContainText(/Umweg/);
  // a wider search asks again with the larger radius and finds the far camp site
  await page.locator('[data-vs-stay-kind="camp"]').click();
  await page.locator('[data-vs-stay-wide]').click();
  await expect(start.locator('[data-vs-stay-item]', { hasText: 'Camping Weit' })).toBeVisible();
  expect(around).toEqual(['near', 'wide']);
  expect(errors).toEqual([]);
});

// Noah 06.12.2026 «5»: choosing Camping in «Where to sleep» makes «Bivouac + tent» the night of the trip; the trip then knows it
test('Tour page: Camping chip, plan the tour, the night of the trip is Bivouac + tent', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  const p0 = MULTI.line[0];
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('camp_site')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const els = [{ type: 'node', id: 1, lat: p0[0], lon: p0[1], tags: { tourism: 'hotel', name: 'Hotel Start' } }, { type: 'node', id: 2, lat: p0[0] + 0.0004, lon: p0[1], tags: { tourism: 'camp_site', name: 'Camping Start' } }];
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${MULTI.id}`);
  await ready(page);
  await page.locator('[data-vs-stay-kind="camp"]').click();
  await page.locator('[data-vs-plan]:visible').first().click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  // the form starts with the night that matches the chip
  await expect(sheet.getByRole('radio', { name: T('Bivouac + tent') })).toHaveAttribute('aria-checked', 'true');
  await sheet.getByRole('button', { name: T('Create the trip') }).click();
  await expect(page).toHaveURL(/#\/pack/);
  const trip = await page.evaluate(
    () =>
      new Promise((res, rej) => {
        const open = indexedDB.open('pack-generator');
        open.onerror = rej;
        open.onsuccess = () => {
          const all = open.result.transaction('trips').objectStore('trips').getAll();
          all.onsuccess = () => res(all.result.find((x) => x.fromTour) ?? null);
        };
      }),
  );
  expect(trip).not.toBe(null);
  expect(trip.overnight).toBe('outdoor');
  expect(trip.tent).toBe(true);
  expect(errors).toEqual([]);
});

test('Tour page: a long day tour waits for a tap before it looks for a place to sleep', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  let asked = 0;
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.route(/overpass/, (r) => {
    if ((r.request().postData() ?? '').includes('camp_site')) asked++;
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
  });
  await page.goto(`./#/trips/vorschlaege/${DAYLONG.id}`);
  await ready(page);
  await expect(page.locator('[data-vs-stay-go]')).toBeVisible();
  expect(asked).toBe(0);
  await page.locator('[data-vs-stay-go]').click();
  await expect(page.locator('[data-vs-stay-none]').first()).toBeVisible();
  expect(asked).toBe(1);
});

// Noah «1b 2a» 06.12.2026: Läden und Brunnen kommen dazu (Art-Chips), und beim Planen gehen die Orte in die gemeinsame Stelle der Tour
test('Tour page: shops and fountains as kinds, and the places go to the shared place of the trip', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    const p = (f) => at(f);
    return r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ elements: [
        { type: 'node', id: 21, lat: p(0.5)[0], lon: p(0.5)[1], tags: { amenity: 'restaurant', name: 'Gasthaus Fiktiv', opening_hours: 'Sa,Su 10:00-16:00' } },
        { type: 'node', id: 22, lat: p(0.25)[0], lon: p(0.25)[1], tags: { amenity: 'cafe', name: 'Café Beispiel' } },
        { type: 'node', id: 23, lat: p(0.1)[0], lon: p(0.1)[1], tags: { shop: 'bakery', name: 'Bäckerei Fiktiv' } },
        { type: 'node', id: 24, lat: p(0.15)[0], lon: p(0.15)[1], tags: { amenity: 'drinking_water' } },
        { type: 'node', id: 25, lat: p(0.6)[0], lon: p(0.6)[1], tags: { amenity: 'drinking_water' } },
      ] }),
    });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const ek = page.locator('[data-vs-einkehr]');
  // «To eat» shows restaurant, café and bakery, no fountain; the count says three places for a stop
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(3);
  await expect(ek.locator('[data-vs-ek-sum]')).toContainText('3');
  await expect(ek.locator('[data-vs-ek-kinds] [data-vs-ek-kind]')).toHaveCount(5);
  await ek.locator('[data-vs-ek-kind="fountain"]').click();
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(2);
  await expect(ek.locator('[data-vs-ek-state="fountain"]').first()).toBeVisible();
  await ek.locator('[data-vs-ek-kind="shop"]').click();
  await expect(ek.locator('[data-vs-ek-stop]')).toHaveCount(1);
  await expect(ek.locator('[data-vs-ek-stop] b')).toHaveText('Bäckerei Fiktiv');
  await ek.locator('[data-vs-ek-kind="all"]').click();
  // plan the short variant: the places up to the turning point go to the shared place of the new trip
  await page.locator('[data-vs-ek-plan]').click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  // «Where do you want to stop?» (Noah «1a» 07.12.2026): the stop the short variant turns round at is ticked, the bakery on the way can be ticked too
  await expect(sheet.locator('[data-pl-stops] [data-ea-place]')).toHaveCount(2);
  await expect(sheet.locator('[data-ea-place="node/22"]')).toBeChecked();
  await expect(sheet.locator('[data-ea-place="node/23"]')).not.toBeChecked();
  await sheet.locator('[data-ea-place="node/23"]').check();
  await sheet.getByRole('button', { name: T('Create the trip') }).click();
  await expect(page).toHaveURL(/#\/pack/);
  // the packing list says it in one line; the choice can be changed there; the line can be hidden with an Undo
  await expect(page.locator('[data-eat-line]')).toContainText(T('Food for the way'));
  await expect(page.locator('[data-eat-line]')).toContainText('Café Beispiel');
  await expect(page.locator('[data-eat-line]')).toContainText('Bäckerei Fiktiv');
  await page.locator('[data-eat-change]').click();
  await page.locator('[data-eat-pick] [data-ea-place="node/23"]').uncheck();
  await expect(page.locator('[data-eat-line]')).not.toContainText('Bäckerei Fiktiv');
  await expect(page.locator('[data-eat-line]')).toContainText('Café Beispiel');
  await page.locator('[data-eat-hide]').click();
  await expect(page.locator('[data-eat-line]')).toHaveCount(0);
  const kept = await page.evaluate(
    () =>
      new Promise((res, rej) => {
        const open = indexedDB.open('pack-generator');
        open.onerror = rej;
        open.onsuccess = () => {
          const tx = open.result.transaction(['trips', 'meta']);
          const all = tx.objectStore('trips').getAll();
          all.onsuccess = () => {
            const trip = all.result.find((x) => x.fromVariant === 'short');
            const rec = tx.objectStore('meta').get(`race-poi:${trip?.id}`);
            rec.onsuccess = () => res(rec.result?.data ?? null);
          };
        };
      }),
  );
  expect(kept).not.toBe(null);
  expect(kept.map((p) => p.name)).toEqual(['Bäckerei Fiktiv', '', 'Café Beispiel']);
  expect(kept.map((p) => p.kind)).toEqual(['shop', 'water', 'food']);
  expect(kept.map((p) => !!p.planned)).toEqual([false, false, true]); // only the café stayed ticked
  expect(errors).toEqual([]);
});

// Noah 07.12.2026 «Ich sehe die Einkehr-Funktion nicht»: sie stand vier Bildschirme tief; jetzt direkt unter «Passt die Tour zu mir?», dazu eine Sprungzeile
test('Tour page: the stop card sits right under «Does the tour fit me?» and a jump row leads to the cards', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const y = (sel) => page.locator(sel).first().evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
  // order: fit, then the stop, then where to sleep, then the heavy card with height and ground
  // a short day tour has no «Where to sleep» (Klicktest Tour-Reise 2.6): the stop, then the heavy card
  await expect(page.locator('[data-vs-stay]')).toHaveCount(0);
  await expect(page.locator('[data-vs-jump-stay]')).toHaveCount(0);
  const [fit, ek, prof] = [await y('[data-vs-fit]'), await y('[data-vs-einkehr]'), await y('#vs-prof')];
  expect(fit).toBeLessThan(ek);
  expect(ek).toBeLessThan(prof);
  await expect(page.locator('[data-vs-jump] button')).toHaveCount(2);
  // a tour of several days keeps the place to sleep between the stop and the heavy card, and the jump row leads to it
  await page.goto(`./#/trips/vorschlaege/${MULTI.id}`);
  await ready(page);
  const [fit2, ek2, stay, prof2] = [await y('[data-vs-fit]'), await y('[data-vs-einkehr]'), await y('[data-vs-stay]'), await y('#vs-prof')];
  expect(fit2).toBeLessThan(ek2);
  expect(ek2).toBeLessThan(stay);
  expect(stay).toBeLessThan(prof2);
  await expect(page.locator('[data-vs-jump] button')).toHaveCount(3);
  await page.locator('[data-vs-jump-stay]').click();
  await expect.poll(() => page.locator('[data-vs-stay]').evaluate((el) => el.getBoundingClientRect().top), { timeout: 5000 }).toBeLessThan(300);
  expect(errors).toEqual([]);
});
