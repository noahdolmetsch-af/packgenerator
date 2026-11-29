<script>
  // Heute in Bausteine (Noah 29.11.2026 «a»): the bar «Customise the start page» on top of Heute while customising.
  import { RotateCcw } from '@lucide/svelte';
  import { db } from '../../db.js';
  import { phone } from '../../media.svelte.js';
  import { t } from '../../i18n.svelte.js';
  import { WALL_KEY } from '../tiles.js';
  import { LAYOUT_KEY } from '../heute.js';
  import { heute } from './kontext.js';

  const h = heute();
  // «Reset» (Noah 3a): the ready wall again; the old layout no longer counts after that
  async function resetWall() {
    await db.settings.delete(WALL_KEY);
    await db.settings.delete(LAYOUT_KEY);
  }
</script>

<div class="ebar" role="region" aria-label={t('Customise the start page')}>
  <b>{t('Customise the start page')}</b>
  {#if !phone.matches}<span class="eh">{t('Drag to move · tap a tile for its size · × takes it away')}</span>{/if}
  <span class="ea">
    <button type="button" class="btn sm" onclick={resetWall}><RotateCcw size={16} aria-hidden="true" />{t('Reset')}</button>
    <button type="button" class="btn sm hi" onclick={h.stopEditing}>{t('Done|customise')}</button>
  </span>
</div>

<style>
  /* edit mode: one dark bar on top of the wall, «Reset» and «Done» always in reach */
  .ebar {
    position: sticky;
    top: 8px;
    z-index: 30;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    padding: 10px 16px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--paper);
  }
  .eh {
    color: color-mix(in srgb, var(--paper) 75%, transparent);
    font-size: var(--fs-small);
  }
  .ea {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }
  .ea .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
</style>
