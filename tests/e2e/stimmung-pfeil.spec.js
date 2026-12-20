// Bereich: Heute
// Mini-Fix (Noah «1a 2a 3a 4a 5a», Funde 1 und 2 der Probe «besseres Interface»): the five mood buttons of «Frage des Moments»
// are not cut off on a very small phone (320), and «Gut zu wissen · n» on Heute shows its arrow like every folded row.
// German UI, fictional data (home0460-fixture.js). SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { unfoldMoment } from './runde-fixture.js';

const SHOTS = process.env.SHOTS || '';

test('the five mood buttons fit at 320 px: no word is cut off', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'phone width only');
  await page.setViewportSize({ width: 320, height: 700 });
  await openHome(page, context, info, { stripOnly: true, data: homeFixture(), hour: 9 });
  await unfoldMoment(page);
  const five = page.locator('[data-moment] [data-quick-scale]');
  await expect(five).toBeVisible();
  const box = await five.boundingBox();
  const cut = await five.locator('button').evaluateAll((btns) =>
    btns.map((b) => {
      const w = b.querySelector('span');
      const r = b.getBoundingClientRect();
      return { label: w.textContent, wide: w.scrollWidth > b.clientWidth, left: r.left, right: r.right, width: r.width };
    }),
  );
  expect(cut).toHaveLength(5);
  for (const c of cut) {
    expect(c.wide, `«${c.label}» is wider than its button`).toBe(false);
    expect(c.width, `«${c.label}» is too narrow to hit`).toBeGreaterThanOrEqual(44);
    expect(c.left).toBeGreaterThanOrEqual(box.x - 0.5);
    expect(c.right).toBeLessThanOrEqual(box.x + box.width + 0.5);
  }
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/stimmung-320.png` });
});

test('the fold Good to know shows an arrow that turns when it opens', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const fold = page.locator('details[data-good]');
  await expect(fold).toBeVisible();
  await expect(fold.locator('summary')).toContainText(T('Good to know'));
  const chev = fold.locator('summary svg.chev');
  await expect(chev).toBeVisible();
  const turn = () => chev.evaluate((e) => getComputedStyle(e).transform);
  const closed = await turn();
  await fold.locator('summary').click();
  await expect(fold).toHaveAttribute('open', '');
  await expect.poll(turn).not.toBe(closed);
});
