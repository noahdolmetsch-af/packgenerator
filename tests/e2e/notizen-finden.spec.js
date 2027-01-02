// Bereich: Notizen, Dokumente und Eingang
// Noah «alle drei» 01.01.2027, Idee C: Chips wirken zusammen, Zahl = was übrig bleibt, eine Suche unter einem Namen merken.
import { test, expect } from './clock.js';
import { prep } from './notes-helpers.js';

const seed = (page) =>
  page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    const db = await new Promise((res, rej) => ((open.onsuccess = () => res(open.result)), (open.onerror = () => rej(open.error))));
    const now = new Date().toISOString();
    const rows = [
      { id: 'f1', kind: 'note', status: 'kept', at: now, editedAt: now, title: 'Kette oelen', text: 'Nach der Regenfahrt', topic: 'bike', photo: 'data:image/png;base64,iVBORw0KGgo=' },
      { id: 'f2', kind: 'note', status: 'kept', at: now, editedAt: now, title: 'Bremsen pruefen', text: 'Samstag', topic: 'bike', checklist: [{ text: 'Belaege', done: false }] },
      { id: 'f3', kind: 'note', status: 'kept', at: '2025-01-05T10:00:00Z', editedAt: '2025-01-05T10:00:00Z', title: 'Altes Velo Foto', text: 'vor langer Zeit', topic: 'bike', photo: 'data:image/png;base64,iVBORw0KGgo=' },
      { id: 'f4', kind: 'note', status: 'kept', at: now, editedAt: now, title: 'Zelt kaufen', text: 'Laden am See', topic: 'gear' },
    ];
    await new Promise((res, rej) => {
      const tx = db.transaction('notes', 'readwrite');
      for (const r of rows) tx.objectStore('notes').put(r);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  });

test('notes: topic, holds and a time chip work together; a search is kept under a name and comes back', async ({ page, context }) => {
  const errors = await prep(page, context);
  await seed(page);
  await page.reload();
  const cards = page.locator('li.ncard');
  await expect(cards).toHaveCount(4);
  const strip = page.locator('[data-topic-strip]');
  await strip.getByRole('button', { name: /^Velo/ }).click();
  await expect(cards).toHaveCount(3);
  await strip.getByRole('button', { name: /^Foto/ }).click();
  await expect(cards).toHaveCount(2);
  await strip.locator('[data-since="month"]').click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Kette oelen');
  // keep it
  await page.locator('[data-vs-suche-keep]').click();
  await page.locator('#rn-in').fill('Velo-Fotos');
  await page.locator('dialog[open] button[type="submit"]').click();
  const kept = page.locator('[data-vs-suche]', { hasText: 'Velo-Fotos' });
  await expect(kept).toBeVisible();
  await expect(kept).toHaveAttribute('aria-pressed', 'true');
  // switch away and back with one tap
  await strip.getByRole('button', { name: /^Alle Notizen/ }).click();
  await strip.getByRole('button', { name: /^Foto/ }).click(); // off
  await expect(kept).toHaveAttribute('aria-pressed', 'false');
  await kept.click();
  await expect(cards).toHaveCount(1);
  expect(errors).toEqual([]);
});
