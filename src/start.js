import { mount } from 'svelte';
// Swiss numbers stay «1’250» in every Chrome version (Noah 20.10.2026), before any page formats one.
import './lib/swissnum.js';
// Keep the typefaces available offline and independent of Google Fonts.
// v0.30.1 (Noah B1): the full sets with their unicode ranges (before: only "latin", without a range),
// so letters like č, ł, ő, ș in an item name come from the chosen font too instead of the phone's own font
// in the middle of the name. The browser only loads a set when a page uses one of its letters.
// v0.97.0 Design-Refresh R1 (G1 neu, Noah 11.10 23:10): one font for the whole app, chosen under
// Ich › Darstellung; Inter by default, the condensed title face is gone. The service worker keeps the
// latin files of all eight offline (vite.config.js).
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/500.css';
import '@fontsource/fira-sans/600.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import '@fontsource/nunito-sans/400.css';
import '@fontsource/nunito-sans/600.css';
import '@fontsource/nunito-sans/700.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './app.css';
// v0.72.0 (D3a): the invisible 44 px tap area of the small buttons on a touch screen
import './lib/ui/touch.css';
import App from './App.svelte';
import { watchWhitePage } from './lib/ui/whitepage.js';
import { watchErrors } from './lib/fehler/felog.js';
import { loadDe } from './lib/i18n.svelte.js';
// Tempo-Messer (Noah 02.11.2026): only when the person switched it on (Ich › Daten); loads on demand, never at the start otherwise
try {
  if (localStorage.getItem('tempoMesser') === '1') import('./lib/tempo/messer.js').then((m) => m.begin());
} catch {
  /* private mode */
}
import { db } from './lib/db.js';
import { startLite } from './lib/actlite.js';
import { tidyData } from './lib/tidy.js';
import { loadLists, watchLists } from './lib/lists.js';
import { watchHelloButtons } from './lib/home/hallobuttons.js'; // Gruss B: the user's own buttons of the greeting
import { settling } from './lib/settled.js';
import { applyClock } from './lib/demo.js';
import { TEST_MODE } from './lib/testmodus.js';
import { trackChanges } from './lib/backup.js';
import { folderBackupSupported, watchForChanges } from './lib/folderBackup.js';
import { initTheme } from './lib/theme.svelte.js';
import { initOps } from './lib/bedienung.svelte.js';
import { initGlove } from './lib/unterwegs/handschuh.svelte.js'; // Paket K #285 «Handschuh-Modus»
import './lib/unterwegs/handschuh.css';
import { installExplain } from './lib/ui/explain.js';
import { installBackdropClose } from './lib/ui/backdrop.js';
import { installAlertSeen } from './lib/nav/alertseen.js';
import { takeReturn, watchAutoFetch, autoAssignAtStart } from './lib/strava/client.svelte.js';
import { noteAppOpen } from './lib/know/wasneuStore.js';
import { takeReturn as takeGoogleReturn, watchAutoFetch as watchHealthFetch } from './lib/health/client.svelte.js';
import { takeReturn as takeDriveReturn } from './lib/docs/client.svelte.js';
import { takeReturn as takeMailReturn } from './lib/mail/client.svelte.js';
import { takeReturn as takeAgendaReturn, watchAutoFetch as watchAgendaFetch } from './lib/agenda/client.svelte.js';
import { watchSpielerplus } from './lib/spielerplus/watch.js';
import { watchTrainingpeaks } from './lib/trainingpeaks/watch.js';
import { takeReturn as takeTrelloReturn, watchAutoSync as watchTrelloSync } from './lib/trello/client.svelte.js';
import { snapshotOnStart } from './lib/maintenance/snapshots.js';
import { readMaint } from './lib/maintenance/settings.js';
import { downloadBackup } from './lib/backup.js';
import { markFirstStart, autoCheck } from './lib/maintenance/run.js';
import { SEEN_KEY } from './lib/whatsnew.js';
import { watchSync } from './lib/sync/auto.svelte.js';
import { watchUpdates } from './lib/swupdate.js';
import FirstStart from './lib/firststart/FirstStart.svelte';
import { mayAsk } from './lib/firststart.js';
import { reloadForMissingPart } from './lib/nav/lazy.js';

// «Testkopie» (?test, testmodus.js): the made-up data goes in on the first start, before anything reads the tables
if (TEST_MODE) await (await import('./lib/testdaten.js')).ensureTestData(db).catch((err) => console.warn('testdaten', err));

