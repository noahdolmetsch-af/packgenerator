// TR7d–TR7f «Analysen über die Wochen» (Noah 14.10.2026 «TR5–TR7 freigegeben»): under the look back of
// Aktiv › Training › Woche the six week cards (form, load per week, power curve, efficiency, month against
// month, year against year) in German, readable at 390 px; one hidden and back with «Rückgängig», one
// switched in «Analysen anpassen». «Mehr Inhalt» (Noah 15.10.2026 «1-5 a»): T1 plan kept, T3 endurance check,
// T4 FTP over the months, and their quiet lines without data. Fictional activities only (leistung-data.js),
// nothing leaves the device.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { seedActivities, zurichToday, planSessions, activities, day } from './leistung-data.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ANALYSES } from '../../src/lib/training/analyses.js';

const T = (en) => DE[en] ?? en;
const shot = async (page, info, name) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
};

test('Training › Woche: the analyses over the weeks, hide and undo, switch in «Analysen anpassen»', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  // a short run today too, so «this week» has a bar on every weekday, also on a Monday (the plan has bike rides only, so p9 stays open)
  const run = activities().find((a) => a.id === '3900');
  const acts = [...activities(), { ...run, id: '3901', start: `${day(0)}T06:00:00Z`, startLocal: `${day(0)}T07:00:00Z` }];
  await seedActivities(page, { acts, plan: planSessions(), weight: { entries: [{ day: day(-200), kg: 72.4 }, { day: day(-20), kg: 71.2 }] } });
  await page.goto('./#/flow/training?view=ana');
  await page.reload();
  await ready(page);

  const sec = page.locator('[data-section="week-analyses"]');
  await expect(sec.getByRole('heading', { name: T('Analyses over the weeks') })).toBeVisible();
  // Impeccable P3 (20.10.2026): a phone shows two analyses, the rest after «Noch n Auswertungen»
  if (await sec.locator('[data-more-analyses]').count()) await sec.locator('[data-more-analyses]').click();
  const card = (k) => sec.locator(`[data-ana="${k}"]`);
  // every week card, in the order of «Analysen anpassen», with its German title
  const keys = ANALYSES.week.map((a) => a.key);
  for (const a of ANALYSES.week) await expect(card(a.key).getByRole('heading', { name: T(a.head ?? a.title) })).toBeVisible();
  await expect(sec.locator('[data-ana]')).toHaveCount(keys.length);
  expect(await sec.locator('[data-ana]').evaluateAll((els) => els.map((e) => e.dataset.ana))).toEqual(keys);

  // TR7d form: three lines, the legend with today's numbers, the calm caption
  // UI-Test T3 (G3-01, changed on purpose): one word «Müdigkeit», and the sum in words adds up
  await expect(card('form').locator('[data-plot]')).toHaveAttribute('aria-label', /^Heute Fitness \d+, Müdigkeit \d+, Form [+-]?\d+; 16 Wochen$/);
  await expect(card('form')).toContainText(/Fitness \d+ \(Mittel 42 Tage\)/);
  await expect(card('form')).toContainText(/Müdigkeit \d+ \(Mittel 7 Tage\)/);
  await expect(card('form')).toContainText(/Form [+-]?\d+ \(Fitness – Müdigkeit\)/);
  const sum = (await card('form').locator('[data-form-sum]').textContent()).match(/^Form ([+-]?\d+) = Fitness (\d+) − Müdigkeit (\d+)$/);
  expect(sum).not.toBeNull();
  expect(Number(sum[1])).toBe(Number(sum[2]) - Number(sum[3]));
  await expect(card('form')).toContainText('Form über null = eher ausgeruht');
  await expect(card('form').locator('.xs span', { hasText: /^KW \d+$/ })).toHaveCount(4);
  await expect(card('form').locator('[data-line]')).toHaveCount(3);
  // «Diagramme zum Antippen»: the numbers of a week when pointing, the week behind a tap, the table
  await card('form').locator('[data-plot]').focus();
  await page.keyboard.press('End');
  await expect(card('form').locator('[data-readout]')).toContainText(/Fitness\s*\d+/);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-form-sheet]')).toContainText('Müdigkeit');
  await page.keyboard.press('Escape');
  await card('form').getByRole('button', { name: 'Als Tabelle' }).click();
  await expect(card('form').locator('[data-chart-table] tbody tr')).toHaveCount(14);
  await card('form').getByRole('button', { name: 'Diagramm' }).click();
  // load per week: 16 weeks, this week lighter
  await expect(card('wload')).toContainText('Hell = diese Woche bis heute.');
  await expect(card('wload').locator('[data-plot]')).toHaveAttribute('data-n', '16');
  await card('wload').locator('[data-plot]').focus();
  await page.keyboard.press('End');
  await expect(card('wload').locator('[data-readout]')).toContainText('Belastung');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-wload-sheet]')).toContainText('Aktivitäten');
  await page.keyboard.press('Escape');
  // power curve: 90 days against the year
  await expect(card('pcurve')).toContainText('beste der letzten 90 Tage');
  await expect(card('pcurve')).toContainText(`beste ${zurichToday().slice(0, 4)}`);
  await expect(card('pcurve')).toContainText(/20 Min(: \d+ W in 90 Tagen, \d+ W im Jahr \(\w+\)| gleich: \d+ W| fast gleich: \d+ \/ \d+ W)\./);
  // efficiency: calm rides and a trend
  await expect(card('eff').locator('[data-point]').first()).toBeVisible();
  expect(await card('eff').locator('[data-point]').count()).toBeGreaterThanOrEqual(4);
  await expect(card('eff').locator('[data-line="trend"]')).toHaveCount(1);
  await expect(card('pcurve').locator('[data-line]')).toHaveCount(2);
  await expect(card('eff')).toContainText(/Heute \d+[.,]\d\d W pro Schlag|heute \d+[.,]\d\d, im/);
  await expect(card('eff')).toContainText('Nur Fahrten mit Leistungsmesser und Puls.');
  // month against month: this month against the one before (both up to today's day), then another one chosen
  const months = card('month').getByRole('combobox');
  await expect(months).toHaveCount(2);
  for (const r of ['km', 'Hm', 'Stunden', 'Belastung']) await expect(card('month').locator('.rn', { hasText: new RegExp(`^${r}$`) })).toBeVisible();
  const [first, second] = [await months.first().inputValue(), await months.nth(1).inputValue()];
  expect(first > second).toBe(true);
  expect(first).toBe(zurichToday().slice(0, 7)); // «Analysen reparieren» (Noah «a» 30.11.2026): never the month before last
  const dom = Number(zurichToday().slice(8, 10));
  if (dom < 31) await expect(card('month').locator('[data-month-cut]')).toContainText(`bis zum ${dom}.`);
  const other = (await months.first().locator('option').evaluateAll((o) => o.map((x) => x.value))).find((v) => v !== first && v !== second);
  await months.first().selectOption(other);
  await expect(months.first()).toHaveValue(other);
  const short = new Date(`${other}-15T12:00:00Z`).toLocaleDateString('de-CH', { month: 'short', timeZone: 'UTC' });
  await expect(card('month').locator('.row[data-row="km"] small').first()).toHaveText(new RegExp(`^${short} \\d`));
  // year against year: up to the same day
  await expect(card('year')).toContainText('Gleicher Zeitraum: 1. Januar bis heute.');
  await expect(card('year')).toContainText(/\d{4} bis \d+\. \w+/);
  await expect(card('year').locator('.rn', { hasText: /^Aktivitäten$/ })).toBeVisible();
  // T1 plan kept: this week as rows (today still open), one bar per week for six weeks
  await expect(card('plan').locator(`[data-plan-row="p9"]`)).toContainText('60 Min Z2');
  await expect(card('plan').locator(`[data-plan-row="p9"]`)).toContainText('noch offen');
  await expect(card('plan').locator('[data-plan-week]')).toHaveCount(6);
  await expect(card('plan').locator('[data-plan-week]').last()).toContainText('Diese Woche');
  await expect(card('plan')).toContainText(/\d von \d wie geplant/);
  await expect(card('plan').locator(`[data-plan-week]`).filter({ hasText: /, 1 fast$/ })).toHaveCount(1);
  for (const l of ['wie geplant', 'eine Zone daneben', 'andere Zone', 'nicht erledigt']) await expect(card('plan').locator('.pk-leg')).toContainText(l);
  // T3 endurance check: a dot per long calm ride, a trend, one neutral sentence
  expect(await card('decouple').locator('[data-point]').count()).toBeGreaterThanOrEqual(3);
  // the mean and the trend line are two named numbers, never both «Trend»
  await card('decouple').locator('[data-plot]').focus();
  await page.keyboard.press('End');
  await expect(card('decouple').locator('[data-readout]')).toContainText('Mittel aller Fahrten');
  await expect(card('decouple').locator('[data-decouple-sentence]')).toHaveText(/^Auf langen ruhigen Fahrten (steigt dein Puls im Schnitt um \d+\.\d %|bleibt dein Puls im Schnitt gleich bei gleicher Leistung \(-?\d+\.\d %\)).* Unter 5 % gilt als gute Ausdauer\.$/);
  await expect(card('decouple').locator('[data-plot]')).toHaveAttribute('aria-label', /^\d+ lange ruhige Fahrten, im Schnitt -?\d+\.\d %$/);
  await expect(card('decouple')).toContainText(/\d+ Fahrten ab 1 Std\., meist Z1–Z2/);
  // T4 FTP over the months: a line over 12 months, today in W and W/kg, no hint (hard 20 minutes in the last 6 weeks)
  await expect(card('ftp').locator('[data-plot]')).toHaveAttribute('aria-label', /^Geschätzte FTP über 12 Monate, heute \d+ W · \d\.\d W\/kg$/);
  await expect(card('ftp').locator('[data-ftp-now]')).toHaveText(/^Heute\s*\d+ W · \d\.\d W\/kg$/);
  await expect(card('ftp').locator('[data-ftp-hint]')).toHaveCount(0);
  await expect(card('ftp')).toContainText('95 % der besten 20 Minuten aus den 90 Tagen bis Monatsende');
  // German only, no English left over
  expect(await sec.innerText()).not.toMatch(/\b(Wk|Fatigue|Load|Hours|best of|against|Trend from|Same period|days|year)\b/);
  // readable at 390: no page scroll sideways
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await card('form').scrollIntoViewIfNeeded();
  await shot(page, info, 'leistung-woche');
  if (process.env.SHOTS) for (const k of ['plan', 'decouple', 'ftp']) await card(k).screenshot({ path: `${process.env.SHOTS}/ana-${k}-${info.project.name === 'phone' ? 390 : 1440}.png` });

  // hide «Belastung pro Woche» and bring it back with «Rückgängig»
  await card('wload').getByRole('button', { name: `Mehr zu ${T('Load per week')}` }).click();
  await page.getByRole('menuitem', { name: T('Hide|ana') }).click();
  await expect(card('wload')).toHaveCount(0);
  await expect(page.getByText(`«${T('Load per week')}» ausgeblendet`)).toBeVisible();
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(card('wload')).toBeVisible();

  // «Analysen anpassen» from a card: switch «Effizienz» off and on again
  await card('year').getByRole('button', { name: `Mehr zu ${T('Year against year')}` }).click();
  await page.getByRole('menuitem', { name: T('Adjust analyses') }).click();
  const sheet = page.locator('[data-ana-sheet]');
  await expect(sheet.getByRole('heading', { name: T('Adjust analyses') })).toBeVisible();
  const sw = sheet.locator('[data-ana-switch="eff"]');
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(card('eff')).toHaveCount(0);
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await sheet.getByRole('button', { name: T('Done|ana') }).click();
  await expect(card('eff')).toBeVisible();
  await expect(sec.locator('[data-ana]')).toHaveCount(keys.length);

  expect(errors).toEqual([]);
});


