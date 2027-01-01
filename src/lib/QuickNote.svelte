<script>
  import { activeBikes } from './bikeretire.js';
  import { Check } from '@lucide/svelte';
  import { backClose } from './ui/backclose.js';
  /**
   * Quick note (v0.19.3, Noah 4.10.2026, answers 1a-3a). Since v0.19.6 (answer 4a) it opens from
   * "New" in the top bar (phone: the + in the bottom bar); the Inbox count sits in the top bar. Write down a
   * problem or an idea in a few seconds, with a photo if you like; the app adds the date, the page,
   * the next trip and the bike. Sort it later on the Inbox page (#/inbox).
   */
  import { liveQuery } from 'dexie';
  import { db } from './db.js';
  import { newNote, guessBike, PAGE_NAMES, rideContext, sortNote, nextNumber } from './notes.js';
  import { localDay } from './localday.js';
  import { isErrorReport } from './errorreport.js';
  import { autoKeep, leaveWindow } from './drafts.js';
  import { bareLabel } from './barelabel.js';
  import { nextTrip } from './debrief.js';
  import { sortBikes } from './bikes.js';
  import { shrinkImage } from './photo.js';
  import PhotoPick from './ui/PhotoPick.svelte';
  import { t } from './i18n.svelte.js';
  import SpeakButton from './ui/SpeakButton.svelte';
  import { appendSpoken } from './speak.js';
  import { flushDictation } from './dictation.svelte.js';
  import InputBar from './eingabe/InputBar.svelte'; // «Eingaben überall» (Noah 26.10.2026): voice note, file, place, templates
  import { cleanInputs, hasInputs } from './eingabe/inputs.js';

  // v0.25.1 (Noah 3a): prefillBike = "Note on a bike" from Today, the bike already chosen.
  let { page = 'home', open = $bindable(false), prefill = '', prefillBike = null } = $props();

  const openQ = liveQuery(() => db.notes.where('status').equals('open').count());
  const tripsQ = liveQuery(() => db.trips.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const bikes = $derived(sortBikes(activeBikes($bikesQ ?? [])));
  // v0.26.1 (AP20, Noah 19a): while a trip runs, the note belongs to that trip and its day (and
  // stays in the Inbox); the debrief shows it under "Notes on the way".
  const riding = $derived(rideContext($tripsQ ?? [], localDay()));
  const trip = $derived(($tripsQ ?? []).find((x) => x.id === riding?.tripId) ?? nextTrip($tripsQ ?? []));

  let dialog = $state();
  let text = $state('');
  let photo = $state(null);
  let inputs = $state(null);
  let bikeId = $state(null); // null: the app's guess
  // v0.38.0 (Noah 8a): two starts, "What was missing" and "This is broken". Broken with a bike: the
  // note also becomes an open repair in Bike care (the same as "Repair" in the Inbox, notes.js).
  // Idee 54 (Touren b): a third start «Später prüfen»; the note keeps the tour day like every note on the way.
  let kind = $state(null); // null | 'missing' | 'broken' | 'later'
  const START = { missing: 'What was missing|note', broken: 'This is broken', later: 'Check later' };
  function start(k) {
    const prev = kind ? `${t(START[kind])}: ` : '';
    kind = kind === k ? null : k;
    const rest = prev && text.startsWith(prev) ? text.slice(prev.length) : text;
    text = kind ? `${t(START[kind])}: ${rest}` : rest;
  }
  let reading = $state(false);
  let msg = $state('');
  let saved = $state('');
  const guess = $derived(guessBike(text, bikes, trip?.bikeId ?? null));
  const bike = $derived(bikeId ?? guess);

  $effect(() => {
    if (open && dialog && !dialog.open) {
      if (prefill) text = prefill;
      if (prefillBike) bikeId = prefillBike;
      dialog.showModal();
    }
  });

  async function addPhoto(file) {
    reading = true;
    msg = '';
    try {
      photo = await shrinkImage(file, 1200, 0.8);
    } catch (err) {
      msg = err.message || t('This photo could not be read.');
    } finally {
      reading = false;
    }
  }

  /*
   * v0.35.0 (AP29, Noah 4b + 5a): nothing typed is lost. The note is saved as soon as it has text
   * (or a photo) and every further key updates it; closing keeps it. "Discard" takes it back.
   */
  let autoId = $state(null);
  let autoAt = null;
  let ended = false;
  let autoTimer;
  let autoBusy = Promise.resolve();
  /** The note as it is now; its id and time are fixed by the first save. */
  function record() {
    autoId ??= `note-${Date.now().toString(36)}`;
    autoAt ??= new Date().toISOString();
    const extra = cleanInputs($state.snapshot(inputs));
    const n = newNote({ text: text.trim() || (photo ? t('Photo') : extra?.voices ? t('Voice note') : extra?.files ? extra.files[0].name : t('Photo')), photo: $state.snapshot(photo), page, tripId: trip?.id ?? null, bikeId: bike, day: riding?.day ?? null }, { id: autoId, now: autoAt });
    return extra ? { ...n, inputs: extra } : n;
  }
  // a start like «Workshop receipt: » alone is no text: it is neither saved by itself nor by «Save» (without photo)
  const written = () => (bareLabel(text) ? '' : text.trim());
  const typed = () => autoKeep({ name: written() || (photo ? 'photo' : hasInputs(inputs) ? 'inputs' : '') });
  /** Saves r (default: the note now) after the saves before it. */
  function autoSave(r = null) {
    if (!r && (ended || !typed())) return autoBusy;
    const rec = r ?? record();
    autoBusy = autoBusy.then(() => db.notes.put(rec));
    return autoBusy;
  }
  $effect(() => {
    if (!open) return;
    void [text, photo, bikeId, inputs];
    if (!typed()) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => autoSave(), 400);
    return () => clearTimeout(autoTimer);
  });
  const savedText = () => (riding ? t('Saved in the Inbox and on {trip}.', { trip: trip?.title ?? '' }) : t('Saved in the Inbox.'));
  function showSaved(text = savedText()) {
    saved = text;
    setTimeout(() => (saved = ''), 3000);
  }

  async function save(event) {
    event.preventDefault();
    await flushDictation(); // a running microphone ends first: what was said is in the field
    if (!written() && !photo && !hasInputs(inputs)) return (msg = t('Write a few words or add a photo.'));
    clearTimeout(autoTimer);
    const r = record();
    ended = true;
    if (kind === 'broken' && bike && !isErrorReport(r.text)) {
      // the note is sorted as a repair of that bike at once (it stays in "All notes")
      await autoBusy;
      const bikeName = bikes.find((b) => b.id === bike)?.name ?? '';
      await db.transaction('rw', db.notes, db.maintenance, async () => {
        const out = sortNote(r, 'repair', { bikeId: bike, ids: { task: nextNumber(await db.maintenance.toArray()) }, now: new Date().toISOString(), bikeName });
        await db.maintenance.put(out.repair);
        await db.notes.put(out.note);
      });
      showSaved(t('Saved in Bike care as an open repair.'));
      dialog.close();
      return;
    }
    await autoSave(r);
    showSaved();
    dialog.close();
  }
  async function discard() {
    ended = true;
    clearTimeout(autoTimer);
    const id = autoId;
    await autoBusy;
    if (id) await db.notes.delete(id);
    dialog.close();
  }

  // Closing (Escape, the Inbox link) keeps what was typed.
  function closed() {
    clearTimeout(autoTimer);
    if (!ended && leaveWindow('close', { made: !!autoId, typed: typed() }) === 'keep') {
      if (typed()) {
        const r = record();
        const note = savedText();
        autoSave(r).then(() => showSaved(note));
      } else {
        // everything erased again: the note made here goes too
        const id = autoId;
        autoBusy = autoBusy.then(() => db.notes.delete(id));
      }
    }
    ended = false;
    autoId = null;
    autoAt = null;
    open = false;
    text = '';
    photo = null;
    inputs = null;
    bikeId = null;
    kind = null;
    msg = '';
  }
