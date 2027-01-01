// «Kursblick» (Noah 22.11.2026): the small app for the daily prices, German UI, phone and desktop. The price service is
// answered here with invented series (tests/e2e/kursblick-data.js); every other outside request is blocked.
// Gold card with reference day and sale value, SMI, periods (also an own one), the sale calculator keeps the deduction,
// an offline start shows the last prices, the way in from the currency tool, the small app with its own tabs.
// Märkte: the groups and titles of the person (add, change, move, delete with Undo, bring the suggestions back), the
// comparison of up to five titles on one chart, a typo in the symbol shows the check.
// Verteilung (PR 5): groups with goals, titles sorted, values by hand.
// Meine Anlagen (Noah 06.12.2026 «3a»: 4 Reiter; die alten Adressen bleiben gültig). Meine Zahlen (K-C): holdings with profit and loss, dividends and splits, goals on Today, gold after inflation; private, on the device.
// KURS_SHOTS=<folder> saves the screenshots for the pull request.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { answer, FIXTURE, titelAnswer } from './kursblick-data.js';
import { realReihe } from '../../src/lib/kurse/teuerung.js';
import { ampel, lage, regelVorschlag, rueckblick } from '../../src/lib/kurse/signale.js';
import { rechne, bewerteRechnung } from '../../src/lib/kurse/journal.js';
import { vortag } from '../../src/lib/kurse/liste.js';
import { woche, wochenZeilen, bewegt, gemeinsamesEnde } from '../../src/lib/kurse/woche.js';
import { wochenKette } from '../../src/lib/kurse/wochensatz.js';
import { goldChfKg, verkaufswert, vergleich, verglichenMit, einkaufWert, GOLD_ZEILEN, PERIODS, closeOnOrBefore } from '../../src/lib/kurse/rechnen.js';
import { rueckschlag, frankenEffekt, gleichesGeld, treue } from '../../src/lib/kurse/analysen.js';
import { addMonths } from '../../src/lib/kurse/rechnen.js';
import { monatsAnfaenge } from '../../src/lib/kurse/signale.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z0-9]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const SHOTS = process.env.KURS_SHOTS;
const GOLD = goldChfKg(FIXTURE.gold.points, FIXTURE.usdchf.points);
const lastGold = GOLD[GOLD.length - 1][1];
// de-CH writes 95’784 (a typographic apostrophe); the browser and Node may differ, so any of them matches
const num = (n) => new RegExp(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "['’ ]?"));
const digits = (s) => s.replace(/\D/g, '');

async function start(page, context, { down = false } = {}) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.route('https://packgen-three.vercel.app/api/lake?action=kurse*', (route) => {
    if (down) return route.fulfill({ status: 503, body: '{}' });
    const id = new URL(route.request().url()).searchParams.get('id');
    const body = FIXTURE[id] ? answer(id) : id?.startsWith('y:') ? titelAnswer(id) : null;
    return body ? route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) }) : route.fulfill({ status: 404, body: '{}' });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}
// for the pictures of the pull request: a coloured frame round what is new (only in the capture, never in the app)
async function frame(page, ...sels) {
  if (!SHOTS) return;
  await page.evaluate((list) => list.forEach((q) => document.querySelectorAll(q).forEach((el) => { el.style.outline = '3px solid #e8590c'; el.style.outlineOffset = '3px'; })), sels);
}
async function shot(page, info, name) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'desktop' ? '1440' : '390'}.png`, fullPage: true });
}

test('Kursblick: gold with reference and sale value, the SMI, periods, the calculator, offline, the way in', async ({ page, context }, info) => {
  const errors = await start(page, context);

  // the way in: a link at the end of the currency tool (no block above the content)
  await page.goto('./#/me/tools/money');
  await page.locator('[data-kursblick-link] a').click();
  await expect(page).toHaveURL(/#\/kurse$/);

  await expect(page.getByRole('heading', { level: 1, name: 'Kursblick' })).toBeVisible();
  // the list: gold, the SMI and the titles, each with its close and the change since the day before; the reference card stands on the
  // Gold tab only (Kursblick aufräumen, Noah «1a» 19.12.2026), the subtitle says what the small app holds
  const liste = page.locator('[data-liste]');
  await expect(liste.locator('.l-karte')).toBeVisible();
  await expect(page.locator('[data-referenz]')).toHaveCount(0);
  await expect(page.getByText(T('Prices, gold and your investments. Only observations.'))).toBeVisible();
  const goldZeile = liste.locator('[data-zeile="gold"]');
  expect(digits(await goldZeile.locator('[data-preis]').innerText())).toContain(String(Math.round(lastGold)));
  const pctDe = (v) => `${v.pct > 0 ? '+' : v.pct < 0 ? '−' : ''}${Math.abs(v.pct).toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  const vor = vortag(GOLD);
  await expect(goldZeile.locator('[data-aend]')).toContainText(pctDe(vor));
  await expect(liste.locator('[data-zeile="smi"]')).toBeVisible();
  await expect(liste.locator('[data-zeile="smi"] [data-spur]')).toBeVisible();
  await expect(liste.locator('[data-ansicht] [aria-pressed="true"]')).toHaveText(T('Previous day'));
  // the reference day: the Sunday counts as the Friday before (the same number as the card on the Gold tab, checked there)
  const ref = vergleich(GOLD, '2026-11-01');
  expect(ref.from[0]).toBe('2026-10-30');
  await liste.locator('[data-ansicht] [data-key="referenz"]').click();
  await expect(goldZeile.locator('[data-aend]')).toContainText(pctDe(ref));
  // the choice stays after a reload
  await page.reload();
  await expect(liste.locator('[data-ansicht] [aria-pressed="true"]')).toHaveText(T('Reference day'));
  // 12 months
  const year = verglichenMit(GOLD, PERIODS.find((p) => p.key === 'year'));
  await liste.locator('[data-ansicht] [data-key="jahr"]').click();
  await expect(goldZeile.locator('[data-aend]')).toContainText(pctDe(year));
  // a purchase: nothing written down yet shows a dash and the way to «My numbers»
  await liste.locator('[data-ansicht] [data-key="einkauf"]').click();
  await expect(goldZeile.locator('[data-aend]')).toContainText('–');
  await expect(liste.locator('[data-einkauf-leer]')).toBeVisible();
  await liste.locator('[data-ansicht] [data-key="vortag"]').click();
  // your titles first: a title of the standard that you never touched waits in the closed row «Suggestions of the app»
  // (Kursblick Hintergrund, Befund K5); a group chip shows all its titles
  await expect(liste.locator('[data-zeile="NESN.SW"]')).toBeHidden();
  await liste.locator('[data-vorschlaege] summary').click();
  await expect(liste.locator('[data-zeile="NESN.SW"]')).toBeVisible();
  await liste.locator('[data-vorschlaege] summary').click();
  await liste.locator('[data-gruppen] [data-gruppe="aktien"]').click();
  await expect(liste.locator('[data-zeile="NESN.SW"]')).toBeVisible();
  await expect(goldZeile).toHaveCount(0);
  await liste.locator('[data-gruppe-alle]').click();
  await expect(goldZeile).toBeVisible();
  await expect(page.locator('[data-stand-zeit]')).toBeVisible();
  // one clear row leads to sorting and discovering titles (Befund K7)
  await expect(liste.locator('[data-ordnen-entdecken]')).toHaveAttribute('href', '#/kurse/maerkte');
  // on a computer two columns: the week in numbers stands right of the list; on a phone below it (Kursblick aufräumen, Noah «1a» 19.12.2026)
  const boxL = await liste.boundingBox();
  const boxW = await page.locator('[data-wochenblick]').boundingBox();
  if ((page.viewportSize()?.width ?? 0) >= 1200) expect(boxW.x).toBeGreaterThan(boxL.x + boxL.width - 1);
  else expect(boxW.y).toBeGreaterThan(boxL.y + boxL.height - 1);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 2200 : 4200 });
  await frame(page, '[data-liste] .l-karte');
  await shot(page, info, 'kursblick-heute');

  // the chart shows the period that is chosen (a week is a week), with an axis, and says the day and the price where you point
  const plot = page.locator('[data-chart="kurs"] [data-plot]');
  // the line starts with a year, not with two dots of the day before
  await expect(page.locator('[data-zeitraum] [aria-pressed="true"]')).toHaveText(T('Year'));
  await page.locator('[data-zeitraum]').getByRole('button', { name: T('Week'), exact: true }).click();
  await expect.poll(async () => Number(await plot.getAttribute('data-n'))).toBeLessThanOrEqual(8);
  await page.locator('[data-zeitraum]').getByRole('button', { name: T('3 months'), exact: true }).click();
  await expect(page.locator('[data-chart="kurs"] [data-yticks] span').nth(2)).toBeVisible();
  await plot.click({ position: { x: 40, y: 40 } });
  await expect(page.locator('[data-chart="kurs"] [data-readout]')).toContainText('2026');
  await expect(page.locator('[data-chart="kurs"] [data-readout]')).toContainText(/\d/);
  const first = await page.locator('[data-chart="kurs"] [data-readout]').innerText();
  await plot.click({ position: { x: 200, y: 40 } });
  await expect(page.locator('[data-chart="kurs"] [data-readout]')).not.toHaveText(first);

  // a long line names a few days of market history, numbered; the closed row under it explains them (Kursblick Hintergrund, Noah «2a» 19.12.2026)
  await expect(page.locator('.k-zeit [data-geschichte]')).toHaveCount(0);
  await page.locator('[data-zeitraum]').getByRole('button', { name: T('20 years'), exact: true }).click();
  await expect(page.locator('[data-chart="kurs"] [data-mark-nr]')).toHaveCount(5);
  await page.locator('.k-zeit [data-geschichte] summary').click();
  const schock = page.locator('[data-ereignis="2015-01-15"]');
  await expect(schock).toContainText(T('SNB ends the minimum rate (franc shock)'));
  await expect(schock.locator('a')).toHaveAttribute('href', /^https:\/\//);

  // an own period of 45 days for the chart
  await page.locator('[data-zeitraum]').getByRole('button', { name: T('Year'), exact: true }).click();
  await page.locator('[data-zeitraum]').getByRole('button', { name: T('Own period') }).click();
  await page.locator('[data-eigen] input').fill('45');
  await page.locator('[data-eigen] select').selectOption('d');
  await page.locator('[data-eigen] button').click();
  await expect(page.locator('[data-zeitraum] [aria-pressed="true"]')).toBeVisible();
  await expect(page.locator('[data-verlauf]')).toBeVisible();
  await shot(page, info, 'kursblick-zeitraum');

  // Gold: the calculator keeps the deduction after a reload
  await page.goto('./#/kurse/gold');
  await expect(page.locator('[data-rechner]')).toBeVisible();
  await page.locator('[data-abschlag]').fill('5');
  await page.locator('[data-abschlag]').press('Tab');
  await expect(page.locator('[data-netto]')).toContainText(num(verkaufswert(lastGold, 5)));
  await page.getByRole('button', { name: T('Coins') }).click(); // the form suggests 4 %
  await expect(page.locator('[data-netto]')).toContainText(num(verkaufswert(lastGold, 4)));
  // the page saves each deduction (5, then 4) in the background: wait until the 4 is really stored, or the reload
  // cuts the write off and the old 5 comes back
  await expect.poll(() => page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('kurse.abschlag');
      q.onsuccess = () => { r.result.close(); ok(q.result?.value ?? null); };
    };
  }))).toBe(4);
  await page.reload();
  await expect(page.locator('[data-abschlag]')).toHaveValue('4');
  await expect(page.locator('[data-alle] tbody tr')).toHaveCount(GOLD_ZEILEN.length);
  await expect(page.locator('[data-ref-text]')).toBeVisible();
  await expect(page.locator('[data-referenz] [data-gold-ref]')).toContainText(pctDe(ref));
  await shot(page, info, 'kursblick-gold');

  // Sources: every price says its day; with the service down the last answer stays, marked as older
  await page.goto('./#/kurse/quellen');
  await expect(page.locator('[data-stand="gold"]')).toContainText('Stooq');
  await expect(page.locator('[data-stand="smi"]')).toContainText('Yahoo');
  await context.unroute('https://packgen-three.vercel.app/api/lake?action=kurse*');
  await context.route('https://packgen-three.vercel.app/api/lake?action=kurse*', (route) => route.fulfill({ status: 503, body: '{}' }));
  await page.getByRole('button', { name: T('Fetch prices again') }).click();
  await expect(page.locator('[data-stand="gold"]')).toContainText(T('older, the server did not answer'));
  await shot(page, info, 'kursblick-quellen');

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
  expect(errors).toEqual([]);
});

