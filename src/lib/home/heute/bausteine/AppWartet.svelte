<script module>
  // Noah 30.11.2026 «3a» (Gesamttest): what the app needs for itself (backup, sync) waits under Ich › «Wartet auf dich». On Heute only ONE quiet line
  // stands, and only when something urgent waits (no backup, changes not sent); it leads to Ich. Never counted as «things up today».
  export const slot = 'gruss';
  export const order = 45;
  export const show = (h) => h.ready && !h.editing && !!h.appWait;
</script>

<script>
  import { ChevronRight, DatabaseBackup } from '@lucide/svelte';
  import { t } from '../../../i18n.svelte.js';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<a class="aw" href={h.appWait.href} data-app-wartet>
  <DatabaseBackup size={16} aria-hidden="true" />
  <span class="tx">{t('The app waits for you')}: {h.appWait.text}{#if h.appWait.more > 0}{' · '}{t('and {n} more', { n: h.appWait.more })}{/if}</span>
  <ChevronRight size={16} aria-hidden="true" />
</a>

<style>
  .aw {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
    margin-top: 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
    text-decoration: none;
  }
  .aw :global(svg) {
    flex: none;
    color: var(--accent);
  }
  .aw :global(svg:last-child) {
    margin-left: auto;
    color: var(--ink-3);
  }
  .tx {
    min-width: 0;
  }
</style>
