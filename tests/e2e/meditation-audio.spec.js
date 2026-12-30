// Bereich: Training, Woche und Challenge
// «Eigene Audios» auf der Meditationsseite (Noah 05.12.2026 «4a», «1a 2a 3a»), Handy und Computer, Deutsch, feste Uhr (page.clock):
// 1. Leer: ein Satz sagt warum; eine Datei wählen legt ein Audio an (Chip, Grösse); eine Bilddatei wird abgewiesen; nach dem Neuladen ist es noch da.
// 2. «Mit Audio starten»: der Timer läuft, die Sitzung ist Art «Geführt», das Audio spielt, Pause hält beides an, am Ende blendet es aus.
// 3. Entfernen mit Rückgängig; die Datei geht erst nach der Rückgängig-Zeit.
// 4. Eine Datei, die auf diesem Gerät fehlt (Namensliste da, Datei nicht): die Karte sagt es und bietet «Datei neu wählen» an.
// Keine Seitwärts-Scrollleiste, keine Seitenfehler. Nur erfundene Daten: eine selbst gebaute, stille WAV-Datei.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const D0 = '2026-10-09T07:00:00+02:00';

/** A silent WAV of `sec` seconds (8 kHz, 8 bit, mono). */
function wav(sec = 30) {
  const rate = 8000;
  const n = rate * sec;
  const b = Buffer.alloc(44 + n, 128);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate, 28);
  b.writeUInt16LE(1, 32);
  b.writeUInt16LE(8, 34);
  b.write('data', 36);
  b.writeUInt32LE(n, 40);
  return b;
}
const FILE = { name: 'Morgen_Test.wav', mimeType: 'audio/wav', buffer: wav() };

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/act/meditation');
  await ready(page);
  return errors;
}
const idb = (page, db, store, op, arg) =>
  page.evaluate(
    async ([db, store, op, arg]) => {
      const d = await new Promise((res, rej) => {
        const r = indexedDB.open(db);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      if (!d.objectStoreNames.contains(store)) {
        d.close();
        return op === 'count' ? 0 : null;
      }
      const out = await new Promise((res) => {
        const tx = d.transaction(store, op === 'put' ? 'readwrite' : 'readonly');
        const s = tx.objectStore(store);
        const q = op === 'put' ? s.put(arg) : op === 'count' ? s.count() : s.getAll();
        q.onsuccess = () => res(q.result);
      });
      d.close();
      return out;
    },
    [db, store, op, arg],
  );
const sessions = (page) => idb(page, 'pack-generator', 'flowSessions', 'all');
const files = (page) => idb(page, 'pack-generator-audio', 'files', 'count');
async function addAudio(page, f = FILE) {
  const card = page.locator('[data-audio-card]');
  await card.locator('[data-audio-file]').setInputFiles(f);
  await expect(card.locator('[data-audio-add]')).toBeVisible(); // saved: the chips are on screen
}

test.describe('Meditation: Eigene Audios', () => {
  test('empty, a wrong file, an audio, still there after a reload', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-audio-card]');
    await expect(card.locator('[data-empty]')).toHaveText(T('No own audio yet. A file from your phone plays here, also offline.'));
    await card.locator('[data-audio-file]').setInputFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') });
    await expect(card.locator('[data-audio-msg]')).toHaveText(T('That is not an audio file (MP3, M4A, OGG or WAV).'));
    await addAudio(page);
    await expect(card.locator('[data-audio]')).toHaveText(['Morgen Test']);
    await expect(card.locator('[data-audio-size]')).toContainText('MB');
    await expect(card.locator('[data-audio-msg]')).toHaveCount(0);
    await expect(card.locator('[data-audio-start]')).toBeEnabled();
    expect(await files(page)).toBe(1);
    // nothing of the file is in the app database or its backup list: only the name is a setting
    const set = (await idb(page, 'pack-generator', 'settings', 'all')).find((r) => r.key === 'flow.medAudios');
    expect(set.value.items).toHaveLength(1);
    expect(JSON.stringify(set)).not.toContain('blob');
    await page.reload();
    await ready(page);
    await expect(card.locator('[data-audio]')).toHaveText(['Morgen Test']);
    await expect(card.locator('[data-audio-start]')).toBeEnabled();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(wide).toBe(false);
    expect(errors).toEqual([]);
  });

  test('start with audio: the timer runs, the session is «Guided», pause holds both, the end fades the audio out', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-audio-card]');
    await addAudio(page);
    await card.locator('[data-audio-start]').click();
    await expect(page.locator('[data-end-session]')).toBeVisible();
    const now = card.locator('[data-audio-now]');
    await expect(now).toHaveAttribute('data-paused', 'no');
    await expect(now).toContainText('Morgen Test');
    const sess = page.locator('dialog.sess[open]');
    await sess.getByRole('button', { name: T('Pause'), exact: true }).click();
    await expect(now).toHaveAttribute('data-paused', 'yes');
    await sess.getByRole('button', { name: T('Continue'), exact: true }).click();
    await expect(now).toHaveAttribute('data-paused', 'no');
    await page.clock.fastForward(65_000);
    await page.locator('[data-end-session]').click();
    await page.locator('[data-end-confirm]').click(); // before the time «Beenden» asks once
    await page.clock.runFor(2500);
    await expect(now).toHaveCount(0);
    await expect.poll(async () => (await sessions(page)).map((s) => s.art)).toContain('guided');
    expect(errors).toEqual([]);
  });

  test('remove with Undo; the file goes only after the Undo time', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-audio-card]');
    await addAudio(page);
    await card.getByRole('button', { name: T('More for {name}', { name: 'Morgen Test' }) }).click();
    await page.getByRole('menuitem', { name: new RegExp(T('Delete|item')) }).click();
    await expect(card.locator('[data-audio]')).toHaveCount(0);
    expect(await files(page)).toBe(1); // still there for the Undo
    await page.getByRole('button', { name: T('Undo') }).click();
    await expect(card.locator('[data-audio]')).toHaveText(['Morgen Test']);
    await expect(card.locator('[data-audio-start]')).toBeEnabled();
    await card.getByRole('button', { name: T('More for {name}', { name: 'Morgen Test' }) }).click();
    await page.getByRole('menuitem', { name: new RegExp(T('Delete|item')) }).click();
    await page.clock.runFor(12_000);
    await expect.poll(() => files(page)).toBe(0);
    await expect(card.locator('[data-empty]')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('a name without its file on this device: the card says it and offers to choose the file again', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-audio-card]');
    await idb(page, 'pack-generator', 'settings', 'put', { key: 'flow.medAudios', value: { cur: 'au-x', items: [{ id: 'au-x', title: 'Vom anderen Handy', size: 5242880, type: 'audio/mpeg', at: 1 }] } });
    await page.reload();
    await ready(page);
    await expect(card.locator('[data-audio-missing]')).toContainText('Vom anderen Handy');
    await expect(card.locator('[data-audio-start]')).toHaveCount(0);
    const chooser = page.waitForEvent('filechooser');
    await card.locator('[data-audio-refile]').click();
    await (await chooser).setFiles(FILE);
    await expect(card.locator('[data-audio-missing]')).toHaveCount(0);
    await expect(card.locator('[data-audio]')).toHaveText(['Vom anderen Handy']); // the name stays
    await expect(card.locator('[data-audio-start]')).toBeEnabled();
    expect(errors).toEqual([]);
  });
});