</script>

{#if saved}<p class="saved" role="status">{saved} <a href="#/inbox">{t('Open')}</a></p>{/if}

<dialog class="sheet" bind:this={dialog} use:backClose onclose={closed} aria-labelledby="qn-h">
  <form onsubmit={save}>
    <h2 id="qn-h" class="title">{t('Note + photo')}</h2>
    <div class="starts" role="group" aria-label={t('Start with')}>
      {#each Object.entries(START) as [k, label] (k)}<button type="button" class="chip" aria-pressed={kind === k} onclick={() => start(k)}>{t(label)}</button>{/each}
    </div>
    {#if kind === 'broken'}<p class="hint">{bike ? t('With a bike it lands in Bike care as an open repair.') : t('Choose the bike below and it lands in Bike care as an open repair.')}</p>{/if}
    <!-- svelte-ignore a11y_autofocus -->
    <textarea class="inp" bind:value={text} rows="4" placeholder={t('e.g. Rear brake squeaks on the Spark')} aria-label={t('Note')} autofocus></textarea>
    <div class="row">
      <PhotoPick onfile={addPhoto} busy={reading} has={!!photo} camera={text.startsWith(t('Workshop receipt: ')) ? 'Photograph the receipt' : 'Take photo'} big={text.startsWith(t('Workshop receipt: '))} />
      {#if photo}<img class="th" src={photo} alt={t('Photo of the note')} /><button type="button" class="link" onclick={() => (photo = null)}>{t('Remove photo')}</button>{/if}
      <!-- FE10 (Noah 13.10.2026): speak instead of type, where the browser can -->
      <SpeakButton answer onsaid={(w) => ((text = appendSpoken(text, w)), (msg = ''))} />
    </div>
    <InputBar place="inbox" {text} ontext={(s) => (text = s)} {inputs} oninputs={(x) => (inputs = x)} />
    <p class="ctx">
      <span>{PAGE_NAMES[page] ? t(PAGE_NAMES[page]) : page}</span>
      {#if riding && trip}<span>{t('On the way: {title}, day {n}', { title: trip.title, n: riding.day + 1 })}</span>
      {:else if trip}<span>{t('Next trip: {title}', { title: trip.title })}</span>{/if}
      <label>{t('Bike')}
        <select class="sel mini" value={bike ?? ''} onchange={(e) => (bikeId = e.currentTarget.value || null)}>
          <option value="">{t('none')}</option>
          {#each bikes as b (b.id)}<option value={b.id}>{b.name}</option>{/each}
        </select>
      </label>
    </p>
    {#if msg}<p class="err" role="alert">{msg}</p>{/if}
    <div class="foot">
      <button type="submit" class="btn hi">{t('Save')}</button>
      <button type="button" class="link" onclick={discard}>{autoId ? t('Discard') : t('Cancel')}</button>{#if autoId}<span class="kept" role="status"><Check size={14} class="ic-in" aria-hidden="true" /> {t('Saved')}</span>{/if}
      <a class="link inb" href="#/inbox" onclick={() => dialog.close()}>{t('Inbox')}{$openQ ? ` (${$openQ})` : ''}</a>
    </div>
  </form>
</dialog>

<style>
  .saved {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(96px + env(safe-area-inset-bottom));
    z-index: 21;
    margin: 0;
    background: var(--ink);
    color: var(--paper);
    padding: 8px 14px;
    border-radius: 8px;
    font-size: var(--fs-small);
  }
  .saved a {
    color: var(--hi);
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 0 0 8px;
  }
  .starts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 8px;
  }
  .chip {
    min-height: var(--tap);
    padding: 6px 14px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .hint {
    margin: 0 0 8px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  textarea {
    width: 100%;
    box-sizing: border-box;
    font: var(--fs-body)/1.4 var(--font-body);
    resize: vertical;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0;
    flex-wrap: wrap;
  }
  .th {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: 6px;
  }
  .ctx {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    align-items: center;
    font-size: var(--fs-small);
    color: var(--ink-3);
    margin: 4px 0 0;
  }
  .ctx label {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .err {
    color: var(--bad);
    font-size: var(--fs-small);
    margin: 6px 0 0;
  }
  .foot {
    display: flex;
    gap: 12px;
    align-items: center;
    margin: 12px 0 4px;
  }
  .link {
    border: 0;
    background: none;
    padding: 0;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink);
    text-decoration: underline;
    cursor: pointer;
  }
  .inb {
    margin-left: auto;
  }
  .kept {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  @media print {
    .saved {
      display: none;
    }
  }
</style>
