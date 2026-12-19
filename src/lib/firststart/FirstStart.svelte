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
   */
  import { onMount } from 'svelte';
  import { Bike, Check, Wrench } from '@lucide/svelte';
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

  async function choose(choice) {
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
      if (choice === 'examples') sayExamples(done);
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

<!-- the two ways back to the data, first in both variants: the code of the other device (the whole data comes over) or a backup file -->
{#snippet ways(isLost)}
  <div class="ways" data-ways>
    {#if !isLost}<b class="wt">{t('I already use the app on another device')}</b>{/if}
    <button type="button" class="btn big" class:hi={isLost} disabled={busy} onclick={connect} data-choice="connect">{t('Connect with a code')}</button>
    <label class="btn big" data-choice="load">{t('Load backup')}<input type="file" hidden onchange={pickBackup} data-lost-file /></label>
    {#if isLost}<p class="hint">{t('With the code the whole data comes over from your other device. With a backup file you see what is in it before anything is replaced.')}</p>{/if}
  </div>
{/snippet}

{#if show}
  <dialog class="sheet vdlg firststart" bind:this={dialog} use:backClose onclose={closed} aria-labelledby="fs-h" data-testid="first-start">
    <div class="vd-head">
      <div class="vd-t">
        <h2 id="fs-h">{lost ? t('Your data is missing on this device') : t('Welcome to the Pack Generator')}</h2>
      </div>
      <div class="lang" role="group" aria-label={t('Language')}>
        <button type="button" aria-pressed={lang.v === 'de'} onclick={() => setLang('de')} data-lang="de" lang="de">DE</button>
        <button type="button" aria-pressed={lang.v === 'en'} onclick={() => setLang('en')} data-lang="en" lang="en">EN</button>
      </div>
    </div>
    {#if lost}
      <p class="lead" data-lost>{t('This device had data before, last seen on {date}. The browser has probably cleared it; no update of the app did this. Your data is safe in your last backup file.', { date: dayText(lostDay) })}</p>
      {@render ways(true)}
      <div class="fs-foot">
        <button type="button" class="lnk" disabled={busy} onclick={startNew} data-choice="new">{t('Start new instead')}</button>
        <button type="button" class="lnk" disabled={busy} onclick={() => dialog?.close()} data-choice="later">{t('Later|start')}</button>
      </div>
    {:else}
    <!-- Leitsatz (Noah «1a 2a» 08.12.2026): the guiding sentence of the app, shortened here; the full text stands at the end of Ich -->
    <p class="lead" data-leitsatz>{t('No more forgotten rain jackets and empty batteries. The Packgenerator knows where you ride and when your chain wants oil. Everything stays with you.')}</p>
    {@render ways(false)}
    <div class="can" role="group" aria-labelledby="fs-pick">
      <b id="fs-pick">{t('What brings you here? Tap what fits:')}</b>
      <ul>
        <li><button type="button" class="pick" aria-pressed={picks.tours} onclick={() => flip('tours')} data-pick="tours"><span class="box" aria-hidden="true">{#if picks.tours}<Check size={14} />{/if}</span><Bike size={16} aria-hidden="true" />{t('Plan and pack trips')}</button></li>
        <li><button type="button" class="pick" aria-pressed={picks.tick} onclick={() => flip('tick')} data-pick="tick"><span class="box" aria-hidden="true">{#if picks.tick}<Check size={14} />{/if}</span><Check size={16} aria-hidden="true" />{t('Tick off every day')}</button></li>
        <li><button type="button" class="pick" aria-pressed={picks.care} onclick={() => flip('care')} data-pick="care"><span class="box" aria-hidden="true">{#if picks.care}<Check size={14} />{/if}</span><Wrench size={16} aria-hidden="true" />{t('Look after bike and gear')}</button></li>
      </ul>
    </div>
    <button type="button" class="btn hi big" disabled={busy} onclick={() => choose('examples')} data-choice="examples">{t('Go, start with examples')}</button>
    <p class="hint">{t('Made-up examples for what you picked. You can change or delete all of it.')}</p>
    <button type="button" class="btn big" disabled={busy} onclick={() => choose('empty')} data-choice="empty">{t('Start empty|first')}</button>
    <div class="fs-foot">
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
</style>
