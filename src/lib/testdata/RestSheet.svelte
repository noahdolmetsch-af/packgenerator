<script>
  /**
   * «Test- und Beispiel-Reste» (Noah 06.12.2026 «Ja», Gesamtklicktest): Ich › Test and example leftovers. What is left of testing and of the
   * first start, by name only, in three groups (tours, rides, templates). Every row has its own «⋯ › Delete»: its own question, its own Undo
   * and «Recently deleted» for 30 days. Nothing is deleted from the window itself (reste.js has the rules).
   */
  import { liveQuery } from 'dexie';
  import { Trash2, DatabaseBackup } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import RowMenu from '../ui/RowMenu.svelte';
  import ZeilenMenu from '../touren/ZeilenMenu.svelte';
  import { db } from '../db.js';
  import { resteState, deleteTemplate, undoTemplate } from './reste.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { TEMPLATES_KEY } from '../templates.js';
  import { t, tn } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { onclose } = $props();
  let dialog = $state();
  const q = liveQuery(() => resteState(db));
  const st = $derived($q ?? null);
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  async function deleteTpl(row) {
    const answer = await askDelete({
      title: t('Delete the template "{name}"?', { name: row.name }),
      text: t('You can bring it back for 8 seconds afterwards.'),
      goes: t('only the template itself'),
      stays: t('the trips made from it and your gear'),
    });
    if (!answer) return;
    await deleteWithUndo({
      run: () => deleteTemplate(db, row.id),
      undo: (saved) => undoTemplate(db, saved),
      text: t('"{name}" deleted.', { name: row.name }),
      name: row.name,
      item: { store: TEMPLATES_KEY, row: { id: row.id, name: row.name }, kind: 'other' },
    });
  }
  function toBackup() {
    dialog?.close();
    location.hash = '#/me/data';
  }
</script>

<dialog class="sheet tdsheet vdlg" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="rs-h" data-reste>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="rs-h">{t('Test and example leftovers')}</h2>
      <p class="vd-sub">{t('Found by name only: «test» in the name, or «(example)». Nothing goes unless you delete that row.')}</p>
    </div>
  </div>
  {#if !st}
    <p class="lead">{t('Loading…')}</p>
  {:else if !st.n}
    <p class="lead" data-reste-empty>{t('Nothing left over. No name has «test» in it, and the examples of the first start are gone.')}</p>
  {:else}
    {#if st.trips.length}
      <h3 class="grp">{t('Tours')}</h3>
      <ul class="vd-panel rows">
        {#each st.trips as x (x.id)}
          <li class="row" data-reste-row="trip">
            <span class="what"><b>{x.name || t('(no name)')}</b><small>{[x.why === 'example' ? t('Example of the first start') : t('Test'), x.start, x.archived ? t('archived') : ''].filter(Boolean).join(' · ')}</small></span>
            <ZeilenMenu kind="trip" id={x.id} name={x.name} />
          </li>
        {/each}
      </ul>
    {/if}
    {#if st.rides.length}
      <h3 class="grp">{t('Rides')}</h3>
      <ul class="vd-panel rows">
        {#each st.rides as x (x.id)}
          <li class="row" data-reste-row="ride">
            <span class="what"><b>{x.name || t('(no name)')}</b><small>{[x.date, x.km ? `${Math.round(x.km)} km` : ''].filter(Boolean).join(' · ')}</small></span>
            <ZeilenMenu kind="ride" id={x.id} name={x.name} />
          </li>
        {/each}
      </ul>
    {/if}
    {#if st.templates.length}
      <h3 class="grp">{t('Templates')}</h3>
      <ul class="vd-panel rows">
        {#each st.templates as x (x.id)}
          <li class="row" data-reste-row="template">
            <span class="what"><b>{x.name || t('(no name)')}</b><small>{t('Template')}</small></span>
            <span class="tm"><RowMenu name={x.name} items={[{ key: 'delete', label: t('Delete'), icon: Trash2, danger: true, onclick: () => deleteTpl(x) }]} /></span>
          </li>
        {/each}
      </ul>
    {/if}
    <div class="vd-note"><DatabaseBackup size={16} aria-hidden="true" /><span><b>{t('Make a backup first.')}</b> {t('Each delete asks first and can be undone for 8 seconds; afterwards it waits in «Recently deleted» for 30 days.')} <button type="button" class="lnk" onclick={toBackup}>{t('Open Data and backup')}</button></span></div>
  {/if}
  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Close')}</button>
  </div>
</dialog>

<style>
  .lead {
    margin: 0;
    color: var(--ink-2);
  }
  .grp {
    margin: 14px 0 6px;
    font: 600 var(--fs-small) / 1.25 var(--font-body);
    color: var(--ink-3);
  }
  .rows {
    list-style: none;
    margin: 0;
    padding: 4px 12px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--row);
  }
  .what {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
    padding: 8px 0;
  }
  .what b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .what small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tm {
    display: inline-flex;
  }
  .tm :global(.rm-btn) {
    min-width: 44px;
  }
  .vd-note :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .vd-note b {
    color: var(--ink);
    font-weight: 600;
  }
  .lnk {
    display: inline;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
</style>
