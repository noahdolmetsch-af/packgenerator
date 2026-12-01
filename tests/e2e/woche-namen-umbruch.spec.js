// «Woche planen» on a computer (finding of the live check of 29.11.2026, Noah 30.11.2026 «fortfahren»): in the narrow day columns the name of an entry
// got what was left beside the box and the two buttons (about 50 px) and broke inside the word («Garag-e anrufe-n»). Now the box and the buttons stand
// on their own line and the name has the whole width. On a phone the days are a list and were always fine. Fictional data (home0460-fixture.js).
// Bereich: Training, Woche und Challenge
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

test('Woche planen: the name in a narrow day column has the whole width and stays beside no button', async ({ page, context }, info) => {
  test.skip((page.viewportSize()?.width ?? 0) < 900, 'the seven columns are the computer; the phone has the list of days');
  const data = homeFixture();
  data.tables.settings.push({ key: 'week.items', value: [
    { id: 'test_data_gtp_t1', kind: 'todo', title: 'test_data_gtp_ Garage anrufen', day: day(0) },
    { id: 'test_data_gtp_d1', kind: 'date', title: 'test_data_gtp_ Zahnarzt', day: day(0), time: '12:00', mins: 45 },
  ] });
  await openHome(page, context, info, { data });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/week');
  for (const id of ['t1', 'd1']) {
    const entry = page.locator(`[data-entry="test_data_gtp_${id}"]`);
    await expect(entry).toBeVisible();
    const col = await page.locator(`.dc[data-day="${day(0)}"]`).boundingBox();
    const text = await entry.locator('.tx').boundingBox();
    expect(text.width).toBeGreaterThan(col.width - 50); // before: about a third of the column
    // the buttons do not sit beside the name any more: they stand above it
    const mv = await entry.locator('[data-entry-move]').boundingBox();
    expect(mv.y + mv.height).toBeLessThanOrEqual(text.y + 1);
    const tickOrMove = await entry.locator('[data-entry-move]').isVisible();
    expect(tickOrMove).toBe(true);
  }
  expect(errors).toEqual([]);
});
