// Gemeinsame Teile der Tests mit dem erfundenen Stand «pf-fixture.json» (test_data_gtp_), früher in der Datei «abnahme045».
import { expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

export const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
export const P = 'test_data_gtp_';
const RAW = readFileSync(fileURLToPath(new URL('./pf-fixture.json', import.meta.url)), 'utf8');
const day = (n = 0) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`));
const fixture = () => RAW.replace(/"@([+-]\d+)"/g, (m, n) => `"${day(Number(n))}"`);

export async function load(page, context, info) {
  const file = info.outputPath('abnahme045.json');
  writeFileSync(file, fixture());
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(file);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page); // the tidy-up after the import done, Today decided
  await expect(data.getByText(T('Imported {name} (replaced all data).', { name: 'abnahme045.json' }))).toBeVisible();
  // v0.94.0: the import runs under Me; back to Today, where it used to end
  await page.goto('./#/');
  await settle(page);
  return data;
}

/** The real tap area (a stretched ::after counts): hit-tested from the centre outwards, in px (as abnahme044). */
export const tapArea = (loc) =>
  loc.evaluate((el) => {
    el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const mine = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); };
    let up = 0, dn = 0, lf = 0, rt = 0;
    while (up < 40 && mine(cx, cy - up - 1)) up++;
    while (dn < 40 && mine(cx, cy + dn + 1)) dn++;
    while (lf < 60 && mine(cx - lf - 1, cy)) lf++;
    while (rt < 60 && mine(cx + rt + 1, cy)) rt++;
    return { w: Math.max(r.width, lf + rt + 1), h: Math.max(r.height, up + dn + 1) };
  });
