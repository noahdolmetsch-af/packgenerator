<script>
  /**
   * «Collections» of the kept tours (Noah «1a und b» 17.12.2026, «3a»): the row of chips over the kept list (all · each collection · without),
   * and for the chosen collection «Rename» and «Delete» (the delete window asks where its tours go, «No collection» first; no tour leaves the
   * list, Undo is offered by the page). A collection is only the name the kept tours share, so it exists as long as a tour is in it.
   * Every collection chip has the one menu of the app (rename, delete; a right click or a long press, no «…» button on the quiet chip) next to the two links.
   * value: the stored row; selected: null (all), '' (without) or a name; onselect(name|null); onput(row): writes the whole row;
   * this part offers the Undo (the row as it was) after a rename and a delete.
   */
  import { t, tn } from '../i18n.svelte.js';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import GroupDeleteSheet from '../ui/GroupDeleteSheet.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { collectionsOf, idsIn, savedOf, withRenamed, withoutCollection, NAME_MAX } from './merkliste.js';

  let { value, selected = null, onselect, onput } = $props();

  const names = $derived(collectionsOf(value));
  const total = $derived(savedOf(value).length);
  const without = $derived(idsIn(value, '').length);
  let renaming = $state(null);
  let deleting = $state(null);

  // a change of the row, with Undo for a few seconds (the row as it was)
  async function change(next, text) {
    const before = value ?? { saved: [] };
    await onput(next);
    offerDone(text, async () => onput(before));
  }
  function rename(from, to) {
    change(withRenamed(value, from, to), t('Collection renamed to «{name}».', { name: to }));
    if (selected === from) onselect(to);
  }
  function remove(from, to) {
    change(withoutCollection(value, from, to), t('Collection «{name}» deleted.', { name: from }));
    onselect(null);
  }
</script>

{#if names.length}
  <div class="sam" role="group" aria-label={t('Collections')} data-vs-coll-row>
    <button type="button" class="chip" aria-pressed={selected === null} data-vs-coll-chip="__all" onclick={() => onselect(null)}>{t('All kept')} ({total})</button>
    {#each names as n (n)}
      <ItemMenu name={n} button={false} verbs={{ rename: () => (renaming = n), remove: () => (deleting = n) }}>
        <button type="button" class="chip" aria-pressed={selected === n} data-vs-coll-chip={n} onclick={() => onselect(n)}>{n} ({idsIn(value, n).length})</button>
      </ItemMenu>
    {/each}
    {#if without}<button type="button" class="chip" aria-pressed={selected === ''} data-vs-coll-chip="" onclick={() => onselect('')}>{t('No collection')} ({without})</button>{/if}
  </div>
  {#if selected}
    <p class="hint acts" data-vs-coll-manage>
      <button type="button" class="btn btn-link sm" data-vs-coll-rename onclick={() => (renaming = selected)}>{t('Rename collection')}</button>
      <button type="button" class="btn btn-link sm" data-vs-coll-delete onclick={() => (deleting = selected)}>{t('Delete collection')}</button>
    </p>
  {/if}
{/if}

{#if renaming != null}
  <RenameSheet
    kicker={t('Collection')}
    title={t('Rename collection')}
    value={renaming}
    hint={t('The kept tours stay in it.')}
    max={NAME_MAX}
    onsave={(n) => {
      const name = n.trim();
      if (name !== renaming && names.includes(name)) return t('This collection exists already.');
      rename(renaming, name);
    }}
    onclose={() => (renaming = null)}
  />
{/if}
{#if deleting != null}
  <GroupDeleteSheet
    title={t('Delete collection «{name}»?', { name: deleting })}
    count={idsIn(value, deleting).length}
    what={(n) => tn(n, '{n} kept tour', '{n} kept tours')}
    none={t('No collection')}
    noneHint={t('The tours stay on your kept list. No tour is deleted.')}
    targets={names.filter((g) => g !== deleting).map((g) => ({ id: g, name: g }))}
    onconfirm={(to) => remove(deleting, to ?? '')}
    onclose={() => (deleting = null)}
  />
{/if}

<style>
  .sam {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 6px;
  }
  /* the same chip as the rows of filters on the page (the page's own style does not reach into this part) */
  .chip {
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--card);
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--accent-soft);
    color: var(--accent-ink);
    border-color: var(--accent);
  }
  .acts {
    display: flex;
    gap: 12px;
    margin: 0 0 6px;
  }
</style>
