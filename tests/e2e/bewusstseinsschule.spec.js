// Bereich: Training, Woche und Challenge
// «BewusstseinsSchule» (Robin Kaiser) in Meditation und Hören (Noah 21.12.2026 «1b 2c 3b 4c»), Handy und Computer, Deutsch, feste Uhr:
// 1. Meditation: die Karte steht unter der Playlist, ihre Links öffnen robinkaiser.eu in einem neuen Tab; «Mit Timer starten» öffnet die Seite und
//    startet eine geführte Sitzung.
// 2. «Ausblenden» nimmt Karte, Mehr-Liste und Übungen-Abschnitt weg; «Rückgängig» und «wieder zeigen» bringen sie zurück.
// 3. Meditation › Mehr › Links: fünf Bereiche; Hören › Übungen: zwei Links; Hören › Stöbern: die Gruppe mit drei Vorträgen.
// 4. Eine Playlist per Adresse: einmal hinzugefügt, Adresse sauber, nie doppelt, ein falscher Link wird abgewiesen.
// Nichts geht ins Netz (Aufrufe nach aussen werden abgebrochen). Nur erfundene Daten. SHOTS=<Ordner> speichert Bilder.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const D0 = '2026-10-09T07:00:00+02:00';
const LIST = 'PLtestAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

async function open(page, context, hash = '#/flow/act/meditation') {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.getItem('lang') || localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`./${hash}`);
  await ready(page);
  return errors;
}
const sessions = (page) =>
  page.evaluate(async () => {
    const db = await new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
    });
    const rows = await new Promise((res) => {
      const q = db.transaction('flowSessions').objectStore('flowSessions').getAll();
      q.onsuccess = () => res(q.result);
    });
    db.close();
    return rows;
  });
const lists = (page) =>
  page.evaluate(async () => {
    const db = await new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
    });
    const row = await new Promise((res) => {
      const q = db.transaction('settings').objectStore('settings').get('flow.medPlaylists');
      q.onsuccess = () => res(q.result);
    });
    db.close();
    return row?.value?.items ?? [];
  });
