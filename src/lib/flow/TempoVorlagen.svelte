<script>
  /**
   * «Meine Vorlagen» in the window «Tempo» (Noah «beides» 02.01.2027): the sections of a treadmill run (minutes and speed), kept under a name. One tap puts them on
   * the run; the minutes are fitted to its length. Every chip has the one menu of the app (rename, «Replace with …» = the sections in the window now, delete with
   * Undo; a right click or a long press, no «…» button on the quiet chip). «Keep these sections» asks for a name and keeps what is in the window now.
   * value: the stored row; current(): the sections now as clean parts, or null when they are no template yet (two or more sections, each with minutes and speed);
   * onapply(template); onput(row): writes the whole row; this part offers the Undo (the row as it was) after every change.
   */
  import { t } from '../i18n.svelte.js';
  import { BookmarkPlus } from '@lucide/svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { vorlagenOf, withVorlage, withRenamed, withoutVorlage, withReplaced, nameFree, NAME_MAX, MAX_TEMPLATES } from './tempovorlagen.js';

  let { value, current, onapply, onput } = $props();

  const list = $derived(vorlagenOf(value));
  const canKeep = $derived(list.length < MAX_TEMPLATES);
  let naming = $state(false);
  let renaming = $state(null); // the template that is renamed

  // a change of the row, with Undo for a few seconds (the row as it was)
  async function change(next, text) {
    const before = value ?? { list: [] };
    await onput(next);
    offerDone(text, async () => onput(before));
  }
  const newId = () => `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  function keep(name) {
    const n = name.trim();
    if (!nameFree(value, n)) return t('A template with this name exists already.');
    const parts = current();
    if (!parts) return t('Give every section minutes and a speed first.');
    change(withVorlage(value, { id: newId(), name: n, parts }), t('Template «{name}» kept.', { name: n }));
  }
  function replaceBy(x) {
    const parts = current();
    if (!parts) return offerDone(t('Give every section minutes and a speed first.'), () => {});
    change(withReplaced(value, x.id, parts), t('Template «{name}» set to the sections now.', { name: x.name }));
  }
</script>

<div class="grp" role="group" aria-label={t('My templates')} data-tempo-eigene>
  {#if list.length}<span class="gl">{t('My templates')}</span>{/if}
  {#each list as x (x.id)}
    <ItemMenu
      name={x.name}
      button={false}
      sheet
      verbs={{
        rename: () => (renaming = x),
        replace: { run: () => replaceBy(x), explain: 'Keep the sections that are in the window now under this name' },
        remove: () => change(withoutVorlage(value, x.id), t('Template «{name}» deleted.', { name: x.name })),
      }}
    >
      <button type="button" class="btn sm" data-tempo-eigene-chip={x.id} onclick={() => onapply(x)}>{x.name}</button>
    </ItemMenu>
  {/each}
  {#if canKeep && current()}
    <button type="button" class="btn sm add" data-tempo-eigene-keep title={t('Keep the sections and speeds of this run under a name. One tap puts them on another run.')} onclick={() => (naming = true)}><BookmarkPlus size={16} aria-hidden="true" />{t('Keep these sections')}</button>
  {/if}
</div>

{#if naming}
  <RenameSheet
    kicker={t('Own template')}
    title={t('Keep these sections')}
    value=""
    hint={t('The minutes and the speeds that are in the window now. On another run the minutes are fitted to its length.')}
    max={NAME_MAX}
    onsave={keep}
    onclose={() => (naming = false)}
  />
{/if}
{#if renaming}
  <RenameSheet
    kicker={t('Own template')}
    title={t('Rename template')}
    value={renaming.name}
    hint={t('The sections stay as they are.')}
    max={NAME_MAX}
    onsave={(n) => {
      const name = n.trim();
      if (!nameFree(value, name, renaming.id)) return t('A template with this name exists already.');
      change(withRenamed(value, renaming.id, name), t('Speed template renamed to «{name}».', { name }));
    }}
    onclose={() => (renaming = null)}
  />
{/if}

<style>
  .grp {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    margin: 0 0 10px;
  }
  .gl {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  .add {
    border-style: dashed;
  }
</style>
