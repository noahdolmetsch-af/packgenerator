<script>
  /**
   * «Liste einfügen» (Noah «1a» 01.01.2027, Paket 2): the parts of a setup as one pasted list, one part per line (the reading is in
   * `einfuegen.js`). The window shows at once what it understood, so nothing lands in the setup by surprise; «Add» takes all of it in one step
   * (one Undo). onsave(rows); onclose. items: the pieces of Material (for the area of a part).
   */
  import { keepTyped } from '../ui/keeptyped.js';
  import { backClose } from '../ui/backclose.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import { parseListe } from './einfuegen.js';
  import { BEREICH } from '../bestes/bereiche.js';
  import { t, tn } from '../i18n.svelte.js';

  let { items = [], free = 120, onsave, onclose } = $props();
  let text = $state('');
  let dialog;
  $effect(() => {
    dialog.showModal();
  });
  const read = $derived(parseListe(text, items));
  const rows = $derived(read.rows.slice(0, free));
  const sum = $derived(rows.reduce((s, r) => s + (r.g ?? 0), 0));
  const preview = $derived(rows.slice(0, 6));

  function save(event) {
    event.preventDefault();
    if (!rows.length) return;
    onsave?.(rows);
    dialog.close();
  }
</script>

<dialog use:keepTyped={'rs-liste'} class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="rl-h" data-rs-liste-dialog>
  <form onsubmit={save} novalidate>
    <div class="vd-head">
      <div class="vd-t">
        <h2 id="rl-h">{t('Paste a list')}</h2>
        <p class="vd-sub meta">{t('One part per line, as you wrote it next to the video.')}</p>
      </div>
      <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
    </div>
    <label class="wide">
      <span class="lbl">{t('Your list')}</span>
      <textarea class="inp" rows="7" bind:value={text} placeholder={[t('Handlebar bag:'), t('Power bank 240 g'), t('Camp stove; Frame bag; 120 g')].join('\n')} data-rs-liste-text></textarea>
    </label>
    <p class="meta">{t('A line that ends with «:» names the bag of the lines below it. Weight as «240 g» or «1,2 kg».')}</p>
    <div class="pv" aria-live="polite" data-rs-liste-preview>
      {#if rows.length}
        <p><b>{tn(rows.length, '{n} part understood', '{n} parts understood')}</b>{#if read.bags.length}{' · '}{tn(read.bags.length, '{n} bag', '{n} bags')}{/if}{#if sum}{' · '}{sum} g{/if}</p>
        <ul>
          {#each preview as r}
            <li><span>{r.name}{#if r.bag}<small> · {r.bag}</small>{/if}{#if r.area}<small> · {t(BEREICH[r.area].name)}</small>{/if}</span><small class="num">{r.g ? `${r.g} g` : ''}</small></li>
          {/each}
        </ul>
        {#if rows.length > preview.length}<p class="meta">{tn(rows.length - preview.length, 'and {n} more', 'and {n} more')}</p>{/if}
      {:else}
        <p class="meta">{t('Nothing understood yet.')}</p>
      {/if}
    </div>
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" disabled={!rows.length} data-rs-liste-save>{rows.length ? tn(rows.length, 'Add {n} part', 'Add {n} parts') : t('Add')}</button>
    </div>
  </form>
</dialog>

<style>
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  textarea {
    min-height: 7em;
    resize: vertical;
  }
  .pv {
    margin-top: var(--sp-2);
    min-width: 0;
  }
  .pv p {
    margin: 0 0 4px;
  }
  .pv ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pv li {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-2);
    padding-block: 2px;
    border-top: 1px solid var(--line);
    overflow-wrap: break-word;
  }
  .pv small {
    color: var(--ink-3);
  }
</style>
