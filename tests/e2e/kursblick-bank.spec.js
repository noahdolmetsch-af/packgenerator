// Bereich: Kurse und Bezahlen
// «Kursblick» Depot wie bei der Bank (Noah «1c 2a 3abc 4a 5abcd» 27.12.2026): the transactions of a bank app are pasted as they are, each
// bank name gets its symbol once, the positions stand in a table like the bank's, «Real profit» shows the profit after fees, the whole
// picture has «What if I buy …», and «Your portfolio, looked at closer» shows the biggest position, the swing and the running costs.
// Invented names and numbers; the price service is answered with invented series (kursblick-data.js).
// KURS_SHOTS=<folder> saves the screenshots for the pull request.
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { answer, FIXTURE, titelAnswer } from './kursblick-data.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z0-9]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const SHOTS = process.env.KURS_SHOTS;

const BANK = `Transaktionen
-12'000.00 CHF
60 × Muster Schweiz Fonds 100.00 CHF Kauf 4. Dezember 2026
50 × Muster Welt Fonds ... 120.50 CHF
Kauf
3. Dezember 2026
20 × Muster Schweiz Fonds 101.00 CHF Kauf 3. Dezember 2026
20000.00 CHF Zahlung 2. Dezember 2026`;

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.route('https://packgen-three.vercel.app/api/lake?action=kurse*', (route) => {
    const id = new URL(route.request().url()).searchParams.get('id');
    const body = FIXTURE[id] ? answer(id) : id?.startsWith('y:') ? titelAnswer(id) : null;
    return body ? route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) }) : route.fulfill({ status: 404, body: '{}' });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}
async function put(page, pairs) {
  await page.evaluate((list) => new Promise((ok) => {
    const rq = indexedDB.open('pack-generator');
    rq.onsuccess = () => {
      const tx = rq.result.transaction('settings', 'readwrite');
      for (const [key, value] of list) tx.objectStore('settings').put({ key, value });
      tx.oncomplete = () => { rq.result.close(); ok(); };
    };
  }), pairs);
}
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