test('Kursblick Titel-Seite: Kursverlauf mit Referenztag, Schieber, Linien, «Als Referenztag speichern» mit Rückgängig', async ({ page, context }, info) => {
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 1500 : 2600 });
  await page.goto('./#/kurse');
  // a row of the list opens the page of its title (the suggestions of the app wait in their closed row)
  await page.locator('[data-vorschlaege] summary').click();
  await page.locator('[data-zeile="NESN.SW"] a').click();
  await expect(page).toHaveURL(/#\/kurse\/titel\/std-nesn$/);
  const seite = page.locator('[data-titel-seite]');
  await expect(seite.locator('[data-titel-kopf] h2')).toHaveText('Nestlé');
  await expect(seite.locator('[data-titel-preis]')).toBeVisible();
  // the changes since the day before, the reference day, 3 and 12 months
  for (const k of ['vortag', 'referenz', 'quartal', 'jahr']) await expect(seite.locator(`[data-aend="${k}"]`)).toBeVisible();
  // the title, gold and the SMI are on the chart, all 100 on the reference day
  await expect(seite.locator('[data-kursverlauf] [data-legende]')).toHaveCount(3);
  await expect(seite.locator('[data-schieber] label')).toContainText(T('All lines are 100 on {day}.', { day: '' }).split('{')[0].trim().slice(0, 14));
  await frame(page, '[data-titel-kopf]', '[data-kursverlauf]');
  await shot(page, info, 'kursblick-titel');

  // the background: what the title is, what often moves it, what your own prices show, links to read on (Noah «2a» 19.12.2026)
  const hg = seite.locator('[data-hintergrund]');
  await expect(hg.locator('h2')).toHaveText(T('Background: {name}', { name: 'Nestlé' }));
  await expect(hg.locator('[data-bewegt] li')).toHaveCount(3);
  await expect(hg.locator('[data-bei-dir]')).toContainText(T('The past, not a forecast.'));
  await expect(hg.locator('[data-hg-links] a').last()).toHaveAttribute('href', 'https://finance.yahoo.com/quote/NESN.SW/');
  await expect(hg.locator('[data-hg-links] a').first()).toHaveAttribute('target', '_blank');
  await frame(page, '[data-hintergrund]');
  await shot(page, info, 'kursblick-hintergrund');

  // a period: 3 months keeps the reference day in view, 12 months is the standard
  await expect(seite.locator('[data-kursverlauf] [aria-pressed="true"]').first()).toHaveText(T('12 months'));
  await seite.locator('[data-kursverlauf] button', { hasText: T('3 months') }).first().click();
  await expect(seite.locator('[data-sprung]')).toHaveCount(0);

  // a line can be taken out and put back, and a title added
  await seite.locator('[data-legende="smi"] .weg').click();
  await expect(seite.locator('[data-kursverlauf] [data-legende]')).toHaveCount(2);
  await seite.locator('[data-linien-wahl] button', { hasText: 'Roche' }).click();
  await expect(seite.locator('[data-kursverlauf] [data-legende]')).toHaveCount(3);

  // the slider moves the day the lines are 100 on; only the view changes, the button saves it as the reference day
  await expect(seite.locator('[data-als-referenz]')).toHaveCount(0);
  const sl = seite.locator('[data-schieber] input[type=range]');
  await sl.focus();
  await sl.press('ArrowLeft');
  await sl.press('ArrowLeft');
  await expect(seite.locator('[data-als-referenz]')).toBeVisible();
  const neu = await seite.locator('[data-schieber] label').innerText();
  await seite.locator('[data-zurueck-referenz]').click();
  await expect(seite.locator('[data-als-referenz]')).toHaveCount(0);
  await expect(seite.locator('[data-schieber] label')).not.toHaveText(neu);
  await sl.press('ArrowLeft');
  await seite.locator('[data-als-referenz]').click();
  await expect(page.getByText(/^Referenztag auf .+ gesetzt\.$/)).toBeVisible();
  await expect(seite.locator('[data-als-referenz]')).toHaveCount(0);

  // gold has the same page and the way to its table and calculator; an id that does not exist says so
  await page.goto('./#/kurse/titel/gold');
  await expect(seite.locator('[data-titel-kopf] h2')).toHaveText('Gold');
  // the big title names the title, not the tab (Kursblick aufräumen, Noah «1a» 19.12.2026)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gold');
  await seite.locator('[data-gold-seite]').click();
  await expect(page.locator('[data-rechner]')).toBeVisible();
  await page.goto('./#/kurse/titel/gibtsnicht');
  await expect(page.getByText(T('This title is not in your list'))).toBeVisible();
  expect(errors).toEqual([]);
});

test('Kursblick Analysen: groesster Rueckschlag und Franken-Effekt auf der Titel-Seite, gleiches Geld im Index, Treue zur Regel', async ({ page, context }, info) => {
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 1500 : 2600 });
  const eins = (v) => digits(Math.abs(v).toFixed(1));
  // the page of gold: the biggest setback in 10 years, then 20, and the franc effect of the dollar (Noah «1a» 19.12.2026, Ideen 9 und 10)
  await page.goto('./#/kurse/titel/gold');
  const an = page.locator('[data-analysen]');
  await expect(an.locator('h2')).toHaveText(T('Analyses: {name}', { name: 'Gold' }));
  const r10 = rueckschlag(GOLD, 10);
  await expect.poll(async () => digits(await an.locator('[data-rueckschlag-pct]').innerText())).toBe(eins(r10.pct));
  await expect(an.locator('[data-erholung]')).toBeVisible();
  const r20 = rueckschlag(GOLD, 20);
  await an.locator('[data-rueckschlag] button', { hasText: T('{n} years', { n: 20 }) }).click();
  await expect.poll(async () => digits(await an.locator('[data-rueckschlag-pct]').innerText())).toBe(eins(r20.pct));
  const f = frankenEffekt(FIXTURE.gold.points, FIXTURE.usdchf.points, 12);
  await expect.poll(async () => digits(await an.locator('[data-in-franken]').innerText())).toBe(eins(f.chf));
  await expect(an.locator('[data-franken] dt').first()).toHaveText(T('In {cur}', { cur: 'USD' }));
  await frame(page, '[data-analysen]');
  await shot(page, info, 'kursblick-analysen');
  // a title in francs has no franc effect
  await page.goto('./#/kurse/titel/std-nesn');
  await expect(an.locator('[data-rueckschlag]')).toBeVisible();
  await expect(an.locator('[data-franken]')).toHaveCount(0);

  // a real portfolio with gold bought on the first trading day of five months and one share; the rule says CHF 500 a month
  const anfaenge = monatsAnfaenge(GOLD, 6).map((i) => GOLD[i][0]).slice(0, 5);
  const betraege = [500, 500, 500, 300, 500];
  const eintraege = anfaenge.map((tag, k) => {
    const preis = closeOnOrBefore(GOLD, tag)[1] / 1000;
    return { id: `e${k}`, art: 'kauf', titel: 'gold', tag, menge: Math.round((betraege[k] / preis) * 1000) / 1000, preis: Math.round(preis * 100) / 100, gebuehr: 0 };
  });
  eintraege.push({ id: 'e9', art: 'kauf', titel: 'NESN.SW', tag: anfaenge[0], menge: 10, preis: 80, gebuehr: 5 });
  const journal = { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege }] };
  const regel = { grundbetrag: 500, rot: 1, teuer: 1 };
  await page.evaluate(([j, r]) => new Promise((ok) => {
    const rq = indexedDB.open('pack-generator');
    rq.onsuccess = () => {
      const tx = rq.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'kurse.journal', value: j });
      tx.objectStore('settings').put({ key: 'kurse.regeln', value: { gold: r } });
      tx.oncomplete = () => { rq.result.close(); ok(); };
    };
  }), [journal, regel]);

  // under the portfolio: the same money on the same days in the SMI and the world fund (Idee 15)
  await page.goto('./#/kurse/anlagen/depot');
  const di = page.locator('[data-depot-index]');
  await expect(di.locator('h2')).toHaveText(T('The same money in the index'));
  const smi = gleichesGeld(eintraege, (tag) => closeOnOrBefore(FIXTURE.smi.points, tag)?.[1] ?? null, FIXTURE.smi.points.at(-1)[0]);
  await expect(di.locator('[data-di-zeile="smi"] dd')).toContainText(num(smi.wert));
  await expect(di.locator('[data-di-zeile="welt"]')).toBeVisible();
  // the course over time with the days of the purchases marked (Noah «5a» 27.12.2026)
  await expect(di.locator('[data-di-kurve]')).toBeVisible();
  expect(await di.locator('[data-di-marke]').count()).toBeGreaterThan(0);
  await frame(page, '[data-depot-index]');
  await shot(page, info, 'kursblick-depot-index');

  // in the decision for gold: how often the own purchases followed the rule (Idee 20)
  await page.goto('./#/kurse/gold');
  const tr = treue(GOLD, eintraege, regel);
  const tv = page.locator('[data-treue]');
  await expect(tv.locator('[data-treue-satz]')).toHaveText(T('In {k} of the last {n} months you bought about what the rule said (within a quarter of the amount).', { k: tr.treu, n: tr.monate }));
  expect([tr.treu, tr.monate]).toEqual([4, 5]);
  await tv.locator('summary').click();
  await expect(tv.locator('[data-treue-monat]')).toHaveCount(5);
  await frame(page, '[data-treue]');
  await shot(page, info, 'kursblick-treue');
  expect(errors).toEqual([]);
});