test('Training › Woche: plan kept, endurance check and FTP say quietly why nothing shows', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  // only the run: no plan, no ride with a power meter
  await seedActivities(page, { acts: activities().filter((a) => a.type === 'Run') });
  await page.goto('./#/flow/training?view=ana');
  await page.reload();
  await ready(page);
  const card = (k) => page.locator(`[data-section="week-analyses"] [data-ana="${k}"]`);
  // Impeccable P3: on a phone the rest of the analyses come after «Noch n Auswertungen»
  const more = page.locator('[data-section="week-analyses"] [data-more-analyses]');
  await expect(page.locator('[data-section="week-analyses"]')).toBeVisible();
  if (await more.count()) await more.click();
  await expect(card('plan').locator('[data-plan-none]')).toHaveText('Noch kein Plan. Plane im Reiter «Woche» eine.');
  await expect(card('plan').getByRole('link', { name: 'Plane im Reiter «Woche» eine.' })).toHaveAttribute('href', '#/flow/training');
  await expect(card('decouple').locator('[data-decouple-none]')).toContainText('Noch keine lange ruhige Fahrt in den letzten 6 Monaten');
  await expect(card('ftp').locator('[data-ftp-none]')).toContainText('Noch keine Fahrt mit Leistungsmesser');
  // the link opens the tab «Woche», where the plan is
  await card('plan').getByRole('link').click();
  await expect(page.locator('[data-section="week-plan"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Training › Woche: a week clearly above the 4 weeks before gets a mark, a line and a row when pointing (Noah 09.12.2026)', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./');
  await ready(page);
  // five full weeks before this one: 100, 100, 100, 100, then 200 (the mean of the 4 weeks before the last is 100: +100 %)
  const acts = [5, 4, 3, 2, 1].map((k) => {
    const d = addDays(TODAY, -7 * k);
    return { id: `fx-wl${k}`, day: d, time: '07:00', start: `${d}T05:00:00.000Z`, name: 'Fictional ride', type: 'Ride', kind: 'bike', km: 40, hm: 300, movingS: 3600, hrAvg: 130, effort: k === 1 ? 200 : 100 };
  });
  await put(page, { activities: acts });
  await page.goto('./#/flow/training?view=ana');
  await page.reload();
  await ready(page);
  const sec = page.locator('[data-section="week-analyses"]');
  if (await sec.locator('[data-more-analyses]').count()) await sec.locator('[data-more-analyses]').click();
  const card = sec.locator('[data-ana="wload"]');
  await expect(card.locator('[data-wload-jump]')).toContainText('lag 100 % über dem Mittel der 4 Wochen davor (200 gegen 100)');
  await expect(card.locator('[data-plot]')).toContainText('200 ▲');
  if (process.env.SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await shot(page, info, 'wochenlast-sprung');
  }
  expect(errors).toEqual([]);
});
