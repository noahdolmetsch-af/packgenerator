// LOCAL ONLY, never committed: measure the sections of Auswerten > Woche with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('woche mass', async ({ page, context }, info) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const [w, h] = info.project.name === 'phone' ? [390, 844] : [1440, 800];
  await page.setViewportSize({ width: w, height: h });
  await page.goto('./#/auswerten/woche');
  await ready(page);
  await page.waitForTimeout(6000);
  const rows = await page.evaluate(() => {
    const root = document.querySelector('[data-page="auswerten-woche"]');
    const out = [{ name: 'DOC', h: document.documentElement.scrollHeight }];
    const walk = (el, depth) => {
      for (const c of el.children) {
        const r = c.getBoundingClientRect();
        if (r.height < 40) continue;
        const nm = (c.getAttribute('data-tagwoche') != null ? 'tagwoche' : '') + ' ' + c.tagName.toLowerCase() + '.' + (c.className || '').toString().slice(0, 30) + ' ' + [...c.attributes].filter((a) => a.name.startsWith('data-')).map((a) => a.name).join(',');
        out.push({ name: '  '.repeat(depth) + nm, h: Math.round(r.height) });
        if (depth < 1 && r.height > 700) walk(c, depth + 1);
      }
    };
    walk(root, 0);
    return out;
  });
  console.log('MASS ' + w + ' ' + JSON.stringify(rows, null, 0).replace(/\},\{/g, '}\n{'));
});
