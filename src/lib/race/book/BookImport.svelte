<script>
  /**
   * Loads the book data of a race from a file (Noah 13.12.2026 «3a»): the finished book stays in Noah's own folder, is chosen here once
   * and then lives on this device only (not in the backup, not synced, nothing in the code). A second file replaces the first.
   */
  import { FileUp } from '@lucide/svelte';
  import { importBookText } from '../../routenbuch/bookstore.js';
  import { t } from '../../i18n.svelte.js';

  let { id, again = false } = $props();
  let busy = $state(false);
  let msg = $state('');
  async function pick(e) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    busy = true;
    msg = '';
    try {
      const r = await importBookText(id, await file.text());
      if (r.error === 'json') msg = t('This is not a book file (it cannot be read).|buch');
      else if (r.error === 'shape') msg = t('This file does not have the book data of a route in it.|buch');
    } catch {
      msg = t('The file could not be read. Try again.|buch');
    } finally {
      busy = false;
      input.value = '';
    }
  }
</script>

<div class="bk-imp">
  <label class="btn" class:hi={!again} aria-busy={busy}>
    <FileUp size={20} aria-hidden="true" />
    {busy ? t('Loading…') : again ? t('Load another file|buch') : t('Choose the book file|buch')}
    <input class="bk-file" type="file" accept=".json,application/json" onchange={pick} data-bk-file />
  </label>
  {#if msg}<p class="rc-warn" role="status" data-bk-msg>{msg}</p>{/if}
</div>

<style>
  .bk-imp { display: grid; gap: var(--sp-2); justify-items: start; margin: var(--sp-2) 0; }
  label.btn { position: relative; cursor: pointer; }
  .bk-file { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; }
</style>
