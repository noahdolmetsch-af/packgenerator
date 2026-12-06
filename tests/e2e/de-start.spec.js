// Bereich: Heute
// «Grösse» (Noah «a» 06.12.2026, thread «App doppelt so schnell machen»): the German texts come in two sets (scripts/de-split.mjs): the first
// screen's («de-core») before it, the rest («de-rest») right after it. This test holds the second file back for good and looks at Heute:
// every text Heute shows has to be in the first set, or Heute would flash English for a moment. A new Heute text that the split
// does not find fails here (then the file that holds it belongs to the start graph, or it is a late data file by mistake: LATE_FILES).
// Fictional data only.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { untranslated } from './gesamttest/lib.js';
import { settle } from './settle.js';

for (const hour of [9, 20]) {
  test(`Heute in German at ${hour}:00 needs nothing from the rest of the German texts`, async ({ page, context }, info) => {
    await openHome(page, context, info, { data: homeFixture(), hour });
    await context.route(/de-rest/, (route) => route.abort());
    await page.reload();
    await settle(page);
    await expect(page.locator('main')).toBeVisible();
    const shown = await untranslated(page);
    expect(shown.exact, `English texts on Heute that have German (not in the first set):\n${shown.exact.join('\n')}`).toEqual([]);
  });
}
