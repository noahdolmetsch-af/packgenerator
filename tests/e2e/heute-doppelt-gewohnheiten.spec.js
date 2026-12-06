// Noah 04.11.2026 «1a» (thread «Bereinigen: Doppeltes und Fehler auf Heute»): an activity that stands on top of Heute as a habit
// card is not shown a second time in «Aktiv heute»; a quiet line says which ones are up there. Without that habit it is back.
// Fictional data only (home0460-fixture.js, clock on Friday 9 October 2026).
import { test, expect } from './clock.js';
import { READY } from '../../src/lib/home/tiles.js';
import { withWall } from './wall-fixture.js';
import { homeFixture, openHome } from './home0460-fixture.js';

const withHabits = (habits, wall = null) => {
  const data = homeFixture();
  data.tables.settings.push({ key: 'homeHabits', value: habits });
  return wall ? withWall(data, wall) : data;
};
// the block «Tick off today» is not on Heute (the user took it away): then the own habit rows and «Aktiv heute» work as before
const WITHOUT_BLOCK = READY.filter((x) => x.id !== 'haken');

test('without the block Aktiv heute leaves out the habits on top and names them in one line', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withHabits([{ kind: 'act', id: 'yoga' }, { kind: 'act', id: 'pushups' }], WITHOUT_BLOCK), hour: 9 });
  const habits = page.locator('[data-habits]');
  await expect(habits).toBeVisible();
  const acts = page.locator('[data-section="acts"]');
  await expect(acts).toBeVisible();
  await expect(acts.locator('[data-act="yoga"]')).toHaveCount(0);
  await expect(acts.locator('[data-act="pushups"]')).toHaveCount(0);
  await expect(acts.locator('[data-act]').first()).toBeVisible(); // the rest is still there
  await expect(acts.locator('[data-acts-up]')).toContainText(/Yoga/);
  if (process.env.SHOTS) {
    await acts.scrollIntoViewIfNeeded();
    await acts.screenshot({ path: `${process.env.SHOTS}/doppelt1-acts-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
});

test('with the block on top every activity stands there once, a habit too', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withHabits([{ kind: 'act', id: 'pushups' }]), hour: 9 });
  // «Heute abhaken» (Noah 23.11.2026 «1a 2a», changed on purpose; Noah 27.11.2026 «1a»: the block shows ALL activities, also the habits): every activity
  // stands in the first block «Heute abhaken» exactly once, not again in «Aktiv heute»
  const acts = page.locator('[data-section="acts"]');
  const haken = page.locator('[data-section="haken"]');
  await expect(haken.locator('[data-act="yoga"]')).toHaveCount(1);
  await expect(haken.locator('[data-act="pushups"]')).toHaveCount(1);
  await expect(acts.locator('[data-act="yoga"]')).toHaveCount(0);
  await expect(acts.locator('[data-act="pushups"]')).toHaveCount(0);
});

test('with the block on Heute an activity has no own habit row (Noah 05.12.2026 1a)', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: withHabits([{ kind: 'act', id: 'yoga' }, { kind: 'act', id: 'pushups' }]), hour: 9 });
  await expect(page.locator('[data-section="haken"] [data-act="yoga"]')).toHaveCount(1);
  await expect(page.locator('[data-habit-card^="act:"]')).toHaveCount(0);
});