test('Kursblick Leitsatz: Warum ich das beobachte, Satz warum bei Kauf mit was danach kam, Wunsch-Kasse; privat auf dem Geraet', async ({ page, context }, info) => {
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 1500 : 2600 });
  const settings = (key) => page.evaluate((k) => new Promise((ok) => {
    const rq = indexedDB.open('pack-generator');
    rq.onsuccess = () => { const q = rq.result.transaction('settings').objectStore('settings').get(k); q.onsuccess = () => { rq.result.close(); ok(q.result?.value ?? null); }; };
  }), key);
  const put = (pairs) => page.evaluate((list) => new Promise((ok) => {
    const rq = indexedDB.open('pack-generator');
    rq.onsuccess = () => { const tx = rq.result.transaction('settings', 'readwrite'); for (const [key, value] of list) tx.objectStore('settings').put({ key, value }); tx.oncomplete = () => { rq.result.close(); ok(); }; };
  }), pairs);

  // Idee 30: the own reason of a title, written on the page of gold, kept on the device
  await page.goto('./#/kurse/titel/gold');
  const nz = page.locator('[data-notiz]');
  await nz.locator('[data-notiz-neu]').click();
  await nz.locator('[data-notiz-feld]').fill('Schutz fuer schlechte Zeiten');
  await nz.locator('[data-notiz-save]').click();
  await expect(nz.locator('[data-notiz-text]')).toHaveText('Schutz fuer schlechte Zeiten');
  await expect.poll(() => settings('kurse.notizen').then((v) => v?.gold?.text ?? null)).toBe('Schutz fuer schlechte Zeiten');
  // delete with Undo
  await nz.getByRole('button', { name: T('More for {name}', { name: T('Why I watch this') }) }).click();
  await page.locator('[role="menuitem"][data-menu="remove"]').first().click();
  await expect(nz.locator('[data-notiz-text]')).toHaveCount(0);
  await expect(page.getByText(T('Your reason for {name} is deleted.', { name: 'Gold' }))).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(nz.locator('[data-notiz-text]')).toBeVisible();
  // a reason older than a year asks quietly; «Still true» keeps it and asks again in a year
  await put([['kurse.notizen', { gold: { text: 'Alter Grund', tag: '2024-01-15' } }]]);
  await page.reload();
  await expect(nz.locator('[data-notiz-frage]')).toBeVisible();
  await nz.locator('[data-notiz-stimmt]').click();
  await expect(nz.locator('[data-notiz-frage]')).toHaveCount(0);
  await expect(nz.locator('[data-notiz-text]')).toHaveText('Alter Grund');
  await frame(page, '[data-notiz]');
  await shot(page, info, 'kursblick-notiz');

  // Idee 37: a buy with its sentence why; under the portfolio the price 3 and 12 months later against the own price
  const tag = '2025-06-02';
  const preis = Math.round((closeOnOrBefore(GOLD, tag)[1] / 1000) * 100) / 100;
  const journal = { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: [{ id: 'e1', art: 'kauf', titel: 'gold', tag, menge: 10, preis, gebuehr: 0, warum: 'Der Preis war tief' }] }] };
  await put([['kurse.journal', journal]]);
  await page.goto('./#/kurse/anlagen/depot');
  await expect(page.locator('[data-eintrag="e1"] [data-eintrag-warum-text]')).toHaveText('«Der Preis war tief»');
  const tb = page.locator('[data-tagebuch]');
  await expect(tb.locator('h2')).toHaveText(T('Your reasons and what came after'));
  const nach = (m) => (closeOnOrBefore(GOLD, addMonths(tag, m))[1] / 1000 / preis - 1) * 100;
  await expect.poll(async () => digits(await tb.locator('[data-nach-3]').innerText())).toBe(digits(Math.abs(nach(3)).toFixed(1)));
  await expect.poll(async () => digits(await tb.locator('[data-nach-12]').innerText())).toBe(digits(Math.abs(nach(12)).toFixed(1)));
  await frame(page, '[data-tagebuch]');
  await shot(page, info, 'kursblick-tagebuch');
  // the window of a buy has the field, and what is typed there is kept
  await page.locator('[data-eintrag="e1"]').getByRole('button', { name: /Mehr zu/ }).click();
  await page.locator('[role="menuitem"]').first().click();
  const sheet = page.locator('[data-eintrag-sheet]');
  await expect(sheet.locator('[data-eintrag-warum]')).toHaveValue('Der Preis war tief');
  await sheet.locator('[data-eintrag-warum]').fill('Nachgekauft nach dem Rueckgang');
  await sheet.locator('[data-eintrag-save]').click();
  await expect(page.locator('[data-eintrag="e1"] [data-eintrag-warum-text]')).toHaveText('«Nachgekauft nach dem Rueckgang»');

  // Idee 33: a wish fund under My numbers, with a goal and how far it is; delete with Undo
  await page.goto('./#/kurse/anlagen/zahlen');
  const wk = page.locator('[data-wunschkasse]');
  await wk.getByRole('button', { name: T('Save for a wish') }).click();
  await wk.locator('[data-kasse-name]').fill('Neues Gravelvelo');
  await wk.locator('[data-kasse-ziel]').fill('3000');
  await wk.locator('[data-kasse-gespart]').fill('1200');
  await wk.locator('[data-kasse-save]').click();
  await expect(wk.locator('[data-kasse-stand]')).toContainText(num(1800));
  const saved = await settings('kurse.wunschkasse');
  expect(saved.kassen).toHaveLength(1);
  expect(saved.kassen[0]).toMatchObject({ name: 'Neues Gravelvelo', ziel: 3000, gespart: 1200 });
  await frame(page, '[data-wunschkasse]');
  await shot(page, info, 'kursblick-wunschkasse');
  await wk.getByRole('button', { name: T('More for {name}', { name: 'Neues Gravelvelo' }) }).click();
  await page.locator('[role="menuitem"][data-menu="remove"]').first().click();
  await expect(wk.locator('[data-kasse]')).toHaveCount(0);
  await expect(page.getByText(T('«{what}» is deleted.|kasse', { what: 'Neues Gravelvelo' }))).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(wk.locator('[data-kasse]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Kursblick: without a service and without saved prices the page says so and offers to try again', async ({ page, context }, info) => {
  await start(page, context, { down: true });
  await page.goto('./#/kurse');
  await expect(page.getByText(T('No prices right now'))).toBeVisible();
  await expect(page.getByRole('button', { name: T('Try again') })).toBeVisible();
  await shot(page, info, 'kursblick-leer');
});

test('Kursblick: the small app opens on its own page with its own tabs', async ({ page, context }) => {
  await start(page, context);
  await page.goto('./apps/kursblick/');
  await expect(page.locator('[data-liste]')).toBeVisible();
  const tabs = page.getByRole('navigation').getByRole('link', { name: T('Gold'), exact: true });
  await expect(tabs.first()).toBeVisible();
  await tabs.first().click();
  await expect(page.locator('[data-rechner]')).toBeVisible();
});

test('Kursblick Gold-Seite: Referenzwert, Tabelle «Heute gegenüber früher», Zeilen ändern, Verlauf darunter', async ({ page, context }, info) => {
  const errors = await start(page, context);
  // for the pictures of the pull request: one tall window, so nothing fixed sits in the middle of the page
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 3300 : 4100 });
  await page.goto('./#/kurse/gold');
  const ref = page.locator('[data-referenz]');
  await expect(ref).toBeVisible();
  // the reference value comes first, then the table, then the line, then the calculator; on a computer the calculator heads the right
  // column (two columns, Kursblick aufräumen, Noah «1a» 19.12.2026), on a phone it comes after the line
  const box = async (sel) => page.locator(sel).first().boundingBox();
  const top = async (sel) => (await box(sel)).y;
  expect(await top('[data-referenz]')).toBeLessThan(await top('[data-alle]'));
  expect(await top('[data-alle]')).toBeLessThan(await top('[data-gold-verlauf]'));
  if ((page.viewportSize()?.width ?? 0) >= 1200) {
    const links = await box('[data-gold-verlauf]');
    expect((await box('[data-rechner]')).x).toBeGreaterThan(links.x + links.width - 1);
    expect(await top('[data-rechner]')).toBeLessThan(await top('[data-alle]'));
  } else expect(await top('[data-gold-verlauf]')).toBeLessThan(await top('[data-rechner]'));
  await shot(page, info, 'kursblick-gold-seite');

  // CHF 500 on the reference day, worked out with the last close
  await expect(ref.locator('[data-einkauf]')).toHaveValue('500');
  const w = einkaufWert(GOLD, '2026-11-01', 500);
  await expect(ref.locator('[data-einkauf-jetzt]')).toContainText(num(w.jetzt));
  await expect(ref.locator('[data-gold-ref]')).toContainText(`${w.pct > 0 ? '+' : '−'}${Math.abs(w.pct).toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`);
  // the amount is changeable and stays after a reload
  await ref.locator('[data-einkauf]').fill('1000');
  await ref.locator('[data-einkauf]').press('Tab');
  await expect(ref.locator('[data-einkauf-jetzt]')).toContainText(num(w.jetzt * 2));
  await expect.poll(() => page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('kurse.einkauf');
      q.onsuccess = () => { r.result.close(); ok(q.result?.value ?? null); };
    };
  }))).toBe(1000);
  await page.reload();
  await expect(page.locator('[data-einkauf]')).toHaveValue('1000');

  // the table: one row per period, the line follows the row that is tapped
  const rows = page.locator('[data-alle] tbody tr');
  await expect(rows).toHaveCount(GOLD_ZEILEN.length);
  await expect(page.locator('[data-zeile="z-1m"]')).toContainText(`${verglichenMit(GOLD, { n: 1, unit: 'm' }).pct > 0 ? '+' : '−'}`);
  await page.locator('[data-zeile="z-3m"] .zl').click();
  await expect(page.locator('[data-gold-verlauf] h2')).toContainText(T('{n} months', { n: 3 }));
  await expect(page.locator('[data-gold-verlauf] [data-verlauf]')).toBeVisible();

  // change the rows: add one of your own, take one away with Undo
  await page.locator('[data-alle]').getByRole('button', { name: T('Own period') }).click();
  await page.locator('[data-eigen-zeile] input').fill('45');
  await page.locator('[data-eigen-zeile] select').selectOption('d');
  await page.locator('[data-eigen-zeile]').getByRole('button', { name: T('Add row') }).click();
  await expect(rows).toHaveCount(GOLD_ZEILEN.length + 1);
  await expect(page.locator('[data-gold-verlauf] h2')).toContainText(T('{n} days', { n: 45 }));
  await page.locator('[data-zeilen-aendern]').click();
  await page.locator('[data-zeile="z-3d"] .x').click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(rows).toHaveCount(GOLD_ZEILEN.length);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(rows).toHaveCount(GOLD_ZEILEN.length + 1);
  // the usual rows come back with one tap
  await page.locator('[data-zeilen-standard]').click();
  await expect(rows).toHaveCount(GOLD_ZEILEN.length);
  expect(errors).toEqual([]);
});

