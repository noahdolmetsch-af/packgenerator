// Bereich: Notizen, Dokumente und Eingang
// Noah «alle drei» 01.01.2027, Idee A: eine Notiz fürs nächste Mal kommt in der Pflege des Velos als ruhige Karte zurück.
import { test, expect } from './clock.js';
import { prep } from './notes-helpers.js';

test('notes: keep a note for next time for a bike; it comes back in the care of that bike and can be ticked off', async ({ page, context }) => {
  const errors = await prep(page, context);
  await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res, rej) => ((open.onsuccess = () => res(open.result)), (open.onerror = () => rej(open.error))));
    const now = new Date().toISOString();
    await new Promise((res, rej) => {
      const tx = db.transaction(['notes', 'bikes'], 'readwrite');
      tx.objectStore('bikes').put({ id: 'nb1', name: 'Gravel Test', kind: 'gravel', archived: false, km: 0 });
      tx.objectStore('notes').put({ id: 'nx1', kind: 'note', status: 'kept', at: now, editedAt: now, title: 'Reifendruck tiefer', text: 'Auf Schotter 0.3 bar weniger', topic: 'bike' });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  });
  await page.reload();
  await page.locator('li.ncard', { hasText: 'Reifendruck tiefer' }).locator('button').first().click();
  const sheet = page.locator('dialog.nsheet');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-note-next]').click();
  await expect(sheet.locator('[data-note-next]')).toHaveAttribute('aria-pressed', 'true');
  await sheet.locator('[data-note-next-for] select').selectOption('bike:nb1');
  await expect(sheet.locator('.nhint')).toContainText('Pflege');
  await sheet.getByRole('button', { name: /^Fertig/ }).click();
  await expect(sheet).toHaveCount(0);
  await page.goto('./#/bikes?tab=care&bike=nb1');
  const card = page.locator('[data-next-time]');
  await expect(card).toBeVisible();
  await expect(card).toContainText('Reifendruck tiefer');
  await card.locator('[data-next-done]').click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: /R(ü|ue)ckg(ä|ae)ngig|Undo/ }).first().click();
  await expect(page.locator('[data-next-time]')).toBeVisible();
  expect(errors).toEqual([]);
});
