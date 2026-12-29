// Bereich: Training, Woche und Challenge
// «Speichern» bei einer neuen Aktivität sagt es immer (Noah «a» 29.12.2026, Thread «Skipiste als Abhaken-Aktivität erfassen»):
// die Seite springt zu «Meine Aktivitäten», eine Meldung «… hinzugefügt» mit «Rückgängig» steht da, und Rückgängig nimmt die Aktivität weg.
// Erfundener Name, keine echten Daten.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const NAME = 'Testpiste Eins';

test('neue Aktivitaet: Meldung nach Speichern, Rueckgaengig nimmt sie weg', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/flow/new');
  await ready(page);
  await page.locator('#ed-name').fill(NAME);
  await page.getByRole('button', { name: T('Save') }).click();

  await expect(page).toHaveURL((u) => u.hash.startsWith('#/flow/sports'));
  const note = page.getByRole('status').filter({ hasText: NAME });
  await expect(note).toBeVisible();
  await expect(note).toContainText(T('«{name}» added.').replace('{name}', NAME));
  await expect(page.locator('[data-my-sports]').getByText(NAME).first()).toBeVisible();

  await note.getByRole('button', { name: T('Undo') }).click();
  await expect(page.locator('[data-my-sports]').getByText(NAME)).toHaveCount(0);
});
