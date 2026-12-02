/*
 * Update only when no window of the app is in sight (30.11.2026, Noah: «die app lädt für den nutzer sichtbar immer wieder neu»).
 * A new version waits in the background (vite.config.js: skipWaiting off). Each open page asks for it to be switched on when IT goes
 * out of sight (src/lib/swupdate.js, message SKIP_WAITING). But one worker serves every window of the app: a hidden second tab or the
 * installed app switched the worker on under a window that was still in sight. That window kept its old code, missed its parts
 * (the old files are gone from the server) and loaded itself fresh in front of the person.
 * Now the worker only switches on when it sees no visible window. A page that asked in vain asks again at its next break.
 * `unseen: true` (only sent when a test sets window.__PG_QUIET_MS__) skips the look: a test browser is always «in sight» for the worker.
 * Loaded with importScripts before Workbox's own handler (vite.config.js); stopImmediatePropagation keeps Workbox's handler from
 * switching on at once. Tested in tests/update-sw.test.js.
 */
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'SKIP_WAITING') return;
  event.stopImmediatePropagation();
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windows) => (!event.data.unseen && windows.some((c) => c.visibilityState === 'visible') ? null : self.skipWaiting()))
      .catch(() => self.skipWaiting()),
  );
});