const shot = async (page, info, name, sel) => {
  if (!process.env.SHOTS) return;
  if (process.env.SHOT_H && info.project.name === 'desktop') await page.setViewportSize({ width: 1440, height: Number(process.env.SHOT_H) });
  await page.locator(sel).first().evaluate((el) => (el.style.outline = '3px solid #e8590c'));
  await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name}.png` });
  await page.locator(sel).first().evaluate((el) => (el.style.outline = ''));
};

test.describe('Meditation und Hören: BewusstseinsSchule', () => {
  test('the card stands under the playlist, links open in a new tab, «Mit Timer starten» runs a guided session', async ({ page, context }, info) => {
    const errors = await open(page, context);
    const card = page.locator('[data-bs-card]');
    await expect(card).toBeVisible();
    await expect(card.locator('[data-bs]')).toHaveCount(2);
    await expect(card.locator('[data-bs="meditationen"]')).toHaveAttribute('href', 'https://robinkaiser.eu/bewusstseinsschule/?bereich=meditationen');
    await expect(card.locator('[data-bs="soul"]')).toHaveAttribute('target', '_blank');
    await expect(card.locator('[data-bs="soul"]')).toHaveAttribute('rel', /noopener/);
    const pl = await page.locator('[data-playlist-card]').boundingBox();
    const bs = await card.boundingBox();
    expect(bs.y).toBeGreaterThan(pl.y + pl.height - 2);
    await shot(page, info, 'karte', '[data-bs-card]');
    // no sideways scroll
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const popup = page.waitForEvent('popup');
    await card.locator('[data-bs-start]').click();
    await popup;
    await expect(page.locator('[data-end-session]')).toBeVisible();
    await page.clock.fastForward(65_000);
    await page.locator('[data-end-session]').click();
    await page.locator('[data-end-confirm]').click();
    await expect.poll(async () => (await sessions(page)).map((s) => s.art)).toContain('guided');
    expect(errors).toEqual([]);
  });

  test('«Ausblenden» takes the card, the list and the exercises part away; Undo and «wieder zeigen» bring it back', async ({ page, context }) => {
    await open(page, context);
    await page.locator('[data-bs-card] [data-bs-hide]').click();
    await expect(page.locator('[data-bs-card]')).toHaveCount(0);
    await page.goto('./#/flow/act/meditation/mehr');
    await page.locator('[data-fold="links"] summary').click();
    await expect(page.locator('[data-bs-links]')).toHaveCount(0);
    await page.locator('[data-bs-show]').click();
    await expect(page.locator('[data-fold="links"] [data-bs]')).toHaveCount(6);
    await page.goto('./#/hoeren?tab=uebungen');
    await expect(page.locator('[data-bs-section] [data-bs]')).toHaveCount(2);
    await page.locator('[data-bs-section] [data-bs-hide]').click();
    await expect(page.locator('[data-bs-section]')).toHaveCount(0);
    await page.getByRole('button', { name: T('Undo') }).first().click();
    await expect(page.locator('[data-bs-section] [data-bs]')).toHaveCount(2);
  });

  test('Mehr › Links lists five areas and the podcast, Hören › Übungen two, Hören › Stöbern three talks and the podcast', async ({ page, context }, info) => {
    await open(page, context, '#/flow/act/meditation/mehr');
    await page.locator('[data-fold="links"] summary').click();
    const mehr = page.locator('[data-fold="links"] [data-bs]');
    await expect(mehr).toHaveCount(6);
    await expect(page.locator('[data-fold="links"] [data-bs="podcast"]')).toHaveAttribute('href', 'https://www.radio.de/podcast/robin-kaiser');
    await expect(page.locator('[data-fold="links"] [data-bs="physik"]')).toContainText('Physik und Metaphysik');
    await shot(page, info, 'mehr-links', '[data-fold="links"]');
    await page.goto('./#/hoeren?tab=uebungen');
    const ueb = page.locator('[data-bs-section]');
    await expect(ueb.locator('[data-bs]')).toHaveCount(2);
    await expect(ueb).toContainText('Soul Symphony');
    await shot(page, info, 'uebungen', '[data-bs-section]');
    // Apples Verzeichnis nachgebildet (keine Folgen), wie in hoeren-stoebern.spec.js
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 0, results: [] } }));
    await page.goto('./#/hoeren');
    await page.reload();
    await ready(page);
    const part = page.locator('[data-hoeren-stoebern]');
    await part.locator('summary').click();
    const g = part.locator('[data-stoebern-group="bewusstsein"]');
    await expect(g).toContainText('Bewusstsein und Meditation');
    await expect(g.locator('[data-stoebern-link]')).toHaveCount(4);
    await expect(g.locator('[data-stoebern-link="bs-podcast"]')).toHaveAttribute('href', 'https://www.radio.de/podcast/robin-kaiser');
    await expect(g.locator('[data-stoebern-link="bs-reflexionen"]')).toHaveAttribute('href', /robinkaiser\.eu/);
    await shot(page, info, 'stoebern', '[data-stoebern-group="bewusstsein"]');
  });

  test('a playlist by address is added once, the address is clean again, never twice; a wrong link is refused', async ({ page, context }, info) => {
    const url = encodeURIComponent(`https://www.youtube.com/playlist?list=${LIST}`);
    const errors = await open(page, context, `#/flow/act/meditation?playlist=${url}&name=${encodeURIComponent('Mein Mix')}`);
    await expect.poll(async () => (await lists(page)).map((x) => x.title)).toEqual(['Mein Mix']);
    await expect(page.locator('[data-playlist-card] [data-playlist]')).toHaveCount(1);
    await expect(page.locator('[data-playlist-card] [data-playlist]')).toContainText('Mein Mix');
    expect(await page.evaluate(() => location.hash)).toBe('#/flow/act/meditation');
    await shot(page, info, 'playlist', '[data-playlist-card]');
    // the same address again: chosen, not added a second time
    await page.goto(`./#/flow/act/meditation?playlist=${url}`);
    await page.reload();
    await ready(page);
    expect((await lists(page)).length).toBe(1);
    // not a YouTube link
    await page.goto(`./#/flow/act/meditation?playlist=${encodeURIComponent('https://example.com/x')}`);
    await page.reload();
    await ready(page);
    expect((await lists(page)).length).toBe(1);
    expect(errors).toEqual([]);
  });
});
