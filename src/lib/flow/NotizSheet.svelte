<script>
  /**
   * «Notiz zu jedem Haken» (Noah 23.12.2026 «1d 2d 3a», `docs/decisions/haken-notizen.md`): the small window for the note of ONE tick. It opens from the
   * message after the tick («Notiz») and from the ⋯ of a line in «Haken-Verlauf › Liste» («Ändern»). The note saves when the window closes
   * (✕, «Fertig», Escape, back), like the other notes of the app; only «Verwerfen» leaves it as it was. After a change a calm message offers «Rückgängig».
   * id: the id of the flowLog entry; onclose(): the caller lets go of it. The place of the text: flow/notiztext.js.
   */
  import { tick as later } from 'svelte';
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { actName } from './ui.svelte.js';
  import { MAX_NOTE, tickNote, saveTickNote } from './notiz.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { id = '', onclose } = $props();
  let dialog = $state();
  let field = $state();
  let entry = $state(null);
  let name = $state('');
  let text = $state('');
  let before = '';
  let discard = false;
  let loadedFor = '';

  $effect(() => {
    if (!dialog || !id || loadedFor === id) return;
    loadedFor = id;
    (async () => {
      const e = await db.flowLog.get(id);
      if (!e) return dialog.close();
      const [act, a] = await Promise.all([db.flowActs.get(e.actId), e.stravaId != null ? db.activities.get(String(e.stravaId)) : null]);
      entry = e;
      name = actName(act);
      before = tickNote(e, a?.note ? new Map([[String(e.stravaId), a.note]]) : null);
      text = before;
      if (!dialog.open) dialog.showModal();
      await later();
      field?.focus();
      field?.setSelectionRange(text.length, text.length);
    })().catch(() => dialog?.close());
  });

  async function closed() {
    const e = entry;
    const next = text.trim();
    if (e && !discard && next !== before.trim()) {
      const was = before;
      const saved = await saveTickNote(db, e, next);
      if (saved) offerDone(next ? t('Note saved.') : t('Note removed.'), () => saveTickNote(db, e, was));
    }
    onclose?.();
  }
</script>

<dialog class="sheet vdlg notiz" bind:this={dialog} use:backClose onclose={closed} aria-labelledby="notiz-h" data-notiz-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="notiz-h">{t('Note on {name}', { name })}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <label class="lbl" for="notiz-in">{t('Who was there, what was it like?')}</label>
  <textarea id="notiz-in" class="inp" rows="5" maxlength={MAX_NOTE} bind:this={field} bind:value={text} data-notiz-field></textarea>
  <p class="hint">{t('Only for you. It stays with this tick and is saved when you close the window.')}</p>
  <div class="vd-foot acts">
    <button type="button" class="btn" data-notiz-discard onclick={() => ((discard = true), dialog.close())}>{t('Discard')}</button>
    <button type="button" class="btn hi" data-notiz-done onclick={() => dialog.close()}>{t('Done|sheet')}</button>
  </div>
</dialog>

<style>
  .notiz .lbl {
    display: block;
    margin: 14px 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .notiz textarea {
    width: 100%;
    resize: vertical;
    min-height: 96px;
  }
  .hint {
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .acts {
    display: flex;
    justify-content: flex-end;
    gap: var(--sp-2);
  }
</style>
