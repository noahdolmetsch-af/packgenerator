<script>
  /**
   * Noah 20.10.2026 «3a»: the activities deleted with «Keep the history» (setting flow.goneActs, flowdb
   * removeAct). Each one can come back with all its ticks («Restore») or go for good with its history
   * (asks first, then «Undo»). Shown on Aktiv › Aktivitäten only while there is one.
   * «Wohin gehen die Haken?» (Noah «2a» 10.12.2026): a deleted sport says how many ticks it still has (they count as
   * sessions without time) and «Move …» gives them to a sport that exists (zusammen.js mergeGone, with Undo).
   */
  import { liveQuery } from 'dexie';
  import { RotateCcw, Trash2, ArrowRightLeft } from '@lucide/svelte';
  import { db } from '../db.js';
  import { GONE_KEY, restoreAct, dropGone, undoDrop } from '../flowdb.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import ActIcon from './ActIcon.svelte';
  import { actName } from './ui.svelte.js';
  import { mergeGone, undoMergeGone, goneTicks, sameNameTarget } from './zusammen.js';
  import MergeSheet from './MergeSheet.svelte';
  import { t, tn } from '../i18n.svelte.js';

  const goneQ = liveQuery(async () => (await db.settings.get(GONE_KEY))?.value ?? []);
  const gone = $derived(Array.isArray($goneQ) ? $goneQ : []);
  const ticksQ = liveQuery(async () => {
    const list = (await db.settings.get(GONE_KEY))?.value ?? [];
    return goneTicks(db, Array.isArray(list) ? list.map((a) => a.id) : []);
  });
  const ticks = $derived($ticksQ ?? {});
  const actsQ = liveQuery(() => db.flowActs.toArray());
  const acts = $derived(($actsQ ?? []).filter((a) => !a.deleted));
  let moving = $state(null); // the deleted sport whose ticks are being moved

  async function move(intoId) {
    const from = moving;
    moving = null;
    const into = acts.find((x) => x.id === intoId);
    const saved = await mergeGone(db, from.id, intoId);
    if (!saved) return;
    offerDone(t('The ticks of «{name}» now count for «{into}».', { name: actName(from), into: into ? actName(into) : '' }), () => undoMergeGone(db, saved));
  }

  async function restore(a) {
    await restoreAct(db, a.id);
    offerDone(t('«{name}» is back, with its history.', { name: actName(a) }));
  }
  async function drop(a) {
    const nm = actName(a);
    const answer = await askDelete({ title: t('Delete «{name}»?', { name: nm }), text: t('The ticks of this activity go too.'), label: t('Delete with history') });
    if (answer !== 'delete') return;
    await deleteWithUndo({ run: () => dropGone(db, a.id), undo: (saved) => undoDrop(db, saved), text: t('«{name}» deleted.', { name: nm }), name: nm });
  }
</script>

{#if gone.length}
  <details class="card gone" data-gone-acts>
    <summary><b>{t('Deleted, history kept')}</b><small class="num">{gone.length}</small></summary>
    <ul>
      {#each gone as a (a.id)}
        <li data-gone={a.id}>
          <ActIcon icon={a.icon} ring={a.ring} dim />
          <span class="m">{actName(a)}{#if ticks[a.id]}<small class="n num" data-gone-ticks>{tn(ticks[a.id], '{n} tick, counts as a session without time', '{n} ticks, count as sessions without time')}</small>{/if}</span>
          <span class="acts">
            {#if ticks[a.id] && acts.length}<button type="button" class="btn sm" onclick={() => (moving = a)} data-gone-move><ArrowRightLeft size={16} aria-hidden="true" />{t('Move …|ticks')}</button>{/if}
            <button type="button" class="btn sm" onclick={() => restore(a)} data-gone-restore><RotateCcw size={16} aria-hidden="true" />{t('Restore')}</button>
            <button type="button" class="ib" onclick={() => drop(a)} aria-label={t('Delete «{name}» with history', { name: actName(a) })}><Trash2 size={20} aria-hidden="true" /></button>
          </span>
        </li>
      {/each}
    </ul>
  </details>
{/if}

{#if moving}
  <MergeSheet fromName={actName(moving)} targets={acts.map((x) => ({ id: x.id, name: actName(x) }))} into={sameNameTarget(moving, acts)} counts={{ log: ticks[moving.id] ?? 0, sessions: 0, templates: 0, strava: 0 }} move onconfirm={move} onclose={() => (moving = null)} />
{/if}

<style>
  .gone {
    padding: 0 16px;
  }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--tap-m);
    cursor: pointer;
  }
  summary small {
    color: var(--ink-3);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0 0 8px;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    min-height: var(--row-m);
    border-top: 1px solid var(--line);
  }
  .m {
    flex: 1 1 10rem; /* a narrow column puts the buttons on their own line, never the name letter by letter */
    min-width: 0;
    overflow-wrap: break-word;
  }
  .acts {
    display: flex;
    white-space: nowrap;
    align-items: center;
    gap: 6px;
    margin-left: auto;
  }
  .n {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ib {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
</style>
