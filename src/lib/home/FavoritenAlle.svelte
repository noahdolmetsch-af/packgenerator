<script>
  /**
   * «Alle Favoriten» (Noah 27.11.2026 «1-5a», 3a «Alle N ›», step 2): one window with every favourite. «Favoriten verlässlich» (Noah «1a 2a» 06.12.2026): the same
   * ONE list as Heute and the page (a new favourite first), the groups as filter chips (FavList); a favourite goes with its star (with Undo) and is ordered with
   * the arrows, the groups are cared for under «Order groups». Head and foot stay put, «Done» lives in the foot. The tile (PinsTile.svelte) owns the record and the
   * saving: this window only asks it to change (`change(next, text)`), so the tile, this window and the page «Favoriten» stay one record.
   */
  import { X } from '@lucide/svelte';
  import FavList from '../quick/FavList.svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { s, change, go, onclose } = $props();

  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  function open(p) {
    dialog.close();
    go(p);
  }
</script>

<dialog class="sheet vdlg from-below fav-all" bind:this={dialog} use:backClose {onclose} aria-labelledby="fav-all-h" data-fav-all>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="fav-all-h">{t('Favourites|quick')}</h2>
      <p class="vd-sub">{t('A tap on the star takes a favourite out, the arrows put them in order.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <FavList {s} {change} go={open} windowMode />

  <div class="vd-foot fa-foot">
    <button type="button" class="btn hi" data-fav-done onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .fa-foot {
    gap: var(--sp-2);
  }
</style>