test('Kursblick Märkte: groups and titles of your own, the comparison of up to five, Undo, suggestions back', async ({ page, context }, info) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse/maerkte');
  const maerkte = page.locator('[data-maerkte]');
  await expect(maerkte.locator('[data-gruppe="aktien"] [data-titel]')).toHaveCount(7);
  await expect(maerkte.locator('[data-titel="NESN.SW"] [data-titel-preis]')).toBeVisible();
  await expect(maerkte.locator('[data-titel="NESN.SW"] [data-titel-aend]')).toContainText('%');
  await shot(page, info, 'kursblick-maerkte');

  // the comparison: two titles, then the sixth is not taken
  const wahl = (sym) => maerkte.locator(`[data-titel="${sym}"] [data-vergleich-wahl]`);
  await wahl('NESN.SW').check();
  await expect(maerkte.locator('[data-vergleich-hinweis]')).toBeVisible();
  await wahl('NOVN.SW').check();
  await expect(maerkte.locator('[data-vergleich]')).toBeVisible();
  await expect(maerkte.locator('[data-legende]')).toHaveCount(2);
  for (const sym of ['RO.SW', 'ABBN.SW', 'HOLN.SW']) await wahl(sym).check();
  await expect(maerkte.locator('[data-legende]')).toHaveCount(5);
  await expect(wahl('SCHN.SW')).toBeDisabled();
  await maerkte.locator('[data-chart="vergleich"] [data-plot]').click({ position: { x: 60, y: 40 } });
  await expect(maerkte.locator('[data-chart="vergleich"] [data-readout] .v')).toHaveCount(5);
  await shot(page, info, 'kursblick-vergleich');
  await maerkte.locator('[data-legende="std-holn"] .weg').click();
  await expect(maerkte.locator('[data-legende]')).toHaveCount(4);

  // a typo in the symbol shows the check, «Save anyway» keeps it
  await maerkte.locator('[data-titel-neu]').click();
  const sheet = page.locator('[data-titel-sheet]');
  await sheet.locator('[data-titel-symbol]').fill('nopexyz');
  await sheet.locator('[data-titel-save]').click();
  await expect(sheet.locator('[data-titel-fehler]')).toContainText(T('No prices found for this symbol. Check how it is written, or save it anyway.'));
  await sheet.locator('[data-titel-symbol]').fill('xrp-usd');
  await sheet.locator('[data-titel-name]').fill('Ripple');
  await sheet.locator('[data-titel-art]').selectOption('crypto');
  await sheet.locator('[data-titel-gruppe]').selectOption('krypto');
  await sheet.locator('[data-titel-save]').click();
  await expect(maerkte.locator('[data-gruppe="krypto"] [data-titel="XRP-USD"] [data-titel-preis]')).toBeVisible();
  // the same symbol twice is not taken
  await maerkte.locator('[data-titel-neu]').click();
  await sheet.locator('[data-titel-symbol]').fill('XRP-USD');
  await sheet.locator('[data-titel-save]').click();
  await expect(sheet.locator('[data-titel-fehler]')).toContainText(T('This symbol is already in your list.'));
  await sheet.getByRole('button', { name: T('Cancel') }).click();

  // it is still there after a reload (the window's own step back in the history has to be over first)
  await sheet.waitFor({ state: 'detached' }).catch(() => {});
  await page.waitForTimeout(600);
  await page.reload();
  await expect(maerkte.locator('[data-titel="XRP-USD"]')).toBeVisible();

  // delete a title with Undo
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  const ripple = maerkte.locator('[data-titel="XRP-USD"]');
  await more(ripple).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(ripple).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(ripple).toBeVisible();

  // a group: add, rename, delete (the titles go on to «No group»)
  await maerkte.locator('[data-gruppe-neu]').click();
  await maerkte.locator('[data-gruppe-form] input').fill('Meine Ideen');
  await maerkte.locator('[data-gruppe-form] button[type="submit"]').click();
  const idee = maerkte.locator('section.m-gruppe', { hasText: 'Meine Ideen' });
  await expect(idee).toBeVisible();
  await more(idee).first().click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Rename')}`) }).click();
  await idee.locator('[data-group-rename] input').fill('Beobachten');
  await idee.locator('[data-group-rename] button[type="submit"]').click();
  await expect(maerkte.locator('section.m-gruppe', { hasText: 'Beobachten' })).toBeVisible();
  const krypto = maerkte.locator('[data-gruppe="krypto"]');
  await more(krypto).first().click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.locator('dialog[open] .btn.del').click();
  await expect(maerkte.locator('[data-gruppe="krypto"]')).toHaveCount(0);
  await expect(maerkte.locator('[data-gruppe="none"] [data-titel="BTC-USD"]')).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(maerkte.locator('[data-gruppe="krypto"] [data-titel="BTC-USD"]')).toBeVisible();

  // a suggestion that was deleted comes back
  const nesn = maerkte.locator('[data-titel="NESN.SW"]');
  await more(nesn).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(nesn).toHaveCount(0);
  await maerkte.locator('[data-vorschlaege]').click();
  await expect(nesn).toBeVisible();

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
  expect(errors).toEqual([]);
});

