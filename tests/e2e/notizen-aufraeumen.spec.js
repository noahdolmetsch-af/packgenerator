// Bereich: Notizen, Dokumente und Eingang
// Noah «alle drei» 01.01.2027, Idee B: alte Notizen ohne Thema bekommen einen Vorschlag; Übernehmen schreibt, Rückgängig stellt her.
import { test, expect } from './clock.js';
import { prep } from './notes-helpers.js';

const seed = (page) =>
  page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res, rej) => ((open.onsuccess = () => res(open.result)), (open.onerror = () => rej(open.error))));
    const rows = [
      { id: 'c1', kind: 'note', status: 'kept', at: '2026-09-01T10:00:00Z', editedAt: '2026-09-01T10:00:00Z', title: '', text: 'Kette oelen nach der Regenfahrt', topic: 'general' },
      { id: 'c2', kind: 'note', status: 'kept', at: '2026-09-02T10:00:00Z', editedAt: '2026-09-02T10:00:00Z', title: '', text: 'Geburtstag Mama anrufen', topic: 'general' },
      { id: 'c3', kind: 'note', status: 'kept', at: '2026-09-03T10:00:00Z', editedAt: '2026-09-03T10:00:00Z', title: '', text: 'Idee #training am Sonntag', topic: 'general' },
    ];
    await new Promise((res, rej) => {
      const tx = db.transaction('notes', 'readwrite');
      for (const r of rows) tx.objectStore('notes').put(r);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  });

test('notes: tidy up three notes without a topic, apply the suggestions, take them back', async ({ page, context }) => {
  const errors = await prep(page, context);
  await expect(page.locator('[data-notes-cleanup]')).toHaveCount(0);
  await seed(page);
  await page.goto('./#/notes?cleanup=1');
  await page.reload();
  const dlg = page.locator('dialog[data-note-cleanup]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('[data-cleanup-row]')).toHaveCount(3);
  await expect(dlg.locator('[data-cleanup-row="c1"] select')).toHaveValue('bike');
  await expect(dlg.locator('[data-cleanup-row="c2"] select')).toHaveValue('');
  await expect(dlg.locator('[data-cleanup-row="c3"] select')).toHaveValue('training');
  await expect(dlg.locator('[data-cleanup-apply]')).toBeEnabled();
  await expect(dlg.locator('[data-cleanup-apply]')).toBeInViewport();
  await dlg.locator('[data-cleanup-apply]').click();
  await expect(dlg).toHaveCount(0);
  const topics = () =>
    page.evaluate(async () => {
      const open = indexedDB.open('pack-generator');
      const db = await new Promise((res) => (open.onsuccess = () => res(open.result)));
      const all = await new Promise((res) => {
        const r = db.transaction('notes').objectStore('notes').getAll();
        r.onsuccess = () => res(r.result);
      });
      return Object.fromEntries(all.map((n) => [n.id, n.topic]));
    });
  await expect.poll(topics).toMatchObject({ c1: 'bike', c2: 'general', c3: 'training' });
  await page.getByRole('button', { name: /R(ü|ue)ckg(ä|ae)ngig|Undo/ }).first().click();
  await expect.poll(topics).toMatchObject({ c1: 'general', c3: 'general' });
  expect(errors).toEqual([]);
});
