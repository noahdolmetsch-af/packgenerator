/*
 * Erinnerungen aufs Handy (Web-Push, Noah 15.10.2026 «1a 2b 3a 4b 5a»): the service worker part,
 * loaded into the generated worker with importScripts (vite.config.js workbox.importScripts).
 * The server (api/push.js) sends { title, body, url, tag } encrypted for this phone; here it is shown,
 * and a tap opens the app at url (an address inside the app, «#/…»).
 */
self.addEventListener('push', (event) => {
  let msg = {};
  try {
    msg = event.data ? event.data.json() : {};
  } catch {
    msg = { body: event.data ? event.data.text() : '' };
  }
  const base = self.registration.scope;
  const url = typeof msg.url === 'string' && msg.url.startsWith('#/') ? msg.url : '#/';
  event.waitUntil(
    self.registration.showNotification(msg.title || 'Pack Generator', {
      body: msg.body || '',
      tag: msg.tag || undefined,
      icon: `${base}icons/app-192.png`,
      badge: `${base}icons/app-192.png`,
      data: { url },
      ...(url === MORNING_URL ? { actions: quickActions() } : {}),
    }),
  );
});

/*
 * «Zwei Knöpfe in der Morgen-Mitteilung» (Noah «1-5a» 19.12.2026, Frage 2a, Thread «Lücken in meinen Daten erfassen»): the morning message
 * (url #/check/morning, push/taeglich.js) carries «Gut» and «Müde». A tap on one keeps the battery of this morning (erholung.akku, 7 or 3 of 10)
 * WITHOUT opening the app: it waits in the small database `pg-inbox` until the app opens and saves it like an answer in the strip
 * (src/lib/push/inbox.js). The words follow the language of the phone (the worker cannot read the app's setting).
 */
const MORNING_URL = '#/check/morning';
const INBOX_DB = 'pg-inbox';
const QUICK = { 'akku-gut': 7, 'akku-muede': 3 };
function quickActions() {
  const de = String(self.navigator?.language ?? '').toLowerCase().startsWith('de');
  return [
    { action: 'akku-gut', title: de ? 'Gut' : 'Good' },
    { action: 'akku-muede', title: de ? 'Müde' : 'Tired' },
  ];
}
const p2 = (n) => String(n).padStart(2, '0');
function stampNow() {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
}
function keepQuick(value) {
  return new Promise((ok, bad) => {
    const r = indexedDB.open(INBOX_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('answers', { keyPath: 'id' });
    r.onerror = () => bad(r.error);
    r.onsuccess = () => {
      const at = stampNow();
      const tx = r.result.transaction('answers', 'readwrite');
      tx.objectStore('answers').put({ id: `akku-${at.slice(0, 10)}`, qid: 'erholung.akku', value, at });
      tx.oncomplete = () => (r.result.close(), ok());
      tx.onerror = () => (r.result.close(), bad(tx.error));
    };
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action && QUICK[event.action]) {
    event.waitUntil(
      (async () => {
        await keepQuick(QUICK[event.action]);
        // an open app takes it at once
        const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const w of wins) w.postMessage({ type: 'pg-inbox' });
      })(),
    );
    return;
  }
  const target = `${self.registration.scope}${event.notification.data?.url ?? '#/'}`;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const app = wins.find((w) => w.url.startsWith(self.registration.scope));
      if (app) {
        await app.focus();
        return app.navigate ? app.navigate(target) : null;
      }
      return self.clients.openWindow(target);
    })(),
  );
});
