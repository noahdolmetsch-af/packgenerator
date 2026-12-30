<script>
  /**
   * «Eigene Audios» on the meditation page (Noah 05.12.2026 «4a», answers «1a 2a 3a», docs/decisions/meditation-audio.md):
   * the user's own audio files, a card right under «Playlist». Pick a file from the phone, give it a name; it stays on
   * this device (own store, not in the backup, not in the sync) and plays offline. «Start with audio» runs the timer
   * along (the session counts as meditation, kind «Guided», no start gong, soft end gong); a file shorter than the
   * time is followed by silence until the end (no repeat). Rename, remove with Undo. A name that came from another
   * device without its file says so and offers to choose the file again.
   * Rules: src/lib/medaudio.js, files: medaudiostore.js, player: ownaudio.svelte.js. The sizes are 100 MB per file; from 300 MB together a hint.
   */
  import { Play, Pause, Square, FileAudio } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerRename, offerDone, UNDO_MS } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { beginMed } from '../flow/hobby/medstart.js';
  import { togglePause, clockState } from '../flow/ui.svelte.js';
  import { askKeep } from '../storagekeep.js';
  import { AUDIO_KEY, GUIDED_ART, MAX_FILE, audiosOf, curAudio, checkFile, newAudio, addAudio, pickAudio, renameAudio, refileAudio, removeAudio, restoreAudio, totalBytes, isMuch, sizeText } from '../medaudio.js';
  import { putFile, getFile, delFile } from '../medaudiostore.js';
  import { own, startOwn, pauseOwn, resumeOwn, stopOwn } from './ownaudio.svelte.js';
  import { t } from '../i18n.svelte.js';

  // flat: a part of the card «Klang und Audio» (Meditation page), no card of its own
  let { flat = false, data, actId = 'meditation', minutes = 20 } = $props();

  const setQ = liveQuery(() => db.settings.get(AUDIO_KEY));
  const store = $derived(audiosOf($setQ?.value));
  const cur = $derived(curAudio($setQ?.value));
  const much = $derived(isMuch($setQ?.value));

  const save = (v) => putSetting(db, AUDIO_KEY, v);
  const fresh = async () => audiosOf((await db.settings.get(AUDIO_KEY))?.value);

  let input = $state(null);
  let renaming = $state(false);
  let msg = $state('');
  // the file of the chosen audio, loaded before the tap so the tap can start the sound at once (the browser's rule)
  let blob = $state(null);
  let file = $state('loading'); // 'loading' | 'ready' | 'missing'
  let refileId = null; // set: the next chosen file replaces the missing one of this entry
  const pending = new Map(); // id → timer that deletes the file after the Undo time

  $effect(() => {
    const id = cur?.id ?? null;
    blob = null;
    if (!id) {
      file = 'loading';
      return;
    }
    file = 'loading';
    let alive = true;
    getFile(id)
      .then((b) => {
        if (!alive) return;
        blob = b;
        file = b ? 'ready' : 'missing';
      })
      .catch(() => {
        if (alive) file = 'missing';
      });
    return () => {
      alive = false;
    };
  });

  const pick = (id) => save(pickAudio(store, id));
  const choose = (forId = null) => {
    refileId = forId;
    msg = '';
    if (input) {
      input.value = '';
      input.click();
    }
  };

  async function onFile(e) {
    const f = e.currentTarget.files?.[0];
    const forId = refileId;
    refileId = null;
    if (!f) return;
    const ok = checkFile(f);
    if (!ok.ok) {
      msg = ok.why === 'big' ? t('This file is bigger than {size}.', { size: sizeText(MAX_FILE) }) : t('That is not an audio file (MP3, M4A, OGG or WAV).');
      return;
    }
    const a = forId ? store.items.find((x) => x.id === forId) : newAudio({ name: f.name, size: f.size, type: f.type });
    if (!a) return;
    try {
      await putFile(a.id, f);
    } catch (err) {
      msg = err?.name === 'QuotaExceededError' ? t('There is not enough room on this device.') : t('This file could not be read.');
      return;
    }
    msg = '';
    if (forId) await save(refileAudio(await fresh(), forId, { size: f.size, type: f.type }));
    else await save(addAudio(await fresh(), a, t('Audio')));
    askKeep(); // from this tap: the browser keeps the files for good, also when the phone runs low on space
  }

  async function rename(name) {
    const was = cur.title;
    const id = cur.id;
    await save(renameAudio(store, id, name));
    offerRename(name.trim(), async () => save(renameAudio(await fresh(), id, was)));
  }
  async function remove() {
    const a = cur;
    const at = store.items.findIndex((x) => x.id === a.id);
    if (own.on && own.title === a.title) stopOwn(0);
    await save(removeAudio(store, a.id));
    // the file stays for the time of the Undo, then it goes (no room kept for a removed audio)
    pending.set(a.id, setTimeout(() => delFile(a.id).catch(() => {}).finally(() => pending.delete(a.id)), UNDO_MS + 1500));
    offerDone(t('«{name}» removed.', { name: a.title }), async () => {
      clearTimeout(pending.get(a.id));
      pending.delete(a.id);
      await save(restoreAudio(await fresh(), a, at));
    });
  }

  /** The session: the timer runs along, the audio starts with the tap (no start gong: the audio begins in peace). */
  function startWith(min) {
    if (!cur || !blob) return;
    const started = beginMed(actId, data, { minutes: min, bowl: { mode: 'none', start: false }, sound: 'bell', endSound: 'bell', art: GUIDED_ART, name: cur.title });
    if (started) startOwn(blob, { title: cur.title, session: true, toggle: togglePause });
  }
  const justPlay = () => cur && blob && startOwn(blob, { title: cur.title });
  const sessionRuns = $derived(!!clockState.tm);
