// Notizen: a note asked for with «?open=» stays open when the page is drawn again (the night run and two PRs of 27.11.2026
// lost the window of «f.richtext» in heimat.spec.js: the page is drawn again when the changed lists arrive, and the new
// drawing no longer found «?open=»). The redraw is made by hand here, with the event App.svelte listens to.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('a note asked for with open= stays open when the page is drawn again', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1)/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  const id = 'test_data_gtp_note_open';
  await page.evaluate((nid) => new Promise((ok, no) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const now = new Date().toISOString();
      const tx = r.result.transaction('notes', 'readwrite');
      tx.objectStore('notes').put({ id: nid, kind: 'note', status: 'kept', at: now, editedAt: now, title: 'test_data_gtp_ Notiz', text: 'test_data_gtp_ Text', topic: null, pinned: false, photo: null });
      tx.oncomplete = () => (r.result.close(), ok());
      tx.onerror = no;
    };
  }), id);
  // a cold start with the address: a new document is loaded, as when the person comes back from «Scan» into the note. (Not
  // goto and reload: once the page is drawn it takes «?open=» out of the address, so a reload then found no window.)
  await page.goto('about:blank');
  await page.goto(`./#/notes?open=${id}`);
  const win = page.locator('dialog[open]');
  await expect(win).toHaveCount(1, { timeout: 15_000 });
  await page.evaluate(() => {
    window.__first = document.querySelector('dialog[open]');
    window.dispatchEvent(new Event('pg:switchtrip'));
  });
  // state, not time: the window that stands there is a new one (the page was drawn again) and it is open
  await expect.poll(() => page.evaluate(() => { const d = document.querySelector('dialog[open]'); return !!d && d !== window.__first; }), { timeout: 15_000 }).toBe(true);
  await expect(page.locator('dialog[open] [data-rt-bar]')).toHaveCount(1);
  // closed by the person, it stays closed when the page is drawn again
  await page.locator('dialog[open] .vd-x').click();
  // state, not time: the window closes first, the page learns of it a task later («close» event); only when the note's window is
  // gone from the page, nothing is remembered any more (a redraw right after the close reopened it, one in 24)
  await expect(page.locator('dialog[aria-labelledby="note-h"]')).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(() => window.dispatchEvent(new Event('pg:switchtrip')));
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(win).toHaveCount(0);
});

// The note was opened with a tap: the window took a history entry in the tap and gives it back with history.back() when its
// page is drawn again. That `popstate` came a few milliseconds later, when the new window was already open, and closed it
// (night run 28./29.11.2026, about one in four). Each redraw waits for the back to arrive, then the new window still stands.
test('a note opened with a tap stays open when the page is drawn again, also after the back of the old window', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1)/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  const now = new Date().toISOString();
  await page.evaluate((at) => new Promise((ok, no) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('notes', 'readwrite');
      tx.objectStore('notes').put({ id: 'test_data_gtp_note_tap', kind: 'note', status: 'kept', at, editedAt: at, title: 'test_data_gtp_ Notiz', text: 'test_data_gtp_ Text', topic: null, pinned: false, photo: null });
      tx.oncomplete = () => (r.result.close(), ok());
      tx.onerror = no;
    };
  }), now);
  await page.goto('about:blank');
  await page.goto('./#/notes');
  await page.evaluate(() => { window.__pops = 0; window.addEventListener('popstate', () => window.__pops++); });
  await page.getByRole('button', { name: /test_data_gtp_ Notiz/ }).first().click();
  const win = page.locator('dialog[open]');
  await expect(win).toHaveCount(1, { timeout: 15_000 });
  for (let n = 1; n <= 4; n++) {
    await page.evaluate(() => { window.__first = document.querySelector('dialog[open]'); window.dispatchEvent(new Event('pg:switchtrip')); });
    await expect.poll(() => page.evaluate(() => { const d = document.querySelector('dialog[open]'); return !!d && d !== window.__first; }), { timeout: 15_000 }).toBe(true);
    // the back of the old window has arrived (state, not time), and the new window is still there
    await expect.poll(() => page.evaluate(() => window.__pops), { timeout: 15_000 }).toBeGreaterThanOrEqual(n);
    await expect(page.locator('dialog[open] [data-rt-bar]')).toHaveCount(1);
    // the next window takes its entry in a tap again: touch the heading of the window (user activation), as a person does
    await page.locator('dialog[open] #note-h').click();
  }
});
