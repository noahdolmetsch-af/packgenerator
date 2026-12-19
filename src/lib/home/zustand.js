// «Ist alles in Ordnung?» auf Heute (Noah 02.11.2026 «1a danach 3 und 4»): what the app knows about its own state
// shows on Today as a quiet line, and only when something is not right. Each line has its one button.
// The backup and the backup folder already have their lines in Home.svelte; this adds the rest.
// Pure: gets what the page knows, returns rows like those of the «Important today» list. English keys for t().
import { t, tn } from '../i18n.svelte.js';

export const STORAGE_WARN = 80; // % of the browser's space used
// Noah «2a» 19.12.2026 (the phone was 97 % full and cleared the whole storage of the app twice): Chrome limits the space of a site
// to what the device still has free, so «quota minus used» is the room that is left on the device. Below this the app warns
// (a percentage of the quota never shows it: 100 MB of 2 GB is only 5 %).
export const LOW_FREE_BYTES = 1.5 * 1024 * 1024 * 1024;

/**
 * in: { storage: { used, quota } | null, keep: 'kept' | 'not' | 'unknown', sync: { on, error }, hasData, health: { state, dirty } | null (sync/health.js),
 *   folder: { supported, state: 'off' | 'on' | …, phone } | null (the auto-backup folder, Noah «1-4a» 18.12.2026) }
 * acts: { keepNow, syncNow, folderNow } called by the buttons. Returns [{ key, tone: 'warn', text, short, act }].
 */
export function zustandRows({ storage = null, keep = 'unknown', sync = null, hasData = false, health = null, folder = null } = {}, acts = {}) {
  const rows = [];
  // a number under 1 MB is no real browser quota (some test browsers give none), so it never counts as «low»
  const free = storage?.quota > 1e6 ? storage.quota - (storage.used ?? 0) : null;
  const lowRoom = hasData && free !== null && free < LOW_FREE_BYTES;
  if (lowRoom) {
    const gb = Math.max(0, free) / 1073741824;
    const left = gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(gb * 1024)} MB`;
    rows.push({ key: 'z:low', tone: 'warn', text: t('Your phone has only {left} of room left for this app. When the room runs out, the phone may clear the data of the app without asking. Save a backup outside the app now and free some space on the phone.', { left }), short: t('Phone nearly full: save a backup now'), act: { label: t('Open'), href: '#/me/data' } });
  }
  if (storage?.quota && !lowRoom) {
    const pct = Math.min(100, Math.round((storage.used / storage.quota) * 100));
    if (pct >= STORAGE_WARN) rows.push({ key: 'z:space', tone: 'warn', text: t('The space of this browser is {pct} % full. Save a backup file, then there is room to clear.', { pct }), short: t('Space is running low'), act: { label: t('Open'), href: '#/me/data' } });
  }
  if (hasData && keep === 'not') rows.push({ key: 'z:keep', tone: 'warn', text: t('The browser may delete your data when the device runs low on space. One tap asks it to keep it.'), short: t('Data not kept yet'), hint: t('If the browser says no: put the app on your home screen and use it every day. Then it keeps the data. A backup file protects you meanwhile.'), act: { label: t('Keep my data'), run: acts.keepNow } });
  // Noah «1-4a» 18.12.2026 (the whole storage of the phone was cleared, nothing outside the app): on a phone with data and no auto-backup folder,
  // one quiet line says that nothing is saved outside the app, with the one tap that picks the folder. A folder that waits for the OK or failed has its own line.
  if (hasData && folder?.supported && folder.phone && folder.state === 'off') rows.push({ key: 'z:folder', tone: 'warn', text: t('Nothing is saved outside the app yet. If the browser clears its storage, everything here is gone. One folder is enough: the app then writes the newest backup there after every change.'), short: t('No backup outside the app yet'), act: { label: t('Choose folder'), run: acts.folderNow } });
  // Noah 21.11.2026 «1-5a»: the sync off on a device with data, or changes that did not go out
  if (health?.state === 'off') rows.push({ key: 'z:syncoff', tone: 'warn', text: t('The sync is off. What you change here does not reach your other device.'), short: t('Sync is off'), act: { label: t('Switch on'), href: '#/me/data' } });
  if (health?.state === 'alone') rows.push({ key: 'z:alone', tone: 'warn', text: t('The sync is on, but no other device has sent anything into it yet. Is your other device paired with the same code?'), short: t('No second device yet'), act: { label: t('Pair'), href: '#/me/data' }, act2: acts.onlyOne ? { label: t('Only one device'), run: acts.onlyOne, quiet: true } : undefined });
  const unsent = health?.state === 'late' && health.dirty > 0;
  if (unsent) rows.push({ key: 'z:unsent', tone: 'warn', text: tn(health.dirty, '{n} change is not sent to your other device yet. The app tries again by itself.', '{n} changes are not sent to your other device yet. The app tries again by itself.'), short: t('Changes not sent yet'), act: { label: t('Try now'), run: acts.syncNow } });
  if (!unsent && sync?.on && sync.error) rows.push({ key: 'z:sync', tone: 'warn', text: t('The automatic sync did not work last time. The app tries again by itself.'), short: t('Sync did not work'), act: { label: t('Try now'), run: acts.syncNow } });
  return rows;
}
