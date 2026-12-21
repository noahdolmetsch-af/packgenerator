import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { openData } from './settle.js';
const fixture = fileURLToPath(new URL('./preparation-fixture.json', import.meta.url));
// Visual evidence for the accepted designs; desktop matches the source dimensions exactly.
test('capture preparation designs', async ({ page, context }, info) => {
  await page.clock.setFixedTime(new Date('2026-10-07T12:00:00Z'));
  await context.addInitScript(() => localStorage.setItem('lang','de'));
  if (info.project.name === 'desktop') await page.setViewportSize({ width:1487, height:1058 });
  await page.goto('./');
  // v0.94.0: «Daten und Backup» lives under Ich
  const data = await openData(page);
  await data.getByLabel('Backup importieren').setInputFiles(fixture);
  await data.getByRole('button', {name:'Alle Daten ersetzen'}).press('Enter');
  await expect(page.getByText(/importiert.*alle Daten ersetzt/i)).toBeVisible();
  await page.goto('./#/pack');
  await expect(page.getByRole('heading', {name:'Packliste', exact: true})).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (info.project.name === 'desktop') {
    // the bar comes in from below (an entry movement): wait until it has settled instead of reading it mid-way (Wackler 25.11., Nachtlauf)
    // changed on purpose (Klicktest Tour-Reise 3.4, 21.12.2026): the big button of a day ride is no longer «Alles einpacken, los», it is the next step of the tour («Weiter …»)
    const button = page.locator('.trip-band .go'); // a link or a button, whatever the next step is
    await expect.poll(async () => { const b = await button.boundingBox(); return b ? b.y + b.height : Infinity; }).toBeLessThanOrEqual(1058);
  }
  await page.screenshot({path:`qa/pack-${info.project.name}.png`,fullPage:true});
  // Remove the jacket and reduce the food amount through the real controls to reopen decisions.
  // v0.29.0 (Noah 5a): the bags start folded; open them first.
  const heads = page.locator('.calm-pack button.bag-heading[aria-expanded="false"]');
  for (let n = await heads.count(); n > 0; n--) await heads.first().click();
  await page.getByRole('button',{name:'Menge, verschieben oder herausnehmen: Regenjacke Haglöfs'}).click();
  await page.getByRole('button',{name:'Rausnehmen',exact:true}).click();
  await page.getByRole('button',{name:'Menge, verschieben oder herausnehmen: Carb-Pulver'}).click();
  await page.getByRole('button',{name:'Carb-Pulver: eins weniger'}).click();
  await page.getByRole('button',{name:/Wettervorschläge prüfen/}).click();
  await expect(page.getByRole('heading',{name:'Noch zu entscheiden'})).toBeVisible();
  await page.screenshot({path:`qa/review-${info.project.name}.png`,fullPage:true});
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