test('Kursblick Meine Zahlen: Bestand mit Gewinn, Dividende und Split, Ziele auf Heute, Gold nach Teuerung', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const abc = titelAnswer('y:ABC.SW').last.close;
  await page.goto('./#/kurse/bestand');
  const bestand = page.locator('[data-bestand]');
  await expect(bestand.getByText(T('Nothing in your holdings yet'))).toBeVisible();
  await expect(page.locator('[data-ziele]').getByText(T('No goals yet'))).toBeVisible();

  // a title: the check asks the service, then the value is pieces × price
  await bestand.getByRole('button', { name: T('Add to my holdings') }).click();
  const sheet = page.locator('[data-posten-sheet]');
  await sheet.locator('[data-posten-symbol]').fill('abc.sw');
  await sheet.locator('[data-posten-menge]').fill('10');
  await sheet.locator('[data-posten-einstand]').fill("1'000");
  await sheet.locator('[data-posten-save]').click();
  await expect(sheet).toHaveCount(0);
  const zeile = bestand.locator('[data-posten]').first();
  await expect(zeile).toContainText('ABC.SW');
  expect(digits(await bestand.locator('[data-bestand-wert]').innerText())).toBe(String(Math.round(10 * abc)));
  await expect(bestand.locator('[data-bestand-gewinn]')).toContainText('%');

  // gold in grams and a value by hand
  await bestand.locator('[data-posten-neu]').click();
  await sheet.getByRole('button', { name: T('Gold'), exact: true }).click();
  await sheet.locator('[data-posten-menge]').fill('100');
  await sheet.locator('[data-posten-save]').click();
  await expect(sheet).toHaveCount(0);
  await bestand.locator('[data-posten-neu]').click();
  await sheet.getByRole('button', { name: T('Value by hand') }).click();
  await sheet.locator('[data-posten-save]').click();
  await expect(sheet.locator('[data-posten-fehler]')).toContainText(T('Give it a name, for example «My savings account».'));
  await sheet.locator('[data-posten-name]').fill('Mein Sparkonto');
  await sheet.locator('[data-posten-wert]').fill('5000');
  await sheet.locator('[data-posten-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(bestand.locator('[data-posten]')).toHaveCount(3);
  const total = 10 * abc + (100 / 1000) * lastGold + 5000;
  expect(digits(await bestand.locator('[data-bestand-wert]').innerText())).toBe(String(Math.round(total)));

  // a dividend and a split on the title: the split doubles its pieces and its value
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  await more(zeile).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Change')}`) }).click();
  const ev = sheet.locator('[data-ereignisse]');
  await ev.locator('input[type="date"]').fill('2026-05-01');
  await ev.locator('[data-ereignis-wert]').fill('30');
  await ev.locator('[data-ereignis-neu]').click();
  await expect(ev.locator('[data-ereignis]')).toHaveCount(1);
  await ev.getByRole('button', { name: T('Split'), exact: true }).click();
  await ev.locator('[data-ereignis-neu]').click();
  await expect(ev.locator('[data-ereignis-fehler]')).toBeVisible(); // no day, no factor
  await ev.locator('input[type="date"]').fill('2026-06-01');
  await ev.locator('[data-ereignis-wert]').fill('2');
  await ev.locator('[data-ereignis-neu]').click();
  await expect(ev.locator('[data-ereignis]')).toHaveCount(2);
  await sheet.getByRole('button', { name: T('Cancel') }).click();
  await expect(sheet).toHaveCount(0);
  const total2 = 20 * abc + (100 / 1000) * lastGold + 5000;
  expect(digits(await bestand.locator('[data-bestand-wert]').innerText())).toBe(String(Math.round(total2)));
  await expect(bestand.locator('[data-mit-dividenden]')).toBeVisible();
  await bestand.locator('[data-mit-dividenden]').check();
  await shot(page, info, 'kursblick-bestand');

  // goals: one reached (gold at or above 1), one not (the title at or below 1)
  const ziele = page.locator('[data-ziele]');
  await ziele.getByRole('button', { name: T('Add a goal') }).click();
  const zs = page.locator('[data-ziel-sheet]');
  await zs.locator('[data-ziel-wert]').fill('');
  await zs.locator('[data-ziel-save]').click();
  await expect(zs.locator('[data-ziel-fehler]')).toBeVisible();
  await zs.locator('[data-ziel-wert]').fill('1');
  await zs.locator('[data-ziel-save]').click();
  await expect(zs).toHaveCount(0);
  await ziele.locator('[data-ziel-neu]').click();
  await zs.locator('[data-ziel-art]').selectOption('titel');
  await zs.locator('[data-ziel-symbol]').fill('abc.sw');
  await zs.getByRole('button', { name: T('at or below') }).click();
  await zs.locator('[data-ziel-wert]').fill('1');
  await zs.locator('[data-ziel-save]').click();
  await expect(zs).toHaveCount(0);
  await expect(ziele.locator('[data-ziel]')).toHaveCount(2);
  await expect(ziele.locator('[data-ziel-erreicht]')).toHaveCount(1);
  await shot(page, info, 'kursblick-ziele');

  // it is all still there after a reload, and the goal shows on Today with the holdings
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('[data-bestand] [data-posten]')).toHaveCount(3);
  await page.goto('./#/kurse');
  await expect(page.locator('[data-ziele-heute] [data-ziel-erreicht]')).toBeVisible();
  await expect(page.locator('[data-bestand-heute]')).toContainText('CHF');
  await shot(page, info, 'kursblick-heute-ziele');

  // delete a position with Undo
  await page.goto('./#/kurse/bestand');
  const sparkonto = page.locator('[data-bestand] [data-posten]', { hasText: 'Mein Sparkonto' });
  await more(sparkonto).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(sparkonto).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(sparkonto).toBeVisible();

  // gold after inflation: the year can be chosen, the numbers follow the calculation
  await page.goto('./#/kurse/gold');
  const real = page.locator('[data-gold-real]');
  await expect(real.locator('[data-real-jahr]')).toBeVisible();
  await real.locator('[data-real-jahr]').selectOption('2010');
  const r = realReihe(GOLD, FIXTURE.lik.points, 2010);
  const pct = (v) => `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  await expect(real.locator('[data-real-nominal]')).toContainText(pct(r.nominal));
  await expect(real.locator('[data-real-real]')).toContainText(pct(r.real));
  await expect(real.locator('[data-chart]')).toBeVisible();
  await shot(page, info, 'kursblick-gold-real');

  // the small app has its own tab for it
  await page.goto('./apps/kursblick/');
  await page.getByRole('navigation').getByRole('link', { name: T('My investments|kurs'), exact: true }).first().click();
  await page.getByRole('group', { name: T('Part|kurs') }).getByRole('button', { name: T('My numbers|kurs'), exact: true }).click();
  await expect(page).toHaveURL(/#\/kurse\/anlagen\/zahlen$/);
  await expect(page.locator('[data-meins]')).toBeVisible();

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
  expect(errors).toEqual([]);
});

test('Kursblick Entscheidung: Trend, Lage und die eigene Kaufregel mit Rückblick, privat auf dem Gerät', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const A = ampel(GOLD);
  const L = lage(GOLD);
  await page.goto('./#/kurse');
  // Noah 06.12.2026 «3a»: the decision is the end of the Gold page, not a tab of its own
  await page.getByRole('group', { name: T('View') }).getByRole('button', { name: T('Gold'), exact: true }).click();
  await expect(page).toHaveURL(/#\/kurse\/gold$/);
  await expect(page.locator('[data-entscheidung] [data-trend]')).toBeVisible();
  await frame(page, '[data-entscheidung]');
  await shot(page, info, 'kursblick-gold-entscheidung');

  // the trend and the position are worked out from the series: the same answer as the calculation
  await expect(page.locator('[data-trend] [data-ampel]')).toHaveAttribute('data-ampel', A.farbe);
  await expect(page.locator('[data-trend]')).toContainText(T({ gruen: 'Green', gelb: 'Yellow', rot: 'Red' }[A.farbe]));
  await expect(page.locator('[data-lage] [data-stufe]')).toHaveAttribute('data-stufe', L.stufe);
  // no amount yet: the rule says what to do, no suggestion, no look back
  await expect(page.locator('[data-regel-leer]')).toBeVisible();
  await expect(page.locator('[data-vorschlag]')).toHaveCount(0);
  await expect(page.locator('[data-rueckblick]')).toHaveCount(0);
  await expect(page.locator('[data-hinweis]')).toContainText(T('These are observations from past prices and the result of your own rule. Nothing here predicts a price and nothing is investment advice. Everything stays on your devices.').slice(0, 30));
  await shot(page, info, 'kursblick-entscheidung-leer');

  // an amount and two factors: the suggestion is the amount times the factors that apply
  const regel = { grundbetrag: 500, rot: 2, teuer: 0.5 };
  await page.locator("[data-betrag]").fill("500");
  await page.locator('[data-faktor-rot]').selectOption('2');
  await page.locator('[data-faktor-teuer]').selectOption('0.5');
  const v = regelVorschlag(GOLD, GOLD.length - 1, regel);
  await expect(page.locator('[data-vorschlag] b')).toContainText(num(v.betrag));
  await expect(page.locator('[data-regel-leer]')).toHaveCount(0);
  // the look back over the last months against «always the same»
  const r = rueckblick(GOLD, regel);
  expect(r.monate.length).toBe(60);
  await expect(page.locator('[data-rueckblick]')).toContainText(num(r.gleich.einbezahlt));
  await expect(page.locator('[data-rueckblick]')).toContainText(num(r.regel.einbezahlt));
  await expect(page.locator('[data-unterschied]')).toBeVisible();
  await page.locator('[data-rueckblick] summary').click();
  await expect(page.locator('[data-rueckblick] details tbody tr')).toHaveCount(60);
  await shot(page, info, 'kursblick-entscheidung');

  // the rule stays on the device and nothing of it goes to the price service
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('[data-betrag]')).toHaveValue('500');
  await expect(page.locator('[data-faktor-rot]')).toHaveValue('2');
  await expect(page.locator('[data-faktor-teuer]')).toHaveValue('0.5');
  const saved = await page.evaluate(() => new Promise((res) => {
    const open = indexedDB.databases ? indexedDB.databases() : Promise.resolve([]);
    open.then((dbs) => {
      const name = dbs[0]?.name;
      const rq = indexedDB.open(name);
      rq.onsuccess = () => {
        const get = rq.result.transaction('settings').objectStore('settings').get('kurse.regeln');
        get.onsuccess = () => res(get.result?.value ?? null);
      };
    });
  }));
  expect(saved).toEqual({ gold: regel });

  // the small app has its own tab for it, and nothing runs off the side on a small phone
  await page.goto('./apps/kursblick/');
  await page.getByRole('navigation').getByRole('link', { name: T('Gold'), exact: true }).first().click();
  await expect(page.locator('[data-regel]')).toBeVisible();
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
  expect(errors).toEqual([]);
});

test('Kursblick Depot: Depots, Käufe und Verkäufe eintragen, Übungsdepot, Übernahme aus Meine Zahlen; privat auf dem Gerät', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const pro_g = lastGold / 1000;
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  const sheet = page.locator('[data-eintrag-sheet]');
  const eintrag = async (art, f) => {
    await page.locator('[data-eintrag-neu]').click();
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: T({ kauf: 'Buy', verkauf: 'Sale' }[art]), exact: true }).click();
    await sheet.locator('input[type="date"]').fill(f.tag);
    await sheet.locator('[data-eintrag-menge]').fill(String(f.menge));
    await sheet.locator('[data-eintrag-preis]').fill(String(f.preis));
    if (f.gebuehr) await sheet.locator('[data-eintrag-gebuehr]').fill(String(f.gebuehr));
    await sheet.locator('[data-eintrag-save]').click();
  };

  // nothing yet: the page says why and offers the first step
  await page.goto('./#/kurse');
  await page.getByRole('group', { name: T('View') }).getByRole('button', { name: T('My investments|kurs'), exact: true }).click();
  await expect(page).toHaveURL(/#\/kurse\/anlagen$/);
  await expect(page.getByText(T('No portfolio yet'))).toBeVisible();
  await shot(page, info, 'kursblick-depot-leer');

  // a portfolio needs a name
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  const ds = page.locator('[data-depot-sheet]');
  await ds.locator('[data-depot-save]').click();
  await expect(ds.locator('[data-depot-fehler]')).toBeVisible();
  await ds.locator('[data-depot-name]').fill('Meine Bank');
  await ds.locator('[data-depot-save]').click();
  await expect(ds).toHaveCount(0);
  await expect(page.locator('[data-depot-leer]')).toBeVisible();

  // two buys and a sale: the average price, the value and the profit follow the calculation
  await eintrag('kauf', { tag: '2026-01-05', menge: 10, preis: 50, gebuehr: 5 });
  await expect(sheet).toHaveCount(0);
  await eintrag('kauf', { tag: '2026-02-05', menge: 10, preis: 60 });
  await eintrag('verkauf', { tag: '2026-03-05', menge: 5, preis: 70, gebuehr: 2 });
  await expect(page.locator('[data-eintrag]')).toHaveCount(3);
  const E = [
    { id: 'a', art: 'kauf', titel: 'gold', tag: '2026-01-05', menge: 10, preis: 50, gebuehr: 5 },
    { id: 'b', art: 'kauf', titel: 'gold', tag: '2026-02-05', menge: 10, preis: 60, gebuehr: 0 },
    { id: 'c', art: 'verkauf', titel: 'gold', tag: '2026-03-05', menge: 5, preis: 70, gebuehr: 2 },
  ];
  const w = bewerteRechnung(rechne(E), { gold: pro_g });
  expect(w.positionen[0].menge).toBe(15);
  expect(digits(await page.locator('[data-wert]').innerText())).toBe(String(Math.round(w.wert)));
  const pos = page.locator('[data-position="gold"]');
  await expect(pos).toContainText('15');
  await expect(pos).toContainText('55.25'); // the average price: 1105 francs for 20 grams
  await expect(page.locator('[data-gesamt]')).toContainText(num(Math.abs(w.gesamt)));
  await shot(page, info, 'kursblick-depot');

  // a sale of more than is held is refused with a sentence, and a change of an entry works
  await page.locator('[data-eintrag-neu]').click();
  await sheet.getByRole('button', { name: T('Sale'), exact: true }).click();
  await sheet.locator('input[type="date"]').fill('2026-04-01');
  await sheet.locator('[data-eintrag-menge]').fill('100');
  await sheet.locator('[data-eintrag-preis]').fill('70');
  await sheet.locator('[data-eintrag-save]').click();
  await expect(sheet.locator('[data-eintrag-fehler]')).toBeVisible();
  await sheet.getByRole('button', { name: T('Cancel') }).click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(3);
  const letzter = page.locator('[data-eintrag]').first(); // the newest first: the sale
  await more(letzter).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Change')}`) }).click();
  await sheet.locator('[data-eintrag-menge]').fill('6');
  await sheet.locator('[data-eintrag-save]').click();
  await expect(page.locator('[data-position="gold"]')).toContainText('14');

  // delete with Undo
  await more(page.locator('[data-eintrag]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(3);

  // a practice portfolio is its own, marked, and never counts
  await page.locator('[data-depot-neu]').click();
  await ds.locator('[data-depot-name]').fill('Gold-Test');
  await ds.getByRole('button', { name: T('Practice (made up)'), exact: true }).click();
  await ds.locator('[data-depot-save]').click();
  await expect(page.locator('[data-uebung]')).toBeVisible();
  await expect(page.locator('[data-depot-leer]')).toBeVisible();
  await eintrag('kauf', { tag: '2026-01-05', menge: 3, preis: 55 });
  await expect(page.locator('[data-eintrag]')).toHaveCount(1);

  // it all stays after a reload
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('[data-depots]')).toContainText('Meine Bank');
  await expect(page.locator('[data-depots]')).toContainText('Gold-Test');
  const saved = await page.evaluate(() => new Promise((res) => {
    indexedDB.databases().then((dbs) => {
      const rq = indexedDB.open(dbs[0].name);
      rq.onsuccess = () => {
        const get = rq.result.transaction('settings').objectStore('settings').get('kurse.journal');
        get.onsuccess = () => res(get.result?.value ?? null);
      };
    });
  }));
  expect(saved.depots.map((d) => [d.name, d.art, d.eintraege.length])).toEqual([['Meine Bank', 'echt', 3], ['Gold-Test', 'uebung', 1]]);

  // delete a portfolio: the entries can go to the other one, and Undo brings it all back
  await page.locator('[data-depots]').getByRole('button', { name: /Gold-Test/ }).click();
  await more(page.locator('[data-depot]')).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.getByRole('radio', { name: 'Meine Bank' }).check();
  await page.locator('dialog.gds').getByRole('button', { name: new RegExp(`^${T('Delete')}`) }).click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(4);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-depots]')).toContainText('Gold-Test');

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const wd of [320, 390]) {
    await page.setViewportSize({ width: wd, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(wd);
  }
  expect(errors).toEqual([]);
});

