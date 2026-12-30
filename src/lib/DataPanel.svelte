<script>
  import KlappZeile from './ui/KlappZeile.svelte';
  import { readFailure, readFailureName } from './backupreaderr.js';
  import { tidyData } from './tidy.js';
  import { plainError } from './clear/errors.js'; // Paket Q #127: plain words instead of technical text
  import { isLocked, unlockBackup, lockPassword } from './backupcrypt.js';
  import { checkBackup, offsiteState } from './backupcheck.js';
  import BackupLock from './clear/BackupLock.svelte';
  import { settling } from './settled.js';
  import { blocksAfterImport } from './updates.js';
  import { liveQuery } from 'dexie';
  import { takeBackupFile } from './backupHandoff.js';
  import { standalone } from './install.js';
  import { db, DATA_TABLES } from './db.js';
  import { readBackupJson } from './backupstream.js';
  import { restoreBackup, validateBackup, countRows, downloadBackup, importImpact, shareBackup, lastChangeOf, markImported, compareStates, LAST_CHANGE, LAST_BACKUP, OFFSITE_KEY, backupDue, syncAdvice, markSync, SYNC_KEY } from './backup.js';
  import { keepState, askKeep } from './storagekeep.js';
  import { snapDb, takeSnapshot, undoReset } from './maintenance/snapshots.js';
  import { SHARE_BACKUP_CACHE, SHARE_BACKUP_KEY } from './sharebackup.js';
  import { phone } from './media.svelte.js';
  import { Send, ChevronRight, Bike, Star, CirclePlay, QrCode, Check, FolderOpen, ListChecks, Sparkles, Trash2 } from '@lucide/svelte';
  import './ich/ich.css';
  import Help from './ui/Help.svelte';
  import BeforeUpdates from './maintenance/BeforeUpdates.svelte';
  import StartFresh from './maintenance/StartFresh.svelte';
  import NamesDe from './clear/NamesDe.svelte';
  import TempoMesser from './tempo/TempoMesser.svelte';
  import StorageMap from './StorageMap.svelte';
  import DatenQualitaet from './daten/DatenQualitaet.svelte'; // «Datenqualität» (Noah «D3» 10.12.2026)
  import SyncPanel from './sync/SyncPanel.svelte';
  import { SYNC_WISH } from './sync/nudge.js';
  import { take } from './nav.js';
  import { sync as autoSync, runSync } from './sync/auto.svelte.js';
  import { isDemoFile, startDemo, demoState } from './demo.js';
  import { examplesLeft, exampleCount, removeExamples, undoExamples, addExamples, onlyExamples, interestsPresent, INTERESTS } from './firststart.js';
  import AdjustExamples from './firststart/AdjustExamples.svelte';
  import { MORE_KEY } from './blocksmore.js';
  import { offerDone } from './ui/rename.svelte.js';
  import { localDay } from './localday.js';
  import { askDelete, deleteWithUndo } from './ui/ask.js';
  import { isFavoritesFile, planFavorites, favoritesTemplate } from './favorites.js';
  import { isGearImportFile } from './gearimport.js';
  import { isSpecsFile, specEntries, findBike, planSpecs, applySpecs } from './bikespecs.js';
  import { stageImport } from './gear/importdb.js';
  import { TEMPLATES_KEY, upsert } from './templates.js';
  import { folderBackupSupported, folderStatus, chooseFolder, allowAgain, forgetFolder, onFolderWritten, tryAgain, FOLDER_FIX, FOLDER_ERROR } from './folderBackup.js';
  import { t, tn, locale } from './i18n.svelte.js';
  import MoreFold from './ui/MoreFold.svelte';
  import { health } from './health/client.svelte.js';

  // liveQuery re-runs the query whenever the database changes, so the counts stay current.
  const counts = liveQuery(async () => {
    const out = {};
    for (const k of DATA_TABLES) out[k] = await db.table(k).count();
    return out;
  });

  let message = $state('');
  let undoId = $state(null); // the copy made right before the last import: «Undo import»
  // A parsed backup file waiting for "Replace" or "Merge". $state.raw keeps it a plain object:
  // the database can only store plain data, not Svelte's reactive wrappers.
  let pending = $state.raw(null);
  let folder = $state({ state: 'off' });

  let countsOpen = $state(false);
  const LABELS = {
    items: 'Gear + wishlist', kits: 'Old kits (now templates)', trips: 'Trips', debriefs: 'Debriefs', learnings: 'Learnings',
    events: 'Events', maintenance: 'Maintenance tasks', bikes: 'Bikes', containers: 'Bags', weightChecks: 'Weight checks', settings: 'Settings',
    visits: 'Workshop visits', photos: 'Photos', notes: 'Notes', flowActs: 'Flow activities', flowLog: 'Flow ticks', flowChecks: 'Daily checks', healthDays: 'Fitbit days', sportItems: 'Sports entries', inspections: 'Bike inspections', logbuch: 'Improvement log', trash: 'Recently deleted',
  };

  // Noah 19.10.2026 «1a»: Ich › «Switch on» opens this page at «Phone and computer»
  $effect(() => {
    if (take(SYNC_WISH) !== '1') return;
    if (twoDev === 'no') syncOpen = true; // «Switch on» from Me: the folded sync opens
    else if (twoDev === null) answerTwo('yes');
    requestAnimationFrame(() => document.querySelector('[data-section="sync"]')?.scrollIntoView({ block: 'start' }));
  });

  async function refreshFolder() {
    if (folderBackupSupported) folder = await folderStatus(db);
  }
  $effect(() => {
    refreshFolder();
    // the watch itself runs from the app start (main.js); the panel only shows the new state
    return onFolderWritten(refreshFolder);
  });

  async function exportFile() {
    await downloadBackup(db);
    message = t('Backup file downloaded.');
  }

  // v0.34.0 (L10, Noah a): plan on the computer, pack on the phone. One button makes the backup file
  // and hands it to the share sheet (Android: mail, chat, nearby share), else downloads it as before.
  let sending = $state(false);
  async function sendFile() {
    sending = true;
    try {
      const how = await shareBackup(db);
      if (how !== 'cancelled') message = how === 'shared' ? t('Backup file sent. On the other device: Import backup.') : t('Backup file downloaded. Send it to the other device and import it there.');
    } catch (err) {
      message = `${t('The backup file could not be made.')} ${t(plainError(err))}`;
    } finally {
      sending = false;
    }
  }
  // When the data on this device last changed (shown small, and compared with a file on import).
  const changeQ = liveQuery(() => db.meta.get(LAST_CHANGE));
  // Design-Refresh P9 (B20 «Status-Ampel»): is everything in order? Only what the app knows itself:
  // the last backup file, the folder backup and how full the browser's storage is.
  const lastQ = liveQuery(() => db.meta.get(LAST_BACKUP));
  let storage = $state(null);
  $effect(() => {
    navigator.storage?.estimate?.().then((e) => (storage = e?.quota ? { used: e.usage ?? 0, quota: e.quota } : null), () => {});
  });
  // P3b «Daten sicher» (Noah 15.10.2026 «1a»): does the browser keep the data for good?
  let keep = $state('unknown');
  $effect(() => {
    keepState().then((k) => (keep = k));
  });
  async function keepNow() {
    keep = await askKeep();
    message = keep === 'kept' ? t('Done: the browser keeps your data now.') : t('The browser said no for now. It decides by itself; the app icon on the home screen and regular use help. Your backups protect you meanwhile.');
  }
  const lastIso = $derived([$lastQ?.at, folder.lastWrite].filter(Boolean).sort().at(-1) ?? null);
  const due = $derived(backupDue(lastIso));
  const mb = (bytes) => (bytes / 1048576).toLocaleString(locale(), { maximumFractionDigits: 1 });
  // state: 'ok' (green), 'warn' (yellow, its button beside it) or 'off' (grey: the folder backup is a
  // suggestion, never a must, so «off» is not yellow).
  const lights = $derived.by(() => {
    const out = [{ key: 'backup', name: 'Backup', state: due.due ? 'warn' : 'ok', line: due.days == null ? t('no backup yet') : due.days === 0 ? t('last backup today') : due.days === 1 ? t('last backup yesterday') : tn(due.days, 'last backup {n} day ago', 'last backup {n} days ago') }]; // Klick-Rundgang H27: «heute», not «vor 0 Tagen»
    if (folderBackupSupported) out.push({ key: 'folder', name: 'Auto-backup to a folder', state: folder.state === 'on' ? 'ok' : folder.state === 'needs-ok' || folder.state === 'error' ? 'warn' : 'off', line: folder.state === 'on' ? `${t('On: writing to')} ${folder.name}` : folder.state === 'error' ? t(FOLDER_ERROR[folder.code] ?? FOLDER_ERROR.other) : folder.state === 'needs-ok' ? t('chosen, but the browser needs your OK again after a restart.') : t('off|backup') });
    if (storage) {
      const pct = Math.min(100, Math.round((storage.used / storage.quota) * 100));
      out.push({ key: 'storage', name: 'Storage', state: pct < 80 ? 'ok' : 'warn', line: t('{pct} % used · {mb} MB', { pct, mb: mb(storage.used) }) });
    }
    // P8 «Automatischer Abgleich»: only while it is switched on (it is a suggestion, never a must)
    if (autoSync.on) out.push({ key: 'sync', name: 'Automatic sync', state: autoSync.error ? 'warn' : 'ok', line: autoSync.error ? t('could not sync last time; the app tries again.') : autoSync.last ? t('last synced {when}', { when: when(autoSync.last) }) : t('not synced yet') });
    if (keep !== 'unknown') out.push({ key: 'keep', name: 'Kept by the browser', state: keep === 'kept' ? 'ok' : 'warn', line: keep === 'kept' ? t('Your data stays, even when the device runs low on space.') : t('When space runs low, the browser may delete it without asking.') });
    // Fitbit (mockup G2): grey while not connected (a suggestion, never a must), yellow when the last fetch failed.
    if (health.prefs.connected) {
      const sync = health.prefs.lastSync;
      out.push({ key: 'fitbit', name: 'Fitbit', state: ['google_login_needed', 'not_connected'].includes(health.error) ? 'warn' : 'ok', line: sync ? t('connected · as of {when}', { when: when(sync) }) : t('connected|fitbit') });
    } else out.push({ key: 'fitbit', name: 'Fitbit', state: 'off', line: t('not connected|fitbit') });
    return out;
  });
  // Impeccable (Noah 18.10.2026 «alle a-d umsetzen»): the head says in words what is missing, no count
  const WARN = { backup: () => (due.days == null ? t('Backup missing.') : t('Backup due.')), folder: () => (folder.state === 'error' ? t(FOLDER_ERROR[folder.code] ?? FOLDER_ERROR.other) : t('The folder backup needs your OK.')), storage: () => t('The storage is almost full.'), keep: () => t('The browser does not keep your data for sure yet.') }; // keep: P3b «Daten sicher» (Paket A)
  const headLine = $derived.by(() => {
    const warns = lights.filter((l) => l.state === 'warn');
    if (!warns.length) return t('Everything is in order.');
    const rest = lights.some((l) => l.state === 'ok') ? ` ${t('Everything else is in order.')}` : '';
    // Paket E CI: a light without its own sentence (the sync and Fitbit lights from Paket D) says its name and line,
    // so a yellow light never breaks the page
    return `${warns.map((l) => WARN[l.key]?.() ?? `${t(l.name)}: ${l.line}`).join(' ')}${rest}`;
  });
  let fileEl = $state();

  // «Daten und Backup aufräumen» (Noah 01.11.2026): the status line, the folds, the one question
  const anyWarn = $derived(lights.some((l) => l.state === 'warn'));
  let lightsOpen = $state(false);
  let moreOpen = $state(/[?&](at=before-updates|names|mehr)\b/.test(typeof location !== 'undefined' ? location.hash : '')); // the news banner («Back to the state before the update») and the link «English names» land in «More»
  let syncOpen = $state(false);
  // «Do you need the app on two devices?»: asked once per device (null = not asked yet). Not in the data, so it never syncs.
  const TWO_KEY = 'pg.twoDevices';
  const readTwo = () => {
    try {
      return localStorage.getItem(TWO_KEY);
    } catch {
      return null;
    }
  };
  let twoDev = $state(/[?&](koppeln|konto|verbinden)=/.test(typeof location !== 'undefined' ? location.hash : '') ? 'yes' : readTwo()); // an invite link always shows the sync
  function answerTwo(v) {
    twoDev = v;
    try {
      v ? localStorage.setItem(TWO_KEY, v) : localStorage.removeItem(TWO_KEY);
    } catch {
      /* private window: the answer only lasts until the page closes */
    }
    syncOpen = v === 'yes';
  }
  // what needs you opens its fold by itself: a picked file waiting, a locked file, a message about the file
  const when = (iso) => new Date(iso).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  // «Load backup» in the welcome window (data missing): the file picked there waits in backupHandoff.js; read it like a picked one.
  // The event comes when this page is already open under the window.
  $effect(() => {
    const take = () => {
      const held = takeBackupFile();
      if (held) readFile(held);
    };
    take();
    window.addEventListener('pg-backup-handoff', take);
    return () => window.removeEventListener('pg-backup-handoff', take);
  });
  async function pickFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) await readFile(file);
  }

  // P3b «Abgleich»: a backup file shared to the app («Teilen › Pack Generator», public/share-target.js)
  // waits in a cache; #/me/data?shared=backup reads it like a picked file.
  $effect(() => {
    if (!/[?&]shared=backup\b/.test(location.hash) || typeof caches === 'undefined') return;
    (async () => {
      try {
        const cache = await caches.open(SHARE_BACKUP_CACHE);
        const res = await cache.match(SHARE_BACKUP_KEY);
        if (!res) return;
        await cache.delete(SHARE_BACKUP_KEY);
        const name = decodeURIComponent(res.headers.get('X-File-Name') ?? '') || 'backup.json';
        await readFile(new File([await res.blob()], name, { type: 'application/json' }));
      } catch {
        message = t('The shared file could not be read. Nothing was changed.');
      }
    })();
  });

  // «Sicherung prüfen» (Noah 02.11.2026 «1a»): a dry run. The file is only looked at: nothing is imported or changed.
  let checked = $state.raw(null);
  // The file picker is made on tap (no second file field on the page: the import tests find theirs by type)
  function pickCheck() {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = () => checkFile(input.files[0]);
    input.click();
  }
  async function checkFile(file) {
    if (!file) return;
    checked = null;
    try {
      let data = await readBackupJson(file);
      if (isLocked(data)) {
        const mine = await lockPassword(db);
        const open = mine ? await unlockBackup(data, mine) : null;
        if (!open) {
          checked = { name: file.name, lockedFile: true };
          return;
        }
        data = open;
      }
      checked = { name: file.name, ...checkBackup(data) };
    } catch (err) {
      checked = { name: file.name, ok: false, problems: [readFailureText(err, file)], counts: {}, total: 0 };
    }
  }
  // Second copy outside this device (a hint, never a must)
  const offsiteQ = liveQuery(() => db.meta.get(OFFSITE_KEY));
  const offsite = $derived(offsiteState($offsiteQ));
  async function markOffsite() {
    await db.meta.put({ key: OFFSITE_KEY, at: new Date().toISOString(), how: 'self' });
  }

  // Paket Q #135: a locked backup asks for its password first (the one of this device is tried by itself)
  let locked = $state(null);
  async function openLocked(e) {
    e.preventDefault();
    const data = await unlockBackup(locked.file, locked.pw);
    if (!data) return (locked.wrong = true);
    const name = locked.name;
    locked = null;
    await readFile(new File([JSON.stringify(data)], name, { type: 'application/json' }));
  }

  // Noah 19.12.2026: say why a file could not be read, not only that it could not
  function readFailureText(err, file) {
    const kind = readFailure(err, file);
    const text = {
      empty: t('This file is empty.'),
      broken: t('This file is incomplete or damaged: its end is missing. Download it again or choose another backup.'),
      unreadable: t('This device cannot open the file. Copy it into «Downloads» first, make space on the device and choose it from there.'),
      memory: t('This file is too big for the free memory of this device. Close other apps and try again, or fill this device with «Pair another device» instead.'),
      other: t('This file could not be read.'),
    }[kind];
    const name = readFailureName(err);
    return kind === 'empty' || !name ? text : `${text} (${name})`;
  }
  async function readFile(file) {
    try {
      let data = await readBackupJson(file);
      if (isLocked(data)) {
        const mine = await lockPassword(db);
        const open = mine ? await unlockBackup(data, mine) : null;
        if (!open) {
          pending = null;
          message = '';
          locked = { file: data, name: file.name, pw: '', wrong: false };
          return;
        }
        data = open;
      }
      // v0.36.0 (Noah 1a): the reviewed gear list is no backup either. It waits on "Import prüfen"
      // (#/gear/import); nothing goes into the gear before it is checked there.
      if (isGearImportFile(data)) {
        const problems = await stageImport(db, data, file.name);
        if (problems.length) {
          pending = null;
          message = `${problems.map((p) => t(p)).join(' ')} ${t('Nothing was changed.')}`;
          return;
        }
        pending = { data, name: file.name, gear: { items: data.items.length, learnings: data.learnings?.length ?? 0 } };
        message = '';
        return;
      }
      // v0.48.0 (Noah): a bike's spec sheet (kind 'bikeSpecs') fills the bike whose name matches.
      // Nothing filled is overwritten without a tick here.
      if (isSpecsFile(data)) {
        const bikes = await db.bikes.toArray();
        const specs = specEntries(data).map((entry) => {
          const bike = findBike(bikes, entry.bike);
          return { entry, bike, plan: bike ? planSpecs(bike, entry) : null };
        });
        pending = { data, name: file.name, specs, allow: [] };
        message = '';
        return;
      }
      // The favourites list (Noah, 4.10.2026) is no backup: it only adds stars and new items.
      if (isFavoritesFile(data)) {
        pending = { data, name: file.name, fav: planFavorites(data, await db.items.toArray()) };
        message = '';
        return;
      }
      const problems = validateBackup(data);
      if (problems.length) {
        pending = null;
        message = `${problems.join(' ')} ${t('Nothing was changed.')}`;
        return;
      }
      // v0.27.0 (Noah 1a, AP22): what Replace and Merge would do, compared with this device, before anything runs.
      const existing = {};
      for (const k of DATA_TABLES) existing[k] = await db.table(k).toCollection().primaryKeys();
      // v0.34.0 (L10): newer or older than the data on this device, said before anything is replaced.
      const localAt = await lastChangeOf(db);
      // v0.137.0 (Durchklick DK7c): a device without trips and gear has nothing to lose: no «older» warning.
      // UI-Test T10 (G5-04): the examples of the first start do not count, they only look newer
      const fresh = onlyExamples(existing, await examplesLeft(db), (await db.settings.get(MORE_KEY))?.value?.created ?? []);
      const state = fresh ? { kind: 'fresh' } : compareStates(data.lastChange ?? null, localAt, data.exportedAt ?? null);
      // P3b «Abgleich»: what changed since the last exchange, and what the app suggests
      const sync = fresh ? { advice: 'fresh', hereChanged: false, thereChanged: true } : syncAdvice(data.lastChange ?? null, localAt, await db.meta.get(SYNC_KEY));
      const hasData = existing.items.length + existing.trips.length + existing.bikes.length > 0;
      pending = { data, name: file.name, counts: countRows(data), impact: importImpact(data, existing), state, sync, hasData, sure: false };
      message = '';
    } catch (err) {
      pending = null;
      message = `${readFailureText(err, file)} ${t('Nothing was changed.')}`;
    }
  }

  const demoQ = liveQuery(() => demoState(db));
  // «Erster Start»: the examples from «Start with examples», taken away again in one go (with Undo)
  const examplesQ = liveQuery(() => examplesLeft(db));
  const exampleN = $derived(exampleCount($examplesQ ?? {}));
  async function dropExamples() {
    const left = $examplesQ ?? {};
    const lines = [...(left.trips ?? []).map((r) => r.title), ...(left.bikes ?? []).map((r) => r.name), ...(left.items ?? []).map((r) => r.name)];
    if (left.flowActs?.length) lines.push(tn(left.flowActs.length, '{n} starter activity of Active', '{n} starter activities of Active'));
    const answer = await askDelete({ title: t('Remove the examples?'), text: t('Only the made-up things from the first start go; whatever you added yourself stays. Activities you already ticked stay too.'), lines, label: t('Remove') });
    if (answer !== 'delete') return;
    await deleteWithUndo({ run: () => removeExamples(db), undo: (saved) => undoExamples(db, saved), text: t('Examples removed.'), name: t('Examples') });
  }
  // Noah 20.10.2026 «1-4 alle»: after an empty start (or once removed) the examples can come back
  let adjust = $state();
  const canAdjust = $derived(!!$examplesQ && interestsPresent($examplesQ).length < INTERESTS.length);
  let getting = $state(false);
  async function getExamples() {
    getting = true;
    try {
      await settling(async () => {
        await addExamples(db, localDay());
        await tidyData(db);
      });
      offerDone(t('The examples are in: two trips, a bike and some gear. Me › Data and backup › «Remove the examples» takes them away again.'), null, 8000);
    } catch (err) {
      console.error(err);
      offerDone(t("That didn't work. Nothing was changed. Try again."));
    } finally {
      getting = false;
    }
  }
  async function beginDemo() {
    try {
      await settling(async () => {
        await startDemo(db, pending.data);
        await tidyData(db);
      });
      message = t('Demo started: {name}. "End demo" in the yellow bar puts your data back.', { name: pending.data.demo.name });
      pending = null;
    } catch (err) {
      message = `${t('The demo did not start, nothing was changed.')} ${t(plainError(err))}`;
    }
  }

  async function applyFavorites() {
    try {
      const listKey = pending.data.list?.key;
      await db.transaction('rw', db.items, db.settings, async () => {
        // Planned again inside the write, against the inventory as it is now.
        const plan = planFavorites(pending.data, await db.items.toArray());
        for (const u of plan.updates) await db.items.update(u.id, u.changes);
        if (plan.adds.length) await db.items.bulkPut(plan.adds);
        const tpl = favoritesTemplate(await db.items.toArray(), { id: listKey, name: pending.data.list?.name ?? listKey });
        const list = (await db.settings.get(TEMPLATES_KEY))?.value ?? [];
        await db.settings.put({ key: TEMPLATES_KEY, value: upsert(list, tpl) });
      });
      message = t('Favourites applied: {stars} items got a star, {adds} new items, template "{name}".', { stars: pending.fav.updates.length, adds: pending.fav.adds.length, name: pending.data.list?.name });
      pending = null;
    } catch (err) {
      message = `${t('Nothing was changed.')} ${t(plainError(err))}`;
    }
  }

  /** v0.48.0: the spec sheet into the bikes; planned again against the bike as it is now. */
  async function applySpecsFile() {
    try {
      const allow = new Set(pending.allow);
      let n = 0;
      await db.transaction('rw', db.bikes, async () => {
        for (const s of pending.specs.filter((x) => x.bike)) {
          const bike = await db.bikes.get(s.bike.id);
          if (!bike) continue;
          const plan = planSpecs(bike, s.entry);
          n += plan.fills.length + plan.conflicts.filter((c) => allow.has(`${bike.id}|${c.id}`)).length;
          const mine = new Set([...allow].filter((x) => x.startsWith(`${bike.id}|`)).map((x) => x.slice(bike.id.length + 1)));
          await db.bikes.update(bike.id, applySpecs(bike, plan, mine));
        }
      });
      message = tn(n, 'Spec sheet imported: {n} value.', 'Spec sheet imported: {n} values.');
      undoId = copied || null;
      pending = null;
    } catch (err) {
      message = `${t('Import failed, nothing was changed.')} ${t(plainError(err))}`;
    }
  }
  function toggleAllow(id, on) {
    pending = { ...pending, allow: on ? [...pending.allow, id] : pending.allow.filter((x) => x !== id) };
  }
  const shownValue = (v) => (v == null || v === '' ? '–' : String(v));

  // P3b «Abgleich»: the suggestion in «Check import» (syncAdvice in backup.js)
  const ADVICE = {
    same: () => t('The file has the same state as this device. Nothing to do.'),
    take: () => t('The file is newer, and nothing changed here since the last exchange: take it over with «Replace all data».'),
    keep: () => t('This device is newer. Better send a backup from here to the other device.'),
    fresh: () => t('This device is still empty (at most the examples of the first start). Take the file over with «Replace all data».'),
    both: () => t('Both devices changed since the last exchange. «Merge» keeps both; where the same record changed, the file wins.'),
  };
  const syncQ = liveQuery(() => db.meta.get(SYNC_KEY));
  const current = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : null;
  async function undoImport() {
    try {
      await settling(async () => {
        await undoReset(db, snapDb(), undoId);
        await tidyData(db);
      });
      message = t('Import undone: the data is back as it was before.');
    } catch (err) {
      message = `${t('Undo failed, nothing was changed.')} ${t(plainError(err))}`;
    }
    undoId = null;
  }
  async function applyImport(mode) {
    // P3b «Daten sicher» (Noah 15.10.2026, rule 5a): «Replace all data» asks a second time when there is
    // data on this device (an empty device has nothing to lose).
    if (mode === 'replace' && pending.hasData && !pending.sure) {
      pending = { ...pending, sure: true };
      return;
    }
    try {
      // 5a: before every import a copy of the data now («Before updates»: «Back to the state before the import»)
      const copied = pending.hasData ? await takeSnapshot(db, snapDb(), { version: current, kind: 'import' }) : null;
      await settling(async () => {
        await restoreBackup(db, pending.data, mode);
        await blocksAfterImport(db, pending.data, mode); // v0.33.0: old data in the file gets the building blocks too
        await tidyData(db);
        await markImported(db, pending.data, mode); // v0.34.0 (L10): the device now holds the file's state
        await markSync(db, { theirs: pending.data.lastChange ?? pending.data.exportedAt ?? null }); // P3b: the last exchange
      });
      message = (mode === 'replace' ? t('Imported {name} (replaced all data).', { name: pending.name }) : t('Imported {name} (merged).', { name: pending.name })) + (copied ? ` ${t('The state before is kept as a copy under «Before updates».')}` : '');
      // UI-Test T10 (G1-08): after a merge the made-up examples sit between your own things: say how they go
      if (mode === 'merge' && exampleCount(await examplesLeft(db))) message += ` ${t('The examples of the first start are still here: «Remove the examples» below takes them away, your own data stays.')}`;
      pending = null;
    } catch (err) {
      message = `${t('Import failed, nothing was changed.')} ${t(plainError(err))}`;
    }
  }

  async function pickFolder() {
    try {
      await chooseFolder(db);
      message = t('Auto-backup is on.');
    } catch (err) {
      if (err.name !== 'AbortError') message = t('Could not use that folder.');
    }
    refreshFolder();
  }
