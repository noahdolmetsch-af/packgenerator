<script>
  /**
   * «Bestes Material»: one card (Noah «2a» 01.01.2027): area, name, link to the shop or the test, weight, price and a note.
   * card: the card to change, or null; area: the area a new card starts in; onsave(fields); onclose.
   */
  import { keepTyped } from '../ui/keeptyped.js';
  import { backClose } from '../ui/backclose.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import { BEREICHE } from './bereiche.js';
  import { guessTitle, fullUrl } from '../rig.js';
  import { t } from '../i18n.svelte.js';

  let { card = null, area = 'sleep', onsave, onclose } = $props();
  // svelte-ignore state_referenced_locally
  let draft = $state({ area: card?.area ?? area, name: card?.name ?? '', url: card?.url ?? '', g: card?.g ?? '', priceChf: card?.priceChf ?? '', note: card?.note ?? '' });
  let error = $state('');
  let dialog;
  $effect(() => {
    dialog.showModal();
  });
  const placeholder = $derived(guessTitle(draft.url) || t('The name of the piece'));

  function save(event) {
    event.preventDefault();
    if (!draft.name.trim() && !fullUrl(draft.url)) {
      error = t('Give the piece a name or paste its link.');
      return;
    }
    onsave?.({ ...$state.snapshot(draft), name: draft.name.trim() || guessTitle(draft.url), id: card?.id });
    dialog.close();
  }
</script>

<dialog use:keepTyped={'bestes:' + (card?.id ?? 'new')} class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="bk-h" data-bestes-dialog>
  <form onsubmit={save} novalidate>
    <div class="vd-head">
      <div class="vd-t">
        <h2 id="bk-h">{card ? t('Change piece') : t('Add best piece')}</h2>
        <p class="vd-sub meta">{t('Only the link and your own words. No text or photos are copied.')}</p>
      </div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <div class="grid">
      <label class="wide">
        <span class="lbl">{t('Area|part')}</span>
        <select class="sel" bind:value={draft.area} data-bestes-area>
          {#each BEREICHE as b (b.key)}<option value={b.key}>{t(b.name)}</option>{/each}
        </select>
      </label>
      <label class="wide"><span class="lbl">{t('Link')}</span><input class="inp" type="url" inputmode="url" bind:value={draft.url} placeholder="https://" data-bestes-url /></label>
      <label class="wide"><span class="lbl">{t('Name')}</span><input class="inp" bind:value={draft.name} maxlength="80" {placeholder} data-bestes-name /></label>
      <label><span class="lbl">{t('Weight (g)')}</span><input class="inp num" type="text" inputmode="numeric" bind:value={draft.g} placeholder={t('optional')} /></label>
      <label><span class="lbl">{t('Price (CHF)')}</span><input class="inp num" type="text" inputmode="decimal" bind:value={draft.priceChf} placeholder={t('optional')} /></label>
      <label class="wide"><span class="lbl">{t('Why is it the best?')}</span><input class="inp" bind:value={draft.note} maxlength="300" placeholder={t('optional')} /></label>
    </div>
    <p class="err" role="alert">{error}</p>
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" data-bestes-save>{t('Save')}</button>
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
