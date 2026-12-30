<script>
  /**
   * The tool row above a table of finished things (Noah 23.12.2026 «1c»: «Alle Aktivitäten» and the meditation log look and work the same): a search field, a month,
   * «Spalten» (opens the window that chooses the columns) and «Als Datei» (the rows chosen as a file for Excel).
   * Props: sorts ([{ value, label }], only where the heads cannot be tapped: a phone) and sort (bindable value), q (bindable, the text), month (bindable, 'YYYY-MM' or ''), months ['YYYY-MM'], monthName(m), placeholder, canFile, oncolumns, onfile, onfilter (the choice changed, the page starts at the top again).
   */
  import { Columns3, Download, Search } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  let { q = $bindable(''), month = $bindable(''), months = [], monthName = (m) => m, placeholder = '', canFile = true, oncolumns, onfile, onfilter = () => {}, sorts = [], sort = $bindable('') } = $props();
</script>

<div class="tools" class:hs={sorts.length > 0}>
  <label class="find"><span class="sr">{t('Search')}</span><Search size={16} aria-hidden="true" />
    <input type="search" {placeholder} bind:value={q} oninput={onfilter} data-find />
  </label>
  <label class="mo"><span class="sr">{t('Month')}</span>
    <select class="sel" bind:value={month} onchange={onfilter}>
      <option value="">{t('All months')}</option>
      {#each months as m (m)}<option value={m}>{monthName(m)}</option>{/each}
    </select>
  </label>
  {#if sorts.length}
    <!-- a phone has no column heads to tap: the order is a field next to the month (Impeccable «Alle Aktivitäten» 29.12.2026, Noah «3a») -->
    <label class="mo so"><span class="sr">{t('Sort by')}</span>
      <select class="sel" bind:value={sort} data-sort-select>
        {#each sorts as o (o.value)}<option value={o.value}>{t(o.label)}</option>{/each}
      </select>
    </label>
  {/if}
  <button type="button" class="lk" onclick={oncolumns} data-spalten-open><Columns3 size={16} aria-hidden="true" /> {t('Columns')}</button>
  <button type="button" class="lk" onclick={onfile} disabled={!canFile} data-csv><Download size={16} aria-hidden="true" /> {t('As file')}</button>
</div>

<style>
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .find {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 220px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink-2);
  }
  /* B-06 (better-interface 28.12.2026): the field has no ring of its own, so the frame shows on the whole pill, like the search in Aktivitäten. */
  .find:focus-within {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .find input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1 var(--font-body);
    cursor: pointer;
  }
  .lk:disabled {
    opacity: 0.6;
    cursor: default;
  }
  @media (max-width: 899px) {
    .find {
      flex: 1 1 100%;
    }
    .mo {
      flex: 1 1 0;
      min-width: 0;
    }
    .mo .sel {
      width: 100%;
    }
    /* with a field for the order: month and order share a row, «Columns» and «As file» the next one */
    .hs .mo {
      flex: 1 1 45%;
    }
    .hs .lk {
      flex: 1 1 45%;
      justify-content: center;
    }
  }
</style>