</script>

<!-- Design-Refresh P9 (I2, Noah 12.10.2026 «Runde 16 freigegeben»; B20 «Status-Ampel»): the page «Daten und
     Backup» in two columns. Left: «Everything in order?» (a dot per thing the app knows: the backup,
     the folder backup, the storage; a yellow one has its button beside it), Backup (export, send,
     import, then «Check import»), the folder backup. Right: your data (the counts), other data (to the
     phone, a bike spec sheet, favourites, a demo file: all through the one import), and the promise.
     v0.40.0 (design check R1): one summary line "48 items · 8 trips · 3 bikes"; the other counts
     folded, without the zeros; the explanations behind "?". -->
{#snippet syncBlock()}
    <section class="ich-sec" aria-labelledby="sync-h" data-section="sync">
      <div class="ich-h"><div class="dhead"><h2 id="sync-h">{t('Phone and computer')}</h2><Help label={t('Phone and computer')}><p>{t('Each device keeps its own data. A backup file brings one device up to date with the other, free and without an account. Nothing goes to a server.')}</p><p>{t('The automatic sync goes through a small free server; every entry is sealed on the device with your code before it leaves, so the server cannot read it.')}</p></Help></div></div>
      <div class="card ich-body">
        <!-- P8 «Automatischer Abgleich» (Noah 18.10.2026 «1b … 2b 3b»): on top; the file way stays below -->
        <SyncPanel />
        <p class="ich-hs synced">{$syncQ?.at ? t('Last exchange on this device: {when}.', { when: when($syncQ.at) }) : t('No exchange on this device yet.')}</p>
      </div>
    </section>
{/snippet}

<div class="datapanel ich-cols">
  <div class="ich-main">
    <!-- «Daten und Backup aufräumen» (Noah 01.11.2026 «1a 2a 3a 4a 5b»): one status line instead of six dots; the dots
         stay behind «Details». Orange with its button when a backup is due. -->
    <section class="ich-sec" aria-labelledby="lights-h" data-section="status">
      <div class="ich-h"><div><h2 id="lights-h">{t('Everything in order?')}</h2></div></div>
      <div class="card ich-body status" class:bad={anyWarn} data-status={anyWarn ? 'warn' : 'ok'}>
        <p class="stline"><span class="dot {anyWarn ? 'warn' : 'ok'}" aria-hidden="true"></span><span data-head-line>{headLine}</span></p>
        <p class="ich-help">{lastIso ? t('Last backup: {when}', { when: when(lastIso) }) : t('Last backup: never')}{#if $changeQ?.at}{' · '}{t('last change {when}', { when: when($changeQ.at) })}{/if}</p>
        <!-- «Kept by the browser» in words (Noah «1-4a» 18.12.2026): green is no protection against cleared website data; red says how to get the browser to keep it -->
        {#if keep !== 'unknown'}
          <p class="ich-help" data-keep-line={keep}>{keep === 'kept' ? t('The browser keeps your data for good. That does not help when you or Android clear the website data: only a backup outside the app protects you then.') : `${t('The browser may delete your data when the device runs low on space.')} ${standalone() ? t('A backup outside the app protects you meanwhile.') : t('Put the app on your home screen (Chrome menu › Add to home screen) and use it every day: then the browser keeps the data.')}`}</p>
        {/if}
        <div class="ich-acts">
          {#if due.due}<button type="button" class="btn hi" onclick={exportFile} disabled={!!$demoQ} data-status-save>{t('Back up now')}</button>{/if}
          <button type="button" class="btn" aria-expanded={lightsOpen} aria-controls="status-details" onclick={() => (lightsOpen = !lightsOpen)} data-status-details>{lightsOpen ? t('Hide details') : t('Details|status')}</button>
        </div>
        <!-- Second copy outside this device: a phone that is lost takes a backup on it along -->
        <p class="ich-help" data-offsite={offsite.kind}>
          {#if offsite.kind === 'ok'}{t('Second copy outside this device: {n} days ago.', { n: offsite.days })}{:else}{offsite.kind === 'old' ? t('Your second copy outside this device is {n} days old.', { n: offsite.days }) : t('No second copy outside this device yet.')}{/if}
          {t('Send the backup file to yourself by mail, or save it in a cloud folder. Then a lost or broken phone loses nothing.')}
          <button type="button" class="btn sm" onclick={markOffsite} data-offsite-done>{t('I did it just now')}</button>
        </p>
        {#if lightsOpen}
          <ul class="ich-list" id="status-details">
        {#each lights as l (l.key)}
          <li class="ich-row ich-wrap light">
            <span class="dot {l.state}" aria-hidden="true"></span>
            <span class="ich-m"><b>{t(l.name)}</b><small>{l.line}</small></span>
            <span class="sr">{l.state === 'ok' ? t('in order') : l.state === 'warn' ? t('to do') : t('off|backup')}</span>
            {#if l.state === 'warn' && l.key === 'backup'}<button type="button" class="btn sm" onclick={exportFile} disabled={!!$demoQ}>{t('Save now|backup')}</button>
            {:else if l.state === 'warn' && l.key === 'fitbit'}<a class="btn sm" href="#/me/fitbit">{t('Now|do')}</a>
            {:else if l.state === 'warn' && l.key === 'folder'}<button type="button" class="btn sm" onclick={async () => { await (folder.state === 'error' ? tryAgain(db) : allowAgain(db)); refreshFolder(); }}>{folder.state === 'error' ? t('Try again') : t('Now|do')}</button>
            {:else if l.state === 'warn' && l.key === 'keep'}<button type="button" class="btn sm" onclick={keepNow}>{t('Now|do')}</button>
            {:else if l.state === 'warn' && l.key === 'sync'}<button type="button" class="btn sm" onclick={() => runSync()}>{t('Now|do')}</button>{/if}
          </li>
        {/each}
          </ul>
        {/if}
      </div>
    </section>
    <section class="ich-sec" aria-labelledby="data-title" data-section="backup-file">
      <div class="ich-h"><div><h2 id="data-title">{t('Backup file')}</h2><p class="ich-hs">{lastIso ? t('Last backup: {when}', { when: when(lastIso) }) : t('Last backup: never')}{#if $changeQ?.at}{' · '}{t('last change {when}', { when: when($changeQ.at) })}{/if}</p></div></div>
      <div class="card ich-body">
        <div class="ich-acts">
          <button type="button" class="btn" class:hi={!due.due} onclick={exportFile} disabled={!!$demoQ} title={$demoQ ? t('Off while the demo runs') : undefined}>{t('Save backup')}</button>
          <button type="button" class="btn" onclick={sendFile} disabled={!!$demoQ || sending} title={$demoQ ? t('Off while the demo runs') : undefined}><Send size={16} aria-hidden="true" />{phone.matches ? t('Send to computer') : t('Send to phone')}</button>
          <label class="btn">{t('Import backup')}<input bind:this={fileEl} type="file" onchange={pickFile} hidden data-backup-file /></label>
          <button type="button" class="btn" onclick={pickCheck} data-check-file>{t('Check backup')}</button>
        </div>
        <p class="ich-help">{t('Check backup: looks into a backup file and tells you if it is whole. Nothing is imported or changed.')}</p>
        {#if checked}
          <div class="confirm" role="status" data-check-result data-check-ok={checked.ok ? '1' : '0'}>
            {#if checked.lockedFile}
              <p><strong>{checked.name}</strong>: {t('this backup is locked with a password.')} {t('To check it, switch on the password under «Backup with a password» first, or import it.')}</p>
            {:else if checked.ok}
              <p><strong>{checked.name}</strong>: {t('This backup is good.')} {t('{items}, {trips}, {bikes}.', { items: tn(checked.counts.items ?? 0, '{n} gear item', '{n} gear items'), trips: tn(checked.counts.trips ?? 0, '{n} trip', '{n} trips'), bikes: tn(checked.counts.bikes ?? 0, '{n} bike', '{n} bikes') })} {t('{n} records in all.', { n: checked.total })}</p>
              {#if checked.lastChange || checked.exportedAt}<p class="small">{t('Saved {when}.', { when: when(checked.lastChange ?? checked.exportedAt) })}</p>{/if}
            {:else}
              <p><strong>{checked.name}</strong>: {t('This backup has problems:')}</p>
              <ul class="impact">{#each checked.problems as p (p)}<li>{p}</li>{/each}</ul>
            {/if}
            <p class="small">{t('Nothing was changed.')}</p>
            <div class="ich-acts end"><button type="button" class="btn" onclick={() => (checked = null)}>{t('Close|check')}</button></div>
          </div>
        {/if}
        <details class="howfold" data-backup-steps>
        <KlappZeile>{t('How it works, computer and phone')}</KlappZeile>
        <ol class="ich-help steps">
          <li>{t('On the device with the newest data: tap «Save backup». The file lands in «Downloads».')}</li>
          <li>{t('Send the file to yourself (mail, chat, cloud folder).')}</li>
          <li>{t('On the other device: save the file, then tap «Import backup» and choose it.')}</li>
          <li>{t('Read what is added and what is replaced. «Merge» keeps everything on this device and adds the rest; you can undo it.')}</li>
        </ol>
        <p class="ich-help">{t('Send: the backup file goes to the share sheet (mail, chat, nearby), or is downloaded. On the other device: Import backup.')}</p>
        <p class="ich-help">{t('Phone: a file from a mail first has to be saved (in Gmail the arrow at the attachment). Then choose it under «Downloads». The picker shows all files; the app checks itself whether it is a backup.')}</p>
        </details>

        {#if $demoQ}<p class="small">{t('A demo is running: backups are off until you end it (yellow bar on top).')}</p>{/if}

        {#if locked}
          <form class="confirm" aria-label={t('Password for the backup')} onsubmit={openLocked} data-unlock>
            <p><strong>{locked.name}</strong>: {t('this backup is locked with a password.')}</p>
            <label class="unl">{t('Password')}<input type="password" autocomplete="current-password" bind:value={locked.pw} data-unlock-pw /></label>
            {#if locked.wrong}<p class="msg" role="alert">{t('Wrong password. Try again; nothing was changed.')}</p>{/if}
            <div class="ich-acts"><button type="button" class="btn" onclick={() => (locked = null)}>{t('Cancel')}</button><button type="submit" class="btn hi">{t('Open')}</button></div>
          </form>
        {/if}
        {#if pending?.gear}
          <!-- v0.36.0 (Noah 1a): the gear list goes to the staging page first. -->
          <div class="confirm" role="dialog" aria-label={t('Check import')}>
            <p><strong>{pending.name}</strong>: {t('a gear list with {items} items and {learnings} learnings. Nothing is changed yet: check it first.', { items: pending.gear.items, learnings: pending.gear.learnings })}</p>
            <div class="ich-acts end">
              <button type="button" class="btn" onclick={() => (pending = null)}>{t('Later')}</button>
              <a class="btn hi" href="#/gear/import" onclick={() => (pending = null)}>{t('Check import')}</a>
            </div>
            <p class="small">{t('The list waits under Gear → ••• → Check import.')}</p>
          </div>
        {:else if pending?.specs}
          <!-- v0.48.0 (Noah): a bike's spec sheet. Empty fields are filled; a field with another value only with a tick. -->
          <div class="confirm" role="dialog" aria-label={t('Import spec sheet')}>
            {#each pending.specs as s, i (i)}
              {#if !s.bike}
                <p><strong>{s.entry.bike || '–'}</strong>: {t('no bike with this name. Nothing is changed for it.')}</p>
              {:else}
                <p><strong>{s.bike.name}</strong>: {t('{fills} empty fields get a value, {same} are the same already.', { fills: s.plan.fills.length, same: s.plan.same })}{#if s.plan.added.length}{' '}{t('New own parts: {names}.', { names: s.plan.added.join(', ') })}{/if}</p>
                {#if s.plan.conflicts.length}
                  <p class="small">{t('These fields already have another value. Tick the ones the file may overwrite:')}</p>
                  <ul class="specc">
                    {#each s.plan.conflicts as c (c.id)}
                      {@const id = `${s.bike.id}|${c.id}`}
                      <li><label><input type="checkbox" checked={pending.allow.includes(id)} onchange={(e) => toggleAllow(id, e.currentTarget.checked)} /> <span><b>{c.target === 'geo' ? t('Geometry') : c.target === 'fit' ? `${t('Fit and setup')}: ${t(c.label)}` : c.label}</b> · {shownValue(c.old)} → {shownValue(c.value)}</span></label></li>
                    {/each}
                  </ul>
                {/if}
                {#if s.plan.unknown.length}<p class="small">{t('Not known, left out: {names}.', { names: s.plan.unknown.join(', ') })}</p>{/if}
              {/if}
            {/each}
            <div class="ich-acts end">
              <button type="button" class="btn" onclick={() => (pending = null)}>{t('Cancel')}</button>
              <button type="button" class="btn hi" onclick={applySpecsFile} disabled={!pending.specs.some((x) => x.bike)}>{t('Import spec sheet')}</button>
            </div>
          </div>
        {:else if pending?.fav}
          <div class="confirm" role="dialog" aria-label={t('Apply favourites')}>
            <p><strong>{pending.data.list?.name}</strong>: {t('{stars} items in your gear get a ★, {adds} new items are added, and a template with all favourites is saved.', { stars: pending.fav.updates.length, adds: pending.fav.adds.length })}</p>
            <p class="small">{t('Weights, bags and everything else you typed in stay as they are. Nothing is deleted.')}</p>
            <div class="ich-acts end">
              <button type="button" class="btn" onclick={() => (pending = null)}>{t('Cancel')}</button>
              <button type="button" class="btn hi" onclick={applyFavorites} disabled={!!$demoQ}>{t('Apply favourites')}</button>
            </div>
            {#if $demoQ}<p class="small">{t('End the running demo first, else the stars would vanish with it.')}</p>{/if}
          </div>
        {:else if pending && isDemoFile(pending.data)}
          <div class="confirm" role="dialog" aria-label={t('Start demo')}>
            <p><strong>{pending.data.demo.name}</strong> {tn(pending.counts.trips, 'is a demo with {n} trip.', 'is a demo with {n} trips.')}</p>
            <p class="small">{t('Your data is kept aside first. "End demo" puts it back exactly as it is now; everything done in the demo is removed then. Backups are off while the demo runs.')}</p>
            <div class="ich-acts end">
              <button type="button" class="btn" onclick={() => (pending = null)}>{t('Cancel')}</button>
              <button type="button" class="btn hi" onclick={beginDemo} disabled={!!$demoQ}>{t('Start demo')}</button>
            </div>
            {#if $demoQ}<p class="small">{t('End the running demo first.')}</p>{/if}
          </div>
        {:else if pending}
          <div class="confirm" role="dialog" aria-label={t('Import backup')}>
            <h3 class="ch">{t('Import backup')}</h3>
            <p>
              <strong>{pending.name}</strong> {t('contains {items}, {trips} and {learnings}.', { items: tn(pending.counts.items, '{n} gear item', '{n} gear items'), trips: tn(pending.counts.trips, '{n} trip', '{n} trips'), learnings: tn(pending.counts.learnings, '{n} learning', '{n} learnings') })}
            </p>
            <!-- v0.34.0 (L10): is the file newer or older than this device? -->
            {#if pending.state.kind === 'fresh'}
              <p class="state"><i class="badge">{t('New here')}</i> {t('This device has nothing of your own yet (at most the examples of the first start), so nothing is lost.')}</p>
            {:else if pending.state.kind !== 'unknown'}
              <p class="state"><i class="badge {pending.state.kind}">{pending.state.kind === 'newer' ? t('Newer') : pending.state.kind === 'older' ? t('Older') : t('Same state')}</i>
                {pending.state.kind === 'newer' ? t('This file is newer than the data on this device (file {file}, this device {local}).', { file: when(pending.state.file), local: when(pending.state.local) }) : pending.state.kind === 'older' ? t('This file is older than the data on this device (file {file}, this device {local}). Replace would put the older state here.', { file: when(pending.state.file), local: when(pending.state.local) }) : t('This file has the same state as this device ({file}).', { file: when(pending.state.file) })}</p>
            {:else if pending.state.exported}
              <p class="state"><i class="badge">{t('Date unknown')}</i> {t('The file was saved {date} by an older version; the app cannot tell if it is newer than the data on this device.', { date: when(pending.state.exported) })}</p>
            {/if}
            <!-- v0.27.0 (Noah 1a, AP22): the scope and what gets overwritten, before the button. -->
            <ul class="impact">
              <li>{t('Replace all data: deletes everything on this device ({now} records, trips: {trips}) and puts the file in its place ({file} records).', { now: pending.impact.now, trips: pending.impact.nowTrips, file: pending.impact.file })}{#if pending.impact.lost}{' '}<strong>{t('Only on this device, so lost with Replace: {lost} records (trips: {lostTrips}).', { lost: pending.impact.lost, lostTrips: pending.impact.lostTrips })}</strong>{/if}</li>
              <li>{t('Merge: new from the file: {added}; same ID, overwritten by the file: {same}; nothing is deleted.', { added: pending.impact.added, same: pending.impact.same })}</li>
            </ul>
            <!-- P3b «Abgleich»: what changed since the last exchange, and a suggestion (the buttons stay) -->
            {#if pending.sync.advice}
              <p class="advice" data-advice={pending.sync.advice}><b>{t('Suggestion:')}</b> {ADVICE[pending.sync.advice]()}</p>
            {/if}
            {#if pending.sure}
              <!-- 5a: the second question -->
              <div class="sure" role="group" aria-label={t('Really replace all data?')}>
                <p><b>{t('Really replace all data?')}</b> {t('Everything on this device is replaced by the file. A copy of the data now is made first; «Before updates» brings it back.')}</p>
                <div class="ich-acts end">
                  <button type="button" class="btn" onclick={() => (pending = { ...pending, sure: false })}>{t('Back|note')}</button>
                  <button type="button" class="btn hi" onclick={() => applyImport('replace')}>{t('Yes, replace all')}</button>
                </div>
              </div>
            {:else}
              <div class="ich-acts end">
                <button type="button" class="btn" class:hi={pending.sync.advice === 'keep' || pending.sync.advice === 'same'} onclick={() => (pending = null)}>{t('Cancel')}</button>
                <button type="button" class="btn" class:hi={pending.sync.advice === 'both' || (pending.hasData && !pending.sync.advice)} onclick={() => applyImport('merge')}>{t('Merge')}</button>
                <button type="button" class="btn" class:hi={(!pending.sync.advice && !pending.hasData) || pending.sync.advice === 'take' || pending.sync.advice === 'fresh'} onclick={() => applyImport('replace')}>{t('Replace all data')}</button>
              </div>
            {/if}
            <p class="small">{t('Replace: the file becomes your data. Merge: records from the file are added or overwrite the same ID.')}{pending.hasData ? ` ${t('Before either, the app keeps a copy of the data now.')}` : ''}</p>
          </div>
        {/if}

        {#if message}<p class="msg" role="status">{message}</p>{/if}
        {#if undoId}<div class="ich-acts"><button type="button" class="btn" onclick={undoImport} data-undo-import>{t('Undo import')}</button></div>{/if}
      </div>
    </section>
    <MoreFold id="more" title={t('More')} sub={t('Password, folder, copies before updates, other data, start fresh')} bind:open={moreOpen}>
    <BackupLock />
    <BeforeUpdates />
    {#if folderBackupSupported}
      <section class="ich-sec" aria-labelledby="fold-h">
        <div class="ich-h"><div class="dhead"><h2 id="fold-h">{t('Auto-backup to a folder')}</h2>{#if folder.state === 'off'}<Help label={t('Auto-backup to a folder')}><p>{t('Pick a folder (for example one that syncs to the cloud). After every change the app writes the newest backup there, plus one file per day.')}</p></Help>{/if}</div></div>
        <div class="card ich-body fold">
          {#if folder.state === 'off'}
            <p class="ftext">{t('Pick a folder (for example one that syncs to the cloud). After every change the app writes the newest backup there, plus one file per day.')}</p>
            <button type="button" class="btn" onclick={pickFolder}>{t('Choose folder')}</button>
          {:else if folder.state === 'needs-ok'}
            <p class="ftext">{t('Folder')} <strong>{folder.name}</strong>: {t('chosen, but the browser needs your OK again after a restart.')}</p>
            <div class="ich-acts">
              <button type="button" class="btn" onclick={async () => { await forgetFolder(db); refreshFolder(); }}>{t('Stop auto-backup')}</button>
              <button type="button" class="btn" onclick={async () => { await allowAgain(db); refreshFolder(); }}>{t('Allow backup')}</button>
            </div>
          {:else if folder.state === 'error'}
            <!-- Einzelidee 29: one clear message per reason, with the way out -->
            <div class="ftext" role="alert" data-folder-error={folder.code}>
              <b>{t(FOLDER_ERROR[folder.code] ?? FOLDER_ERROR.other)}</b>
              <span>{t('Folder')} <strong>{folder.name}</strong>: {t(FOLDER_FIX[folder.code] ?? FOLDER_FIX.other)}</span>
              {#if folder.lastWrite}<small>{t('Last backup {when}.', { when: new Date(folder.lastWrite).toLocaleString(locale()) })}</small>{/if}
            </div>
            <div class="ich-acts">
              <button type="button" class="btn" onclick={async () => { await forgetFolder(db); refreshFolder(); }}>{t('Stop auto-backup')}</button>
              <button type="button" class="btn" onclick={pickFolder}>{t('Choose a new folder')}</button>
              <button type="button" class="btn hi" onclick={async () => { await tryAgain(db); refreshFolder(); }}>{t('Try again')}</button>
            </div>
          {:else}
            <p class="ftext">
              <span>{t('On: writing to')} <strong>{folder.name}</strong>.</span>
              <small>{folder.lastWrite ? t('Last backup {when}.', { when: new Date(folder.lastWrite).toLocaleString(locale()) }) : ''} {t('After every change the newest backup, plus one file per day.')} {t('Day files older than 14 days are removed by the app.')}</small>
            </p>
            <button type="button" class="btn" onclick={async () => { await forgetFolder(db); refreshFolder(); }}>{t('Stop auto-backup')}</button>
          {/if}
        </div>
      </section>
    {/if}
    <section class="ich-sec" aria-labelledby="od-h">
      <div class="ich-h"><div><h2 id="od-h">{t('Other data')}</h2></div></div>
      <ul class="card ich-list">
        <!-- «Zuletzt gelöscht» (Noah 23.11.2026 «1a») -->
        <li><a class="ich-row" href="#/me/trash" data-row="trash"><span class="ich-ib"><Trash2 size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Recently deleted')}</b><small>{t('Bring back what you deleted in the last 30 days')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>
        <li><a class="ich-row" href="#/me/phone"><span class="ich-ib"><QrCode size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('To the phone')}</b><small>{t('Open the app on the phone with a code')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>
        <!-- the same import as «Import backup»: the app knows the kind of file by its content -->
        <!-- Paket Q #137: «Stimmt das noch?» any time (it also comes by itself once a year) -->
        <li><a class="ich-row" href="#/me/data?yearcheck" data-row="yearcheck"><span class="ich-ib"><ListChecks size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Still right?')}</b><small>{t('Weight, home place, name and papers: check once a year')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>
        <li><button type="button" class="ich-row" onclick={() => fileEl?.click()}><span class="ich-ib"><Bike size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Bike spec sheet')}</b><small>{t('Fit and geometry from a file')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>
        <li><button type="button" class="ich-row" onclick={() => fileEl?.click()}><span class="ich-ib"><Star size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Favourites from a list')}</b><small>{t('Stars and a template from a list')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>
        <li><button type="button" class="ich-row" onclick={() => fileEl?.click()} data-row="demo-file"><span class="ich-ib"><CirclePlay size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Demo from a file')}</b><small>{t('The yellow bar on top brings your data back')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>
        {#if exampleN}<li><button type="button" class="ich-row" onclick={dropExamples} data-row="examples"><span class="ich-ib"><Sparkles size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Remove the examples')}</b><small>{t('The made-up trips, bike and gear from the first start')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>
        {:else if $examplesQ}<li><button type="button" class="ich-row" onclick={getExamples} disabled={getting || !!$demoQ} data-row="get-examples"><span class="ich-ib"><Sparkles size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Get the examples')}</b><small>{t('Two made-up trips, a bike and gear to try things out; your own data stays')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>{/if}
        {#if canAdjust}<li><button type="button" class="ich-row" onclick={() => adjust?.show()} disabled={!!$demoQ} data-row="examples-adjust"><span class="ich-ib"><Sparkles size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Adjust the examples')}</b><small>{t('Pick what fits you: trips with a night out, day rides, active and everyday')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>{/if}
      </ul>
    </section>
    <AdjustExamples bind:this={adjust} />
    <NamesDe />
    <StartFresh />
    </MoreFold>
    <!-- Idea 1 (Noah 01.11.2026): one question, once. Yes shows the sync, No folds it. Per device, not in the data. -->
    {#if twoDev === null && !autoSync.on}
      <section class="ich-sec" aria-labelledby="two-h" data-section="two-devices">
        <div class="ich-h"><div><h2 id="two-h">{t('Do you need the app on two devices?')}</h2><p class="ich-hs">{t('Yes shows the sync between phone and computer. No folds it away; you can still open it any time.')}</p></div></div>
        <div class="card ich-body"><div class="ich-acts">
          <button type="button" class="btn hi" onclick={() => answerTwo('yes')} data-two="yes">{t('Yes, on two devices')}</button>
          <button type="button" class="btn" onclick={() => answerTwo('no')} data-two="no">{t('No, only here')}</button>
        </div></div>
      </section>
    {:else if twoDev === 'no' && !autoSync.on}
      <MoreFold id="sync" title={t('Work on two devices')} sub={t('Phone and computer, sync')} bind:open={syncOpen}>
        {@render syncBlock()}
        <div class="ich-acts"><button type="button" class="btn sm" onclick={() => answerTwo(null)}>{t('Ask me again')}</button></div>
      </MoreFold>
    {:else}
      {@render syncBlock()}
    {/if}
    <!-- Idea 4a: Fitbit has its own page (Ich › Fitbit) -->
    <a class="card ich-row fitrow" href="#/me/fitbit" data-row="fitbit-page"><span class="ich-m"><b>{t('Fitbit and health')}</b><small>{t('Moved to its own page: Me › Fitbit')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a>
  </div>

  <div class="ich-side">
    <DatenQualitaet />
    <section class="ich-sec" aria-labelledby="yd-h">
      <div class="ich-h"><div class="dhead"><h2 id="yd-h">{t('Your data')}</h2><Help label={t('Your data')}><p>{t('Everything is stored in this browser on this device. Use a backup file to move it to your other device.')}</p></Help></div></div>
      {#if $counts}
        <!-- a button, not a <details>: the counts open in place -->
        <div class="card ich-body cfold" class:open={countsOpen}>
          <button type="button" class="csum" aria-expanded={countsOpen} aria-controls="data-counts" onclick={() => (countsOpen = !countsOpen)}><span class="num">{[tn($counts.items ?? 0, '{n} item', '{n} items'), tn($counts.trips ?? 0, '{n} trip', '{n} trips'), tn($counts.bikes ?? 0, '{n} bike', '{n} bikes')].join(' · ')}</span><ChevronRight class="chev" size={16} aria-hidden="true" /></button>
          {#if countsOpen}
            <dl class="counts" id="data-counts">
              {#each DATA_TABLES.filter((k) => $counts[k]) as k (k)}
                <div><dt>{LABELS[k] ? t(LABELS[k]) : k}</dt><dd class="num">{$counts[k]}</dd></div>
              {/each}
            </dl>
          {/if}
        </div>
      {/if}
    </section>
    <StorageMap />
    <TempoMesser />
    <p class="ich-fine"><Check size={16} aria-hidden="true" /><span>{t('Nothing leaves the device unless you send a backup yourself.')}</span></p>
  </div>
</div>

<style>
  .light {
    min-height: var(--row);
  }
  .dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--line);
  }
  .dot.ok {
    background: var(--ok);
  }
  .dot.warn {
    background: var(--warn);
  }
  .dhead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  .end {
    justify-content: flex-end;
    margin-top: 12px;
  }
  .ftext {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0 0 12px;
    color: var(--ink);
    overflow-wrap: break-word;
  }
  .ftext small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fold {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
  }
  .fold .ftext {
    flex: 1 1 16em;
    margin: 0;
  }
  .cfold {
    padding-block: 4px;
  }
  .csum {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .cfold.open .csum :global(.chev) {
    transform: rotate(90deg);
  }
  .counts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 6px 16px;
    margin: 0 0 12px;
  }
  .counts div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    border-bottom: 1px solid var(--line);
    padding: 2px 0;
    font-size: var(--fs-small);
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
  .unl {
    display: grid;
    gap: 4px;
  }
  .confirm {
    margin-top: 16px;
    padding: 14px 16px;
    border-radius: 14px;
    background: var(--paper-2);
  }
  .confirm p {
    margin: 0 0 10px;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .ch {
    margin: 0 0 6px;
    font: 600 var(--fs-sub) / 1.25 var(--font-body);
  }
  .impact {
    margin: 0 0 4px;
    padding-left: 20px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .impact li + li {
    margin-top: 4px;
  }
  .specc {
    list-style: none;
    margin: 6px 0 12px;
    padding: 0;
  }
  .specc label {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .specc input {
    width: 20px;
    height: 20px;
    flex: none;
  }
  .small,
  .confirm p.small {
    margin: 10px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .state {
    color: var(--ink);
  }
  .badge {
    display: inline-block;
    font-style: normal;
    font-size: var(--fs-tiny);
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 99px;
    background: var(--paper);
    color: var(--ink-2);
    margin-right: 4px;
  }
  /* v0.40.0 (Noah 6a): badges neutral grey; only an urgent one has a small coloured dot. */
  .badge.older::before {
    content: '';
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: 5px;
    border-radius: 50%;
    vertical-align: 1px;
    background: var(--warn);
  }
  .advice,
  .confirm p.advice {
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--paper);
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .sure {
    margin-top: 8px;
    padding: 12px;
    border: 1px solid var(--line-strong, var(--line));
    border-radius: 12px;
    background: var(--paper);
  }
  .synced {
    margin: 0 0 8px;
  }
  .msg {
    margin: 12px 0 0;
    font-weight: 600;
    color: var(--ink);
  }
  /* «Daten und Backup aufräumen»: the one status line; orange while something is due */
  .stline {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 6px;
    font-weight: 600;
  }
  .status.bad {
    border-color: var(--warn);
  }
  .fitrow {
    margin: 0 0 var(--gap, 14px);
    min-height: var(--row);
    text-decoration: none;
    color: inherit;
  }
</style>
