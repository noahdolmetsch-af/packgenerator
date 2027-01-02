<script>
  /**
   * Aufräumhilfe für Notizen (Impeccable Notizen Idee B, Noah «alle drei» 01.01.2027): old notes without a topic,
   * each with a suggestion for its topic; the person changes it per note or takes all suggestions at once.
   * Nothing is written before «Apply»; afterwards one «Undo» puts the old notes back.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { TOPICS, noteTitle, notePreview, topicText } from '../notebook.js';
  import { cleanupRows, applyCleanup } from './cleanup.js';
  import { writeCleanup } from './cleanupwrite.js';
  import Empty from '../ui/Empty.svelte';
  import { X, Sparkles, Check } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';

  let { onclose } = $props();
  let dialog;
  const notesQ = liveQuery(() => db.notes.toArray());
  const rows = $derived(cleanupRows($notesQ ?? []));
  // what the person chose per note: a topic key; '' = leave it. The suggestion is the start (chosen[id] undefined).
  let chosen = $state({});
  const pick = (r) => chosen[r.id] ?? r.suggestion?.topic ?? '';
  const choice = $derived(Object.fromEntries(rows.map((r) => [r.id, pick(r)])));
  const names = $derived(Object.fromEntries(rows.filter((r) => r.name).map((r) => [r.id, r.name])));
  const changes = $derived(applyCleanup(rows.map((r) => r.note), choice, names).after.length);
  const whyText = (r) =>
    !r.suggestion ? t('No suggestion: choose a topic or leave it.')
    : r.suggestion.why === 'bike' ? t('Suggested: the note is linked to a bike.')
    : r.suggestion.why === 'trip' ? t('Suggested: the note is linked to a trip.')
    : r.suggestion.why === 'tag' ? t('Suggested: a #tag in the note names this topic.')
    : t('Suggested: the words of the note.');

  $effect(() => {
    dialog.showModal();
  });
  async function apply() {
    if (await writeCleanup(rows.map((r) => r.note), choice, names)) dialog.close();
  }
</script>

<dialog use:backClose class="sheet vdlg" bind:this={dialog} onclose={onclose} aria-labelledby="clean-h" data-note-cleanup>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="clean-h" class="title">{t('Tidy up notes')}</h2>
      <p class="vd-sub">{t('Notes without a topic, with a suggestion each. Nothing changes until you tap «Apply».')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  {#if !rows.length}
    <Empty icon={Check} text={t('Every note has a topic. Nothing to tidy up.')} action={{ label: t('Back to Notes'), onclick: () => dialog.close() }} />
  {:else}
    <ul class="cl">
      {#each rows as r (r.id)}
        <li data-cleanup-row={r.id}>
          <span class="m">
            <b>{noteTitle(r.note) || r.name || t('Note')}</b>
            {#if notePreview(r.note)}<small>{notePreview(r.note)}</small>{/if}
            <small class="why">{whyText(r)}{#if r.name && !noteTitle(r.note)}{' '}{t('Name: {name}', { name: r.name })}{/if}</small>
          </span>
          <select class="sel mini" aria-label={t('Topic of {name}', { name: noteTitle(r.note) || t('Note') })} value={pick(r)} onchange={(e) => (chosen[r.id] = e.currentTarget.value)} data-cleanup-pick>
            <option value="">{t('Leave as it is')}</option>
            {#each TOPICS.filter((x) => x.key !== 'general') as x (x.key)}<option value={x.key}>{topicText(x.key, t)}</option>{/each}
          </select>
        </li>
      {/each}
    </ul>
  {/if}
  <div class="vd-foot">
    {#if rows.length}<button type="button" class="btn hi" disabled={!changes} onclick={apply} data-cleanup-apply><Sparkles size={16} aria-hidden="true" />{changes ? tn(changes, 'Apply {n} note', 'Apply {n} notes') : t('Apply')}</button>{/if}
    <button type="button" class="btn" onclick={() => dialog.close()}>{t('Close')}</button>
  </div>
</dialog>

<style>
  .cl {
    display: grid;
    gap: 6px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
  }
  .cl li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    padding: 8px 8px 8px 12px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .m {
    flex: 1 1 13em;
    display: grid;
    min-width: 0;
  }
  .m b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
  }
  .m small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .m .why {
    white-space: normal;
    color: var(--ink-2);
  }
  select {
    flex: 0 1 11em;
    min-height: var(--tap);
  }
</style>
