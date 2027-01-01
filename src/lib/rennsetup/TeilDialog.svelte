<script>
  /**
   * «Rennsetups»: one part of a setup (Noah «1a» 01.01.2027): name, the bag it sits in (free text, the bags of this setup are suggested),
   * the area of «Bestes Material», the weight in grams and a note. The window edits a copy; «Save» hands the part on.
   * part: the part to change, or null; bags: the bags of this setup; onsave(fields); onclose.
   */
  import { keepTyped } from '../ui/keeptyped.js';
  import { backClose } from '../ui/backclose.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import { BEREICHE } from '../bestes/bereiche.js';
  import { t } from '../i18n.svelte.js';

  let { part = null, bags = [], bag = '', onsave, onclose } = $props();
  // svelte-ignore state_referenced_locally
  let draft = $state({ name: part?.name ?? '', bag: part?.bag ?? bag, area: part?.area ?? '', g: part?.g ?? '', note: part?.note ?? '' });
  let error = $state('');
  let dialog;
  $effect(() => {
    dialog.showModal();
  });

  function save(event) {
    event.preventDefault();
    if (!draft.name.trim()) {
      error = t('Give the part a name.');
      return;
    }
    onsave?.({ ...$state.snapshot(draft), id: part?.id });
    dialog.close();
  }
</script>

<dialog use:keepTyped={'rs-teil:' + (part?.id ?? 'new')} class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="rt-h" data-rs-teil-dialog>
  <form onsubmit={save} novalidate>
    <div class="vd-head">
      <div class="vd-t">
        <h2 id="rt-h">{part ? t('Change part') : t('Add part')}</h2>
        <p class="vd-sub meta">{t('What you see in the video, bag by bag.')}</p>
      </div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <div class="grid">
      <label class="wide"><span class="lbl">{t('Name')}</span><input class="inp" bind:value={draft.name} maxlength="80" data-rs-teil-name /></label>
      <label>
        <span class="lbl">{t('Bag|part')}</span>
        <input class="inp" bind:value={draft.bag} maxlength="40" list="rs-bags" placeholder={t('e.g. Saddle bag')} data-rs-teil-bag />
        <datalist id="rs-bags">{#each bags as b (b)}<option value={b}></option>{/each}</datalist>
      </label>
      <label>
        <span class="lbl">{t('Area|part')}</span>
        <select class="sel" bind:value={draft.area} data-rs-teil-area>
          <option value="">{t('None')}</option>
          {#each BEREICHE as b (b.key)}<option value={b.key}>{t(b.name)}</option>{/each}
        </select>
      </label>
      <label><span class="lbl">{t('Weight (g)')}</span><input class="inp num" type="text" inputmode="numeric" bind:value={draft.g} placeholder={t('optional')} /></label>
      <label class="wide"><span class="lbl">{t('Note')}</span><input class="inp" bind:value={draft.note} maxlength="200" placeholder={t('optional')} /></label>
    </div>
    <p class="err" role="alert">{error}</p>
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" data-rs-teil-save>{t('Save')}</button>
    </div>
  </form>
</dialog>

<style>
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .wide {
    grid-column: 1 / -1;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .err:empty {
    display: none;
  }
  .err {
    color: var(--bad);
    margin: 8px 0 0;
  }
  @media (max-width: 520px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
