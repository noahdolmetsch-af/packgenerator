<script>
  /**
   * «Touren vergleichen» (Klicktest Tour-Reise 2.4, Noah «c) Beides» 22.12.2026): a small table with two or three tours side by side.
   * cols: [{ id, title, href, km, up, time, travel, fresh, wish, wishLevel }] (texts ready); onremove(id) takes a tour out; onclose.
   * Own window in the shared sheet shape: header and the main button stay fixed, only the table scrolls (never cut off).
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import { rowsShown } from './vergleich.js';
  import '../ui/daumen.css';

  let { cols = [], onremove, onclose } = $props();
  let dialog;
  $effect(() => {
    dialog.showModal();
  });
  const LABEL = { km: 'Length|vgl', up: 'Climb|vgl', time: 'Time at your pace|vgl', travel: 'Journey|vgl', fresh: 'New for you|vgl', wish: 'Weather on your day|vgl' };
  const rows = $derived(rowsShown(cols));
</script>

<dialog class="sheet from-below vgl" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="vgl-h" data-vs-cmp-sheet>
  <div class="head">
    <h2 id="vgl-h">{t('Tours side by side|vgl')}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <div class="scroll">
    <table data-vs-cmp-table>
      <thead>
        <tr>
          <th scope="col"><span class="sr">{t('Tour|vgl')}</span></th>
          {#each cols as c (c.id)}
            <th scope="col"><a href={c.href} onclick={() => dialog.close()}>{c.title}</a><button type="button" class="btn btn-link out" data-vs-cmp-out={c.id} onclick={() => onremove?.(c.id)}>{t('Take out|vgl')}</button></th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as k (k)}
          <tr data-vs-cmp-row={k}>
            <th scope="row">{t(LABEL[k])}</th>
            {#each cols as c (c.id)}
              <td class="num" data-wx-level={k === 'wish' ? c.wishLevel : undefined}>{c[k] ?? '–'}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="foot daumen-foot">
    <button type="button" class="btn hi" data-vs-cmp-done onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .vgl {
    width: min(640px, calc(100vw - 16px));
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 10px;
  }
  h2 {
    margin: 2px 0 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .ib {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    margin: -6px -6px 0 0;
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .scroll {
    overflow-x: auto;
    margin: 0 0 12px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-small);
  }
  th,
  td {
    padding: 8px 6px;
    border-bottom: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  thead th {
    font-weight: 700;
    min-width: 7.5em;
  }
  thead th a {
    display: block;
    color: var(--ink);
  }
  tbody th {
    font-weight: 600;
    color: var(--ink-2);
    width: 24%;
  }
  .out {
    display: block;
    padding: 0;
    font-weight: 400;
    font-size: var(--fs-small);
  }
  td[data-wx-level='fair'] {
    color: var(--warn);
  }
  td[data-wx-level='bad'] {
    color: var(--bad);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
