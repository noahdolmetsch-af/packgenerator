// Bereich: Heute
// «Die Frage der Tageskarte fällt auf» (Noah «b» 28.12.2026, Thread «Frage in der Tageskarte sichtbarer machen»): an open question of the midday and the
// evening round stands in a tinted field, big, and the questions about the mood have a face above each of the five answers.
// Fictional data only (home0460-fixture.js, the clock stands on Friday 9 October 2026); German UI, phone + desktop. SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { withWall } from './wall-fixture.js';

const SHOTS = process.env.SHOTS || '';
async function shot(page, info, name) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  const h = Number(process.env.SHOT_H || 0);
  if (h && w === 1440) await page.setViewportSize({ width: 1440, height: h });
  await page.locator('[data-daycard]').scrollIntoViewIfNeeded();
  // the bar at the bottom and the skip link are not part of the card: away for the picture
  await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (['fixed', 'sticky'].includes(getComputedStyle(e).position) && !e.closest('[data-daycard]')) e.style.visibility = 'hidden'; });
  await page.locator('[data-daycard]').screenshot({ path: `${SHOTS}/${name}-${w}${h ? `x${h}` : ''}.png` });
}
async function away(page) {
  const prep = page.getByRole('dialog');
  await prep.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await prep.isVisible()) {
    await page.keyboard.press('Escape');
    await expect(prep).toBeHidden();
  }
}
// the answers fill the width, are whole inside the card and no word is cut off in its button
async function wholeButtons(card) {
  const bad = await card.evaluate((el) => {
    const box = el.closest('[data-daycard]').getBoundingClientRect();
    return [...el.querySelectorAll('[data-quick-scale] button')]
      .filter((b) => {
        const r = b.getBoundingClientRect();
        return r.left < box.left - 0.5 || r.right > box.right + 0.5 || b.scrollWidth > b.clientWidth + 1;
      })
      .map((b) => b.textContent.trim());
  });
  expect(bad).toEqual([]);
}

for (const [name, hour, sel] of [['midday', 13, '[data-round-part="midday"]'], ['evening', 19, '[data-round-part="evening"]']]) {
  test(`the open question of the ${name} round is a tinted field with faces on the mood`, async ({ page, context }, info) => {
    await openHome(page, context, info, { data: withWall(homeFixture()), hour });
    await away(page);
    const card = page.locator(`[data-daycard] ${sel}`);
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('data-evening-state', 'open');
    // the mood comes first: five answers, each with a face, in a tinted cell without a border
    await expect(card).toContainText('Stimmung');
    const five = card.locator('[data-quick-scale]');
    await expect(five).toHaveClass(/fc/);
    await expect(five.locator('button svg')).toHaveCount(5);
    const cell = page.locator('[data-daycard] .c.round').filter({ has: page.locator(sel) });
    const css = await cell.evaluate((el) => {
      const s = getComputedStyle(el);
      const bg = s.backgroundColor;
      const paper = getComputedStyle(document.body).getPropertyValue('--paper').trim();
      return { bg, border: s.borderTopColor, q: parseFloat(getComputedStyle(el.querySelector('.q')).fontSize), paper };
    });
    expect(css.border).toBe('rgba(0, 0, 0, 0)');
    expect(css.bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(css.q).toBeGreaterThanOrEqual(21);
    await wholeButtons(card);
    await shot(page, info, `frage-sichtbar-${name}-1`);
    // a tap on a face answers; at midday the next question (battery) has words, no faces; in the evening the satisfaction has faces too, the third (battery) has none
    await card.locator('[data-step="8"]').click();
    await expect(card.locator('[data-evening-step]')).toHaveText(/Frage 2 von/);
    if (name === 'evening') {
      await expect(card.locator('[data-quick-scale] button svg')).toHaveCount(5);
      await card.locator('[data-step="8"]').click();
      await expect(card.locator('[data-evening-step]')).toHaveText(/Frage 3 von/);
    }
    await expect(card.locator('[data-quick-scale] button svg')).toHaveCount(0);
    await wholeButtons(card);
    await shot(page, info, `frage-sichtbar-${name}-2`);
  });
}

test('a finished round is quiet again: no tinted field', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withWall(homeFixture()), hour: 13 });
  const card = page.locator('[data-daycard] [data-round-part="midday"]');
  await card.locator('[data-step="8"]').click();
  await expect(card.locator('[data-evening-step]')).toHaveText('Frage 2 von 2');
  await card.locator('[data-step="8"]').click();
  await expect(card.locator('[data-evening-done]')).toBeVisible();
  const bg = await page.locator('[data-daycard] .c.round').filter({ has: page.locator('[data-round-part="midday"]') }).evaluate((el) => getComputedStyle(el).backgroundColor);
  const paper = await page.locator('[data-daycard] .c.midr').evaluate((el) => { const t = document.createElement('i'); t.style.background = 'var(--paper)'; el.append(t); const c = getComputedStyle(t).backgroundColor; t.remove(); return c; });
  expect(bg).toBe(paper);
  await shot(page, info, 'frage-sichtbar-fertig');
});