test('Kursblick Depot: der Bestand aus Meine Zahlen wird als Eröffnung übernommen, Meine Zahlen bleibt', async ({ page, context }, info) => {
  const errors = await start(page, context);
  // what «My numbers» holds: 100 grams of gold for 5000 francs, bought on 1 March 2024
  await page.goto('./#/kurse/bestand');
  await page.getByRole('button', { name: T('Add to my holdings') }).first().click();
  const ps = page.locator('[data-posten-sheet]');
  await ps.getByRole('button', { name: T('Gold'), exact: true }).click();
  await ps.locator('[data-posten-menge]').fill('100');
  await ps.locator('[data-posten-einstand]').fill('5000');
  await ps.locator('input[type="date"]').fill('2024-03-01');
  await ps.locator('[data-posten-save]').click();
  await expect(page.locator('[data-bestand] [data-posten]')).toHaveCount(1);
  await page.waitForTimeout(600);
  await page.goto('./#/kurse/portfolio');
  await page.reload();
  await expect(page.locator('[data-uebernahme]')).toBeVisible();
  await shot(page, info, 'kursblick-depot-uebernahme');
  // Undo takes the takeover back, then it is done again for good
  await page.locator('[data-uebernehmen]').click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(1);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(0);
  await expect(page.locator('[data-uebernahme]')).toBeVisible();
  await page.locator('[data-uebernehmen]').click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(1);
  await expect(page.locator('[data-eintrag]')).toContainText(T('Opening'));
  await expect(page.locator('[data-position="gold"]')).toContainText('100');
  await expect(page.locator('[data-uebernahme]')).toHaveCount(0); // taken over once, nothing doubles
  // «My numbers» is as it was
  await page.goto('./#/kurse/bestand');
  await expect(page.locator('[data-bestand] [data-posten]')).toHaveCount(1);
  await page.goto('./#/kurse/portfolio');
  await expect(page.locator('[data-eintrag]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Kursblick Verteilung: Gruppen mit Ziel, Titel einordnen, Werte von Hand, Gruppe löschen mit Rückgängig; privat auf dem Gerät', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  const sheet = page.locator('[data-eintrag-sheet]');
  const pro_g = lastGold / 1000;

  // nothing yet: the picture says what it is and offers the first step
  await page.goto('./#/kurse/portfolio');
  await expect(page.locator('[data-verteilung-leer]')).toBeVisible();
  await expect(page.locator('[data-vgruppe]')).toHaveCount(6);

  // a portfolio with 10 grams of gold at 50 francs a gram and 4 pieces of a share
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  await page.locator('[data-depot-name]').fill('Meine Bank');
  await page.locator('[data-depot-save]').click();
  await page.locator('[data-eintrag-neu]').click();
  await sheet.locator('input[type="date"]').fill('2026-01-05');
  await sheet.locator('[data-eintrag-menge]').fill('10');
  await sheet.locator('[data-eintrag-preis]').fill('50');
  await sheet.locator('[data-eintrag-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-gesamt-verteilung]')).toContainText(num(10 * pro_g));

  // a value by hand: a savings account, counted in «Savings and cash»
  await page.locator('[data-hand-neu]').click();
  const hs = page.locator('[data-hand-sheet]');
  await hs.locator('[data-hand-save]').click();
  await expect(hs.locator('[data-hand-fehler]')).toBeVisible(); // a name is needed
  await hs.locator('[data-hand-name]').fill('Sparkonto');
  await hs.locator('[data-hand-gruppe]').selectOption('cash');
  await hs.locator('[data-hand-wert]').fill('x');
  await hs.locator('[data-hand-save]').click();
  await expect(hs.locator('[data-hand-fehler]')).toBeVisible(); // a number is needed
  await hs.locator('[data-hand-wert]').fill('5000');
  await hs.locator('[data-hand-save]').click();
  await expect(hs).toHaveCount(0);
  await expect(page.locator('[data-hand]')).toHaveCount(1);
  const gesamt = 10 * pro_g + 5000;
  await expect(page.locator('[data-gesamt-verteilung]')).toContainText(num(gesamt));

  // a goal: gold should be 50 %, it is about 16 %: below the goal, by points and francs
  await page.locator('[data-ziel="gold"]').fill('50');
  const jetzt = ((10 * pro_g) / gesamt) * 100;
  const punkte = Math.round(Math.abs(jetzt - 50));
  await expect(page.locator('[data-status="gold"]')).toContainText('unter dem Ziel');
  await expect(page.locator('[data-status="gold"]')).toContainText(String(punkte));
  await expect(page.locator('[data-status="cash"]')).toContainText(T('No goal set.'));
  await shot(page, info, 'kursblick-verteilung');

  // the band: a goal inside it is «within your band»
  await page.locator('[data-spielraum]').fill('50');
  await expect(page.locator('[data-status="gold"]')).toContainText(T('Within your band.'));
  await page.locator('[data-spielraum]').fill('5');

  // a share is sorted into a group; until then it waits under «Not sorted yet» and still counts for the whole
  await page.locator('[data-eintrag-neu]').click();
  await sheet.locator('[data-eintrag-titel]').fill('NESN.SW');
  await sheet.locator('input[type="date"]').fill('2026-01-05');
  await sheet.locator('[data-eintrag-menge]').fill('4');
  await sheet.locator('[data-eintrag-preis]').fill('90');
  await sheet.locator('[data-eintrag-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-ungeordnet-titel="NESN.SW"]')).toBeVisible();
  await page.locator('[data-sortieren="NESN.SW"]').selectOption('aktien');
  await expect(page.locator('[data-ungeordnet]')).toHaveCount(0);
  await expect(page.locator('[data-sortiert-titel="NESN.SW"]')).toBeVisible();

  // a group is renamed, one is deleted (its value goes to another group) and Undo brings it back
  const cash = page.locator('[data-vgruppe="cash"]');
  await more(cash).first().click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Rename')}`) }).click();
  await cash.locator('[data-group-rename] input').fill('Konten');
  await cash.locator('[data-group-rename] button[type="submit"]').click();
  await expect(cash).toContainText('Konten');
  await more(cash).first().click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.locator('dialog[open] .btn.del').click();
  await expect(page.locator('[data-vgruppe="cash"]')).toHaveCount(0);
  await expect(page.locator('[data-hand]')).toContainText(T('No group')); // the value stays, without a group
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-vgruppe="cash"]')).toBeVisible();

  // it stays after a reload (the setting lives on the device)
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('[data-hand]')).toHaveCount(1);
  await expect(page.locator('[data-ziel="gold"]')).toHaveValue('50');

  // a value by hand is changed and deleted with Undo
  await more(page.locator('[data-hand]')).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(page.locator('[data-hand]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-hand]')).toHaveCount(1);

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
  expect(errors).toEqual([]);
});

test('Kursblick Depot: der Schlusskurs des gewählten Tages füllt den Preis ein, ein eigener Preis bleibt', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const sheet = page.locator('[data-eintrag-sheet]');
  const pts = titelAnswer('y:NESN.SW').points;
  const close = (day) => String(Math.round(pts.find((p) => p[0] === day)[1] * 100) / 100);

  await page.goto('./#/kurse/portfolio');
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  await page.locator('[data-depot-name]').fill('Übung');
  await page.locator('[data-depot-save]').click();
  await page.locator('[data-eintrag-neu]').click();
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-eintrag-titel]').fill('nesn.sw');

  // a Friday: that day's close
  await sheet.locator('input[type="date"]').fill('2026-11-13');
  await expect(sheet.locator('[data-eintrag-preis]')).toHaveValue(close('2026-11-13'));
  await expect(sheet.locator('[data-eintrag-kurs-text]')).not.toContainText(T('That day had no trading, so this is the last trading day before it.'));

  // a Saturday: the last trading day before it, and the text says so
  await sheet.locator('input[type="date"]').fill('2026-11-14');
  await expect(sheet.locator('[data-eintrag-preis]')).toHaveValue(close('2026-11-13'));
  await expect(sheet.locator('[data-eintrag-kurs-text]')).toContainText(T('That day had no trading, so this is the last trading day before it.'));
  await shot(page, info, 'kursblick-schlusskurs');

  // an own price stays when the day changes; «Use this close» brings the close back
  await sheet.locator('[data-eintrag-preis]').fill('123.45');
  await sheet.locator('input[type="date"]').fill('2026-11-12');
  await expect(sheet.locator('[data-eintrag-kurs]')).toBeVisible();
  await expect(sheet.locator('[data-eintrag-preis]')).toHaveValue('123.45');
  await sheet.locator('[data-eintrag-kurs]').click();
  await expect(sheet.locator('[data-eintrag-preis]')).toHaveValue(close('2026-11-12'));

  // the entry keeps the price that stands there
  await sheet.locator('[data-eintrag-menge]').fill('4');
  await sheet.locator('[data-eintrag-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-position="NESN.SW"]')).toContainText('4');
  expect(errors).toEqual([]);
});

test('Kursblick Depot: eine Liste einlesen (Datei), ohne Preis gilt der Schlusskurs des Tages, zweimal doppelt nichts; Rückgängig', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const ls = page.locator('[data-liste-sheet]');
  const pts = titelAnswer('y:SAP.DE').points;
  const close = Math.round(pts.find((p) => p[0] === '2026-06-30')[1] * 100) / 100;

  await page.goto('./#/kurse/portfolio');
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  await page.locator('[data-depot-name]').fill('Liste');
  await page.locator('[data-depot-save]').click();

  await page.locator('[data-liste-neu]').click();
  await expect(ls).toBeVisible();
  await expect(ls.locator('[data-liste-save]')).toBeDisabled(); // nothing to read yet
  await ls.locator('[data-liste-datei]').setInputFiles({ name: 'liste.csv', mimeType: 'text/csv', buffer: Buffer.from('titel;menge;preis;gebuehr\nNESN.SW;100;90.5;\nSAP.DE;20\n?!;1\n', 'utf8') });
  await expect(ls.locator('[data-liste-stand]')).toContainText(T('{n} lines ready.', { n: 2 }));
  await expect(ls.locator('[data-liste-stand]')).toContainText(T('Not understood: lines {nr}.', { nr: 4 }));
  await ls.locator('input[type="date"]').fill('2026-06-30');
  await shot(page, info, 'kursblick-liste');
  await ls.locator('[data-liste-save]').click();
  await expect(ls).toHaveCount(0);
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);
  await expect(page.locator('[data-position="NESN.SW"]')).toContainText('100');
  await expect(page.locator('[data-position="SAP.DE"]')).toContainText(String(close).replace('.', '.'));
  await expect(page.getByText(T('The day of the purchase was not known: it counts from this day.')).first()).toBeVisible();

  // the same list twice: nothing is doubled, the window says so
  await page.locator('[data-liste-neu]').click();
  await ls.locator('[data-liste-text]').fill('NESN.SW;100;90.5');
  await ls.locator('input[type="date"]').fill('2026-06-30');
  await ls.locator('[data-liste-save]').click();
  await expect(ls.locator('[data-liste-fehler]')).toBeVisible();
  await ls.getByRole('button', { name: T('Cancel') }).click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);

  // a new title in a second list, then Undo
  await page.locator('[data-liste-neu]').click();
  await ls.locator('[data-liste-text]').fill('GIVN.SW;5;3000');
  await ls.locator('input[type="date"]').fill('2026-06-30');
  await ls.locator('[data-liste-save]').click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(3);
  // The entries show 3 as soon as the list is kept in memory; the note comes only after the database write. Until it stands,
  // the note of the FIRST list is still the newest one and also says «Undo»: take the note of this list by its text.
  const note = page.locator('.rtoast').filter({ hasText: T('Read in: {n} entries.', { n: 1 }) });
  await note.getByRole('button', { name: T('Undo') }).click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('Kursblick Depot: Übungsdepot mit Startkapital führt das Bargeld, ohne Startkapital nur die Stücke', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const pro_g = lastGold / 1000;
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  const sheet = page.locator('[data-eintrag-sheet]');
  const ds = page.locator('[data-depot-sheet]');
  const kauf = async (menge, preis) => {
    await page.locator('[data-eintrag-neu]').click();
    await sheet.locator('input[type="date"]').fill('2026-01-05');
    await sheet.locator('[data-eintrag-menge]').fill(String(menge));
    await sheet.locator('[data-eintrag-preis]').fill(String(preis));
    await sheet.locator('[data-eintrag-save]').click();
    await expect(sheet).toHaveCount(0);
  };

  await page.goto('./#/kurse/portfolio');
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  await ds.locator('[data-depot-name]').fill('Mein Spiel');
  // the start capital belongs to a practice portfolio only
  await expect(ds.locator('[data-depot-start]')).toHaveCount(0);
  await ds.getByRole('button', { name: T('Practice (made up)'), exact: true }).click();
  await ds.locator('[data-depot-start]').fill('viel');
  await ds.locator('[data-depot-save]').click();
  await expect(ds.locator('[data-depot-fehler]')).toBeVisible();
  await ds.locator('[data-depot-start]').fill("10'000");
  await ds.locator('[data-depot-save]').click();
  await expect(ds).toHaveCount(0);
  await expect(page.locator('[data-kasse]')).toContainText(num(10000));
  await expect(page.locator('[data-gesamtwert]')).toContainText(num(10000));

  // a buy takes from the cash; the whole is the cash and the positions
  await kauf(10, 50);
  await expect(page.locator('[data-kasse]')).toContainText(num(9500));
  await expect(page.locator('[data-gesamtwert]')).toContainText(num(9500 + 10 * pro_g));
  await expect(page.locator('[data-seit-start]')).toContainText('%');
  await shot(page, info, 'kursblick-startkapital');

  // more than the cash is not blocked, it is said
  await kauf(1000, 50);
  await expect(page.locator('[data-kasse-minus]')).toBeVisible();

  // the start capital can be changed and taken away: then only the pieces are followed
  await more(page.locator('[data-depot]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Change')}`) }).click();
  await ds.locator('[data-depot-start]').fill('');
  await ds.locator('[data-depot-save]').click();
  await expect(ds).toHaveCount(0);
  await expect(page.locator('[data-kasse]')).toHaveCount(0);
  await expect(page.locator('[data-wert]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Kursblick Depot: ein Depot kopieren (ganz oder bis zu einem Tag), die Kopie ist ein Übungsdepot und das Original bleibt', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  const sheet = page.locator('[data-eintrag-sheet]');
  const ks = page.locator('[data-kopie-sheet]');
  const kauf = async (tag, menge, preis) => {
    await page.locator('[data-eintrag-neu]').click();
    await sheet.locator('input[type="date"]').fill(tag);
    await sheet.locator('[data-eintrag-menge]').fill(String(menge));
    await sheet.locator('[data-eintrag-preis]').fill(String(preis));
    await sheet.locator('[data-eintrag-save]').click();
    await expect(sheet).toHaveCount(0);
  };

  await page.goto('./#/kurse/portfolio');
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  await page.locator('[data-depot-name]').fill('Echt');
  await page.locator('[data-depot-save]').click();
  await kauf('2026-01-05', 10, 50);
  await kauf('2026-02-05', 10, 60);
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);

  // a copy up to a day: only the first buy, as a practice portfolio, selected right away
  await more(page.locator('[data-depot]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Copy')}`) }).click();
  await expect(ks.locator('[data-kopie-name]')).toHaveValue(T('{name} copy', { name: 'Echt' }));
  await ks.getByRole('button', { name: T('Up to a day'), exact: true }).click();
  await ks.locator('input[type="date"]').fill('2026-01-31');
  await shot(page, info, 'kursblick-kopie');
  await ks.locator('[data-kopie-save]').click();
  await expect(ks).toHaveCount(0);
  await expect(page.locator('[data-uebung]')).toBeVisible();
  await expect(page.locator('[data-eintrag]')).toHaveCount(1);

  // the copy goes its own way: one more buy there, the original keeps its two entries
  await kauf('2026-03-05', 5, 70);
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);
  await page.getByRole('group', { name: T('Portfolio') }).getByRole('button', { name: 'Echt', exact: true }).click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);
  await expect(page.locator('[data-position="gold"]')).toContainText('20');

  // a whole copy of the original, then Undo takes it away
  await more(page.locator('[data-depot]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Copy')}`) }).click();
  await ks.locator('[data-kopie-name]').fill('');
  await ks.locator('[data-kopie-save]').click();
  await expect(ks.locator('[data-kopie-fehler]')).toBeVisible(); // a name is needed
  await ks.locator('[data-kopie-name]').fill('Ganze Kopie');
  await ks.locator('[data-kopie-save]').click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(2);
  await expect(page.getByRole('group', { name: T('Portfolio') }).getByRole('button', { name: /Ganze Kopie/ })).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.getByRole('group', { name: T('Portfolio') }).getByRole('button', { name: /Ganze Kopie/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Kursblick Depot: das Beispielkonto aus erfundenen Stückzahlen, umbenennen, löschen, zurückholen', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });

  // nothing yet: the empty page offers the example next to «Add a portfolio»
  await page.goto('./#/kurse/portfolio');
  await expect(page.getByText(T('No portfolio yet'))).toBeVisible();
  await page.getByRole('button', { name: T('Try an example portfolio') }).click();
  await expect(page.locator('[data-depot]')).toBeVisible();
  await expect(page.locator('[data-depot] h2')).toContainText(T('Example portfolio'));
  await expect(page.locator('[data-uebung]')).toBeVisible();
  await expect(page.locator('[data-eintrag]')).toHaveCount(8);
  await expect(page.locator('[data-kasse]')).toBeVisible();
  await expect(page.locator('[data-gesamtwert]')).toContainText('CHF');
  await expect(page.locator('[data-beispiel-neu]')).toHaveCount(0); // it is there: nothing to bring back
  await shot(page, info, 'kursblick-beispiel');

  // it is an ordinary portfolio: renamed (it keeps its mark), then deleted, and then it can be brought back
  await more(page.locator('[data-depot]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Change')}`) }).click();
  await page.locator('[data-depot-name]').fill('Mein Spiel');
  await page.locator('[data-depot-save]').click();
  await expect(page.locator('[data-depot] h2')).toContainText('Mein Spiel');
  await more(page.locator('[data-depot]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).click();
  await page.locator('dialog.gds').getByRole('button', { name: new RegExp(`^${T('Delete')}`) }).click();
  await expect(page.locator('[data-depot]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Try an example portfolio') }).click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(8);

  // a second portfolio of the person: the example can come back next to it only when it is gone
  await page.locator('[data-depot-neu]').click();
  await page.locator('[data-depot-name]').fill('Eigenes');
  await page.locator('[data-depot-save]').click();
  await expect(page.locator('[data-beispiel-neu]')).toHaveCount(0); // the example is still there
  expect(errors).toEqual([]);
});