// «Aktivitäten-Zusammenfassung» (actlite.js): checks the small table of the activities before the first list reads it; builds it in the background when it is missing
startLite(db);

// v0.46.0 (Noah 4b, 5a): the colour world and light or dark, before the first paint of the app.
// v0.97.0: also the font and the text size (Ich › Darstellung).
initTheme();
// Bedienung (Noah 13.10.2026): the small helps of Ich › Darstellung, high contrast before the first paint.
initOps();
initGlove();

// Demo day: the app acts as if it were another day (only while a demo runs).
applyClock();

// v0.34.0 (L10): remember when the data last changed, so a backup file can say newer or older.
trackChanges(db);

// v0.94.0 «Kachel-Wand»: the automatic backup into a chosen folder watches from the start, on every
// page (before, «Your data» on Today started it; it lives under Me now).
if (folderBackupSupported) watchForChanges(db, null);

// 19.10.2026: an older service worker on the server domain (packgen) answered /api/… with this app, so the
// Google and Strava logins never reached the server. If the app starts on an /api/ address, that worker is
// in the way: remove it and load the same address again, now from the server.
if (location.pathname.startsWith('/api/') && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => Promise.all(regs.map((r) => r.unregister())))
    .then(() => location.reload())
    .catch(() => {});
} else {
  // 20.10.2026: a new version also reaches an app that stays open for days (src/lib/swupdate.js)
  watchUpdates();
}

// 31.12.2026 (Noah's phone: «Failed to fetch dynamically imported module assets/PlanSheet-….js» on Heute): after a new version went live an open
// page may ask for a part whose old name is gone. The page then loads fresh once instead of showing the error page (nav/lazy.js).
window.addEventListener('vite:preloadError', (ev) => {
  if (reloadForMissingPart(ev.payload ?? ev)) ev.preventDefault();
});
window.addEventListener('unhandledrejection', (ev) => {
  if (reloadForMissingPart(ev.reason)) ev.preventDefault();
});

// A pull-request preview (Vercel) says so on every page: it has its own, separate data.
if (__PREVIEW__) {
  const de = (() => { try { return localStorage.getItem('lang') === 'de'; } catch { return false; } })();
  const bar = document.createElement('div');
  bar.setAttribute('role', 'note');
  bar.textContent = de ? 'Vorschau zum Testen: eigene Daten, nicht deine echte App.' : 'Test preview: separate data, not your real app.';
  bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;padding:4px 12px calc(4px + env(safe-area-inset-bottom,0px));background:#7a5a00;color:#fff;font:600 13px/1.4 system-ui,sans-serif;text-align:center;pointer-events:none';
  document.body.appendChild(bar);
}

// v0.117.0 «Knöpfe neu» (N1, answer 2a): every button explains itself on hover, keyboard focus and a
// long press, with one listener for the whole app (ui/explain.js).
installExplain();
// P3b «Daten sicher» (rule 3a): a tap beside any window closes it like Escape, and what was typed stays.
installBackdropClose();
installAlertSeen();
// v0.116.0 «Strava-Verbindung»: back from the Strava login, the address carries this device's key once
// (#…&strava=connected&key=…): stored in localStorage and taken out of the address before the app reads it.
takeReturn();
window.addEventListener('hashchange', () => takeReturn());
// Fitbit über Google: back from the Google login (#/me/fitbit?google=connected), read once like Strava's.
takeGoogleReturn();
// Dokumente-PDF: back from the Drive login (#/me/docs?google=connected)
takeDriveReturn();
takeMailReturn(); // Google Mail: back from the Google login (#/me/mail?google=connected)
takeAgendaReturn(); // Google Kalender und Aufgaben: back from the Google login (#/me/agenda?google=connected)
takeTrelloReturn(); // Trello: back from Trello's permission page (#/calendar?trello=connected)

// SN6+ (answer 5b): remember this opening of the app; «What the app can do» shows what is new since the one before.
noteAppOpen();

