// Bereich: Kurse und Bezahlen
// Tennis-Gutschein (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): Noah makes a voucher in the app, the person
// opens the link without the app, redeems it once and wishes a day and a time of day; Heute shows a line, Noah
// enters the time he booked and gets the message. The server is the real api/booking.js with a Redis in memory
// (tests/booking-fake.js); names and numbers are fictional.
import { test, expect } from './clock.js';
import { tr } from './home0460-fixture.js';
import { ready } from './settle.js';
import { makeHandler } from '../../api/booking.js';
import { BOOKING_URL } from '../../src/lib/booking/client.js';
import { fakeRedis } from '../booking-fake.js';

const T = tr('de');
const REDIS = 'https://redis.example.test';

test.beforeEach(async ({ context }) => {
  const r = fakeRedis();
  const handler = makeHandler({
    env: () => ({ mode: 'off', redisUrl: REDIS, redisToken: 't' }),
    doFetch: async (url, init) => (url === REDIS ? Response.json({ result: r.run(JSON.parse(init.body)) }) : new Response('{}', { status: 404 })),
  });
  await context.route(/^https?:\/\/(?!localhost[:/])/, async (route) => {
    const req = route.request();
    if (!req.url().startsWith(BOOKING_URL)) return route.abort();
    const res = await handler(new Request(req.url(), { method: req.method(), headers: { ...req.headers(), origin: 'http://localhost' }, body: req.method() === 'POST' ? req.postData() : undefined }));
    await route.fulfill({ status: res.status, contentType: 'application/json', body: await res.text() });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

async function offerWithPlaces(page) {
  await page.goto('./#/me/offers');
  await page.locator('.of-chips .btn').first().click();
  await expect(page).toHaveURL(/#\/me\/offers\/tennis-[a-z0-9]+$/);
  await page.getByRole('button', { name: T('Change') }).click();
  const rules = page.getByRole('dialog', { name: T('How booking works') });
  await rules.getByLabel(T('Places to choose from (separated by commas)')).fill('Mythenquai, Lengg Halle');
  await rules.getByRole('button', { name: T('Save') }).click();
  await expect(rules).toBeHidden();
}

test('make a voucher, redeem it once from the link, enter the time and write back', async ({ page }) => {
  await offerWithPlaces(page);

  // Noah: the tab «Vouchers» and a new voucher
  await page.goto('./#/me/tennis/gifts');
  await expect(page.locator('[data-tennis-tabs]')).toContainText(T('Vouchers'));
  await page.getByRole('button', { name: T('New voucher') }).first().click();
  const sheet = page.locator('dialog[data-gift-sheet="new"]');
  await expect(sheet).toBeVisible();
  await sheet.getByLabel(T('Occasion (only you see it)')).fill('Geburtstag Lea');
  await sheet.getByLabel(T('For whom? (stands on the voucher, optional)')).fill('Lea');
  await sheet.getByLabel(T('Personal message (optional)')).fill('Alles Gute zum Geburtstag!');
  await sheet.locator('[data-gift-create]').click();
  const link = page.locator('[data-gift-link]');
  await expect(link).toContainText('/buchen/#g-');
  await expect(page.locator('[data-gift-message]')).toContainText('Hallo Lea!');
  await expect(page.locator('[data-gift-whatsapp]')).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  const code = (await link.innerText()).split('#g-')[1].trim();
  await page.locator('dialog[data-gift-sheet="link"]').getByRole('button', { name: T('Close') }).click();
  await expect(page.locator('[data-gift-row]')).toContainText('Geburtstag Lea');

  // the person: opens the link without the app
  await page.goto(`./buchen/#g-${code}`);
  const ticket = page.locator('[data-gift]');
  await expect(ticket).toContainText(T('1 tennis lesson'));
  await expect(ticket).toContainText('Lea');
  await expect(ticket).toContainText('Alles Gute zum Geburtstag!');
  const form = page.locator('[data-gift-form]');
  await form.getByRole('button', { name: 'Mythenquai' }).click();
  await form.locator('[data-gift-part="pm"]').click();
  await form.locator('[data-gift-add]').click();
  await expect(form.locator('[data-gift-row]')).toHaveCount(2);
  await form.getByLabel(T('Your name|formal')).fill('Anna Beispiel');
  await form.getByLabel(T('Phone or e-mail')).fill('079 000 00 00');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  await form.locator('[data-gift-go]').click();
  const sent = page.locator('[data-gift-sent]');
  await expect(sent).toContainText(T('Voucher redeemed'));
  await expect(sent).toContainText('Anna Beispiel');
  await expect(sent).toContainText('Mythenquai');

  // the same link again: redeemed, no form
  await page.goto('about:blank');
  await page.goto(`./buchen/#g-${code}`);
  await expect(page.locator('[data-gift-state]')).toContainText(T('This voucher has already been redeemed. The request is with me; I get back to you by phone or e-mail.'));
  await expect(page.locator('[data-gift-form]')).toHaveCount(0);

  // Heute: one line for the request
  await page.goto('./#/');
  await ready(page);
  await expect(page.locator('li.row', { hasText: 'Anna Beispiel' })).toContainText(T('Voucher redeemed: {name} · wish {when}', { name: 'Anna Beispiel', when: '' }).split(':')[0]);

  // Noah: the request is on top; he enters the time and gets the message
  await page.goto('./#/me/tennis/gifts');
  const req = page.locator('[data-gift-request]');
  await expect(req).toContainText('Anna Beispiel');
  await expect(req).toContainText('Mythenquai');
  await expect(req.locator('[data-gift-other]')).toHaveAttribute('href', /^sms:0790000000\?body=/);
  await req.locator('[data-gift-book]').click();
  const book = page.locator('dialog[data-gift-sheet="book"]');
  await book.locator('[data-gift-save]').click();
  const reply = page.locator('[data-gift-reply]');
  await expect(reply).toContainText('Anna Beispiel');
  await expect(page.locator('dialog[data-gift-sheet="reply"]').getByRole('link', { name: T('Write') })).toHaveAttribute('href', /^sms:0790000000\?body=/);
  await page.locator('dialog[data-gift-sheet="reply"]').getByRole('button', { name: T('Done') }).click();
  await expect(page.locator('[data-gift-request]')).toHaveCount(0);
  await expect(page.locator('[data-gift-row]')).toContainText(T('Booked: {when}', { when: '' }).split(':')[0]);
});

test('a voucher can be taken back and the link then says so', async ({ page }) => {
  await offerWithPlaces(page);
  await page.goto('./#/me/tennis/gifts');
  await page.getByRole('button', { name: T('New voucher') }).first().click();
  const sheet = page.locator('dialog[data-gift-sheet="new"]');
  await sheet.locator('[data-gift-create]').click();
  const code = (await page.locator('[data-gift-link]').innerText()).split('#g-')[1].trim();
  await page.locator('dialog[data-gift-sheet="link"]').getByRole('button', { name: T('Take the voucher back') }).click();
  await expect(page.locator('[data-gift-row]')).toContainText(T('Taken back'));
  await page.goto(`./buchen/#g-${code}`);
  await expect(page.locator('[data-gift-state]')).toContainText(T('This voucher was taken back.'));
  await expect(page.locator('[data-gift-form]')).toHaveCount(0);
});

test('a link that is no voucher says so', async ({ page }) => {
  await page.goto('./buchen/#g-gibtesnichtgibtesnichtgibtesnicht');
  await expect(page.getByText(T('Voucher not found'))).toBeVisible();
});

test('the page without an offer asks for an offer first', async ({ page }) => {
  await page.goto('./#/me/tennis/gifts');
  await expect(page.getByText(T('A voucher belongs to an offer, and you have none yet. Make an offer first, then come back here.'))).toBeVisible();
});