test('Kursblick Depot: als Liste exportieren, auf das Startkapital zurücksetzen mit Rückgängig, zwei Depots vergleichen', async ({ page, context }, info) => {
  const errors = await start(page, context);
  const more = (row) => row.getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) });
  const sheet = page.locator('[data-eintrag-sheet]');
  const ds = page.locator('[data-depot-sheet]');
  const kauf = async (tag, menge, preis, titel = 'gold') => {
    await page.locator('[data-eintrag-neu]').click();
    await sheet.locator('[data-eintrag-titel]').fill(titel);
    await sheet.locator('input[type="date"]').fill(tag);
    await sheet.locator('[data-eintrag-menge]').fill(String(menge));
    await sheet.locator('[data-eintrag-preis]').fill(String(preis));
    await sheet.locator('[data-eintrag-save]').click();
    await expect(sheet).toHaveCount(0);
  };

  await page.goto('./#/kurse/portfolio');
  await page.getByRole('button', { name: T('Add a portfolio') }).click();
  await ds.locator('[data-depot-name]').fill('Mein Spiel');
  await ds.getByRole('button', { name: T('Practice (made up)'), exact: true }).click();
  await ds.locator('[data-depot-start]').fill('20000');
  await ds.locator('[data-depot-save]').click();
  await kauf('2026-01-05', 10, 50);
  await kauf('2026-02-05', 10, 60);
  await kauf('2026-02-10', 5, 90, 'NESN.SW');
  await expect(page.locator('[data-vergleich-depots]')).toHaveCount(0); // one portfolio: nothing to compare with

  // export: a file with the positions, average price
  await more(page.locator('[data-depot]').first()).click();
  const [datei] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: new RegExp(`^${T('Export as list')}`) }).click()]);
  expect(datei.suggestedFilename()).toBe('Mein-Spiel.csv');
  const inhalt = (await (await import('node:fs/promises')).readFile(await datei.path(), 'utf8')).trim().split('\n');
  expect(inhalt).toEqual(['titel;menge;preis;gebuehr', 'gold;20;55;', 'NESN.SW;5;90;']);

  // a second portfolio, then the comparison: the numbers side by side and the chart
  await page.locator('[data-depot-neu]').click();
  await ds.locator('[data-depot-name]').fill('Ohne Start');
  await ds.locator('[data-depot-save]').click();
  await kauf('2026-03-05', 4, 70);
  await page.getByRole('group', { name: T('Portfolio') }).getByRole('button', { name: 'Mein Spiel', exact: false }).first().click();
  const vgl = page.locator('[data-vergleich-depots]');
  await expect(vgl).toBeVisible();
  await expect(vgl.locator('[data-vergleich-zeile="gesamt"]')).toBeVisible();
  await expect(vgl.locator('[data-vergleich-zeile="kasse"]')).toBeVisible(); // one of the two has a start capital
  await expect(vgl.locator('[data-vergleich-kurve]')).toBeVisible();
  await shot(page, info, 'kursblick-vergleich');

  // reset: the entries go, the start capital stays, Undo brings everything back
  await more(page.locator('[data-depot]').first()).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Reset')}`) }).click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(0);
  await expect(page.locator('[data-kasse]')).toContainText(num(20000));
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-eintrag]')).toHaveCount(3);
  await expect(page.locator('[data-kasse]')).not.toContainText(num(20000));
  expect(errors).toEqual([]);
});

