// Bereich: Notizen, Dokumente und Eingang
// «Notizen ruhiger» (Noah «a a» 01.01.2027): unter einer Notiz steht das Thema nur, wenn es etwas sagt, Strg+Enter speichert.
// Fictional data only.
import { test, expect } from './clock.js';
import { start, table, tr } from './gesamttest/lib.js';

const T = tr('de');

test('no topic General under a note, a real topic stays, Ctrl+Enter saves', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/notes');
  await page.reload();
  await page.locator('main').waitFor();

  const box = page.getByRole('textbox', { name: T('New note') });
  const before = (await table(page, 'notes')).length;
  await box.fill('Idee: Sonntag Zwischenverpflegung selber backen');
  await box.press('Control+Enter');
  await expect(page.getByText(T('Saved.'), { exact: true })).toBeVisible();
  await expect(box).toHaveValue('');
  await box.fill('Kette am Gravelvelo nach der Regenfahrt ölen');
  await page.getByRole('button', { name: T('Save'), exact: true }).first().click();
  await expect.poll(async () => (await table(page, 'notes')).length).toBe(before + 2);

  const general = page.locator('[data-note-id]', { hasText: 'Zwischenverpflegung' });
  await expect(general).toBeVisible();
  await expect(general).not.toContainText(`${T('Topic')} ${T('General')}`);
  await expect(page.locator('[data-note-id]', { hasText: 'Gravelvelo' })).toContainText(T('Topic'));

  expect(errors).toEqual([]);
});
