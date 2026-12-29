<script>
  /**
   * «Eine Tabelle für alles Gemachte» (Noah 23.12.2026 «1c» zum Meditations-Protokoll, `docs/decisions/meditations-protokoll.md`): the table of «Alle Aktivitäten»
   * and of the meditation log («Protokoll») is ONE part, so both look and sort the same. Only showing: the rows, the columns and the words come from the page.
   * - On a computer: a table with column heads (a click on a head sorts), a row opens its page, a ⋯ at its end.
   * - On a phone: one row per entry: the title with its line («Yoga · Abgehakt») in one row, when and the chosen numbers in one row, a note; the ⋯ beside it.
   *
   * Props: cols [{ key, label, num?, wide?, name?, sortable? }], rows (already in order), sortKey, dir, onsort(col), phone (true = rows),
   * hrefOf(row), idOf(row), cell(col, row) snippet (the content of a cell; the name cell is the page's own), lead(row) snippet (the icon),
   * menu(row) snippet (the ⋯), phoneOf(row) → { title, sub, when, vals, note }, linkAttrs(row) → attributes of the phone row link and of the
   * open link, menuAttr (the attribute name that carries the row id on the cell of the ⋯), openLabel (words of the arrow link), section (data-section).
   */
  import { ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  let { cols = [], rows = [], sortKey = '', dir = -1, onsort = () => {}, phone = false, hrefOf, idOf = (r) => r.id, cell, lead, menu, phoneOf, linkAttrs = () => ({}), menuAttr = 'data-row-menu', openLabel = '', section = 'rows', onrowopen = (r) => (location.hash = hrefOf(r)) } = $props();
  const sortable = (c) => c.sortable !== false;
</script>

{#if !phone}
  <section class="card tl" data-section={section}>
    <div class="scroll">
      <table class="tab" data-table>
        <thead>
          <tr>
            <th class="k"></th>
            {#each cols as c (c.key)}
              <th class:r={!!c.num} aria-sort={sortKey === c.key ? (dir > 0 ? 'ascending' : 'descending') : 'none'}>
                {#if !sortable(c)}{t(c.label)}{:else}<button type="button" class="sb" onclick={() => onsort(c)}>{t(c.label)}{sortKey === c.key ? (dir > 0 ? ' ↑' : ' ↓') : ''}</button>{/if}
              </th>
            {/each}
            <th class="k"></th>
            <th class="k"></th>
          </tr>
        </thead>
        <tbody>
          {#each rows as a (idOf(a))}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
            <tr class="clk" onclick={(e) => !e.target.closest('a,button') && onrowopen(a)}>
              <td class="k"><span class="ki">{@render lead(a)}</span></td>
              {#each cols as c (c.key)}
                <td class:r={!!c.num} class:nmc={!!c.name} class:wide={!!c.wide}>{@render cell(c, a)}</td>
              {/each}
              <td class="k"><a href={hrefOf(a)} class="go" aria-label={openLabel}><ChevronRight size={20} aria-hidden="true" /></a></td>
              <td class="k" {...{ [menuAttr]: idOf(a) }}>{@render menu(a)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
{:else}
  <section class="card tl" data-section={section}>
    <ul class="plist">
      {#each rows as a (idOf(a))}
        {@const p = phoneOf(a)}
        <li class="lr">
          <a class="prow" href={hrefOf(a)} {...linkAttrs(a)}>
            <span class="ki">{@render lead(a)}</span>
            <span class="nm"><b>{p.title}</b>{#if p.sub}<small>{p.sub}</small>{/if}</span>
            <span class="dt num">{p.when}{#if p.vals}{' · '}{p.vals}{/if}</span>
            {#if p.note}<span class="pn">{p.note}</span>{/if}
            <ChevronRight size={20} aria-hidden="true" class="go" />
          </a>
          <span class="mn" {...{ [menuAttr]: idOf(a) }}>{@render menu(a)}</span>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .tl {
    padding: 4px 12px 12px;
  }
  .scroll {
    overflow-x: auto;
  }
  .tab {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-body);
  }
  .tab th {
    position: sticky;
    top: 0;
    padding: 8px 10px;
    background: var(--paper);
    border-bottom: 1px solid var(--line);
    color: var(--ink-2);
    font: 600 var(--fs-tiny) / 1.2 var(--font-body);
    text-align: left;
    white-space: nowrap;
  }
  .tab td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--line);
    vertical-align: middle;
    white-space: nowrap;
  }
  .tab tr.clk {
    cursor: pointer;
  }
  .tab tr:hover td {
    background: var(--paper-2);
  }
  .tab .r {
    text-align: right;
  }
  .tab .k {
    width: 1%;
    padding-inline: 4px;
  }
  /* the ⋯ sheet stands inside this cell: it must not inherit «nowrap» of the cells (its explanation was cut off at the right edge, Impeccable 29.12.2026) */
  .tab td.k {
    white-space: normal;
  }
  .tab td.nmc {
    white-space: normal;
    min-width: 200px;
  }
  .tab td.wide {
    white-space: normal;
    min-width: 220px;
    max-width: 360px;
  }
  .sb {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .nm {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .nm small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nm b {
    overflow-wrap: break-word;
    hyphens: auto; /* a long name with no space breaks at a syllable, not in the middle of a word (the phone row of «Alle Aktivitäten» at 320 px) */
  }
  .ki {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .go {
    color: var(--ink-2);
  }
  /* phone rows */
  .plist {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* the ⋯ stands next to the row (the row itself is one link) */
  .lr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0 var(--sp-1);
  }
  .prow {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr) auto;
    grid-template-areas: 'ki nm go' 'ki dt go' 'ki pn go';
    gap: 2px 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
  }
  .prow .ki {
    grid-area: ki;
    align-self: start;
  }
  /* Impeccable «Alle Aktivitäten» 29.12.2026 (Noah «2a»): the title and the line under it («Yoga · Abgehakt») stand in ONE row, the time and the numbers in ONE row under it */
  .prow .nm {
    grid-area: nm;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
  }
  .prow .dt {
    grid-area: dt;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .prow .pn {
    grid-area: pn;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-style: italic;
    overflow-wrap: break-word;
  }
  .prow :global(.go) {
    grid-area: go;
    align-self: center;
  }
</style>
