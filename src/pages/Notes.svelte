<script module>
  // A note that is open when the page is drawn again stays open: App.svelte draws a page again when the changed lists
  // arrive (listsReady) or another trip is chosen. The address «?open=» is cleared at the first drawing, so the new one
  // takes the note from here.
  let carry = null;
</script>

<script>
  import CameraButton from '../lib/ui/CameraButton.svelte'; // P3b Teil 3: the camera wherever a photo is added
  /**
   * Notizen (v0.48.0, Noah 12a-17a): the notes kept in the app; the Eingang is the other half
   * (the toggle top right). Quick capture with text, dictation (where the browser can), photo, link
   * and checklist; the topic follows the text (5 fixed topics, #tags on top); at most 3 pinned;
   * a side list of filters (topics, what a note holds), a search; the cards newest first.
   * A card opens the note (NoteSheet), with «Aus Notiz wird …». Notes are in the normal backup;
   * «Als Markdown exportieren» saves them as one text file.
   * Impeccable Runde 2: with no note yet the search and the chips stay away; the empty card says what lands here
   * and leads to the Inbox when notes wait there. A chip shows only when it finds at least one note (the chosen
   * one stays). On a phone «Save» sits right in the tool row, «Dictate» is the microphone alone (named for
   * screen readers).
   */
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import { keepTyped } from '../lib/ui/keeptyped.js'; // Etappe 6 (Noah 06.11.2026 «4a»): a reload keeps the typed note until it is saved
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import ListTable from '../lib/ui/ListTable.svelte';
  import { savedView, saveView } from '../lib/listtable.js';
  import { TOPICS } from '../lib/notebook.js';
  import { phone, cols } from '../lib/media.svelte.js';
  import { guessTopic, noteTopic, topicText, FILTERS, SINCE, NOTE_SEARCH_KEY, noteList, contextCounts, filterCounts, newKeptNote, noteTitle, notePreview, progress, notesMarkdown, linkFrom, tagsOf, MAX_PINNED, noteStats, continueList, topicLabel, checklistFrom } from '../lib/notebook.js';
  import { sortBikes } from '../lib/bikes.js';
  import { shrinkImage } from '../lib/photo.js';
  import { localDay } from '../lib/localday.js';
  import NoteSheet from '../lib/notes/NoteSheet.svelte';
  import { MERKEN_KEY } from '../lib/merkendb.js';
  import { stepsOf } from '../lib/merken/steps.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import { t, tn, locale } from '../lib/i18n.svelte.js';
  import SpeakButton from '../lib/ui/SpeakButton.svelte';
  import { appendSpoken } from '../lib/speak.js';
  import { flushDictation } from '../lib/dictation.svelte.js';
  import { Camera, Link2, ListChecks, Search, Inbox, ChevronRight, Download, Check, Star, Image as ImageIcon, NotebookPen, Pencil, ChartColumn, BookHeart } from '@lucide/svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { NOTE_TPL_KEY, templatesOf, tplName, tplText, qrToNote, isKeepNote, keepImport } from '../lib/noteformats.js';
  import { zipEntries } from '../lib/zipread.js';
    import { QrCode, FileInput, Trash2, ClipboardList, SlidersHorizontal, ChevronDown, Sparkles } from '@lucide/svelte';
  import FormSheet from '../lib/notes/FormSheet.svelte'; // Vorlagen mit Feldern (Noah 27.10.2026 «3b»)
  import FormGallery from '../lib/notes/FormGallery.svelte';
  import { FORMS_KEY, chosenForms, formsOf, formName } from '../lib/notes/forms.js';
  import OwnSpark from '../lib/clear/OwnSpark.svelte';
  import '../lib/ich/ich.css';
  import { onMount, tick } from 'svelte';
  import NoteTrash from '../lib/notes/NoteTrash.svelte';
  import NoteCleanup from '../lib/notes/NoteCleanup.svelte'; // Aufräumhilfe (Noah «alle drei» 01.01.2027)
  import { cleanupCount } from '../lib/notes/cleanup.js';
  // Schneller wiederfinden (Noah «alle drei» 01.01.2027): holds and a time chip together, and searches kept under a name
  import Suchen from '../lib/vorschlaege/Suchen.svelte';
  import { searchesOf, activeSearch } from '../lib/vorschlaege/suchen.js';
  import { TRASH, TRASH_DAYS, purgeTrash, trashNotes, untrash } from '../lib/notes/trash.js';
  import { noteRemind } from '../lib/push/schedule.js';
  import { Bell } from '@lucide/svelte';
  // Einzelideen Planen 13: notes that come back after a trip or a workshop visit show with the due reminders
  import { afterDue, AFTER } from '../lib/notes/context.js';
  import { Network } from '@lucide/svelte';
  import SwipeRow from '../lib/ui/SwipeRow.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { Pin, PinOff } from '@lucide/svelte';
  // F3 (Noah 05.11.2026): the search also finds the to-dos (Kalender › Merken), with their steps
  const todosQ = liveQuery(async () => (await db.settings.get(MERKEN_KEY))?.value ?? []);
  const todoHits = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2 || q.startsWith('#')) return [];
    return ($todosQ ?? []).filter((x) => !x.kind && !x.doneAt && !x.off && (x.text.toLowerCase().includes(q) || stepsOf(x).some((s) => s.text.toLowerCase().includes(q)))).slice(0, 6);
  });
  const tripsQ = liveQuery(() => db.trips.toArray());
  const visitsQ = liveQuery(() => db.visits.toArray());

  const notesQ = liveQuery(() => db.notes.toArray());
  // Paket NE 1151: the trash (30 days); what waited longer goes when Notes opens
  const trashQ = liveQuery(() => db.docs.where('kind').equals(TRASH).count());
  // Einzelideen Planen 14: #/notes?trash=1 opens the trash (a link from the handbook)
  let trashOpen = $state(typeof location !== 'undefined' && /[?&]trash=1/.test(location.hash));
  // Paket NE 1150: reminders that are due show on top until «Done»
  let nowMs = $state(Date.now());
  onMount(() => {
    purgeTrash(db).catch(() => {});
    const timer = setInterval(() => (nowMs = Date.now()), 60_000);
    const onHash = () => (/[?&]trash=1/.test(location.hash) && (trashOpen = true), /[?&]cleanup=1/.test(location.hash) && (cleanOpen = true));
    addEventListener('hashchange', onHash);
    return () => (clearInterval(timer), removeEventListener('hashchange', onHash));
  });
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const notes = $derived($notesQ ?? []);
  const bikes = $derived(sortBikes($bikesQ ?? []));
  const names = $derived(Object.fromEntries(bikes.map((b) => [b.id, b.name])));
  const counts = $derived(filterCounts(notes));
  const stats = $derived(noteStats(notes, localDay())); // Paket N #10: the small evaluation
  const inboxN = $derived(notes.filter((n) => n.status === 'open').length);
  // Aufräumhilfe: the line under «More» shows from three notes without a topic; #/notes?cleanup=1 opens it (a link from the handbook)
  const cleanN = $derived(cleanupCount(notes));
  let cleanOpen = $state(typeof location !== 'undefined' && /[?&]cleanup=1/.test(location.hash));

  // Paket N N10 templates, N7 QR code, N13 Google Keep (Noah 19.10.2026 «4a», «5b und a»)
  const tplQ = liveQuery(() => db.settings.get(NOTE_TPL_KEY));
  const tpls = $derived(templatesOf($tplQ?.value));
  function useTpl(x) {
    text = tplText(x, t);
    checkMode = /(^|\n)- /.test(text);
  }
  // Vorlagen mit Feldern: the chosen ones as chips; filled in, they become the note's text (and note.form)
  const formsQ = liveQuery(async () => (await db.settings.get(FORMS_KEY))?.value ?? null);
  const forms = $derived(chosenForms($formsQ ?? null, 'notes'));
  const formsAll = $derived(formsOf($formsQ ?? null).length);
  let fillForm = $state(null);
  let pendingForm = $state(null);
  let galleryOpen = $state(false);
  // Impeccable Notizen F2 (Noah «1-5a» 01.01.2027): on a phone the templates are one closed line, so the note list starts higher
  let tplOpen = $state(false);
  async function scanQr(e) {
    const f = e.currentTarget.files[0];
    e.currentTarget.value = '';
    if (!f) return;
    msg = '';
    if (!('BarcodeDetector' in window)) return (msg = t('This browser cannot read QR codes. On the phone (Chrome) it works.'));
    try {
      const codes = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(await createImageBitmap(f));
      if (!codes.length) return (msg = t('No QR code found in this picture.'));
      const q = qrToNote(codes[0].rawValue);
      text = [q.title, q.text].filter(Boolean).join('\n');
      if (q.link) ((linkOpen = true), (linkUrl = q.link.url), (linkTitle = q.link.title));
      saved = t('QR code read. Check the note and save it.');
      setTimeout(() => (saved = ''), 4000);
    } catch {
      msg = t('The picture could not be read.');
    }
  }
  let keepMsg = $state('');
  let keepBusy = $state(false);
  async function keepFiles(e) {
    const files = [...e.currentTarget.files];
    e.currentTarget.value = '';
    if (!files.length) return;
    keepBusy = true;
    keepMsg = '';
    const jsons = [];
    try {
      for (const f of files) {
        if (/\.zip$/i.test(f.name)) {
          for (const en of await zipEntries(f, (n) => /keep\/[^/]+\.json$/i.test(n))) {
            try {
              jsons.push(JSON.parse(await en.text()));
            } catch {
              /* not a note */
            }
          }
        } else if (/\.json$/i.test(f.name)) {
          try {
            jsons.push(JSON.parse(await f.text()));
          } catch {
            /* not a note */
          }
        }
      }
      const notesNow = await db.notes.toArray();
      const r = keepImport(jsons.filter(isKeepNote), notesNow);
      if (r.add.length) await db.notes.bulkPut(r.add);
      keepMsg = r.add.length || r.already ? t('{n} notes taken over from Google Keep, {old} were already here.', { n: r.add.length, old: r.already }) : t('No Keep note found. Choose the .zip from Google Takeout or the .json files in its «Keep» folder.');
    } catch {
      keepMsg = t('This file could not be read. Choose the .zip from Google Takeout or the .json files in its «Keep» folder.');
    } finally {
      keepBusy = false;
    }
  }

  // Paket H «3a und b»: the shared table (ListTable), remembered on this device
  let tableOn = $state(savedView('notes') === 'table');
  const setTable = (on) => ((tableOn = on), saveView('notes', on ? 'table' : 'list'));
  const noteCols = $derived([
    { key: 'title', label: t('Title'), type: 'text', bulk: false, get: (n) => noteTitle(n) },
    { key: 'topic', label: t('Topic'), type: 'select', get: (n) => noteTopic(n), options: TOPICS.map((x) => ({ key: x.key, name: topicText(x.key, t) })) },
    { key: 'pinned', label: t('Pinned'), type: 'check', width: '6em', readOnly: true }, // at most 3: pinned in the note itself
    { key: 'created', label: t('Date'), type: 'text', readOnly: true, get: (n) => String(n.createdAt ?? '').slice(0, 10) },
  ]);
  // Paket NE 1151: deleted notes wait 30 days in the trash
  async function delNotes(rows) {
    const before = (await db.notes.bulkGet(rows.map((r) => r.id))).filter(Boolean);
    return trashNotes(db, before);
  }
  let filter = $state('all');
  let query = $state('');
  let holds = $state([]); // what a note must hold, all at once: check, link, photo, file, place, linked
  let since = $state(''); // the time chip: 'week' | 'month' | ''
  const today = $derived(localDay());
  const list = $derived(noteList(notes, { filter, query, holds, since, today }));
  const narrowed = $derived(filter !== 'all' || !!query || holds.length > 0 || !!since);
  // the number on a chip is what the list shows with that chip added (contextCounts)
  const ctx = $derived(contextCounts(notes, { filter, holds, since, today }));
  // Impeccable Runde 2: only chips that find something (and the chosen one, so it can be switched back)
  const shows = (f) => f.key === 'all' || f.key === filter || holds.includes(f.key) || ctx[f.key] > 0;
  const showsSince = (x) => since === x.key || ctx[`since:${x.key}`] > 0;
  const toggleHold = (k) => (holds = holds.includes(k) ? holds.filter((x) => x !== k) : [...holds, k]);
  const pickFilter = (f) => (f.has ? toggleHold(f.key) : (filter = f.key));
  const isOn = (f) => (f.has ? holds.includes(f.key) : filter === f.key);
  const pickSince = (x) => (since = since === x.key ? '' : x.key);
  // searches kept under a name (the same part as the tour suggestions): topic, holds, time chip and the search text
  const suchenQ = liveQuery(async () => (await db.settings.get(NOTE_SEARCH_KEY))?.value ?? null);
  const putSuchen = (value) => db.settings.put({ key: NOTE_SEARCH_KEY, value });
  const fltNow = () => ({ filter, holds: [...holds], since, query });
  const normFlt = (f) => ({ filter: f?.filter ?? 'all', holds: [...(f?.holds ?? [])].sort(), since: f?.since ?? '', query: String(f?.query ?? '').trim() });
  const activeId = $derived(activeSearch($suchenQ, fltNow(), 'default', normFlt));
  function applySearch(s) {
    const f = s.flt ?? {};
    filter = FILTERS.some((x) => x.key === f.filter && !x.has) ? f.filter : 'all';
    holds = (f.holds ?? []).filter((k) => FILTERS.some((x) => x.key === k && x.has));
    since = SINCE.some((x) => x.key === f.since) ? f.since : '';
    query = String(f.query ?? '');
  }
  const showSaved = $derived(narrowed || searchesOf($suchenQ).length > 0);
  const pinned = $derived(!narrowed ? list.filter((n) => n.pinned) : []);
  const due = $derived(
    notes
      .filter((n) => {
        const r = noteRemind(n);
        return r && new Date(`${r.day}T${r.hm}:00`).getTime() <= nowMs;
      })
      .sort((a, b) => String(a.remind.at).localeCompare(String(b.remind.at))),
  );
  const remindDone = (n) => db.notes.update(n.id, { remind: { ...n.remind, done: true } });
  const dueAfter = $derived(afterDue(notes, { trips: $tripsQ ?? [], visits: $visitsQ ?? [], today: localDay() }));
  const afterDone = (n) => db.notes.update(n.id, { after: { ...n.after, done: true } });
  // B13 «Wischen in Listen» (Noah 27.10.2026 «4a»): right = pin or done, left = into the trash; each with Undo
  async function swipePin(n) {
    const name = noteTitle(n) || t('Note');
    if (!n.pinned && counts.pinned >= MAX_PINNED) return offerDone(t('At most {n} notes can be pinned. Unpin one first.', { n: MAX_PINNED }));
    const pinnedNow = !n.pinned;
    await db.notes.update(n.id, { pinned: pinnedNow, updatedAt: new Date().toISOString() });
    offerDone(pinnedNow ? t('«{name}» is pinned.', { name }) : t('«{name}» is no longer pinned.', { name }), () => db.notes.update(n.id, { pinned: !pinnedNow }));
  }
  async function swipeTrash(n) {
    const rows = await trashNotes(db, [n]);
    offerDone(t('«{name}» is in the trash.', { name: noteTitle(n) || t('Note') }), () => untrash(db, rows));
  }
  const swipeDone = (n, key, done) => async () => {
    const before = n[key];
    await done(n);
    offerDone(t('Reminder done. The note stays.'), () => db.notes.update(n.id, { [key]: before }));
  };
  const trashAct = (n) => ({ key: 'trash', label: t('Delete'), icon: Trash2, tone: 'bad', run: () => swipeTrash(n) });
  const afterShort = (k) => t(AFTER.find((a) => a.key === k)?.short ?? '');
  const rest = $derived(!narrowed ? list.filter((n) => !n.pinned) : list);

  // Capture.
  let text = $state('');
  let photo = $state(null);
  let linkOpen = $state(false);
  let linkTitle = $state('');
  let linkUrl = $state('');
  let checkMode = $state(false);
  let dictated = $state(false);
  let msg = $state('');
  let saved = $state('');
  const topicNow = $derived(guessTopic(`${text} ${linkTitle}`));
  // «Diktat» (Noah 19.10.2026): the one microphone of the app (ui/SpeakButton.svelte): until you stop,
  // live words, spoken commands, and the app answers a question in the note
  let dictBar = $state(null);
  function spoken(w) {
    text = appendSpoken(text, w);
    dictated = true;
    msg = ''; // an old «write a few words» no longer holds once words came in
  }
  async function addPhoto(e) {
    const f = e.currentTarget.files[0];
    e.currentTarget.value = '';
    if (!f) return;
    try {
      photo = await shrinkImage(f, 1200, 0.8);
    } catch (err) {
      msg = err.message || t('This photo could not be read.');
    }
  }
  function startList() {
    checkMode = true;
    if (!/(^|\n)- /.test(text)) text = `${text}${text ? '\n' : ''}- `;
  }
  // Impeccable Notizen F1: Enter in a «- » line starts the next point; on an empty «- » the list ends
  async function onCapKey(e) {
    // Impeccable Notizen F8: Ctrl/Cmd+Enter saves, like the button
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) return (e.preventDefault(), save());
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const el = e.currentTarget;
    const r = continueList(text, el.selectionStart, el.selectionEnd);
    if (!r) return;
    e.preventDefault();
    text = r.text;
    checkMode = /(^|\n)- /.test(r.text);
    await tick();
    el.setSelectionRange(r.caret, r.caret);
  }
  let saving = false; // the save waits for the database: a second tap meanwhile must not add the note again
  async function save() {
    if (saving) return;
    saving = true;
    try {
      await flushDictation(); // a running microphone ends first: what was said is in the field
      await saveNow();
    } finally {
      saving = false;
    }
  }
  async function saveNow() {
    msg = '';
    let link = null;
    if (linkOpen && linkUrl.trim()) {
      link = linkFrom(linkUrl.trim());
      if (!link) return (msg = t('This is not a web address.'));
      link = { title: linkTitle.trim() || link.title, url: link.url };
    }
    const parsed = checklistFrom(text); // an empty «- » left by the checklist button is no text
    if (!parsed.text && !parsed.items.length && !photo && !link) return (msg = t('Write a few words, add a photo or a link.'));
    const n = newKeptNote({ text, photo, link, dictated }, { id: `note-${Date.now().toString(36)}` });
    if (pendingForm) n.form = $state.snapshot(pendingForm);
    await db.notes.put(n);
    pendingForm = null;
    text = '';
    photo = null;
    linkOpen = false;
    linkTitle = '';
    linkUrl = '';
    checkMode = false;
    dictated = false;
    saved = noteTopic(n) === 'general' ? t('Saved.') : t('Saved under {topic}.', { topic: topicText(noteTopic(n), t) });
    setTimeout(() => (saved = ''), 4000);
  }

  // Paket NE: #/notes?open=<id> opens that note (back from «Scan» into a note)
  // svelte-ignore state_referenced_locally
  let open = $state(typeof location !== 'undefined' ? (decodeURIComponent((location.hash.match(/[?&]open=([^&]+)/) ?? [])[1] ?? '') || carry) : null);
  // The new drawing is made before the old one is taken down, so the open note is kept here as it changes, and the old
  // drawing clears it when it is left for another page.
  $effect(() => {
    carry = open;
    return () => {
      if (typeof location !== 'undefined' && !location.hash.startsWith('#/notes')) carry = null;
    };
  });
  if (open && typeof history !== 'undefined') history.replaceState(history.state, '', `${location.pathname}#/notes`);
  let made = $state('');
  const openNote = $derived(open ? notes.find((n) => n.id === open) : null);

  function exportMd() {
    const md = notesMarkdown(notes, { topicName: (k) => (k === '__title' ? t('Notes') : k === '__pinned' ? t('pinned') : topicText(k, t)), bikeName: (id) => names[id] ?? '', today: localDay() });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    a.download = `notizen-${localDay()}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const dayShort = (iso) => (iso ? (iso.slice(0, 10) === localDay() ? t('today') : new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })) : '');
</script>

<!-- Design-Refresh P9 (I5, Noah 12.10.2026 «Runde 19 freigegeben»): the path back to Ich, on top the bar to
     write (photo, link, checklist, dictate, save); left «Pinned» and «All, newest first» as rows (what a
     note holds in one quiet line, one tap opens it with its checklist); right the search, the topics
     and what a note holds as chips with counts, and «More» (Inbox, export as Markdown). -->
<div class="notes ich-page">
  <VeloHead crumbs={[{ label: t('Plan|place'), href: '#/week' }]} title={t('Notes')} sub={`${t('Kept notes, topics and checklists')} · ${t('also in the normal backup')}`} />

  <!-- Hinweistexte HT 3a (Noah 14.10.2026): the card «Was hier steht» -->
  <HintCard page="notes" />
  <form class="cap card" onsubmit={(e) => (e.preventDefault(), save())} use:keepTyped={'notes:new'}>
    <div class="caprow">
      <label class="capt"><span class="sr">{t('New note')}</span><textarea class="inp" rows={checkMode ? 4 : 1} bind:value={text} placeholder={t('Thought, link, photo …')} onkeydown={onCapKey} oninput={() => (saved = '')}></textarea></label>
      <div class="tools">
        <CameraButton onchange={addPhoto} icon />
        <label class="tb" aria-label={t('Add a photo')}><ImageIcon size={20} aria-hidden="true" /><input type="file" accept="image/*" hidden onchange={addPhoto} /></label>
        <button type="button" class="tb" aria-pressed={linkOpen} aria-label={t('Add a link')} onclick={() => (linkOpen = !linkOpen)}><Link2 size={20} aria-hidden="true" /></button>
        <button type="button" class="tb" aria-pressed={checkMode} aria-label={t('Checklist')} onclick={startList}><ListChecks size={20} aria-hidden="true" /></button>
        <label class="tb" aria-label={t('Scan a QR code')} data-scan-qr><QrCode size={18} aria-hidden="true" /><input type="file" accept="image/*" capture="environment" hidden onchange={scanQr} /></label>
        <SpeakButton icon answer bar={dictBar} onsaid={spoken} />
        <button type="submit" class="btn hi save">{t('Save')}</button>
      </div>
    </div>
    <div class="dictbar" bind:this={dictBar}></div>
    <!-- Impeccable Notizen F2: the answer to «Save» stands right under the tools, not under the templates -->
    {#if msg}<p class="err" role="alert">{msg}</p>{/if}
    {#if saved}<p class="ok" role="status"><Check size={16} aria-hidden="true" />{saved}</p>{/if}
    {#if linkOpen}
      <div class="two">
        <input class="inp" type="url" bind:value={linkUrl} placeholder="https://…" aria-label={t('Web address')} />
        <input class="inp" type="text" bind:value={linkTitle} placeholder={t('Title (optional)')} aria-label={t('Title of the link')} />
      </div>
    {/if}
    {#if photo}<p class="phrow"><img src={photo} alt={t('Photo of the note')} /><button type="button" class="btn btn-link" onclick={() => (photo = null)}>{t('Remove photo')}</button></p>{/if}
    {#if !text.trim()}
      {#if phone.matches && !tplOpen}
        <p class="tpls" data-templates><button type="button" class="fchip more" aria-expanded="false" onclick={() => (tplOpen = true)} data-templates-open><ClipboardList size={16} aria-hidden="true" />{t('Start from a template')}<ChevronDown size={16} aria-hidden="true" /></button></p>
      {:else}
        <p class="tpls" data-templates><span class="hint">{t('Start from')}</span>{#each tpls as x (x.key)}<button type="button" class="fchip" onclick={() => useTpl(x)}><ClipboardList size={16} aria-hidden="true" />{tplName(x, t)}</button>{/each}{#each forms as x (x.key)}<button type="button" class="fchip" onclick={() => (fillForm = x)} data-form-chip={x.key}><ClipboardList size={16} aria-hidden="true" />{formName(x, t)}</button>{/each}<button type="button" class="fchip more" onclick={() => (galleryOpen = true)} data-form-choose><SlidersHorizontal size={16} aria-hidden="true" />{t('Choose templates')}</button></p>
      {/if}
    {/if}
    <p class="tools hintrow"><span class="hint">{checkMode ? t('Every line that starts with «- » becomes a point.') : text.trim() && topicNow !== 'general' ? t('Topic: {topic}', { topic: topicText(topicNow ?? '', t) }) : t('The topic follows the text')}</span></p>
  </form>

  <!-- Impeccable Notizen F3 (Noah «1-5a» 01.01.2027): in one column (phone, narrow window) the search stands right under the writing field,
       so the hits show where you type; from 1000 px it stays the first card of the right column -->
  <!-- Impeccable Notizen (Noah «alle» 01.01.2027): on a phone the topics are one row of chips right above the list, not a section under it -->
  {#snippet topicStrip()}
    <div class="tstrip" role="group" aria-label={t('Filter')} data-topic-strip>
      {#each FILTERS.filter((f) => (f.has ? true : !f.none || ctx[f.key]) && shows(f)) as f (f.key)}
        <button type="button" class="fchip" aria-pressed={isOn(f)} onclick={() => pickFilter(f)}>{#if f.topic}<i class="dot t-{f.topic}" aria-hidden="true"></i>{/if}{f.raw ? f.name : t(f.name)} · <span class="num">{ctx[f.key]}</span></button>
      {/each}
      {#each SINCE.filter(showsSince) as x (x.key)}
        <button type="button" class="fchip" aria-pressed={since === x.key} onclick={() => pickSince(x)} data-since={x.key}>{t(x.name)} · <span class="num">{ctx[`since:${x.key}`]}</span></button>
      {/each}
      <a class="fchip edit" href="#/me/lists?noteTopics"><Pencil size={14} aria-hidden="true" />{t('Edit topics')}</a>
    </div>
  {/snippet}

  {#snippet savedSearches()}
    {#if showSaved}
      <div class="saved" data-note-searches><Suchen value={$suchenQ} current={() => ({ flt: $state.snapshot(fltNow()), sort: 'default' })} active={activeId} onapply={applySearch} onput={putSuchen} hint={t('The topic, the filters, the time and the search text that are set now.')} /></div>
    {/if}
  {/snippet}

  {#snippet searchBox()}
    <div class="card ich-body srch">
      <label class="search">
        <Search size={20} aria-hidden="true" />
        <span class="sr">{t('Search the notes')}</span>
        <input class="inp" type="search" bind:value={query} placeholder={t('Search: text, link, checklist')} />
      </label>
    </div>
  {/snippet}

  {#snippet row(n)}
    {@const p = progress(n)}
    {@const Kind = n.pinned ? Star : p.total && p.done === p.total ? Check : p.total ? ListChecks : n.link?.url ? Link2 : n.photo ? ImageIcon : NotebookPen}
    <li class="ncard" data-note-id={n.id}>
      <SwipeRow id="note-{n.id}" right={[{ key: 'pin', label: n.pinned ? t('Unpin') : t('Pin'), icon: n.pinned ? PinOff : Pin, run: () => swipePin(n) }]} left={[trashAct(n)]}>
      <button type="button" class="ich-row open" onclick={() => (open = n.id)}>
        <span class="ich-ib"><Kind size={18} aria-hidden="true" /></span>
        <span class="ich-m">
          <b>{noteTitle(n) || t('Note')}</b>
          {#if notePreview(n)}<span class="pv">{notePreview(n)}</span>{/if}
          <small>{[dayShort(n.editedAt ?? n.at), p.total ? `${t('Checklist')} · ${t('{done} of {total} done', p)}` : n.link?.url ? t('Link') : n.photo ? t('Photo') : '', topicLabel(noteTopic(n), t), n.bikeId && names[n.bikeId] ? names[n.bikeId] : '', ...tagsOf(n.text).map((tg) => `#${tg}`)].filter(Boolean).join(' · ')}</small>
        </span>
        <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
      </button>
      </SwipeRow>
    </li>
  {/snippet}

  <div class="ich-cols">
    <div class="ich-main">
      {#if $notesQ && !counts.all}
        <!-- v0.127.0 A-U2: the one empty building block; Impeccable Runde 2: the way to the Inbox when notes wait there -->
        <div class="nonote">
          {#if inboxN}
            <Empty icon={NotebookPen} text={`${t('No notes yet. What you want to keep lands here.')} ${tn(inboxN, '{n} note is waiting in the Inbox.', '{n} notes are waiting in the Inbox.')}`} action={{ label: t('To the Inbox ({n})', { n: inboxN }), href: '#/inbox' }} />
          {:else}
            <Empty icon={NotebookPen} text={t('No notes yet. Write one above, or keep an entry from the Inbox with «Just keep».')}><OwnSpark place="notes" /></Empty>
          {/if}
          <!-- Auffälligkeiten 28.10.2026 (Noah «3a»): the trash shows always, also when it is empty -->
          <p class="tblrow"><button type="button" class="btn btn-link" onclick={() => (trashOpen = true)} data-notes-trash-empty><Trash2 size={16} aria-hidden="true" />{$trashQ ? tn($trashQ, '{n} note in the trash', '{n} notes in the trash') : t('Trash · empty')}</button></p>
        </div>
      {/if}
      {#if counts.all && !cols.matches}{@render searchBox()}{@render topicStrip()}{@render savedSearches()}{/if}
      <!-- Paket H «3a und b»: the notes as an editable table; tick several to change the topic or delete them -->
      {#if counts.all}<p class="tblrow"><button type="button" class="btn btn-link" aria-pressed={tableOn} onclick={() => setTable(!tableOn)} data-note-table>{tableOn ? t('Done') : phone.matches ? t('Change several') : t('Edit as a table')}</button></p>{/if}
      {#if tableOn && counts.all}
        <ListTable rows={list} cols={noteCols} nameOf={(n) => noteTitle(n) || t('Note')} onsave={(pairs) => db.notes.bulkPut(pairs.map((p) => ({ ...p.after, updatedAt: new Date().toISOString() })))} ondelete={delNotes} onrestore={(rows) => untrash(db, rows)} onopen={(n) => (open = n.id)} label={t('Notes')} search={false} />
      {:else}
      {#if due.length || dueAfter.length}
        <section class="ich-sec" aria-labelledby="due-h" data-notes-due>
          <div class="ich-h"><div><h2 id="due-h"><Bell size={16} aria-hidden="true" /> {t('Reminders')} <small class="n num">{due.length + dueAfter.length}</small></h2><p class="ich-hs">{t('Due now. «Done» takes the reminder away; the note stays.')}</p></div></div>
          <ul class="card ich-list">
            {#each due as n (n.id)}
              <li class="ncard duerow" data-note-id={n.id}>
                <SwipeRow id="remind-{n.id}" right={[{ key: 'done', label: t('Done'), icon: Check, run: swipeDone(n, 'remind', remindDone) }]}>
                <div class="duein">
                <button type="button" class="ich-row open" onclick={() => (open = n.id)}><span class="ich-ib"><Bell size={18} aria-hidden="true" /></span><span class="ich-m"><b>{noteTitle(n) || t('Note')}</b><small>{new Date(n.remind.at).toLocaleString(locale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span></button>
                <button type="button" class="btn sm" onclick={() => remindDone(n)} data-remind-done>{t('Done')}</button>
                </div>
                </SwipeRow>
              </li>
            {/each}
            {#each dueAfter as x (x.note.id)}
              <li class="ncard duerow" data-note-id={x.note.id} data-after-due>
                <SwipeRow id="after-{x.note.id}" right={[{ key: 'done', label: t('Done'), icon: Check, run: swipeDone(x.note, 'after', afterDone) }]}>
                <div class="duein">
                <button type="button" class="ich-row open" onclick={() => (open = x.note.id)}><span class="ich-ib"><Bell size={18} aria-hidden="true" /></span><span class="ich-m"><b>{noteTitle(x.note) || t('Note')}</b><small>{afterShort(x.hit.kind)}{x.hit.title ? ` · ${x.hit.title}` : ''}</small></span></button>
                <button type="button" class="btn sm" onclick={() => afterDone(x.note)} data-after-done>{t('Done')}</button>
                </div>
                </SwipeRow>
              </li>
            {/each}
          </ul>
        </section>
      {/if}
      {#if pinned.length}
        <section class="ich-sec" aria-labelledby="pin-h">
          <div class="ich-h"><div><h2 id="pin-h">{t('Pinned')} <small class="n num">{pinned.length}/{MAX_PINNED}</small></h2></div></div>
          <ul class="card ich-list">{#each pinned as n (n.id)}{@render row(n)}{/each}</ul>
        </section>
      {/if}
      {#if rest.length}
        <section class="ich-sec" aria-labelledby="all-h">
          <div class="ich-h"><div><h2 id="all-h">{!narrowed ? t('All, newest first') : t('{n} found', { n: rest.length })}</h2></div></div>
          <ul class="card ich-list">{#each rest as n (n.id)}{@render row(n)}{/each}</ul>
        </section>
      {:else if counts.all && !pinned.length && !todoHits.length}
        <div class="nonote"><Empty icon={Search} text={t('Nothing found.')} /></div>
      {/if}
      {#if todoHits.length}
        <section class="ich-sec" aria-labelledby="todo-h" data-note-todo-hits>
          <div class="ich-h"><div><h2 id="todo-h"><ListChecks size={16} aria-hidden="true" /> {t('To-dos')} <small class="n num">{todoHits.length}</small></h2><p class="ich-hs">{t('Found in Calendar › Remember.')}</p></div></div>
          <ul class="card ich-list">{#each todoHits as x (x.id)}<li><a class="ich-row open" href="#/calendar"><span class="ich-ib"><ListChecks size={20} aria-hidden="true" /></span><span class="ich-m"><b>{x.text}</b><small>{x.due ? dayShort(x.due) : t('Without date')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>{/each}</ul>
        </section>
      {/if}
      {/if}
      <!-- «Tagebuch» (Noah 20.10.2026): one tap from the notes to the diary, also with no notes yet -->
      <ul class="card ich-list diary" data-notes-diary-list>
        <li><a class="ich-row" href="#/tagebuch" data-notes-diary><span class="ich-ib"><BookHeart size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Diary')}</b><small>{t('Write or speak, with photos and a question of the day')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>
      </ul>
    </div>

    {#if counts.all}
    <div class="ich-side">
      {#if cols.matches}{@render searchBox()}{/if}

      {#if cols.matches}
      <section class="ich-sec" aria-labelledby="topics-h">
        <div class="ich-h"><div><h2 id="topics-h">{t('Topics')}</h2><p class="ich-hs">{t('The topic follows the text')}</p></div><a class="ich-edit" href="#/me/lists?noteTopics"><Pencil size={14} aria-hidden="true" />{t('Edit topics')}</a></div>
        <div class="card ich-body fl" role="group" aria-label={t('Filter')}>
          {#each FILTERS.filter((f) => !f.has && (!f.none || ctx[f.key]) && shows(f)) as f (f.key)}
            <button type="button" class="fchip" aria-pressed={isOn(f)} onclick={() => pickFilter(f)}>{#if f.topic}<i class="dot t-{f.topic}" aria-hidden="true"></i>{/if}{f.raw ? f.name : t(f.name)} · <span class="num">{ctx[f.key]}</span></button>
          {/each}
          {#if FILTERS.some((f) => f.has && shows(f))}<p class="fh">{t('Holds')}</p>{/if}
          {#each FILTERS.filter((f) => f.has && shows(f)) as f (f.key)}
            <button type="button" class="fchip" aria-pressed={isOn(f)} onclick={() => pickFilter(f)}>{t(f.name)} · <span class="num">{ctx[f.key]}</span></button>
          {/each}
          {#if SINCE.some(showsSince)}<p class="fh">{t('When')}</p>{/if}
          {#each SINCE.filter(showsSince) as x (x.key)}
            <button type="button" class="fchip" aria-pressed={since === x.key} onclick={() => pickSince(x)} data-since={x.key}>{t(x.name)} · <span class="num">{ctx[`since:${x.key}`]}</span></button>
          {/each}
          {@render savedSearches()}
        </div>
      </section>
      {/if}

      {#if counts.all}
        <!-- Paket N #10 (19.10.2026): what the notes hold, at a glance; a #tag searches for it -->
        <section class="ich-sec" aria-labelledby="nstat-h" data-note-stats>
          <div class="ich-h"><div><h2 id="nstat-h"><ChartColumn size={16} aria-hidden="true" /> {t('At a glance|notes')}</h2><p class="ich-hs">{t('A tap on a #tag searches for it')}</p></div></div>
          <div class="card ich-body nst">
            <p>{stats.month ? `${tn(stats.month, '{n} note this month', '{n} notes this month')} · ` : ''}{tn(stats.total, '{n} in total', '{n} in total')}</p>
            {#if stats.openLists}<p>{t('{points} open points in {lists} checklists', { points: stats.openPoints, lists: stats.openLists })}{#if stats.oldestOpen}{' '}· <button type="button" class="btn btn-link" onclick={() => (open = stats.oldestOpen.id)}>{t('oldest: {name}', { name: stats.oldestOpen.title || t('Note') })}</button>{/if}</p>{/if}
            {#if stats.linked}<p>{tn(stats.linked, '{n} note linked with others', '{n} notes linked with others')}</p>{/if}
            {#if stats.topTags.length}
              <div class="fl">{#each stats.topTags as x (x.tag)}<button type="button" class="fchip" aria-pressed={query === `#${x.tag}`} onclick={() => (query = query === `#${x.tag}` ? '' : `#${x.tag}`)}>#{x.tag} · <span class="num">{x.n}</span></button>{/each}</div>
            {:else}<p class="fh">{t('Write #word in a note to group notes by it.')}</p>{/if}
          </div>
        </section>
      {/if}

      <section class="ich-sec" aria-labelledby="nmore-h">
        <div class="ich-h"><div><h2 id="nmore-h">{t('More')}</h2></div></div>
        <ul class="card ich-list">
          {#if inboxN}<li><a class="ich-row" href="#/inbox"><span class="ich-ib"><Inbox size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Inbox')}</b><small>{tn(inboxN, '{n} to file', '{n} to file')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>{/if}
          <li><a class="ich-row" href="#/notes/zusammenhang" data-notes-context><span class="ich-ib"><Network size={18} aria-hidden="true" /></span><span class="ich-m"><b>{t('Notes in context')}</b><small>{t('Links with a meaning, reminders after an event, memory cards')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></a></li>
          <li>
            <label class="ich-row keepin" data-keep-import>
              <span class="ich-ib"><FileInput size={18} aria-hidden="true" /></span>
              <span class="ich-m"><b>{keepBusy ? t('Reading …') : t('Take over from Google Keep')}</b><small>{t('takeout.google.com › only «Keep» › download, then choose the .zip here')}</small></span>
              <input type="file" accept=".zip,.json,application/zip,application/json" multiple hidden onchange={keepFiles} />
            </label>
            {#if keepMsg}<p class="ich-help" role="status">{keepMsg}</p>{/if}
          </li>
          {#if cleanN}<li><button type="button" class="ich-row" onclick={() => (cleanOpen = true)} data-notes-cleanup><span class="ich-ib"><Sparkles size={18} aria-hidden="true" /></span><span class="ich-m"><b>{t('Tidy up notes')}</b><small>{tn(cleanN, '{n} note without a topic', '{n} notes without a topic')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>{/if}
          <li><button type="button" class="ich-row" onclick={() => (trashOpen = true)} data-notes-trash><span class="ich-ib"><Trash2 size={18} aria-hidden="true" /></span><span class="ich-m"><b>{t('Trash')}</b><small>{$trashQ ? tn($trashQ, '{n} note · {days} days, then it goes', '{n} notes · {days} days, then they go', { days: TRASH_DAYS }) : t('Deleted notes wait here {n} days.', { n: TRASH_DAYS })}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>
          {#if counts.all}<li><button type="button" class="ich-row" onclick={exportMd}><span class="ich-ib"><Download size={20} aria-hidden="true" /></span><span class="ich-m"><b>{t('Export as Markdown')}</b><small>{t('The notes are also in the normal backup.')}</small></span><ChevronRight class="ich-chev" size={20} aria-hidden="true" /></button></li>{/if}
        </ul>
      </section>
    </div>
    {/if}
  </div>
</div>

{#if openNote}
  {#key open}<NoteSheet note={openNote} {bikes} {notes} pinnedCount={counts.pinned} onopen={(id) => (open = id)} onclose={() => (open = null)} onmade={() => ((made = t('Made from the note; the note links to it.')), setTimeout(() => (made = ''), 5000))} />{/key}
{/if}
{#if trashOpen}<NoteTrash onclose={() => (trashOpen = false)} />{/if}
{#if cleanOpen}<NoteCleanup onclose={() => (cleanOpen = false)} />{/if}
{#if made}<div class="toast" role="status"><Check size={20} aria-hidden="true" /><span>{made}</span></div>{/if}


{#if fillForm}<FormSheet form={fillForm} onsave={(r) => ((text = r.text), (pendingForm = r.record), (checkMode = /(^|\n)- /.test(r.text)))} onclose={() => (fillForm = null)} />{/if}
{#if galleryOpen}<FormGallery onclose={() => (galleryOpen = false)} />{/if}

<style>
  /* «Tagebuch» (20.10.2026): the diary row under the notes */
  .ich-list.diary {
    margin-top: var(--sp-4);
  }
  .notes {
    max-width: 1100px;
  }
  .cap {
    margin: 0 0 24px;
    padding: 10px 12px;
    border: 2px solid var(--accent);
  }
  .caprow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
  }
  .capt {
    flex: 1 1 16em;
    min-width: 0;
  }
  .capt textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    min-height: var(--tap);
    border: 0;
    background: transparent;
    resize: vertical;
    font: 400 var(--fs-body) / 1.5 var(--font-body);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .tb {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    box-sizing: border-box;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .tb[aria-pressed='true'] {
    border-color: var(--ink);
    background: var(--paper-2);
  }
  /* Impeccable Runde 2: on a phone the tools are one row under the text, «Save» on its right end */
  @media (max-width: 719px) {
    .caprow > .tools {
      flex: 1 1 100%;
    }
    .caprow > .tools > .save {
      margin-left: auto;
    }
  }
  .hintrow {
    margin: 4px 2px 0;
  }
  .dictbar:empty {
    display: none;
  }
  .dictbar {
    margin-top: 6px;
  }
  .hint {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .two {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 8px;
    margin-top: 8px;
  }
  .phrow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0 0;
  }
  .phrow img {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: var(--radius);
  }
  .n {
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .srch {
    margin: 0 0 24px;
  }
  .search {
    position: relative;
    display: block;
  }
  .search :global(svg) {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--ink-3);
  }
  .search .inp {
    padding-left: 38px;
  }
  .tpls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 6px 0 0;
  }
  .keepin {
    cursor: pointer;
  }
  .nst {
    display: grid;
    gap: 6px;
  }
  .nst p {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .fl {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .fh {
    flex-basis: 100%;
    margin: 8px 2px 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fchip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 4px 14px;
    box-sizing: border-box;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.25 var(--font-body);
    cursor: pointer;
  }
  .fchip.more,
  .fchip.edit {
    border-style: dashed;
    color: var(--ink-2);
    text-decoration: none;
  }
  /* Noah «alle» 01.01.2027: the topics on a phone, one row above the list, swipe sideways */
  .saved {
    flex: 1 1 100%;
    margin: 6px 0 2px;
  }
  .tstrip {
    display: flex;
    flex-wrap: nowrap;
    gap: 6px;
    margin: 0 calc(var(--page-pad, 16px) * -1);
    padding: 2px var(--page-pad, 16px);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tstrip .fchip {
    flex: none;
    white-space: nowrap;
  }
  /* the next line of text under the name of a note (Noah «alle» 01.01.2027) */
  .pv {
    display: block;
    overflow: hidden;
    color: var(--ink-2);
    font-size: var(--fs-small);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fchip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ink-3);
  }
  .t-bike {
    background: var(--ink-2);
  }
  .t-trips {
    background: var(--accent);
  }
  .t-gear {
    background: var(--hi);
  }
  .t-training {
    background: var(--warn);
  }
  .err {
    margin: 6px 0 0;
    color: var(--bad);
  }
  .ok {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 6px 0 0;
    color: var(--accent);
  }
  .nonote {
    margin: 0 0 24px;
  }
  .toast {
    position: fixed;
    left: 50%;
    bottom: calc(16px + env(safe-area-inset-bottom));
    transform: translateX(-50%);
    z-index: 50;
    display: flex;
    align-items: center;
    gap: 10px;
    width: min(520px, calc(100vw - 32px));
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--ink);
    color: var(--paper);
  }
  @media (max-width: 719px) {
    .two {
      grid-template-columns: minmax(0, 1fr);
    }
    .toast {
      bottom: calc(84px + env(safe-area-inset-bottom));
    }
  }
</style>