test('Kursblick Bank: Zeilen der Bank einfuegen, Tabelle, echter Gewinn, Was waere wenn, Depot genauer', async ({ page, context }, info) => {
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 2200 : 3600 });
  await page.goto('./#/kurse');
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: [] }] }]]);
  await page.goto('./#/kurse/anlagen/depot');

  // paste the bank text: three buys with their real days, a payment is skipped; each name asks for its symbol once
  await page.locator('[data-liste-neu]').click();
  const sheet = page.locator('[data-liste-sheet]');
  await sheet.locator('[data-liste-text]').fill(BANK);
  await expect(sheet.locator('[data-liste-stand]')).toContainText('3');
  await expect(sheet.locator('[data-liste-save]')).toBeDisabled();
  const felder = sheet.locator('[data-bank-symbol]');
  await expect(felder).toHaveCount(2);
  await felder.nth(0).fill('mfch.sw');
  await expect(sheet.locator('[data-liste-save]')).toBeDisabled();
  await felder.nth(1).fill('mfwt.sw');
  await expect(sheet.locator('[data-liste-save]')).toBeEnabled();
  await sheet.locator('[data-liste-save]').click();
  await expect(sheet).toHaveCount(0);

  // the journal has the three buys with their real days (no «Opening»)
  const journal = page.locator('[data-journal]');
  await expect(journal.locator('[data-eintrag]')).toHaveCount(3);
  await expect(journal).not.toContainText(T('Opening'));

  // the table like the bank's: two positions, the biggest value first, a tap on a heading explains the column
  const tab = page.locator('[data-positionen]');
  await expect(tab.locator('[data-position]')).toHaveCount(2);
  await expect(tab.locator('[data-position="MFCH.SW"]')).toContainText('80');
  await expect(tab.locator('[data-position="MFWT.SW"]')).toContainText('50');
  // on a phone the table shows four columns; «All columns» opens the rest (Impeccable-Test Kursblick 01.01.2027, F1)
  if (await tab.locator('[data-spalten-alle]').isVisible()) await tab.locator('[data-spalten-alle]').click();
  await tab.locator('[data-spalte="schnitt"]').click();
  await expect(tab.locator('[data-spalte-hilfe]')).toContainText(T('The average price you paid per piece, over all your buys. A sale keeps the average price of the pieces that stay.'));
  await frame(page, '[data-positionen]');

  // reading the same text again: the names are remembered (symbols filled in), nothing is written twice
  await page.locator('[data-liste-neu]').click();
  await sheet.locator('[data-liste-text]').fill(BANK);
  await expect(felder.nth(0)).toHaveValue('MFCH.SW');
  await expect(sheet.locator('[data-liste-save]')).toBeEnabled();
  await sheet.locator('[data-liste-save]').click();
  await expect(sheet.locator('[data-liste-fehler]')).toBeVisible();
  await sheet.getByRole('button', { name: T('Cancel') }).click();
  await expect(journal.locator('[data-eintrag]')).toHaveCount(3);

  // real profit: without a fee table only the stamp duty is inside; with a table the brokerage counts, the stamp rate can be set per title
  const echt = page.locator('[data-echt]');
  await expect(echt.locator('[data-echt-summe]')).toContainText('CHF');
  await expect(echt.locator('[data-echt-ohne-tabelle]')).toBeVisible();
  const vorher = await echt.locator('[data-echt-verkauf]').innerText();
  await put(page, [['kurse.gebuehren', { stufen: [{ bis: null, fix: 20, prozent: 0 }] }]]);
  await page.reload();
  await expect(echt.locator('[data-echt-ohne-tabelle]')).toHaveCount(0);
  await expect(echt.locator('[data-echt-verkauf]')).not.toHaveText(vorher);
  const mitTabelle = await echt.locator('[data-echt-verkauf]').innerText();
  await echt.locator('[data-stempel] summary').click();
  await echt.locator('[data-stempel-standard]').fill('0.075');
  await echt.locator('[data-stempel-standard]').blur();
  await expect(echt.locator('[data-echt-verkauf]')).not.toHaveText(mitTabelle);
  await echt.locator('[data-stempel-standard]').fill('9');
  await echt.locator('[data-stempel-standard]').blur();
  await expect(echt.locator('[data-stempel-fehler]')).toBeVisible();
  await frame(page, '[data-echt]');

  // the whole picture with goals: what if I buy for 1000 francs in the world group
  await put(page, [['kurse.verteilung', {
    gruppen: [{ id: 'g1', name: 'Schweiz', ziel: 10 }, { id: 'g2', name: 'Welt', ziel: 80 }, { id: 'g3', name: 'Bargeld', ziel: 0 }],
    spielraum: 5,
    zuordnung: { 'MFCH.SW': 'g1', 'MFWT.SW': 'g2' },
    hand: [{ id: 'h1', name: 'Konto', gruppe: 'g3', wert: 20000 }],
  }]]);
  await page.reload();
  const ww = page.locator('[data-waswaere]');
  await expect(ww).toBeVisible();
  await ww.locator('[data-ww-gruppe]').selectOption('g2');
  await ww.locator('[data-ww-aus]').selectOption('g3');
  await expect(ww.locator('[data-ww-ziel]')).toBeVisible();
  await ww.locator('[data-ww-ziel-nehmen]').click();
  await expect(ww.locator('[data-ww-ergebnis]')).toBeVisible();
  await expect(ww.locator('[data-ww-zeile="g2"]')).toContainText('%');
  await ww.locator('[data-ww-betrag]').fill('x');
  await expect(ww.locator('[data-ww-fehler]')).toBeVisible();
  await ww.locator('[data-ww-betrag]').fill('1000');
  await expect(ww.locator('[data-ww-ergebnis]')).toBeVisible();
  await frame(page, '[data-waswaere]');

  // the portfolio looked at closer: the biggest position, the swing, the running costs of the funds
  const da = page.locator('[data-analyse]');
  await expect(da.locator('[data-da-gross]')).toContainText('%');
  await expect(da.locator('[data-da-waehrung]')).toContainText('CHF');
  await expect(da.locator('[data-da-schwankung]')).toBeVisible();
  await expect(da.locator('[data-da-ter-leer]')).toBeVisible();
  await da.locator('[data-ter] summary').click();
  await da.locator('[data-ter-titel="MFCH.SW"]').fill('0,2');
  await da.locator('[data-ter-titel="MFCH.SW"]').blur();
  await expect(da.locator('[data-da-ter]')).toContainText('20');
  await frame(page, '[data-analyse]');

  await shot(page, info, 'kursblick-bank');

  // nothing runs off the side on a small phone
  const size = page.viewportSize();
  for (const w of [320, 390]) {
    await page.setViewportSize({ width: w, height: size.height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

// the fees of the buys worked out from the net amount of the bank (Noah «a» 27.12.2026); invented numbers
const BANK_NETTO = `Transaktionen
Nettobetrag für ausgewählte Zeitspanne
1. Dezember 2026 - 27. Dezember 2026
5'905.00 CHF
60 × Muster Schweiz Fonds 100.00 CHF Kauf 4. Dezember 2026
50 × Muster Welt Fonds 120.50 CHF Kauf 3. Dezember 2026
20 × Muster Schweiz Fonds 101.00 CHF Kauf 3. Dezember 2026
20000.00 CHF Zahlung 2. Dezember 2026`;

test('Kursblick Bank: der Nettobetrag der Bank ergibt die Gebuehren der Kaeufe', async ({ page, context }, info) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse');
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: [] }] }]]);
  await page.goto('./#/kurse/anlagen/depot');
  await page.locator('[data-liste-neu]').click();
  const sheet = page.locator('[data-liste-sheet]');
  await sheet.locator('[data-liste-text]').fill(BANK_NETTO);
  // found in the text: the fees come out as 50.00 in all
  await expect(sheet.locator('[data-bank-gebuehr]')).toContainText('50');
  await sheet.locator('[data-bank-symbol]').nth(0).fill('mfch.sw');
  await sheet.locator('[data-bank-symbol]').nth(1).fill('mfwt.sw');
  // a net amount that does not fit is said, and the buys would come without fees
  await sheet.locator('[data-bank-netto]').fill('-99999');
  await expect(sheet.locator('[data-bank-gebuehr]')).toContainText(T('The net amount does not fit the lines (the fees would be below 0 or above 5 %). The buys are read in without fees.'));
  await sheet.locator('[data-bank-netto]').fill('');
  await expect(sheet.locator('[data-bank-gebuehr]')).toContainText('50');
  await frame(page, '[data-bank-netto-feld]', '[data-bank-gebuehr]');
  await shot(page, info, 'kursblick-gebuehr-netto');
  await sheet.locator('[data-liste-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-journal] [data-eintrag]')).toHaveCount(3);
  // the three buys carry the 50.00 shared out, the sum exact
  const gebuehren = await page.evaluate(() => new Promise((ok) => {
    const rq = indexedDB.open('pack-generator');
    rq.onsuccess = () => {
      const get = rq.result.transaction('settings').objectStore('settings').get('kurse.journal');
      get.onsuccess = () => { rq.result.close(); ok(get.result.value.depots[0].eintraege.map((e) => e.gebuehr)); };
    };
  }));
  expect(gebuehren).toHaveLength(3);
  expect(gebuehren.every((g) => g > 0)).toBe(true);
  expect(gebuehren.reduce((a, b) => a + b, 0)).toBeCloseTo(50, 6);
  expect(errors).toEqual([]);
});