test('Kursblick: neue Titel entdecken, Wunschliste als eigener Reiter gegen Index, Kosten bei deiner Bank', async ({ page, context }, info) => {
  // the invented series end on Friday 20.11.2026 («today» of the tests' world is Saturday 21.11.2026, kursblick-data.js); the example wish list is bought 60 days back and
  // needs prices from that day on. With the shifted clock «today» runs on (Jan 2027: the day 60 days back is after the last price, no curve, red), so this test keeps the world's day.
  await page.clock.setFixedTime(new Date('2026-11-21T12:00:00+01:00'));
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 3000 : 5600 });

  // Märkte: a suggestion by kind goes into the list with one tap, and Undo takes it out again
  await page.goto('./#/kurse/maerkte');
  const ent = page.locator('[data-entdecken]');
  await expect(ent).toBeVisible();
  await ent.getByRole('button', { name: T('Tech|kurs'), exact: true }).click();
  await expect(ent.locator('[data-vorschlag="AAPL"]')).toBeVisible();
  await frame(page, '[data-entdecken]');
  await shot(page, info, 'kursblick-entdecken');
  await ent.locator('[data-vorschlag="AAPL"]').getByRole('button').click();
  await expect(ent.locator('[data-vorschlag="AAPL"]')).toHaveCount(0);
  await expect(page.locator('[data-titel="AAPL"]')).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(page.locator('[data-titel="AAPL"]')).toHaveCount(0);
  await expect(ent.locator('[data-vorschlag="AAPL"]')).toBeVisible();

  // Wunschliste: its own tab; empty at first, then the example portfolio with the index comparison
  await page.goto('./#/kurse/wunschliste');
  await expect(page.getByText(T('No wish list yet'))).toBeVisible();
  await page.getByRole('button', { name: T('New wish list') }).click();
  await expect(page.locator('[data-depot] h2')).toContainText(T('Wish list'));
  await expect(page.locator('[data-depots]')).toHaveCount(0); // no picker, no «new portfolio» here
  const wi = page.locator('[data-wunsch-index]');
  await expect(wi.locator('[data-wunsch-zeile="wunsch"]')).toBeVisible();
  await expect(wi.locator('[data-wunsch-zeile="smi"]')).toBeVisible();
  await expect(wi.locator('[data-wunsch-zeile="welt"]')).toBeVisible();
  await expect(wi.locator('[data-chart="wunschindex"]')).toBeVisible();

  // Kosten: the table of the bank (typed), example orders, and what the portfolio cost over the last 12 months
  const kosten = page.locator('[data-kosten]');
  await expect(kosten.locator('[data-kosten-leer]')).toBeVisible();
  await kosten.locator('[data-stufe-neu]').click();
  await kosten.locator('[data-stufe-bis]').fill('abc');
  await kosten.locator('[data-stufe-fix]').fill('9');
  await kosten.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(kosten.locator('[data-stufe-fehler]')).toBeVisible(); // the limit is no number
  await kosten.locator('[data-stufe-bis]').fill("5'000");
  await kosten.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(kosten.locator('[data-stufe="5000"]')).toBeVisible();
  await kosten.locator('[data-stufe-neu]').click();
  await kosten.locator('[data-stufe-fix]').fill('19');
  await kosten.locator('[data-stufe-prozent]').fill('0,05');
  await kosten.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(kosten.locator('[data-stufe="offen"]')).toBeVisible();
  await expect(kosten.locator('[data-kosten-beispiele] tbody tr')).toHaveCount(3);
  await expect(kosten.locator('[data-kosten-jahr]')).toBeVisible();
  await expect(kosten.locator('[data-kosten-jahr]')).toContainText(T('By your fee table'));
  await frame(page, '[data-wunsch-index], [data-kosten]');
  await shot(page, info, 'kursblick-wunschliste');
  // a step goes with a question and Undo (the older notes with their own Undo, like «wish list created», have gone first)
  await expect(page.getByRole('button', { name: T('Undo') })).toHaveCount(0, { timeout: 30_000 });
  await kosten.locator('[data-stufe="5000"]').getByRole('button', { name: new RegExp(T('More for {what}', { what: '' }).trim()) }).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Delete')}`) }).last().click();
  await page.getByTestId('ask-delete').locator('.btn.del').click();
  await expect(kosten.locator('[data-stufe="5000"]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(kosten.locator('[data-stufe="5000"]')).toBeVisible();
  // the table stays after a reload
  await expect.poll(() => page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('kurse.gebuehren');
      q.onsuccess = () => { r.result.close(); ok(q.result?.value?.stufen?.length ?? 0); };
    };
  }))).toBe(2);
  await page.reload();
  await expect(page.locator('[data-kosten] [data-stufe="5000"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Kursblick Meine Anlagen: Reiter, die alten Adressen zeigen dasselbe, Teile als zweite Auswahl', async ({ page, context }, info) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse');
  const reiter = page.getByRole('group', { name: T('View') }).getByRole('button');
  // four tabs (Kursblick aufräumen, Noah «1a» 19.12.2026): the sources are the line at the end of every view
  await expect(reiter).toHaveText([T('Today|kurs'), T('Gold'), T('My investments|kurs'), T('Ideas|kurs')]);
  await page.locator('[data-stand-zeit] a').click();
  await expect(page).toHaveURL(/#\/kurse\/quellen$/);
  await expect(page.locator('[data-quellen]')).toBeVisible();
  await page.goto('./#/kurse');
  await page.goto('./#/kurse/anlagen');
  await frame(page, '.kseg');
  await shot(page, info, 'kursblick-meine-anlagen');
  const teile = page.getByRole('group', { name: T('Part|kurs') });
  const lit = (name) => expect(page.getByRole('group', { name: T('View') }).getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
  // old address → the part and the lit tab
  for (const [hash, teil] of [['portfolio', 'Portfolio|kurs'], ['wunschliste', 'Wish list|kurs'], ['bestand', 'My numbers|kurs'], ['anlagen', 'Portfolio|kurs'], ['anlagen/zahlen', 'My numbers|kurs'], ['anlagen/gibtsnicht', 'Portfolio|kurs']]) {
    await page.goto(`./#/kurse/${hash}`);
    await lit(T('My investments|kurs'));
    await expect(teile.getByRole('button', { name: T(teil), exact: true })).toHaveAttribute('aria-pressed', 'true');
  }
  // the second choice changes the part and the address
  await page.goto('./#/kurse/anlagen');
  await teile.getByRole('button', { name: T('Wish list|kurs'), exact: true }).click();
  await expect(page).toHaveURL(/#\/kurse\/anlagen\/wunschliste$/);
  await expect(teile.getByRole('button', { name: T('Wish list|kurs'), exact: true })).toHaveAttribute('aria-pressed', 'true');
  // the old decision address shows the Gold page with the decision at its end; the markets stay under Start
  await page.goto('./#/kurse/entscheidung');
  await lit(T('Gold'));
  await expect(page.locator('[data-entscheidung] [data-regel]')).toBeAttached();
  await page.goto('./#/kurse/maerkte');
  // the markets lie behind Start but are no tab: no tab is lit, a tap on «Today» leads back (Noah «a» 01.01.2027)
  const reiterGruppe = page.getByRole('group', { name: T('View') });
  await expect(reiterGruppe.locator('[aria-pressed="true"]')).toHaveCount(0);
  await reiterGruppe.getByRole('button', { name: T('Today|kurs'), exact: true }).click();
  await expect(page).toHaveURL(/#\/kurse$/);
  await lit(T('Today|kurs'));
  expect(errors).toEqual([]);
});

test('Kursblick Wochenrückblick: die Woche in Zahlen für SMI, Welt-ETF, Gold, Silber, Platin, Palladium und Dollar, Bewegungen über 5 % genannt', async ({ page, context }, info) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse');
  const karte = page.locator('[data-wochenblick]');
  await expect(karte).toBeVisible();
  await expect(karte.locator('[data-woche-zeile]')).toHaveCount(7);
  await expect(karte.locator('[data-woche-zeile="platin"] [data-woche-pct]')).toBeVisible();

  // each percent is worked out from the series: the same answer as the calculation
  const fmt = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  const punkte = { smi: FIXTURE.smi.points, usdchf: FIXTURE.usdchf.points, gold: GOLD, 'y:SWDA.SW': titelAnswer('y:SWDA.SW').points, 'y:SI=F': titelAnswer('y:SI=F').points, 'y:PL=F': titelAnswer('y:PL=F').points, 'y:PA=F': titelAnswer('y:PA=F').points };
  const rows = wochenZeilen(punkte);
  for (const r of rows) await expect(karte.locator(`[data-woche-zeile="${r.id}"] [data-woche-pct]`)).toHaveText(fmt(woche(r.points).pct));
  expect(woche(GOLD).to[0]).toBe(GOLD[GOLD.length - 1][0]);

  // a move of more than 5 % is marked in its row and named in the sentence of the week at the top of Kursblick
  // (Noah «1a 2a 3a 4a» 19.12.2026: the line on the card went into that sentence); the others are not marked
  const gross = rows.filter((r) => bewegt(woche(r.points).pct)).sort((a, b) => Math.abs(woche(b.points).pct) - Math.abs(woche(a.points).pct));
  await expect(karte.locator('[data-bewegt]')).toHaveCount(gross.length);
  await expect(karte.locator('[data-woche-gross]')).toHaveCount(0);
  const satz = page.locator('[data-wochensatz]');
  await expect(satz).toBeVisible();
  if (gross.length) {
    await expect(satz).toHaveAttribute('data-art', 'stark');
    await expect(satz.locator('[data-wochensatz-markt]')).toContainText(T(gross[0].name));
  } else {
    await expect(satz).not.toHaveAttribute('data-art', 'stark');
  }
  await expect(karte.locator('[data-woche-spanne]')).toContainText('2026');
  await frame(page, '[data-wochenblick]');
  await shot(page, info, 'kursblick-wochenblick');

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); // the width follows the window a moment later
  }
  expect(errors).toEqual([]);
});

test('Kursblick Ideen: Branchen mit Schnitt, eine Firma merken (Rückgängig), ins Beispielkonto nehmen (auch in Dollar), Ideen aus den Kursen', async ({ page, context }, info) => {
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 1400 : 2600 });
  await page.goto('./#/kurse');
  const reiter = page.getByRole('group', { name: T('View') });
  await reiter.getByRole('button', { name: T('Ideas|kurs'), exact: true }).click();
  await expect(page).toHaveURL(/#\/kurse\/ideen$/);
  const karte = page.locator('[data-ideen-branchen]');
  await expect(karte.locator('[data-firma="NVDA"]')).toBeVisible();
  await expect(karte.locator('[data-firma="2330.TW"]')).toBeVisible();
  await expect(karte.locator('[data-branche-schnitt]')).toContainText(T('AI and chips'));
  await expect(karte.locator('[data-branche-schnitt]')).toContainText('%');
  await frame(page, '[data-ideen-branchen]', '[data-ideen-ideen]');
  await shot(page, info, 'kursblick-ideen');

  // follow: the firm goes into the Märkte list in a group named like the branch; Undo takes it out again
  await karte.locator('[data-firma="NVDA"] [data-merken]').click();
  await expect(karte.locator('[data-firma="NVDA"] [data-gemerkt]')).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).last().click();
  await expect(karte.locator('[data-firma="NVDA"] [data-merken]')).toBeVisible();
  await karte.locator('[data-firma="NVDA"] [data-merken]').click();
  await page.goto('./#/kurse/maerkte');
  await expect(page.locator('[data-titel="NVDA"]')).toBeVisible();
  await expect(page.locator('[data-maerkte]')).toContainText(T('AI and chips'));

  // the example portfolio: a practice purchase at the last close (made when there is none)
  await page.goto('./#/kurse/ideen');
  await karte.locator('[data-firma="NVDA"] [data-beispiel]').click();
  const kauf = page.locator('[data-kauf-sheet]');
  await expect(kauf.locator('[data-kauf-kurs]')).toBeVisible();
  await kauf.locator('[data-kauf-betrag]').fill('0');
  await kauf.locator('[data-kauf-save]').click();
  await expect(kauf.locator('[data-kauf-fehler]')).toBeVisible();
  await kauf.locator('[data-kauf-betrag]').fill('1000');
  await expect(kauf.locator('[data-kauf-stueck]')).toBeVisible();
  await frame(page, '[data-kauf-sheet]');
  await shot(page, info, 'kursblick-ideen-fenster');
  await kauf.locator('[data-kauf-save]').click();
  await expect(kauf).toHaveCount(0);
  // a firm in dollars: the close is turned into francs with the rate of the day
  await karte.getByRole('button', { name: T('Energy and uranium'), exact: true }).click();
  await karte.locator('[data-firma="URA"] [data-beispiel]').click();
  await expect(page.locator('[data-kauf-kurs]')).toContainText('USD');
  await page.locator('[data-kauf-betrag]').fill('500');
  await page.locator('[data-kauf-save]').click();
  await expect(page.locator('[data-kauf-sheet]')).toHaveCount(0);
  // both purchases are in the example portfolio (the one of the wish list)
  await page.goto('./#/kurse/wunschliste');
  await expect(page.locator('[data-depot]')).toContainText(T('Example portfolio'));
  // the position row (not the depot card: its text only names NVDA while the price is still missing, so the old check depended on how fast the price came)
  await expect(page.locator('[data-positionen] [data-position="NVDA"]')).toBeVisible();
  await expect(page.locator('[data-depot]')).toContainText(/98.500/); // 100 000 start capital minus 1000 and 500 francs
  await expect(page.locator('[data-positionen] [data-position]')).toHaveCount(2);
  // the old address of the markets and every other tab are untouched; the tab is lit on its page
  await page.goto('./#/kurse/ideen');
  await expect(reiter.getByRole('button', { name: T('Ideas|kurs'), exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('Kursblick Wochensatz: ein ruhiger Satz der Woche oben, der eigene Satz, fruehere Wochen, auch am kleinen Handy', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse');
  const satz = page.locator('[data-wochensatz]');
  await expect(satz).toBeVisible();
  // it is the first thing under the tabs, before the list
  const vorListe = await page.evaluate(() => {
    const a = document.querySelector('[data-wochensatz]');
    const b = document.querySelector('[data-kurse] .card, [data-kurse] section:not([data-wochensatz])');
    return !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(vorListe).toBe(true);

  // the same sentence as the rules give for the invented series, for the week to Friday 20 Nov 2026
  const punkte = { smi: FIXTURE.smi.points, usdchf: FIXTURE.usdchf.points, gold: GOLD, 'y:SWDA.SW': titelAnswer('y:SWDA.SW').points, 'y:SI=F': titelAnswer('y:SI=F').points, 'y:PL=F': titelAnswer('y:PL=F').points, 'y:PA=F': titelAnswer('y:PA=F').points };
  const ende = gemeinsamesEnde(punkte);
  expect(ende).toBe('2026-11-20');
  const kette = wochenKette(punkte, ende, 8);
  await expect(satz).toHaveAttribute('data-art', kette[0].art);
  if (kette[0].name) await expect(satz.locator('[data-wochensatz-markt]')).toContainText(T(kette[0].name));
  await expect(satz).toContainText(T('The week to Friday, {day}', { day: '' }).trim());
  // the person's sentence: gold against the reference day (1 Nov 2026 unless changed), worked out on the device
  await expect(satz.locator('[data-wochensatz-du="referenz"]')).toBeVisible();

  // «Earlier weeks» opens eight weeks, newest first, each with its own sentence; no two weeks in a row name the same run or year high
  await satz.locator('[data-wochensatz-frueher] summary').click();
  const zeilen = satz.locator('[data-woche-ende]');
  await expect(zeilen).toHaveCount(8);
  await expect(zeilen.first()).toHaveAttribute('data-woche-ende', '2026-11-13');
  await expect(zeilen.last()).toHaveAttribute('data-woche-ende', '2026-09-25');

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});
