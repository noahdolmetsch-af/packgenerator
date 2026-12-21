// v0.47.0 «Aufpimpen» (Noah: "a to-do list empties itself"): in the Inbox a sorted note leaves the
// list, the next one moves up and gets the focus, Undo puts the note back and removes what it wrote;
// the last one leaves a calm line with an action. In Gear → Check one answer brings the next item and
// can be taken back. (The wardrobe's «Noch einordnen» is in kleiderschrank-zwiebel-logbuch.spec.js.)
// Fictional data only (test_data_gtp_ names, tests/e2e/v038-fixture.js). Phone and desktop.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { v038Start } from './v038-fixture.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const table = (page, name) =>
  page.evaluate(
    (name) =>
      new Promise((resolve) => {
        const req = indexedDB.open('pack-generator');
        req.onsuccess = () => {
          const all = req.result.transaction(name).objectStore(name).getAll();
          all.onsuccess = () => {
            req.result.close();
            resolve(all.result);
          };
        };
      }),
    name,
  );
const count = async (page) => {
  const out = {};
  for (const name of ['maintenance', 'items', 'learnings']) out[name] = (await table(page, name)).length;
  return out;
};

// v0.48.0 «Eingang»: a filed entry stays in its place until midnight, faint, with the chip where it
// went and «Rückgängig»; the toast offers Undo too. With nothing open, one calm line with an action.
test('Inbox: a filed note stays faint with its target, Undo restores it; with nothing open a line with an action', async ({ page, context }, info) => {
  const errors = await v038Start(page, context, info, expect);
  await page.goto('./#/inbox');
  const open = page.locator('li[data-note-id]:not(.filed)');
  await expect(open).toHaveCount(2);
  const ids = await open.evaluateAll((li) => li.map((l) => l.dataset.noteId));
  const before = await count(page);

  // File the first one as the app suggests (Impeccable 18.10.2026): the button names the suggested
  // target and opens its form straight away; «Einfach behalten» files with no form at all.
  const fileFirst = async () => {
    const btn = open.first().locator('.acts > .btn');
    const keep = (await btn.getAttribute('data-target')) === 'keep';
    const left = await open.count();
    await btn.click();
    if (!keep) {
      const sheet = page.getByRole('dialog');
      await sheet.locator('.btn.hi').click();
      await expect(sheet).toBeHidden();
    }
    await expect(open).toHaveCount(left - 1);
  };
  await fileFirst();
  await expect(open).toHaveCount(1);
  await expect(page.locator(`li.filed[data-note-id="${ids[0]}"]`)).toBeVisible();
  await expect.poll(async () => (await table(page, 'notes')).find((n) => n.id === ids[0]).status).not.toBe('open');
  const toast = page.locator('.toast[role=status]');
  await expect(toast).toBeVisible();

  // Undo: the note is open again, and what it wrote is gone.
  await toast.getByRole('button', { name: T('Undo') }).click();
  await expect(open).toHaveCount(2);
  await expect.poll(async () => (await table(page, 'notes')).find((n) => n.id === ids[0]).status).toBe('open');
  await expect.poll(() => count(page)).toEqual(before);

  // Both filed: one calm line with an action.
  await fileFirst();
  await fileFirst();
  const done = page.locator('#inbox-done');
  await expect(done).toContainText(T('All notes are sorted.'));
  await expect(done.getByRole('button', { name: `+ ${T('Quick note')}` })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Gear check: Still have it brings the next item at once, Undo puts the item back in front', async ({ page, context }, info) => {
  const errors = await v038Start(page, context, info, expect);
  await page.goto('./#/gear');
  // v0.47.2: "Check" is a mode. Material einfacher (Noah «1-5a» 20.12.2026, Schritt 4, changed on purpose): the ••• holds
  // «Put gear in order» instead; the check keeps its address ?tab=check
  await page.goto('./#/gear?tab=check');
  const name = page.locator('.review .name');
  const first = (await name.textContent()).trim();
  const still = page.getByRole('button', { name: T('Still have it') });
  await still.click();
  await expect(name).not.toHaveText(first);
  await expect(still).toBeFocused();
  const line = page.locator('.review .undo[role=status]');
  await expect(line).toContainText(T('{name}: still there', { name: first.replace(/ × \d+$/, '') }));
  await line.getByRole('button', { name: T('Undo') }).click();
  await expect(name).toHaveText(first);
  await expect(line).toHaveCount(0);

  // "Gone" too: the next comes up, Undo makes the item owned again.
  await page.getByRole('button', { name: T('Gone'), exact: true }).click();
  await expect(name).not.toHaveText(first);
  await page.locator('.review .undo').getByRole('button', { name: T('Undo') }).click();
  await expect(name).toHaveText(first);
  expect((await table(page, 'items')).filter((i) => i.ownership === 'gone' && i.reviewedAt)).toHaveLength(0);
  expect(errors).toEqual([]);
});
