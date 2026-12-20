<script>
  /**
   * «Bausteine in der Vorlage» (Noah 19.12.2026): rename, change the items of and delete a building block
   * right where a template is built. The same functions as the page «Bausteine» (gear/assign.js), the same
   * windows (RenameSheet, GroupDeleteSheet); every change offers Undo in the toast of the template pages.
   * Standard can be renamed and filled but not deleted (it is in every template).
   */
  import { Pencil, ListPlus, Trash2 } from '@lucide/svelte';
  import { db } from '../db.js';
  import { renameSetIn, deleteSet } from '../gear/assign.js';
  import { allSets } from '../sets.js';
  import { STANDARD } from '../blocks2026.js';
  import { offer } from './toast.svelte.js';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import GroupDeleteSheet from '../ui/GroupDeleteSheet.svelte';
  import BlockItemsSheet from './BlockItemsSheet.svelte';
  import { t, tn } from '../i18n.svelte.js';

  /** block: { key, name, n }; others: the other blocks [{ key, name }] for «where do the items go». */
  let { block, tpl, items, setsValue = [], others = [], uses = 0 } = $props();

  let renaming = $state(false);
  let deleting = $state(false);
  let editing = $state(false);
  const builtIn = $derived(allSets(setsValue).find((s) => s.key === block.key)?.builtIn ?? false);
  const builtInName = $derived(allSets([]).find((s) => s.key === block.key)?.name ?? block.key);
  const errText = (code, name) => (code === 'taken' ? t('There is already a building block "{name}".', { name }) : t('Give the building block a name.'));

  async function rename(value) {
    const name = value.trim();
    if (name === block.name || (!name && !builtIn)) return;
    const res = await renameSetIn(db, block.key, name);
    if (res.error) return errText(res.error, name);
    offer(t('Renamed to "{name}".', { name: name || builtInName }), res.snap);
  }
  async function remove(to) {
    const res = await deleteSet(db, block.key, to);
    if (res.error) return;
    offer(t('Building block "{name}" deleted.', { name: block.name }), res.snap);
  }
</script>

<div class="bt" role="group" aria-label={t('Change {name}', { name: block.name })} data-block-tools={block.key}>
  <button type="button" class="btn sm" onclick={() => (renaming = true)}><Pencil size={16} aria-hidden="true" />{t('Rename')}</button>
  <button type="button" class="btn sm" onclick={() => (editing = true)}><ListPlus size={16} aria-hidden="true" />{t('Change items')}</button>
  {#if block.key !== STANDARD}<button type="button" class="btn sm del" onclick={() => (deleting = true)}><Trash2 size={16} aria-hidden="true" />{t('Delete')}</button>{/if}
</div>

{#if renaming}
  <RenameSheet
    kicker={t('Building block')}
    title={t('Rename building block')}
    value={block.name}
    empty={builtIn ? builtInName : ''}
    hint={[builtIn ? t('Empty: back to "{name}".', { name: builtInName }) : '', uses ? tn(uses, 'Changes with it in {n} template.', 'Changes with it in {n} templates.') : ''].filter(Boolean).join(' ')}
    onsave={rename}
    onclose={() => (renaming = false)}
  />
{/if}
{#if editing}
  <BlockItemsSheet {block} {tpl} {items} {setsValue} onclose={() => (editing = false)} />
{/if}
{#if deleting}
  <GroupDeleteSheet
    title={t('Delete the building block "{name}"?', { name: block.name })}
    count={block.n}
    what={(n) => tn(n, '{n} item', '{n} items')}
    none={t('In no building block')}
    noneHint={t('The items stay in your gear.')}
    targets={others.map((o) => ({ id: o.key, name: o.name }))}
    note={uses ? tn(uses, 'The template that holds it keeps its items as extras.', 'The {n} templates that hold it keep its items as extras.') : ''}
    onconfirm={remove}
    onclose={() => (deleting = false)}
  />
{/if}

<style>
  .bt {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 6px 0 4px;
  }
  .btn.sm.del {
    color: var(--bad);
  }
  .btn.sm {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
  }
</style>
