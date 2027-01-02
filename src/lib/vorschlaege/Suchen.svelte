<script>
  /**
   * «Saved searches» of the tour suggestions (Noah «fortfahren» 18.12.2026): the filters and the order, kept under a name. One tap puts them back.
   * Every chip has the one menu of the app (rename, «Replace with …» = the filters on the page now, delete with Undo; a right click or a long
   * press, no «…» button on the quiet chip). «Keep this search» asks for a name and keeps what is set now.
   * value: the stored row; current(): { flt, sort } of the page now; active: id of the search that is on the page (or null);
   * onapply(search); onput(row): writes the whole row; this part offers the Undo (the row as it was) after every change.
   */
  import { t } from '../i18n.svelte.js';
  import { BookmarkPlus } from '@lucide/svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { searchesOf, withSearch, withRenamed, withoutSearch, withReplaced, nameFree, NAME_MAX, MAX_SEARCHES } from './suchen.js';

  // hint: the line under the name field (the Notes page says what it keeps: topic, holds, time and search)
  let { value, current, active = null, onapply, onput, hint = null } = $props();

  const list = $derived(searchesOf(value));
  let naming = $state(false);
  let renaming = $state(null); // the search that is renamed

  // a change of the row, with Undo for a few seconds (the row as it was)
  async function change(next, text) {
    const before = value ?? { searches: [] };
    await onput(next);
    offerDone(text, async () => onput(before));
  }
  const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  function keep(name) {
    const n = name.trim();
    if (!nameFree(value, n)) return t('A search with this name exists already.');
    const { flt, sort } = current();
    change(withSearch(value, { id: newId(), name: n, flt, sort }), t('Search «{name}» kept.', { name: n }));
  }
</script>

<div class="grp" role="group" aria-label={t('Saved searches')} data-vs-suchen>
  {#if list.length}<span class="gl">{t('Saved searches')}</span>{/if}
  {#each list as s (s.id)}
    <ItemMenu
      name={s.name}
      button={false}
      sheet
      verbs={{
        rename: () => (renaming = s),
        replace: { run: () => { const { flt, sort } = current(); change(withReplaced(value, s.id, flt, sort), t('Search «{name}» set to the filters now.', { name: s.name })); }, explain: 'Keep the filters that are set now under this name' },
        remove: () => change(withoutSearch(value, s.id), t('Search «{name}» deleted.', { name: s.name })),
      }}
    >
      <button type="button" class="chip" aria-pressed={active === s.id} data-vs-suche={s.id} onclick={() => onapply(s)}>{s.name}</button>
    </ItemMenu>
  {/each}
  {#if list.length < MAX_SEARCHES}
    <button type="button" class="chip add" data-vs-suche-keep title={t('Set the filters, then keep them under a name. One tap puts them back.')} onclick={() => (naming = true)}><BookmarkPlus size={16} aria-hidden="true" />{t('Keep this search')}</button>
  {/if}
</div>

{#if naming}
  <RenameSheet
    kicker={t('Saved search')}
    title={t('Keep this search')}
    value=""
    hint={hint ?? t('The filters and the order that are set now.')}
    max={NAME_MAX}
    onsave={keep}
    onclose={() => (naming = false)}
  />
{/if}
{#if renaming}
  <RenameSheet
    kicker={t('Saved search')}
    title={t('Rename search')}
    value={renaming.name}
    hint={t('The filters stay as they are.')}
    max={NAME_MAX}
    onsave={(n) => {
      const name = n.trim();
      if (!nameFree(value, name, renaming.id)) return t('A search with this name exists already.');
      change(withRenamed(value, renaming.id, name), t('Search renamed to «{name}».', { name }));
    }}
    onclose={() => (renaming = null)}
  />
{/if}

<style>
  .grp {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .gl {
    font-weight: 700;
    color: var(--ink-2);
  }
  .hint {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* the same chip as the rows of filters on the page (the page's own style does not reach into this part) */
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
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
  .chip.add {
    border-style: dashed;
  }
</style>
