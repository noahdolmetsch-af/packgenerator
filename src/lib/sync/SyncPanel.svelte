<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  // «Daten und Backup aufräumen» (Noah 01.11.2026 «1a»): the Google sign-in is hidden, the code and the QR couple the
  // devices. A device that is already signed in still shows its account and «Sign out». The code stays for later.
  // A hidden way back: localStorage pg.showGoogle = '1' shows it again (the tests of the Google code use it).
  const SHOW_GOOGLE = (() => {
    try {
      return localStorage.getItem('pg.showGoogle') === '1';
    } catch {
      return false;
    }
  })();
  /**
   * P8 «Automatischer Abgleich» (Noah 18.10.2026 «1b … 2b 3b»): the switch under Ich › Daten und
   * Backup › Handy und Computer. Off: «Switch on» makes a pairing code; «I have a code» pairs with the
   * other device. On: when it last ran, «Sync now», «Pair another device» (QR code, link, code) and
   * «Switch off» (optionally emptying the server). A link #/me/data?koppeln=<code> asks to pair once.
   * Every record is sealed with the code on the device; the server cannot read it (sync/code.js).
   * Everything here is a suggestion: the backup file way below stays.
   * Noah 19.10.2026 06:29 (pairing felt like nothing happened, then many single questions): while it
   * pairs, «Syncing …» shows in every view; an error shows in every view too.
   * Noah 24.10.2026 («im Frontend nie eine solche Meldung»): an entry changed on both devices is never a
   * question any more, also not after pairing: the newer change wins, and the replaced version waits 30
   * days in the fold «Automatisch abgeglichen», where it can be brought back.
   */
  import { onMount } from 'svelte';
  import { RefreshCw, Link2, Copy, Share2, Download } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import QrCode from '../ich/QrCode.svelte';
  import { newCode, readCode, findCode, codeFileText, CODE_FILE_NAME } from './code.js';
  import { runningLine, failedLine } from '../ui/connstatus.js';
  import { compareSync, fixMissing } from './compare.js';
  import { startSync, stopSync, readCfg, lostVersions, bringBack, dropLost } from './engine.js';
  import { sync, runSync } from './auto.svelte.js';
  import { kindOf, titleOf } from './show.js';
  import { snapDb, takeSnapshot, hasDataIn } from '../maintenance/snapshots.js';
  import { ACCOUNT, startSignIn, readReturn, finishSignIn, signOut } from './account.js';
  import { askDelete } from '../ui/ask.js';
  import { liveQuery } from 'dexie';

  const cfgQ = liveQuery(() => readCfg(db));
  const demoQ = liveQuery(() => db.meta.get('demo'));
  // Paket R (Noah 19.10.2026 «2a oder b»): signed in with Google on this device, or null
  const acctQ = liveQuery(() => db.meta.get(ACCOUNT));
  // the versions a newer change on the other device replaced (engine.js keepLost)
  const lostQ = liveQuery(() => lostVersions(db));
  const lost = $derived($lostQ ?? []);
  let view = $state(''); // '' | 'enter' | 'pair' | 'off' | 'link'
  let typed = $state('');
  let linkCode = $state('');
  let message = $state('');
  let busy = $state(false);
  // «Das darf nicht wieder passieren» (Noah «2a» 19.12.2026): after pairing, the code is offered as a file outside the app
  let offerCode = $state('');
  let pairing = $state(false); // begin() runs: snapshot, switch on, the first round

  const when = (iso) => new Date(iso).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const linkOf = (code) => `${location.origin}${location.pathname}#/me/data?koppeln=${code}`;
  const ERR = {
    offline: () => t('No network right now. The sync catches up later.'),
    timeout: () => t('The server did not answer in time. The app tries again.'),
    storage_full: () => t('This device has no space left to save the data. Free some space; the sync tries again.'),
    local_error: () => t('This device could not save an entry. The sync tries again.'),
    not_ready: () => t('The sync is not ready on the server yet.'),
    storage_not_set_up: () => t('The sync is not ready on the server yet.'),
    not_set_up: () => t('Signing in with Google is not ready on the server yet. The code or the invite link works.'),
    expired: () => t('The sign-in took too long. Sign in again.'),
    denied: () => t('Google sign-in was cancelled. Nothing has changed.'),
    daily_cap: () => t('The server has done enough for today (free limit). It works again tomorrow.'),
  };
  const errText = (code) => (ERR[code] ?? (() => t('The server answered with an error. The app tries again.')))();

  // a pairing link opened on this device: ask once, then take the code out of the address
  function takeLink() {
    // «I already use the app on another device» in the first-start window: the window «I have a code» opens (Noah 22.11.2026 «2a»)
    if (/[?&]verbinden=1/.test(location.hash)) {
      history.replaceState(null, '', location.hash.replace(/[?&]verbinden=1/, '').replace(/^(#[^?]*)&/, '$1?'));
      view = 'enter';
      requestAnimationFrame(() => setTimeout(() => document.getElementById('sync-code')?.scrollIntoView({ block: 'center' }), 50));
    }
    const m = location.hash.match(/[?&]koppeln=([0-9A-Za-z-]+)/);
    if (!m) return;
    const code = readCode(m[1]);
    history.replaceState(null, '', location.hash.replace(/[?&]koppeln=[0-9A-Za-z-]+/, '').replace(/^(#[^?]*)&/, '$1?'));
    if (code) {
      linkCode = code;
      view = 'link';
    }
  }
  // Paket R: back from Google with #/me/data?konto=<ticket> (or konto=error)
  async function takeSignIn() {
    const r = readReturn(location.hash);
    if (!r) return;
    history.replaceState(null, '', r.rest);
    if (r.error) return (message = errText(r.error));
    busy = true;
    message = '';
    try {
      const cfg = await readCfg(db);
      const mine = cfg?.on ? cfg.code : newCode();
      const got = await finishSignIn(db, r.ticket, mine);
      if (got.email) await db.meta.put({ key: 'syncAccountLast', email: got.email });
      busy = false;
      if (cfg?.on && got.code === cfg.code) return (message = t('Signed in with Google. On your other device, simply sign in with Google too.'));
      if (cfg?.on) await stopSync(db, { forget: false });
      if (got.known) await pairWith(got.code);
      else {
        await begin(got.code);
        const err = await lastError();
        message = err ? errText(err) : t('Signed in with Google. Sync is on: on your other device, simply sign in with Google too.');
      }
    } catch (e) {
      message = errText(e?.code);
    } finally {
      busy = false;
    }
  }
  // Einzelidee 28 «Anmeldung klar zeigen»: before Google, what opens and with which data
  const lastQ = liveQuery(() => db.meta.get('syncAccountLast'));
  const countQ = liveQuery(async () => ({ trips: await db.trips.count(), items: await db.items.count() }));
  function google() {
    message = '';
    view = 'google';
  }
  async function goGoogle() {
    busy = true;
    message = '';
    try {
      location.href = await startSignIn();
    } catch (e) {
      message = errText(e?.code);
      busy = false;
    }
  }
  async function leaveAccount(forget) {
    if (forget) {
      const ok = await askDelete({ title: t('Remove the Google sign-in?'), text: t('The server forgets the code of your Google account. Sync stays on with the code; your data stays on your devices.'), label: t('Remove') });
      if (ok !== 'delete') return;
    }
    busy = true;
    try {
      await signOut(db, { forget });
      message = forget ? t('The server has forgotten your Google sign-in.') : t('Signed out of Google on this device. Sync stays on.');
    } catch (e) {
      message = errText(e?.code);
    } finally {
      busy = false;
    }
  }
  // also when the link opens while this page is already shown
  onMount(() => {
    takeLink();
    takeSignIn();
    const onHash = () => {
      takeLink();
      takeSignIn();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  });

  async function begin(code) {
    busy = true;
    pairing = true;
    message = '';
    try {
      if (await hasDataIn(db)) await takeSnapshot(db, snapDb(), { version: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : null, kind: 'sync' });
      await startSync(db, code);
      return await runSync(db);
    } finally {
      busy = false;
      pairing = false;
    }
  }
  /** The error of the round just run (runSync keeps it in syncCfg), or null. */
  const lastError = async () => (await readCfg(db))?.error ?? null;
  async function switchOn() {
    try {
      await begin(newCode());
      view = 'pair';
      const err = await lastError();
      if (err) message = errText(err);
    } catch (e) {
      view = '';
      message = errText(e?.code);
    }
  }
  /** What a finished round says (Noah 1.11.2026: «im Frontend fehlt eine Erfolgsmeldung»). */
  const doneText = (r) => (r?.taken || r?.sent ? t('Done: {taken} received, {sent} sent.', { taken: r.taken ?? 0, sent: r.sent ?? 0 }) : t('Done: both devices are up to date.'));
  async function syncButton() {
    message = '';
    const r = await runSync(db);
    const err = await lastError();
    message = err ? errText(err) : r?.skipped ? '' : doneText(r);
  }
  // Noah 03.11.2026: «Gleicht ab …» hung and nothing said how long, how far, or when it last worked
  let now = $state(Date.now());
  $effect(() => {
    if (!sync.running) return;
    now = Date.now();
    const id = setInterval(() => (now = Date.now()), 1000);
    return () => clearInterval(id);
  });
  const runLine = (at) => runningLine(t, { since: sync.since, now: at, progress: { phase: sync.phase, n: sync.n } });
  // «Abgleich vergleichen» (Noah 03.11.2026 «a»): what the server holds and this device lacks, and the other way round
  let cmp = $state(null);
  async function compare() {
    busy = true;
    message = '';
    cmp = null;
    try {
      cmp = await compareSync(db);
    } catch (e) {
      message = errText(e?.code);
    } finally {
      busy = false;
    }
  }
  const names = (rows) => rows.slice(0, 8).map((r) => `${kindOf(r.t)} ${titleOf(r.v, r.id, r.t)}`).join(', ') + (rows.length > 8 ? ` … (+${rows.length - 8})` : '');
  async function fill() {
    busy = true;
    try {
      const r = await fixMissing(db, cmp);
      cmp = null;
      await runSync(db);
      message = t('Filled in: {got} taken here, {sent} sent.', r);
    } catch (e) {
      message = errText(e?.code);
    } finally {
      busy = false;
    }
  }
  async function pairWith(code) {
    const c = findCode(code);
    if (!c) {
      message = t('This code is not complete. It has 32 letters and digits.');
      return;
    }
    try {
      const r = await begin(c);
      const err = await lastError();
      view = '';
      message = err ? errText(err) : `${t('Paired. From now on both devices keep the same data.')} ${doneText(r)}`;
      if (!err) offerCode = c;
    } catch (e) {
      view = '';
      message = errText(e?.code);
    }
  }
  /** Bring a replaced version back (it then syncs to the other device as a normal change). */
  async function back(key) {
    busy = true;
    try {
      await bringBack(db, key);
      message = t('Brought back. The other device gets it with the next sync.');
      runSync(db);
    } finally {
      busy = false;
    }
  }
  async function switchOff(forget) {
    busy = true;
    try {
      await stopSync(db, { forget });
      await signOut(db).catch(() => {}); // Paket R: the Google sign-in of this device ends with the sync
      message = forget ? t('Switched off, and the data on the server is deleted.') : t('Switched off. Your data stays on this device.');
    } catch {
      message = t('Switched off here. The server could not be reached; its sealed copy is removed by itself after a year.');
      await stopSync(db, { forget: false });
    } finally {
      busy = false;
      view = '';
    }
  }
  async function share(code) {
    const url = linkOf(code);
    try {
      if (navigator.share) await navigator.share({ title: 'Pack Generator', text: t('Pair with this link:'), url });
      else {
        await navigator.clipboard.writeText(url);
        message = t('Link copied.');
      }
    } catch {
      /* cancelled */
    }
  }
  // Noah 22.11.2026 «4a»: the code can be kept on the computer, for a phone that starts empty one day
  function saveCode(code) {
    offerCode = '';
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([codeFileText(code, t)], { type: 'text/plain' }));
      a.download = CODE_FILE_NAME;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      message = t('Code saved as a file. Keep it somewhere safe.');
    } catch {
      /* not allowed */
    }
  }
  // «Choose code file» (Noah «2a» 19.12.2026): the saved file «pack-generator-code.txt» fills the code field
  async function pickCodeFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const c = findCode(await file.text());
      if (c) {
        typed = c;
        message = t('Code found in the file. Tap «Pair».');
      } else message = t('No code found in this file.');
    } catch {
      message = t('This file could not be read.');
    }
  }
  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      message = t('Code copied.');
    } catch {
      /* not allowed */
    }
  }
</script>

<div class="syncpanel" data-sync-panel data-sync-on={$cfgQ?.on ? 'on' : 'off'}>
  <h3 class="sh">{t('Sync automatically')}</h3>
  {#if view === 'link'}
    <div class="confirm" role="group" aria-label={t('Pair with this code?')}>
      <p><b>{t('Pair with this code?')}</b> {t('Both devices then keep the same data. Where the same entry differs, the newer change counts; the other version stays under «Settled by itself» for 30 days.')}</p>
      <p class="code" data-sync-code>{linkCode}</p>
      <div class="ich-acts">
        <button type="button" class="btn" onclick={() => (view = '')}>{t('Not now')}</button>
        <button type="button" class="btn hi" disabled={busy} onclick={() => pairWith(linkCode)}><Link2 size={16} aria-hidden="true" />{t('Pair')}</button>
      </div>
    </div>
  {:else if !$cfgQ?.on}
    <p class="ich-help">{t('Phone and computer keep the same data, without a file. Sealed with a code only your devices know: the server cannot read it.')}</p>
    {#if view === 'enter'}
      <label class="lab" for="sync-code">{t('Code from the other device')}</label>
      <input id="sync-code" class="codein" bind:value={typed} autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-…" />
      <div class="ich-acts">
        <button type="button" class="btn" onclick={() => (view = '')}>{t('Back')}</button>
        <label class="btn" data-sync-codefile>{t('Choose code file')}<input type="file" accept=".txt,text/plain" hidden onchange={pickCodeFile} /></label>
        <button type="button" class="btn hi" disabled={busy || !typed.trim()} onclick={() => pairWith(typed)}>{t('Pair')}</button>
      </div>
    {:else}
      {#if view === 'google'}
        <div class="confirm" role="group" aria-label={t('Before you sign in')} data-sync-before>
          <p><b>{t('Before you sign in')}</b></p>
          <ul class="before">
            <li>{t('Google shows its own page. The app only gets your e-mail address, to find your code; your data stays sealed.')}</li>
            <li>{t('This device holds {trips} trips and {items} items.', { trips: $countQ?.trips ?? 0, items: $countQ?.items ?? 0 })}</li>
            <li>{t('Your Google account already has data from another device: this device joins it and gets that data. A copy of this device is kept first.')}</li>
            <li>{t('Your Google account has no data yet: the data of this device becomes the start.')}</li>
            {#if $lastQ?.email}<li><b>{t('Last time you used {email}.', { email: $lastQ.email })}</b> {t('Choose the same account at Google, otherwise a second, empty account starts.')}</li>
            {:else}<li>{t('Use the same Google account on every device, otherwise a second, empty account starts.')}</li>{/if}
          </ul>
          <div class="ich-acts">
            <button type="button" class="btn" onclick={() => (view = '')}>{t('Cancel')}</button>
            <button type="button" class="btn hi" disabled={busy} onclick={goGoogle}>{t('Go on to Google')}</button>
          </div>
        </div>
      {/if}
      <!-- Paket R (Noah 19.10.2026 «2a oder b»): two ways, you choose; without either, all stays on this device -->
      <p class="way" data-sync-way="code"><b>{t('Without an account')}</b> {t('with a code or an invite link for your other device.')}</p>
      <div class="ich-acts">
        <button type="button" class="btn hi" disabled={busy || !!$demoQ} onclick={switchOn}>{t('Switch on sync')}</button>
        <button type="button" class="btn" disabled={busy || !!$demoQ} onclick={() => (view = 'enter')}>{t('I have a code')}</button>
      </div>
      {#if SHOW_GOOGLE}
      <p class="way" data-sync-way="google"><b>{t('Or with your Google account')}</b> {t('Google keeps the code for you: on the next device, simply sign in.')}</p>
      <div class="ich-acts">
        <button type="button" class="btn" disabled={busy || !!$demoQ} onclick={google} data-sync-google>{t('Sign in with Google')}</button>
      </div>
      {/if}
      <p class="small">{t('Without sync everything stays on this device.')} <a href="#/me/privacy">{t('Privacy and terms')}</a></p>
      {#if $demoQ}<p class="small">{t('Off while the demo runs')}</p>{/if}
    {/if}
  {:else}
    <p class="state" data-sync-state={sync.running ? 'running' : $cfgQ.error ? 'error' : 'ok'}>
      <span class="dot {$demoQ ? 'off' : $cfgQ.error ? 'warn' : 'ok'}" aria-hidden="true"></span>
      <span class="st">{#if $demoQ}{t('Paused while the demo runs.')}
      {:else if sync.running}{runLine(now)}
      {:else if $cfgQ.error}{failedLine(t, { reason: errText($cfgQ.error), lastOkAt: $cfgQ.lastAt, when })}
      {:else if $cfgQ.lastAt}{t('On · last synced {when}.', { when: when($cfgQ.lastAt) })}
      {:else}{t('On · not synced yet.')}{/if}</span>
    </p>
    {#if $cfgQ.check && !sync.running && !$cfgQ.error}
      <!-- Noah 21.11.2026: the proof that nothing is missing: this device and the server hold the same number of entries -->
      <p class="small" data-sync-check={$cfgQ.check.ok ? 'ok' : 'diff'}>
        {#if $cfgQ.check.ok}{t('Checked {when}: this device and the server hold the same {n} entries.', { when: when($cfgQ.check.at), n: $cfgQ.check.here })}
        {:else}{t('Checked {when}: this device holds {a} entries, the server {b}. «Compare with the server» shows which.', { when: when($cfgQ.check.at), a: $cfgQ.check.here, b: $cfgQ.check.server })}{/if}
        {#if $cfgQ.check.healed}{t('Filled in by itself {when}: {got} taken here, {sent} sent.', { when: when($cfgQ.check.healed.at), got: $cfgQ.check.healed.got, sent: $cfgQ.check.healed.sent })}{/if}
      </p>
    {/if}
    {#if sync.health.state === 'alone' && !sync.running && !$cfgQ.error}
      <!-- Noah 21.11.2026: two devices with two different codes each looked fine on their own -->
      <p class="small" data-sync-alone>{t('The sync is on, but no other device has sent anything into it yet. Is your other device paired with the same code?')}</p>
    {/if}
    {#if lost.length}
      <!-- Noah 24.10.2026: changes on both devices settle by themselves; the replaced versions wait here quietly -->
      <details class="lost" data-sync-history>
        <KlappZeile>{t('Settled by itself')} ({lost.length})</KlappZeile>
        <p class="small">{t('When both devices changed the same entry, the newer change counts. The other version stays here for 30 days, in case you want it back.')}</p>
        <ul class="lostlist">
          {#each lost.slice(0, 50) as l (l.key)}
            <li data-lost={l.t}>
              <span class="lt"><span class="kind">{kindOf(l.t)}</span> <b>{titleOf(l.v, l.id, l.t)}</b>
                <small>{l.del ? t('the deleted version') : l.at ? t('the version of {when}', { when: when(l.at) }) : t('the earlier version')}</small></span>
              <span class="la">
                <button type="button" class="btn sm" disabled={busy} onclick={() => back(l.key)}>{t('Bring back')}</button>
                <button type="button" class="btn sm" disabled={busy} onclick={() => dropLost(db, l.key)} aria-label={t('Forget this version')}>{t('Forget')}</button>
              </span>
            </li>
          {/each}
        </ul>
        {#if lost.length > 50}<p class="small">{t('{n} more, the newest are shown.', { n: lost.length - 50 })}</p>{/if}
      </details>
    {/if}
    {#if $cfgQ.skipped}<p class="small" data-sync-skipped>{tn($cfgQ.skipped, '{n} entry from the other device could not be saved here and was skipped. The rest keeps syncing; «Compare with the server» lists what is missing.', '{n} entries from the other device could not be saved here and were skipped. The rest keeps syncing; «Compare with the server» lists what is missing.')}</p>{/if}
    {#if $cfgQ.big}<p class="small">{tn($cfgQ.big, '{n} very large entry stays only on this device.', '{n} very large entries stay only on this device.')}</p>{/if}

    {#if view === 'pair'}
      <div class="pair" data-sync-pair>
        <div class="qr"><QrCode text={linkOf($cfgQ.code)} label={t('QR code to pair')} /></div>
        <div class="pm">
          <ol class="steps">
            <li>{t('On the other device: point the camera at this code, or open the link.')}</li>
            <li>{t('There, tap «Pair». Or type the code under «I have a code».')}</li>
          </ol>
          <p class="code" data-sync-code>{$cfgQ.code}</p>
          <div class="ich-acts">
            <button type="button" class="btn sm" onclick={() => share($cfgQ.code)}><Share2 size={16} aria-hidden="true" />{t('Share link')}</button>
            <button type="button" class="btn sm" onclick={() => copyCode($cfgQ.code)}><Copy size={16} aria-hidden="true" />{t('Copy code')}</button>
            <button type="button" class="btn sm" onclick={() => saveCode($cfgQ.code)} data-sync-savecode><Download size={16} aria-hidden="true" />{t('Save code as file')}</button>
            <button type="button" class="btn sm" onclick={() => (view = '')}>{t('Done')}</button>
          </div>
          <p class="small">{t('Keep the code to yourself: whoever has it can read your data.')}</p>
        </div>
      </div>
    {:else if view === 'off'}
      <div class="confirm" role="group" aria-label={t('Switch off sync?')}>
        <p><b>{t('Switch off sync?')}</b> {t('Your data stays on this device. The other device keeps syncing until you switch it off there too.')}</p>
        <div class="ich-acts">
          <button type="button" class="btn" onclick={() => (view = '')}>{t('Cancel')}</button>
          <button type="button" class="btn" disabled={busy} onclick={() => switchOff(false)}>{t('Only switch off')}</button>
          <button type="button" class="btn" disabled={busy} onclick={() => switchOff(true)}>{t('Switch off and empty the server')}</button>
        </div>
      </div>
    {:else}
      {#if offerCode}
        <div class="confirm" role="group" aria-label={t('Keep the code outside the app')} data-sync-offercode>
          <p><b>{t('Keep the code outside the app')}</b> {t('If this device ever loses its data, the file brings it back in a minute: choose it under «I have a code». Keep the file to yourself, for example in your Google Drive.')}</p>
          <div class="ich-acts">
            <button type="button" class="btn" onclick={() => (offerCode = '')}>{t('Not now')}</button>
            <button type="button" class="btn hi" onclick={() => saveCode(offerCode)} data-sync-savecode><Download size={16} aria-hidden="true" />{t('Save code as file')}</button>
          </div>
        </div>
      {/if}
      <div class="ich-acts">
        <button type="button" class="btn hi" disabled={sync.running || !!$demoQ} onclick={syncButton}><RefreshCw size={16} aria-hidden="true" />{t('Sync now')}</button>
        <button type="button" class="btn" onclick={() => (view = 'pair')}>{t('Pair another device')}</button>
        <button type="button" class="btn" disabled={busy || sync.running || !!$demoQ} onclick={compare} data-sync-compare>{t('Compare with the server')}</button>
        <button type="button" class="btn" onclick={() => (view = 'off')}>{t('Switch off|sync')}</button>
      </div>
      {#if cmp && !cmp.off}
        <div class="confirm" role="group" aria-label={t('Compare with the server')} data-sync-cmp>
          <p><b>{t('On the server: {a} entries. On this device: {b}.', { a: cmp.onServer, b: cmp.here })}</b></p>
          {#if cmp.missingHere.length}<p class="small">{t('Missing here ({n}): {names}', { n: cmp.missingHere.length, names: names(cmp.missingHere) })}</p>{/if}
          {#if cmp.missingThere.length}<p class="small">{t('Missing on the server ({n}): {names}', { n: cmp.missingThere.length, names: names(cmp.missingThere) })}</p>{/if}
          {#if cmp.deletedThere.length}<p class="small">{t('Deleted on the other device ({n}), left as they are: {names}', { n: cmp.deletedThere.length, names: names(cmp.deletedThere) })}</p>{/if}
          {#if cmp.unreadable}<p class="small">{t('{n} entries on the server belong to another code and are ignored.', { n: cmp.unreadable })}</p>{/if}
          {#if cmp.missingHere.length || cmp.missingThere.length}
            <p class="small">{t('Filling in only adds. Nothing is deleted or overwritten.')}</p>
            <div class="ich-acts"><button type="button" class="btn hi" disabled={busy} onclick={fill}>{t('Fill in what is missing')}</button><button type="button" class="btn" onclick={() => (cmp = null)}>{t('Close')}</button></div>
          {:else}
            <p class="small">{t('Nothing is missing on either side.')}</p>
            <div class="ich-acts"><button type="button" class="btn" onclick={() => (cmp = null)}>{t('Close')}</button></div>
          {/if}
        </div>
      {/if}
      <!-- Paket R: the Google sign-in of this device -->
      {#if $acctQ}
        <p class="way" data-sync-account>{t('Signed in with Google: {email}', { email: $acctQ.email || '…' })}</p>
        <div class="ich-acts">
          <button type="button" class="btn sm" disabled={busy} onclick={() => leaveAccount(false)}>{t('Sign out of Google')}</button>
          <button type="button" class="btn sm" disabled={busy} onclick={() => leaveAccount(true)}>{t('Remove the Google sign-in')}</button>
        </div>
      {:else}
        {#if SHOW_GOOGLE}
        <p class="small">{t('Sign in with Google too, then the next device needs no code.')} <button type="button" class="linkbtn" disabled={busy || !!$demoQ} onclick={google} data-sync-google>{t('Sign in with Google')}</button></p>
        {/if}
      {/if}
    {/if}
  {/if}
  {#if pairing && !(sync.running && $cfgQ?.on && view !== 'link')}<p class="busyline" role="status" data-sync-busy>{t('Syncing …')}</p>{/if}
  {#if message}<p class="msg" role="status">{message}</p>{/if}
  <!-- Noah 23.11.2026: «ich dachte, dass alles immer 1:1 gespiegelt wird»: what goes to the other device and what stays (sync/geraet.js) -->
  <details class="lost" data-sync-map>
    <KlappZeile>{t('What is synced?')}</KlappZeile>
    <p class="small"><b>{t('Goes to the other device:')}</b> {t('everything you enter or change, such as trips, packing lists, gear, bikes, training, notes, your weekly plan and lists like «What does me good».')}</p>
    <p class="small"><b>{t('Stays on this device:')}</b> {t('how a page looks (language, colour, sort order, filters, what was open last), what this device has already shown or what you dismissed («Not today», tips), things that are running (timer, tour, live ride), keys and accounts (payment, Strava key, push), the Improvement log and the private calendar links.')}</p>
    <p class="small">{t('Both devices change the same list at once: nothing is lost. The entries and ticks of both stay. When both changed the same single entry, the newer change counts and the other version waits for 30 days under «Settled by itself».')}</p>
  </details>
</div>

<style>
  .syncpanel {
    margin-bottom: 4px;
  }
  .sh {
    margin: 0 0 6px;
    font-size: var(--fs-body);
    font-weight: 700;
  }
  .way {
    margin: 10px 0 6px;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .way b {
    color: var(--ink);
  }
  .linkbtn {
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--accent, var(--ink));
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .state {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin: 0 0 10px;
  }
  .st {
    flex: 1;
    min-width: 0;
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: none;
    background: var(--line);
  }
  .dot.ok {
    background: var(--ok);
  }
  .dot.warn {
    background: var(--warn);
  }
  .lost {
    margin: 0 0 12px;
  }
  .lostlist {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .lostlist li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 10px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .lt {
    flex: 1 1 200px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .lt small {
    display: block;
    color: var(--ink-2);
  }
  .kind {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .la {
    display: flex;
    gap: 6px;
  }
  .lab {
    display: block;
    margin: 4px 0;
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .codein {
    width: 100%;
    max-width: 420px;
    min-height: var(--tap);
    margin-bottom: 10px;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-body);
  }
  .code {
    margin: 0 0 10px;
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-body);
    letter-spacing: 0.04em;
    overflow-wrap: break-word;
  }
  .pair {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
    margin-bottom: 8px;
  }
  .qr {
    width: 168px;
    flex: none;
  }
  .pm {
    flex: 1;
    min-width: 220px;
  }
  .steps {
    margin: 0 0 10px;
    padding-left: 20px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .steps li + li {
    margin-top: 4px;
  }
  .confirm {
    margin-bottom: 10px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper-2);
  }
  .confirm p {
    margin: 0 0 10px;
  }
  .small {
    margin: 0 0 8px;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .busyline {
    margin: 10px 0 0;
    color: var(--ink-2);
  }
  .msg {
    margin: 10px 0 0;
    font-weight: 600;
  }
</style>
