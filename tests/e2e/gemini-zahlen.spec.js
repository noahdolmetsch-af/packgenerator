// Bereich: Suche und Finden
// «Frag deine Daten» mit Gemini (Noah «mit gemini», «b» 10.12.2026): der Haken «Meine Zahlen mitschicken» ist jedes Mal aus, mit Haken
// steht der ganze Text in einer Vorschau und geht erst mit «An Gemini senden» hinaus. Gemini antwortet der Test selbst; erfundene Daten.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };

async function start(page, context, { seed = true } = {}) {
  const asked = [];
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/packgen-three\.vercel\.app\/api\/ask/, async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    asked.push(JSON.parse(route.request().postData() ?? '{}'));
    return route.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, text: 'Eine ruhige Woche.' }) });
  });
  await page.clock.install({ time: new Date('2026-12-10T10:00:00+01:00') });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow'); // the start activities are there
  await ready(page);
  if (seed) {
    await page.evaluate(
      () =>
        new Promise((res) => {
          const r = indexedDB.open('pack-generator');
          r.onsuccess = () => {
            const db = r.result;
            const g = db.transaction('flowActs').objectStore('flowActs').getAll();
            g.onsuccess = () => {
              const act = g.result[0];
              const tx = db.transaction('flowLog', 'readwrite');
              tx.objectStore('flowLog').put({ id: 'zz-1', actId: act.id, day: '2026-12-08', at: '2026-12-08T08:00:00.000Z', n: 1, min: 90 });
              tx.oncomplete = () => res();
            };
          };
        }),
    );
  }
  await page.goto('./#/assistent/gemini');
  await ready(page);
  return { asked, errors };
}

test('without the tick only the question goes out', async ({ page, context }) => {
  const { asked } = await start(page, context);
  const g = page.locator('[data-gemini]');
  await expect(g.locator('[data-gemini-numbers]')).not.toBeChecked();
  await g.locator('[data-gemini-q]').fill('Was ziehe ich bei 5 Grad an?');
  await g.locator('[data-gemini-ask]').click();
  await expect(g.locator('[data-gemini-answer]')).toContainText('ruhige Woche');
  expect(asked).toHaveLength(1);
  expect(asked[0].text).toBe('Was ziehe ich bei 5 Grad an?');
});

test('with the tick the whole text is shown first and goes out only from «An Gemini senden»; the tick is off again', async ({ page, context }) => {
  const { asked, errors } = await start(page, context);
  const g = page.locator('[data-gemini]');
  await g.locator('[data-gemini-q]').fill('War die Woche zu viel?');
  await g.locator('[data-gemini-numbers]').check();
  await g.locator('[data-gemini-ask]').click();
  await expect(g.locator('[data-gemini-preview-text]')).toContainText('War die Woche zu viel?');
  await expect(g.locator('[data-gemini-preview-text]')).toContainText(T('Training hours per week (full weeks, oldest first): {list}').split('{')[0]);
  expect(asked).toHaveLength(0); // nothing went out before the tap
  await g.locator('[data-gemini-nosend]').click();
  await expect(g.locator('[data-gemini-preview]')).toHaveCount(0);
  expect(asked).toHaveLength(0);
  await g.locator('[data-gemini-ask]').click();
  await g.locator('[data-gemini-send]').click();
  await expect(g.locator('[data-gemini-answer]')).toContainText('ruhige Woche');
  expect(asked).toHaveLength(1);
  expect(asked[0].text).toContain('War die Woche zu viel?');
  expect(asked[0].text).toContain('1.5 h');
  expect(asked[0].text.length).toBeLessThanOrEqual(1500);
  await expect(g.locator('[data-gemini-numbers]')).not.toBeChecked();
  expect(errors).toEqual([]);
});

test('without any numbers the tick says so and stays off', async ({ page, context }) => {
  const { asked } = await start(page, context, { seed: false });
  const g = page.locator('[data-gemini]');
  await g.locator('[data-gemini-numbers]').click(); // the page switches it off again, so no check()
  await expect(g.locator('[data-gemini-numbers-none]')).toBeVisible();
  await expect(g.locator('[data-gemini-numbers]')).not.toBeChecked();
  expect(asked).toHaveLength(0);
});