// Svelte renders the App component into <div id="app"> in index.html.
// Kern verkleinern (Noah 30.10.2026) and «Grösse» (06.12.2026): a German app has the texts of the first screen already (main.js); all other
// German texts come quietly right after the first screen (and in any case before another page opens, lazy.js loadPage). An English app
// fetches them the same way (the bike shop sheet and the gear import use German words).
mount(App, { target: document.getElementById('app') });
// «Sofort ein Bild» (23.11.2026): the quiet frame of index.html (#boot) goes as soon as the app is drawn
document.getElementById('boot')?.remove();
(globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 800)))(() => loadDe().catch(() => {}), { timeout: 1500 });
watchWhitePage();
watchErrors(); // «Fehler-Melder»: errors nobody caught are noted on this device (nothing is sent)

// P8 «Automatischer Abgleich» (Noah 18.10.2026 «1b … 2b 3b»): while it is switched on, rounds run by
// themselves (sync/auto.svelte.js); when both devices changed the same entry, the newer change wins quietly (Noah 24.10.2026).
watchSync(db);

// v0.134.0 «Listen und Typen»: the person's own lists (categories) without holding up the start
// (App.svelte draws the page again once they are in place); later changes as they come.
loadLists(db);
watchLists(db);
watchHelloButtons(); // Gruss B: names of own and renamed buttons in the history
// «Zwei Knöpfe in der Morgen-Mitteilung» (Noah «1-5a» 19.12.2026): a tap on «Gut» or «Müde» waits in a small inbox until the app opens
(globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 800)))(() => import('./lib/push/inbox.js').then((m) => m.watchInbox()).catch(() => {}), { timeout: 3000 });

// Ask the browser to keep our data even when the device runs low on space.
// Without this, a browser may delete website data it considers unimportant.
navigator.storage?.persist?.();

// Speicher (Noah 23.11.2026): kept map tiles are loaded once again with CORS so Chrome counts their real size (src/lib/tilediet.js).
import('./lib/tilediet.js').then((m) => m.slimTilesLater()).catch(() => {});

// One-time fixes for older data (brand/model split, bag list and bike setups).
// «App-Wartung» BF4 (Noah 13.10.2026): on a new version, a copy of the data BEFORE the data updates run
// (own database, never exported; Ich › Daten und Backup › «Before updates» brings it back).
const seenVersion = (() => {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
})();
settling(async () => {
  const madeCopy = await snapshotOnStart(db, { current: __APP_VERSION__, seen: seenVersion }).catch((err) => (console.warn('snapshot', err?.name ?? err), false));
  // Noah 31.10.2026 «2a»: after an update the same state also goes into the downloads folder as a file
  // (switch in Ich › App maintenance). The browser may ask once; if it refuses, nothing else happens.
  if (madeCopy && (await readMaint(db).catch(() => ({ dl: false }))).dl && !TEST_MODE && !(await db.table('meta').get('demo'))) setTimeout(() => downloadBackup(db).catch(() => {}), 10_000); // later, so the start of the app is never held up
  await tidyData(db);
  await markFirstStart(db).catch(() => {}); // BF7: a first install checks a month later
})
  .catch((err) => console.warn('tidyData', err))
  // v0.116.0 (decision 1a): fetch new rides from Strava when the app opens or comes back, at most every
  // 15 minutes, only on a device with a Strava key and «Automatisch beim Öffnen» on.
  // BF7 «Wartungs-Check»: once a month the links, the keys and the Strava connection (quiet when offline).
  .finally(() => {
    watchAutoFetch();
    // Noah «3a» 01.01.2027: rides the app can assign by itself are assigned at the start (with «Undo»), not only when «To check» opens
    if (!TEST_MODE) setTimeout(async () => autoAssignAtStart({ db, offer: async (text, undo) => (await import('./lib/ui/rename.svelte.js')).offerDone(text, undo) }), 4000);
    watchHealthFetch(); // Fitbit: the new daily values when the app opens or comes back (answer 2a)
    watchAgendaFetch(); // Google Kalender und Aufgaben: the same, at most every 15 minutes
    watchSpielerplus(); // Spielerplus-Kalender (Noah 06.11.2026): the team dates, at most every 30 minutes
    watchTrainingpeaks(); // TrainingPeaks-Plan (Noah 19.11.2026): the planned workouts, at most every 60 minutes
    watchTrelloSync(); // Trello (Noah 19.10.2026 «2a»): Merken and the Trello lists, the same way
    autoCheck(db);
    // «Erster Start» (Noah 20.10.2026 «2a … b auch»): a new, empty app asks once «with examples» or «empty»
    if (mayAsk()) mount(FirstStart, { target: document.body.appendChild(document.createElement('div')) });
  });