test('Kursblick Bank: Verlauf des Depots gegen den Index mit den Kauftagen als Marken', async ({ page, context }, info) => {
  const errors = await start(page, context);
  if (SHOTS) await page.setViewportSize({ width: info.project.name === 'desktop' ? 1440 : 390, height: info.project.name === 'desktop' ? 1600 : 2400 });
  await page.goto('./#/kurse');
  const eintraege = [
    { id: 'k1', art: 'kauf', titel: 'MFCH.SW', tag: '2026-11-04', menge: 50, preis: 100, gebuehr: 0 },
    { id: 'k2', art: 'kauf', titel: 'MFCH.SW', tag: '2026-11-12', menge: 20, preis: 101, gebuehr: 0 },
    { id: 'k3', art: 'verkauf', titel: 'MFCH.SW', tag: '2026-11-17', menge: 10, preis: 103, gebuehr: 0 },
  ];
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege }] }]]);
  await page.goto('./#/kurse/anlagen/depot');
  const dk = page.locator('[data-di-kurve]');
  await expect(dk).toBeVisible();
  await expect(dk.locator('[data-di-marke]')).toHaveCount(3);
  await expect(dk.locator('[data-di-marke="3"]')).toContainText(T('Sale'));
  await expect(dk.locator('[data-mark-nr]')).toHaveCount(3);
  await frame(page, '[data-depot-index]');
  await shot(page, info, 'kursblick-verlauf');
  expect(errors).toEqual([]);
});

