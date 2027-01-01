<script>
  /**
   * «Erster Start» (Noah 14.10.2026 decision 5 «passt», 20.10.2026 «2a sofort und wir machen b auch»): a new, empty
   * app asks once. Noah 23.11.2026 «1-5a» (V1): one window, no second and third step. The main button puts the
   * examples in (all interests on), «Start empty» and «I already use the app on another device» are quiet, and
   * «Later» closes it (× / Escape / back do the same); it then rests for three days on this device (Noah «3a» 07.12.2026). The choice of the
   * interests moved to Me › Data and backup › «Adjust the examples»; the short tour is offered on Heute (Neu hier)
   * and in the handbook, not here. Mounted by main.js after the start-up tidy-up, so it only ever sees a finished
   * database. The language can be switched right here (the examples are written in it).
   * «Your data is missing» (Noah «1-4a» 18.12.2026): an empty database on a device that had data before (hadData.js: the browser
   * cleared its storage) does not offer examples first; «Load backup» comes first, the other ways are quiet links.
   * «Das darf nicht wieder passieren» (Noah «1a» 19.12.2026): the second loss took the marks too, and the window looked like a new
   * start. So «Connect with a code» and «Load backup» are the first thing in BOTH variants, also on a device without a mark.
   * «Erster Start, Runde 2» (Noah «1-5a» 01.01.2027, `docs/decisions/erster-start-drei-schritte.md`): the window of a new app has three calm
   * steps. 1 Welcome: the four promises of the guiding sentence and «What brings you here?» (the way back to an old device stays
   * on top, but as one quiet line of links); 2 Home place and name (both free; the place is searched by name, no location is read);
   * 3 Where the data comes from: Strava, Fitbit, a ride file, a backup, then «Start with examples» or «Start empty». A tap on Strava,
   * Fitbit or the ride file starts empty (your own rides fill the app) and goes straight there.
   */
  import { onMount } from 'svelte';
  import { Backpack, Bike, Check, CloudSun, FolderDown, HeartPulse, MapPinHouse, Upload, User, Wrench } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, lang, setLang, locale } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { settling } from '../settled.js';
  import { tidyData } from '../tidy.js';
  import { backClose } from '../ui/backclose.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { isFresh, chooseStart, interestsOfPicks, isSnoozed, laterGet, laterSet } from '../firststart.js';
  import { hadDataGet, hadDataSet, hadDataForget, dataLost } from '../hadData.js';
  import { holdBackupFile } from '../backupHandoff.js';
  import { sayExamples } from './meldung.js';
  import '../bikes/velo-dlg.css';

  let show = $state(false);
  // the database is empty on a device that had data (hadData.js); lostDay: the day of the last start with data
  let lost = $state(false);
  let lostDay = $state('');
  let dialog = $state();
  let busy = $state(false);
  // «Wofür kommst du?» (Noah «4a» 07.12.2026): the three lines are picks, all on at first; at least one stays on
  let picks = $state({ tours: true, tick: true, care: true });
  // the three steps of a new start (the window «Your data is missing» has none)
  let step = $state(1);
  const STEPS = 3;
  // step 2: the home place is searched by name while typing (nothing is saved before «Next»)
  let q = $state('');
  let found = $state([]);
  let picked = $state(null);
  let searching = $state(false);
  let msg = $state('');
  let nameIn = $state('');
  let timer = null;
  const placeKey = (p) => `${p.lat},${p.lon}`;
  const placeName = (p) => (p.detail ? `${p.name}, ${p.detail}` : p.name);
  function typed() {
    picked = null;
    msg = '';
    clearTimeout(timer);
    if (q.trim().length < 2) {
      found = [];
      return;
    }
    timer = setTimeout(search, 450);
  }
  async function search() {
    const asked = q;
    searching = true;
    try {
      const { searchPlace } = await import('../weather.js');
      const list = await searchPlace(asked);
      if (asked !== q) return;
      found = list.slice(0, 4);
      picked = found.length === 1 ? found[0] : null;
      if (!found.length) msg = t('No place found. Try another spelling.');
    } catch (err) {
      found = [];
      msg = err?.outage ? err.message : t('No connection. Place search needs the internet.');
    } finally {
      searching = false;
    }
  }
  // «Next» on step 2: the place and the name are saved (settings, only on this device), the forecast is fetched in the background
  async function savePlace() {
    busy = true;
    try {
      const nm = nameIn.trim();
      if (picked) {
        const { HOME_PLACE } = await import('../know.js');
        await db.settings.put({ key: HOME_PLACE, value: { name: placeName(picked), lat: picked.lat, lon: picked.lon } });
        import('../home-weather.js').then((m) => m.homeForecast(db, { fresh: true })).catch(() => {});
      }
      if (nm) await (await import('../home/hallo-save.js')).saveUserName(nm);
    } catch (err) {
      console.error(err);
    }
    busy = false;
    step = 3;
  }
  const flip = (k) => {
    const next = { ...picks, [k]: !picks[k] };
    if (Object.values(next).some(Boolean)) picks = next;
  };

  onMount(async () => {
    const fresh = await isFresh(db);
    if (!fresh) {
      hadDataSet(localDay()); // a start with data: remember it, next to the database (hadData.js)
      return;
    }
    const had = hadDataGet();
    lost = dataLost({ fresh, had });
    lostDay = had ?? '';
    // «Später» rests for three days (Noah «3a» 07.12.2026); when data is missing only until tomorrow, it must not be forgotten
    show = !isSnoozed(localDay(), laterGet(), lost ? 1 : undefined);
  });
  const dayText = (day) => (day ? new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long' }) : '');
  let answered = false;
  // closed without an answer («Later», ×, Escape, back): it rests for three days
  function closed() {
    show = false;
    if (answered) return;
    laterSet(localDay());
  }
  $effect(() => {
    if (show && dialog && !dialog.open) dialog.showModal();
  });

  async function choose(choice, goto = null) {
    busy = true;
    answered = true;
    let done = null;
    try {
      await settling(async () => {
        done = await chooseStart(db, choice, localDay(), interestsOfPicks(picks));
        if (choice === 'examples') await tidyData(db);
      });
      hadDataSet(localDay());
      dialog?.close();
      busy = false;
      if (goto) location.hash = goto;
      else if (choice === 'examples') sayExamples(done);
      else offerDone(t('Empty start: everything you add is your own.'), null, 8000);
    } catch (err) {
      console.error(err);
      answered = false;
      busy = false;
      offerDone(t("That didn't work. Nothing was changed. Try again."));
    }
  }
  // «Ich habe die App schon auf einem anderen Gerät» (Noah 22.11.2026 «2a», a phone that started empty): the window closes and the
  // pairing window of Me › Data and backup opens on «I have a code»; nothing is chosen here, so the data comes from the other device
  function connect() {
    dialog?.close();
    location.hash = '#/me/data?verbinden=1';
  }
  // «Load backup» (data missing): the file is picked right here, Me › Data and backup reads it and shows what is in it first
  // (backupHandoff.js); nothing is replaced before the tap there.
  function pickBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    answered = true;
    holdBackupFile(file);
    dialog?.close();
    if (location.hash.startsWith('#/me/data')) window.dispatchEvent(new Event('pg-backup-handoff'));
    else location.hash = '#/me/data';
  }
  // «Start new instead»: this device starts new on purpose; the usual window with the examples follows
  function startNew() {
    hadDataForget();
    lost = false;
  }