</script>

<section class="{flat ? 'flat' : 'surf pad'} au" class:slim={!store.items.length} aria-labelledby="m-au" data-audio-card>
  <input bind:this={input} type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac" hidden onchange={onFile} data-audio-file />
  {#if !store.items.length}
    <!-- empty: one short row that says why and what to do (Fertig-Regel 4) -->
    <div class="srow">
      <div class="st">
        <svelte:element this={flat ? 'h3' : 'h2'} id="m-au" class="h2">{t('Own audios')}</svelte:element>
        <p class="hint" data-empty>{t('No own audio yet. A file from your phone plays here, also offline.')}</p>
      </div>
      <button type="button" class="btn" onclick={() => choose()} data-audio-first>{t('+ Audio')}</button>
    </div>
  {:else}
    <div class="hl"><svelte:element this={flat ? 'h3' : 'h2'} id="m-au" class="h2">{t('Own audios')}</svelte:element>{#if cur}<ItemMenu name={cur.title} verbs={{ rename: () => (renaming = true), remove }} />{/if}</div>
    <div class="chips" role="group" aria-label={t('Your audios')}>
      {#each store.items as x (x.id)}
        <button type="button" class="chip" class:on={x.id === store.cur} aria-pressed={x.id === store.cur} onclick={() => pick(x.id)} data-audio={x.id}>{x.title}</button>
      {/each}
      <button type="button" class="chip new" onclick={() => choose()} data-audio-add>{t('+ Audio')}</button>
    </div>

    {#if cur}
      {#if file === 'missing'}
        <div class="miss" data-audio-missing>
          <p>{t('The file of «{name}» is not on this device. Audio files are not in the backup; choose the file again.', { name: cur.title })}</p>
          <button type="button" class="btn hi" onclick={() => choose(cur.id)} data-audio-refile><FileAudio size={16} aria-hidden="true" />{t('Choose the file again')}</button>
        </div>
      {:else}
        <button type="button" class="btn go" disabled={file !== 'ready' || sessionRuns} onclick={() => startWith(minutes)} data-audio-start>
          <Play size={24} aria-hidden="true" />{t('Start with audio · {n} min', { n: minutes })}
        </button>
        <div class="two">
          {#if own.on && !own.session}
            <button type="button" class="btn" onclick={() => (own.paused ? resumeOwn() : pauseOwn())} data-audio-pause>
              {#if own.paused}<Play size={16} aria-hidden="true" />{t('Go on')}{:else}<Pause size={16} aria-hidden="true" />{t('Pause')}{/if}
            </button>
            <button type="button" class="btn" onclick={() => stopOwn(0)} data-audio-stop><Square size={16} aria-hidden="true" />{t('Stop the audio')}</button>
          {:else}
            <button type="button" class="btn" disabled={file !== 'ready' || sessionRuns} onclick={justPlay} data-audio-play><Play size={16} aria-hidden="true" />{t('Just play')}</button>
          {/if}
        </div>
        {#if own.on}<p class="now" role="status" data-audio-now data-paused={own.paused ? 'yes' : 'no'}>{t('Playing: {name}', { name: own.title })}</p>{/if}
        {#if own.failed}<p class="bad" role="alert">{t('This file could not be played.')}</p>{/if}
      {/if}
      <p class="hint" data-audio-note>{t('The file stays on this phone and plays offline; it is not in the backup. With the screen locked it should go on, and the lock screen shows Pause. When the file is over, it is quiet until the end gong.')}</p>
      <p class="hint" data-audio-size>{t('Takes {size} on this device.', { size: sizeText(cur.size) })}</p>
    {/if}
    {#if much}<p class="hint warn" data-audio-much>{t('Your audios take {size} together. That is a lot for a phone; remove the ones you do not need.', { size: sizeText(totalBytes($setQ?.value)) })}</p>{/if}
  {/if}
  {#if msg}<p class="bad" role="alert" data-audio-msg>{msg}</p>{/if}
</section>

{#if renaming && cur}<RenameSheet kicker={t('Audio')} title={t('Rename audio')} value={cur.title} max={60} onsave={rename} onclose={() => (renaming = false)} />{/if}

<style>
  .pad {
    padding: 16px 18px;
    min-width: 0;
  }
  .hl {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }
  .slim:not(.flat) {
    padding-top: 10px;
    padding-bottom: 10px;
  }
  /* «+ Audio» stays one line (Impeccable Meditation 29.12.2026, F9) */
  .srow .btn {
    flex: none;
    white-space: nowrap;
  }
  .srow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .st .hint {
    margin: 0;
  }
  .h2 {
    margin: 0;
    font: 700 var(--fs-sub)/1.2 var(--font-brand);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    max-width: 100%;
    padding: 0 16px;
    border: 1.5px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-body)/1.2 var(--font-body);
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .chip.on {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }
  .chip.new {
    border-style: dashed;
    color: var(--ink-2);
    font-weight: 500;
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .hint.warn {
    color: var(--ink);
  }
  .now {
    margin: 10px 0 0;
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .bad {
    margin: 8px 0 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .miss p {
    margin: 0 0 10px;
    font-size: var(--fs-body);
    line-height: 1.5;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 8px 0 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: 600 var(--fs-small)/1.2 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .go {
    width: 100%;
    min-height: calc(var(--tap-m) + 16px);
    gap: 10px;
    border-radius: var(--r-4);
    font: 700 var(--fs-sub)/1.2 var(--font-body);
  }
  .two {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .two .btn {
    flex: 1 1 0;
    padding-inline: 10px;
    white-space: nowrap;
  }
</style>