test('Kursblick Bank: erhaltene Dividenden zaehlen zum echten Gewinn', async ({ page, context }, info) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse');
  const eintraege = [
    { id: 'k1', art: 'kauf', titel: 'MFCH.SW', tag: '2026-11-04', menge: 50, preis: 100, gebuehr: 20 },
    { id: 'd1', art: 'dividende', titel: 'MFCH.SW', tag: '2026-11-12', betrag: 30 },
    { id: 'd2', art: 'dividende', titel: 'MFCH.SW', tag: '2026-11-18', betrag: 12.5 },
  ];
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege }] }]]);
  await page.goto('./#/kurse/anlagen/depot');
  const echt = page.locator('[data-echt]');
  await expect(echt.locator('[data-echt-dividenden]')).toContainText('42.50');
  const mit = await echt.locator('[data-echt-summe]').innerText();
  await frame(page, '[data-echt]');
  await shot(page, info, 'kursblick-dividenden');
  // without the dividends the sum is lower
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: eintraege.slice(0, 1) }] }]]);
  await page.reload();
  await expect(echt.locator('[data-echt-dividenden]')).toHaveCount(0);
  await expect(echt.locator('[data-echt-summe]')).not.toHaveText(mit);
  expect(errors).toEqual([]);
});

test('Kursblick Bank: Kopf eines echten Depots wie bei der Bank, Bankzeilen ins echte Depot', async ({ page, context }, info) => {
  const errors = await start(page, context);
  await page.goto('./#/kurse');
  const eintraege = [{ id: 'k1', art: 'kauf', titel: 'MFCH.SW', tag: '2026-11-04', menge: 50, preis: 100, gebuehr: 20 }];
  // a practice portfolio first: the bank lines get a hint there
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'uebung', start: 100000, eintraege }] }]]);
  await page.goto('./#/kurse/anlagen/depot');
  await page.locator('[data-liste-neu]').click();
  const sheet = page.locator('[data-liste-sheet]');
  await sheet.locator('[data-liste-text]').fill(BANK_NETTO);
  await expect(sheet.locator('[data-bank-uebung]')).toBeVisible();
  await sheet.getByRole('button', { name: T('Cancel') }).click();

  // made real with the paid-in amount: the head shows what is available, the change of the day, the absolute performance and the total value
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', einbezahlt: 10000, eintraege }] }]]);
  await page.reload();
  const kopf = page.locator('[data-kopf]');
  await expect(kopf).toBeVisible();
  await expect(kopf.locator('[data-kopf-verfuegbar]')).toContainText(/4.?980/); // 10000 - 5000 - 20
  await expect(kopf.locator('[data-kopf-einbezahlt]')).toContainText(/10.?000/);
  await expect(kopf.locator('[data-kopf-performance]')).toContainText('CHF');
  await expect(kopf.locator('[data-kopf-tag]')).toContainText('CHF');
  await expect(page.locator('[data-gesamtwert]')).toContainText('CHF');
  await frame(page, '[data-depot]');
  await shot(page, info, 'kursblick-kopf');

  // the payments of a bank text become the paid-in amount of a real portfolio that has none yet
  await put(page, [['kurse.journal', { depots: [{ id: 'd1', name: 'Mein Depot', art: 'echt', eintraege: [] }] }]]);
  await page.reload();
  await page.locator('[data-liste-neu]').click();
  const s2 = page.locator('[data-liste-sheet]');
  await s2.locator('[data-liste-text]').fill(BANK_NETTO);
  await expect(s2.locator('[data-bank-uebung]')).toHaveCount(0);
  const felder = s2.locator('[data-bank-symbol]');
  await felder.nth(0).fill('MFCH.SW');
  await felder.nth(1).fill('MFCH.SW');
  await s2.locator('[data-liste-save]').click();
  await expect(page.locator('[data-kopf-einbezahlt]')).toContainText(/20.?000/);
  expect(errors).toEqual([]);
});