</script>

<!-- the two ways back to the data, first in both variants: the code of the other device (the whole data comes over) or a backup file.
     After a data loss they are two big buttons; in the window of a new app one quiet line (Noah «3a» 01.01.2027). -->
{#snippet ways(isLost)}
  {#if isLost}
    <div class="ways" data-ways>
      <button type="button" class="btn big hi" disabled={busy} onclick={connect} data-choice="connect">{t('Connect with a code')}</button>
      <label class="btn big" data-choice="load">{t('Load backup')}<input type="file" hidden onchange={pickBackup} data-lost-file /></label>
      <p class="hint">{t('With the code the whole data comes over from your other device. With a backup file you see what is in it before anything is replaced.')}</p>
    </div>
  {:else}
    <p class="ways-line" data-ways>
      <span>{t('Already have data?')}</span>
      <button type="button" class="lnk" disabled={busy} onclick={connect} data-choice="connect">{t('Connect with a code')}</button>
      <span aria-hidden="true">·</span>
      <label class="lnk" data-choice="load">{t('Load backup')}<input type="file" hidden onchange={pickBackup} data-lost-file /></label>
    </p>
  {/if}
{/snippet}

{#snippet dots(n)}
  <span class="dots" data-step={n}><span class="dd" aria-hidden="true">{#each [1, 2, 3] as i (i)}<i class:on={i <= n}></i>{/each}</span><span>{t('Step {n} of {m}', { n, m: STEPS })}</span></span>
{/snippet}

{#if show}
  <dialog class="sheet vdlg firststart" bind:this={dialog} use:backClose onclose={closed} aria-labelledby="fs-h" data-testid="first-start">
    {#if lost}
      <div class="vd-head">
        <div class="vd-t">
          <h2 id="fs-h">{t('Your data is missing on this device')}</h2>
        </div>
        <div class="lang" role="group" aria-label={t('Language')}>
          <button type="button" aria-pressed={lang.v === 'de'} onclick={() => setLang('de')} data-lang="de" lang="de">DE</button>
          <button type="button" aria-pressed={lang.v === 'en'} onclick={() => setLang('en')} data-lang="en" lang="en">EN</button>
        </div>
      </div>
      <p class="lead" data-lost>{t('This device had data before, last seen on {date}. The browser has probably cleared it; no update of the app did this. Your data is safe in your last backup file.', { date: dayText(lostDay) })}</p>
      {@render ways(true)}
      <div class="fs-foot">
        <button type="button" class="lnk" disabled={busy} onclick={startNew} data-choice="new">{t('Start new instead')}</button>
        <button type="button" class="lnk" disabled={busy} onclick={() => dialog?.close()} data-choice="later">{t('Later|start')}</button>
      </div>
    {:else if step === 1}
      <div class="vd-head">
        <div class="vd-t">
          {@render dots(1)}
          <h2 id="fs-h">{t('Welcome to the Pack Generator')}</h2>
        </div>
        <div class="lang" role="group" aria-label={t('Language')}>
          <button type="button" aria-pressed={lang.v === 'de'} onclick={() => setLang('de')} data-lang="de" lang="de">DE</button>
          <button type="button" aria-pressed={lang.v === 'en'} onclick={() => setLang('en')} data-lang="en" lang="en">EN</button>
        </div>
      </div>
      {@render ways(false)}
      <!-- Leitsatz (Noah «1a 2a» 08.12.2026) and the four promises of it (Noah «1a» 01.01.2027): what the app does, each with its first step later -->
      <p class="lead" data-leitsatz>{t('No more forgotten rain jackets and empty batteries. Here is what the app does for you:')}</p>
      <ul class="prom" data-promises>
        <li><span class="ic"><CloudSun size={18} aria-hidden="true" /></span><div><b>{t('It knows where you ride')}</b><span class="s">{t('Weather, light and route for your trips')}</span></div></li>
        <li><span class="ic"><Backpack size={18} aria-hidden="true" /></span><div><b>{t('It packs with you')}</b><span class="s">{t('Packing list from trip and gear, with weight')}</span></div></li>
        <li><span class="ic"><Wrench size={18} aria-hidden="true" /></span><div><b>{t('It remembers when your chain wants oil')}</b><span class="s">{t('Kilometres and care of every bike')}</span></div></li>
        <li><span class="ic"><HeartPulse size={18} aria-hidden="true" /></span><div><b>{t('It gets to know you')}</b><span class="s">{t('From rides, sleep and your answers. Everything stays on this device.')}</span></div></li>
      </ul>
      <div class="can" role="group" aria-labelledby="fs-pick">
        <b id="fs-pick">{t('What brings you here? Tap what fits:')}</b>
        <ul>
          <li><button type="button" class="pick" aria-pressed={picks.tours} onclick={() => flip('tours')} data-pick="tours"><span class="box" aria-hidden="true">{#if picks.tours}<Check size={14} />{/if}</span><Bike size={16} aria-hidden="true" />{t('Plan and pack trips')}</button></li>
          <li><button type="button" class="pick" aria-pressed={picks.tick} onclick={() => flip('tick')} data-pick="tick"><span class="box" aria-hidden="true">{#if picks.tick}<Check size={14} />{/if}</span><Check size={16} aria-hidden="true" />{t('Tick off every day')}</button></li>
          <li><button type="button" class="pick" aria-pressed={picks.care} onclick={() => flip('care')} data-pick="care"><span class="box" aria-hidden="true">{#if picks.care}<Check size={14} />{/if}</span><Wrench size={16} aria-hidden="true" />{t('Look after bike and gear')}</button></li>
        </ul>
      </div>
      <button type="button" class="btn hi big" disabled={busy} onclick={() => (step = 2)} data-step-next="2">{t('Next|start')}</button>
      <div class="fs-foot">
        <button type="button" class="lnk" disabled={busy} onclick={() => dialog?.close()} data-choice="later">{t('Later|start')}</button>
      </div>
    {:else if step === 2}
      <div class="vd-head">
        <div class="vd-t">
          {@render dots(2)}
          <h2 id="fs-h">{t('Where do you live?')}</h2>
        </div>
      </div>
      <p class="lead">{t('For the weather, the daylight and «What should I wear?». Only the place, no location is read.')}</p>
      <label class="f" for="fs-place"><span>{t('Home place, e.g. Aarau')}</span></label>
      <div class="fld"><MapPinHouse size={18} aria-hidden="true" /><input id="fs-place" type="text" autocomplete="off" bind:value={q} oninput={typed} data-place-input /></div>
      {#if found.length}
        <div class="sug" role="group" aria-label={t('Places found')}>
          {#each found as p (placeKey(p))}
            <button type="button" class="chip" aria-pressed={!!picked && placeKey(picked) === placeKey(p)} onclick={() => (picked = p)} data-place-hit>{placeName(p)}</button>
          {/each}
        </div>
      {:else if searching}<p class="hint left" role="status">{t('Searching …')}</p>{/if}
      {#if msg}<p class="hint left" role="alert">{msg}</p>{/if}
      <label class="f" for="fs-name"><span>{t('What should the app call you? (free)')}</span></label>
      <div class="fld"><User size={18} aria-hidden="true" /><input id="fs-name" type="text" autocomplete="given-name" maxlength="40" bind:value={nameIn} placeholder={t('Your first name')} data-name-input /></div>
      <button type="button" class="btn hi big" disabled={busy} onclick={savePlace} data-step-next="3">{t('Next|start')}</button>
      <p class="hint">{t('Both stay on this device. You can change them any time under Me.')}</p>
      <div class="fs-foot">
        <button type="button" class="lnk" disabled={busy} onclick={() => (step = 1)} data-step-back>{t('Back')}</button>
        <button type="button" class="lnk" disabled={busy} onclick={() => (step = 3)} data-step-skip>{t('Skip')}</button>
      </div>
    {:else}
      <div class="vd-head">
        <div class="vd-t">
          {@render dots(3)}
          <h2 id="fs-h">{t('Where does your data come from?')}</h2>
        </div>
      </div>
      <p class="lead">{t('The more the app knows about your rides and nights, the better its suggestions fit. All of it is free.')}</p>
      <ul class="conn" data-connections>
        <li><span class="ic"><Bike size={18} aria-hidden="true" /></span><div class="tx"><b>{t('Strava')}</b><span>{t('Rides and kilometres for bike care')}</span></div><button type="button" class="go" disabled={busy} onclick={() => choose('empty', '#/bikes?tab=care&view=strava')} data-connect="strava">{t('Connect|start')}</button></li>
        <li><span class="ic"><HeartPulse size={18} aria-hidden="true" /></span><div class="tx"><b>{t('Fitbit')}</b><span>{t('Sleep, resting pulse and active zones')}</span></div><button type="button" class="go" disabled={busy} onclick={() => choose('empty', '#/me/fitbit')} data-connect="fitbit">{t('Connect|start')}</button></li>
        <li><span class="ic"><Upload size={18} aria-hidden="true" /></span><div class="tx"><b>{t('Ride file')}</b><span>{t('GPX or FIT, from Garmin and others')}</span></div><button type="button" class="go" disabled={busy} onclick={() => choose('empty', '#/debrief/ride')} data-connect="file">{t('Choose')}</button></li>
        <li><span class="ic"><FolderDown size={18} aria-hidden="true" /></span><div class="tx"><b>{t('Backup|start')}</b><span>{t('Used the app before? Get everything back.')}</span></div><label class="go" data-connect="backup">{t('Load|start')}<input type="file" hidden onchange={pickBackup} /></label></li>
      </ul>
      <p class="hint left">{t('Connecting starts empty: your own rides fill the app.')}</p>
      <button type="button" class="btn hi big" disabled={busy} onclick={() => choose('examples')} data-choice="examples">{t('Go, start with examples')}</button>
      <p class="hint">{t('Made-up examples for what you picked. You can change or delete all of it.')}</p>
      <button type="button" class="btn big" disabled={busy} onclick={() => choose('empty')} data-choice="empty">{t('Start empty|first')}</button>
      <div class="fs-foot">
        <button type="button" class="lnk" disabled={busy} onclick={() => (step = 2)} data-step-back>{t('Back')}</button>
        <button type="button" class="lnk" disabled={busy} onclick={() => dialog?.close()} data-choice="later">{t('Later|start')}</button>
      </div>
    {/if}
  </dialog>
{/if}

<style>
  .lead {
    margin: 0 0 12px;
    color: var(--ink-2);
  }
  .can {
    margin: 0 0 14px;
    padding: 12px 14px;
    border: 1px solid var(--line-strong);
    border-radius: 14px;
    background: var(--hi-soft, var(--paper));
  }
  .can ul {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .pick {
    display: flex;
    gap: 8px;
    align-items: center;
    width: 100%;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .box {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border: 2px solid var(--hi);
    border-radius: var(--r-2);
  }
  .pick[aria-pressed='true'] .box {
    background: var(--hi);
    color: var(--hi-ink);
  }
  .big {
    width: 100%;
    justify-content: center;
    min-height: var(--tap-m);
  }
  .ways {
    display: grid;
    gap: 8px;
    margin: 0 0 14px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--line);
  }
  .ways .hint {
    margin: 0;
  }
  .hint {
    margin: 6px 0 12px;
    text-align: center;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fs-foot {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin-top: 14px;
  }
  .lnk {
    background: none;
    border: 0;
    padding: 4px 0;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink);
    text-decoration: underline;
    text-align: left;
    cursor: pointer;
  }
  .lnk:last-child {
    text-align: right;
    flex: none;
  }
  .lang {
    display: flex;
    flex: none;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    overflow: hidden;
  }
  .lang button {
    border: 0;
    background: none;
    font: inherit;
    font-size: var(--fs-small);
    font-weight: 600;
    padding: 6px 10px;
    color: var(--ink-2);
    cursor: pointer;
  }
  .lang [aria-pressed='true'] {
    background: var(--hi);
    color: var(--hi-ink);
  }
  .ways-line {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 8px;
    margin: 0 0 10px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ways-line .lnk {
    padding: 4px 0;
    cursor: pointer;
  }
  .dots {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 2px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .dd {
    display: inline-flex;
    gap: 6px;
  }
  .dd i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--line-strong);
  }
  .dd i.on {
    background: var(--hi);
  }
  .prom {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .prom li,
  .conn li {
    display: flex;
    gap: 10px;
    align-items: flex-start;
  }
  .prom b {
    display: block;
    line-height: 1.25;
  }
  .prom .s,
  .conn .tx span {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.3;
  }
  .ic {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: var(--r-ctl);
    background: var(--hi-soft, var(--paper));
    color: var(--hi);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .f {
    display: block;
    margin: 0 0 4px;
    font-weight: 600;
  }
  .fld {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap-m);
    margin: 0 0 10px;
    padding: 0 12px;
    border: 1px solid var(--line-strong);
    border-radius: 12px;
    background: var(--paper);
    color: var(--ink-2);
  }
  .fld input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: none;
    font: inherit;
    color: var(--ink);
  }
  .sug {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 10px;
  }
  .chip {
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    padding: 6px 12px;
    min-height: var(--tap);
    background: none;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .conn {
    list-style: none;
    margin: 0 0 8px;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .conn li {
    align-items: center;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .conn .tx {
    flex: 1;
    min-width: 0;
  }
  .conn .tx b {
    display: block;
    line-height: 1.2;
  }
  .go {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    font: inherit;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink);
    cursor: pointer;
  }
  .hint.left {
    text-align: left;
    margin: 0 0 10px;
  }
</style>
